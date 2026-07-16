import { createClient } from "@/lib/supabase/server";
import { isStaffUser } from "@/lib/auth/staff";

export async function requireStaffClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isStaffUser(user)) {
    throw new Error("Unauthorized");
  }

  return supabase;
}
