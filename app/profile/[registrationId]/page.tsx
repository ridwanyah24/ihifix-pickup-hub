import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/parent/public-header";
import { ProfileView } from "@/components/parent/profile-view";
import {
  enrichWithPhotoUrls,
  getParentByRegistrationId,
} from "@/lib/data/parents";
import { getSignedPhotoUrl } from "@/lib/storage/photos";

type PageProps = {
  params: Promise<{ registrationId: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { registrationId } = await params;
  const parent = await getParentByRegistrationId(
    decodeURIComponent(registrationId)
  );

  if (!parent) {
    return { title: "Profile not found | IHIFIX Bootcamp" };
  }

  return {
    title: `${parent.first_name} ${parent.last_name} | IHIFIX Bootcamp Pickup`,
    description: `Pickup profile for ${parent.first_name} ${parent.last_name} and registered children.`,
  };
}

export default async function ParentShareProfilePage({ params }: PageProps) {
  const { registrationId } = await params;
  const parent = await getParentByRegistrationId(
    decodeURIComponent(registrationId)
  );

  if (!parent) notFound();

  const parentPhotoUrl = await getSignedPhotoUrl(parent.photo_path);
  const children = await enrichWithPhotoUrls(parent.children);
  const guardians = await enrichWithPhotoUrls(parent.guardians);

  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-2xl flex-1 px-4 py-6 pb-12">
        <ProfileView
          parent={parent}
          parentPhotoUrl={parentPhotoUrl}
          children={children}
          guardians={guardians}
        />
      </main>
    </>
  );
}
