import { Phone, Mail, ShieldCheck } from "lucide-react";
import { ChildCard } from "@/components/parent/child-card";
import { GuardianCard } from "@/components/parent/guardian-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Child, Guardian, Parent } from "@/lib/types";

type ProfileViewProps = {
  parent: Parent;
  parentPhotoUrl: string | null;
  children: (Child & { photo_url: string | null })[];
  guardians: (Guardian & { photo_url: string | null })[];
};

export function ProfileView({
  parent,
  parentPhotoUrl,
  children,
  guardians,
}: ProfileViewProps) {
  const initials = `${parent.first_name[0] ?? ""}${parent.last_name[0] ?? ""}`.toUpperCase();

  return (
    <>
      <section className="mb-8 rounded-xl border border-orange-100 bg-white p-6 text-center shadow-sm">
        <Avatar className="mx-auto h-28 w-28 ring-4 ring-orange-100">
          {parentPhotoUrl && (
            <AvatarImage
              src={parentPhotoUrl}
              alt={`${parent.first_name} ${parent.last_name}`}
            />
          )}
          <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
        </Avatar>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          {parent.first_name} {parent.last_name}
        </h1>
        <p className="text-sm text-gray-500">
          Registration {parent.registration_id}
        </p>
        <div className="mt-3 flex flex-col items-center gap-1 text-sm text-gray-700">
          {parent.phone && (
            <span className="flex items-center gap-1">
              <Phone className="h-4 w-4" />
              {parent.phone}
            </span>
          )}
          {parent.email && (
            <span className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              {parent.email}
            </span>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Registered children</h2>
        {children.length === 0 ? (
          <p className="text-sm text-gray-500">No children on file yet.</p>
        ) : (
          <div className="space-y-3">
            {children.map((child) => (
              <ChildCard key={child.id} child={child} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold">Authorized guardians</h2>
        </div>
        <p className="mb-4 text-sm text-gray-600">
          Only people listed here may pick up your child. Show this page at
          pickup for verification.
        </p>
        {guardians.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
            No authorized guardians on file yet. Contact IHIFIX staff if someone
            else will pick up your child.
          </p>
        ) : (
          <div className="space-y-3">
            {guardians.map((guardian) => (
              <GuardianCard key={guardian.id} guardian={guardian} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
