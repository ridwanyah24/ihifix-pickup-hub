"use server";

import { revalidatePath } from "next/cache";
import { requireStaffClient } from "@/lib/auth/require-staff";
import { getProfilePath } from "@/lib/profile-url";
import {
  childPhotoPath,
  guardianPhotoPath,
  parentPhotoPath,
  uploadPhoto,
} from "@/lib/storage/photos";

async function fileFromFormData(
  formData: FormData,
  key: string
): Promise<{ buffer: Buffer; contentType: string; ext: string } | null> {
  const file = formData.get(key);
  if (!(file instanceof File) || file.size === 0) return null;

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  return { buffer, contentType: file.type || "image/jpeg", ext };
}

export async function updateParentRecord(
  parentId: string,
  formData: FormData
) {
  const supabase = await requireStaffClient();

  const first_name = (formData.get("first_name") as string) ?? "";
  const last_name = (formData.get("last_name") as string) ?? "";
  const phone = (formData.get("phone") as string) || null;
  const email = (formData.get("email") as string) || null;

  let photo_path: string | undefined;
  const photoFile = await fileFromFormData(formData, "parent_photo");
  if (photoFile) {
    photo_path = parentPhotoPath(parentId, photoFile.ext);
    await uploadPhoto(photo_path, photoFile.buffer, photoFile.contentType);
  }

  const { error } = await supabase
    .from("parents")
    .update({
      first_name,
      last_name,
      phone,
      email,
      ...(photo_path ? { photo_path } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", parentId);

  if (error) throw new Error(error.message);

  const childIds = formData.getAll("child_id") as string[];
  for (const childId of childIds) {
    const firstName = (formData.get(`child_first_name_${childId}`) as string) ?? "";
    const lastName = (formData.get(`child_last_name_${childId}`) as string) || null;
    const ageRaw = formData.get(`child_age_${childId}`) as string;
    const age = ageRaw ? parseInt(ageRaw, 10) : null;
    const track = (formData.get(`child_track_${childId}`) as string) || null;

    let childPhotoPathValue: string | undefined;
    const childPhoto = await fileFromFormData(formData, `child_photo_${childId}`);
    if (childPhoto) {
      childPhotoPathValue = childPhotoPath(parentId, childId, childPhoto.ext);
      await uploadPhoto(
        childPhotoPathValue,
        childPhoto.buffer,
        childPhoto.contentType
      );
    }

    await supabase
      .from("children")
      .update({
        first_name: firstName,
        last_name: lastName,
        age: Number.isFinite(age) ? age : null,
        track,
        ...(childPhotoPathValue ? { photo_path: childPhotoPathValue } : {}),
      })
      .eq("id", childId);
  }

  const guardianIds = formData.getAll("guardian_id") as string[];

  for (const guardianId of guardianIds) {
    const isNew = guardianId.startsWith("new-");
    const full_name = (formData.get(`guardian_name_${guardianId}`) as string) ?? "";
    const relationship =
      (formData.get(`guardian_relationship_${guardianId}`) as string) || null;
    const phone = (formData.get(`guardian_phone_${guardianId}`) as string) || null;

    if (!full_name.trim()) continue;

    let guardianIdResolved = guardianId;

    if (isNew) {
      const { data: inserted, error: insertError } = await supabase
        .from("guardians")
        .insert({ parent_id: parentId, full_name, relationship, phone })
        .select("id")
        .single();

      if (insertError || !inserted) throw new Error(insertError?.message);
      guardianIdResolved = inserted.id;
    } else {
      await supabase
        .from("guardians")
        .update({ full_name, relationship, phone })
        .eq("id", guardianId);
    }

    const guardianPhoto = await fileFromFormData(
      formData,
      `guardian_photo_${guardianId}`
    );
    if (guardianPhoto) {
      const path = guardianPhotoPath(
        parentId,
        guardianIdResolved,
        guardianPhoto.ext
      );
      await uploadPhoto(path, guardianPhoto.buffer, guardianPhoto.contentType);
      await supabase
        .from("guardians")
        .update({ photo_path: path })
        .eq("id", guardianIdResolved);
    }
  }

  const removeGuardianIds = formData.getAll("remove_guardian_id") as string[];
  if (removeGuardianIds.length > 0) {
    await supabase.from("guardians").delete().in("id", removeGuardianIds);
  }

  const registrationId = await getParentRegistrationId(supabase, parentId);

  revalidatePath(getProfilePath(registrationId));
  revalidatePath(`/parent/${parentId}/edit`);
  revalidatePath("/admin");
}

async function getParentRegistrationId(
  supabase: Awaited<ReturnType<typeof requireStaffClient>>,
  parentId: string
) {
  const { data, error } = await supabase
    .from("parents")
    .select("registration_id")
    .eq("id", parentId)
    .single();

  if (error || !data) throw new Error(error?.message ?? "Parent not found");
  return data.registration_id;
}
