"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { updateParentRecord } from "@/app/parent/[id]/edit/actions";
import { getProfilePath } from "@/lib/profile-url";
import type { Child, Guardian, Parent } from "@/lib/types";
import { Plus, Trash2 } from "lucide-react";

type EditFormProps = {
  parent: Parent;
  childRecords: (Child & { photo_url: string | null })[];
  guardians: (Guardian & { photo_url: string | null })[];
  parentPhotoUrl: string | null;
};

type DraftGuardian = {
  id: string;
  full_name: string;
  relationship: string;
  phone: string;
  photo_url: string | null;
  isNew: boolean;
  removed: boolean;
};

export function EditForm({
  parent,
  childRecords,
  guardians: initialGuardians,
  parentPhotoUrl,
}: EditFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardians, setGuardians] = useState<DraftGuardian[]>(
    initialGuardians.map((g) => ({
      id: g.id,
      full_name: g.full_name,
      relationship: g.relationship ?? "",
      phone: g.phone ?? "",
      photo_url: g.photo_url,
      isNew: false,
      removed: false,
    }))
  );

  function addGuardian() {
    setGuardians((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        full_name: "",
        relationship: "",
        phone: "",
        photo_url: null,
        isNew: true,
        removed: false,
      },
    ]);
  }

  function removeGuardian(id: string) {
    setGuardians((prev) =>
      prev.map((g) => (g.id === id ? { ...g, removed: true } : g))
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    guardians
      .filter((g) => g.removed && !g.isNew)
      .forEach((g) => formData.append("remove_guardian_id", g.id));

    try {
      await updateParentRecord(parent.id, formData);
      router.push(getProfilePath(parent.registration_id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setLoading(false);
    }
  }

  const visibleGuardians = guardians.filter((g) => !g.removed);
  const parentInitials = `${parent.first_name[0] ?? ""}${parent.last_name[0] ?? ""}`.toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Parent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              {parentPhotoUrl && <AvatarImage src={parentPhotoUrl} alt="" />}
              <AvatarFallback>{parentInitials}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <Label htmlFor="parent_photo">Photo</Label>
              <Input id="parent_photo" name="parent_photo" type="file" accept="image/*" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first_name">First name</Label>
              <Input
                id="first_name"
                name="first_name"
                defaultValue={parent.first_name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last name</Label>
              <Input
                id="last_name"
                name="last_name"
                defaultValue={parent.last_name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" defaultValue={parent.phone ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={parent.email ?? ""}
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Registration ID: {parent.registration_id} (synced from sheet)
          </p>
        </CardContent>
      </Card>

      {childRecords.map((child) => {
        const initials = `${child.first_name[0] ?? ""}${child.last_name?.[0] ?? ""}`.toUpperCase();
        return (
          <Card key={child.id}>
            <CardHeader>
              <CardTitle>Child {child.slot}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <input type="hidden" name="child_id" value={child.id} />
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  {child.photo_url && (
                    <AvatarImage src={child.photo_url} alt={child.first_name} />
                  )}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <Label htmlFor={`child_photo_${child.id}`}>Photo</Label>
                  <Input
                    id={`child_photo_${child.id}`}
                    name={`child_photo_${child.id}`}
                    type="file"
                    accept="image/*"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`child_first_name_${child.id}`}>First name</Label>
                  <Input
                    id={`child_first_name_${child.id}`}
                    name={`child_first_name_${child.id}`}
                    defaultValue={child.first_name}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`child_last_name_${child.id}`}>Last name</Label>
                  <Input
                    id={`child_last_name_${child.id}`}
                    name={`child_last_name_${child.id}`}
                    defaultValue={child.last_name ?? ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`child_age_${child.id}`}>Age</Label>
                  <Input
                    id={`child_age_${child.id}`}
                    name={`child_age_${child.id}`}
                    type="number"
                    min={0}
                    defaultValue={child.age ?? ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`child_track_${child.id}`}>Track</Label>
                  <Input
                    id={`child_track_${child.id}`}
                    name={`child_track_${child.id}`}
                    defaultValue={child.track ?? ""}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Authorized Guardians</h2>
          <Button type="button" variant="outline" size="sm" onClick={addGuardian}>
            <Plus className="h-4 w-4" />
            Add guardian
          </Button>
        </div>

        {visibleGuardians.length === 0 && (
          <p className="text-sm text-gray-500">
            No guardians yet. Add one for pickup verification.
          </p>
        )}

        {visibleGuardians.map((guardian) => (
          <Card key={guardian.id}>
            <CardContent className="space-y-4 pt-6">
              <input type="hidden" name="guardian_id" value={guardian.id} />
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-1 items-center gap-4">
                  <Avatar className="h-14 w-14">
                    {guardian.photo_url && (
                      <AvatarImage src={guardian.photo_url} alt={guardian.full_name} />
                    )}
                    <AvatarFallback>?</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <Label htmlFor={`guardian_photo_${guardian.id}`}>Photo</Label>
                    <Input
                      id={`guardian_photo_${guardian.id}`}
                      name={`guardian_photo_${guardian.id}`}
                      type="file"
                      accept="image/*"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeGuardian(guardian.id)}
                  aria-label="Remove guardian"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2 sm:col-span-1">
                  <Label htmlFor={`guardian_name_${guardian.id}`}>Full name</Label>
                  <Input
                    id={`guardian_name_${guardian.id}`}
                    name={`guardian_name_${guardian.id}`}
                    defaultValue={guardian.full_name}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`guardian_relationship_${guardian.id}`}>
                    Relationship
                  </Label>
                  <Input
                    id={`guardian_relationship_${guardian.id}`}
                    name={`guardian_relationship_${guardian.id}`}
                    defaultValue={guardian.relationship}
                    placeholder="e.g. Aunt, Grandparent"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`guardian_phone_${guardian.id}`}>Phone</Label>
                  <Input
                    id={`guardian_phone_${guardian.id}`}
                    name={`guardian_phone_${guardian.id}`}
                    defaultValue={guardian.phone}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving…" : "Save changes"}
        </Button>
        <Button asChild variant="outline" type="button">
          <Link href={getProfilePath(parent.registration_id)}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
