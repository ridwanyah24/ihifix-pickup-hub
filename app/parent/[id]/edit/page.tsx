import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { EditForm } from "@/components/parent/edit-form";
import { Button } from "@/components/ui/button";
import {
  getParentWithRelations,
  enrichWithPhotoUrls,
} from "@/lib/data/parents";
import { getProfilePath } from "@/lib/profile-url";
import { getSignedPhotoUrl } from "@/lib/storage/photos";

export default async function ParentEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parent = await getParentWithRelations(id);

  if (!parent) notFound();

  const [parentPhotoUrl, children, guardians] = await Promise.all([
    getSignedPhotoUrl(parent.photo_path),
    enrichWithPhotoUrls(parent.children),
    enrichWithPhotoUrls(parent.guardians),
  ]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-8">
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm" className="mb-2">
            <Link href={getProfilePath(parent.registration_id)}>
              <ArrowLeft className="h-4 w-4" />
              Back to profile
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Edit Record</h1>
          <p className="text-sm text-gray-500">
            {parent.first_name} {parent.last_name}
          </p>
        </div>
        <EditForm
          parent={parent}
          childRecords={children}
          guardians={guardians}
          parentPhotoUrl={parentPhotoUrl}
        />
      </main>
    </>
  );
}
