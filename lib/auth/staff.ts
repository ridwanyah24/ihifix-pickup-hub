import type { User } from "@supabase/supabase-js";

export function isStaffUser(user: User | null): user is User {
  if (!user?.email) return false;

  const allowlist = process.env.STAFF_EMAILS;
  if (!allowlist?.trim()) return true;

  const emails = allowlist
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return emails.includes(user.email.toLowerCase());
}
