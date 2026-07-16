import { createClient } from "@/lib/supabase/server";
import type { Parent, ParentWithRelations } from "@/lib/types";
import { getSignedPhotoUrl } from "@/lib/storage/photos";

export async function getParentWithRelations(
  id: string
): Promise<ParentWithRelations | null> {
  const supabase = await createClient();

  const { data: parent, error } = await supabase
    .from("parents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !parent) return null;

  return getRelationsForParent(supabase, parent);
}

export async function getParentByRegistrationId(
  registrationId: string
): Promise<ParentWithRelations | null> {
  const supabase = await createClient();

  const { data: parent, error } = await supabase
    .from("parents")
    .select("*")
    .eq("registration_id", registrationId)
    .maybeSingle();

  if (error || !parent) return null;

  return getRelationsForParent(supabase, parent);
}

async function getRelationsForParent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  parent: Parent
): Promise<ParentWithRelations> {
  const [{ data: children }, { data: guardians }] = await Promise.all([
    supabase
      .from("children")
      .select("*")
      .eq("parent_id", parent.id)
      .order("slot"),
    supabase.from("guardians").select("*").eq("parent_id", parent.id),
  ]);

  return {
    ...parent,
    children: children ?? [],
    guardians: guardians ?? [],
  };
}

export async function enrichWithPhotoUrls<T extends { photo_path: string | null }>(
  items: T[]
): Promise<(T & { photo_url: string | null })[]> {
  return Promise.all(
    items.map(async (item) => ({
      ...item,
      photo_url: await getSignedPhotoUrl(item.photo_path),
    }))
  );
}

export async function getAllParentsForDirectory() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("parents")
    .select("id, registration_id, first_name, last_name, phone, email")
    .order("last_name")
    .order("first_name");

  if (error) throw error;
  return data ?? [];
}

export async function getLatestSyncLog() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sync_logs")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}
