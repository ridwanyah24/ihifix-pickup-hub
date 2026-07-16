import { createClient } from "@/lib/supabase/server";

const PHOTOS_BUCKET = "photos";
const SIGNED_URL_TTL = 3600;

export async function getSignedPhotoUrl(
  photoPath: string | null
): Promise<string | null> {
  if (!photoPath) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .createSignedUrl(photoPath, SIGNED_URL_TTL);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function getSignedPhotoUrls(
  paths: (string | null)[]
): Promise<(string | null)[]> {
  return Promise.all(paths.map((p) => getSignedPhotoUrl(p)));
}

export function parentPhotoPath(parentId: string, ext = "jpg") {
  return `${parentId}/parent.${ext}`;
}

export function childPhotoPath(parentId: string, childId: string, ext = "jpg") {
  return `${parentId}/children/${childId}.${ext}`;
}

export function guardianPhotoPath(
  parentId: string,
  guardianId: string,
  ext = "jpg"
) {
  return `${parentId}/guardians/${guardianId}.${ext}`;
}

export async function uploadPhoto(
  path: string,
  file: Buffer,
  contentType: string
): Promise<string> {
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .upload(path, file, { upsert: true, contentType });

  if (error) throw error;
  return path;
}
