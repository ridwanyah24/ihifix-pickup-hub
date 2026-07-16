import { redirect } from "next/navigation";
import { getParentWithRelations } from "@/lib/data/parents";
import { getProfilePath } from "@/lib/profile-url";

export default async function ParentProfileRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parent = await getParentWithRelations(id);

  if (!parent) {
    redirect("/admin");
  }

  redirect(getProfilePath(parent.registration_id));
}
