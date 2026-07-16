"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShareLinkButton } from "@/components/admin/share-link-button";
import { getProfilePath } from "@/lib/profile-url";

type ParentRow = {
  id: string;
  registration_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  email: string | null;
};

export function DirectoryTable({ parents }: { parents: ParentRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return parents;

    return parents.filter((p) => {
      const fullName = `${p.first_name} ${p.last_name}`.toLowerCase();
      return (
        fullName.includes(q) ||
        p.registration_id.toLowerCase().includes(q) ||
        (p.phone ?? "").toLowerCase().includes(q) ||
        (p.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [parents, query]);

  return (
    <div className="space-y-4">
      <Input
        placeholder="Search by name, phone, email, or registration ID…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="max-w-lg"
      />

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">
                Registration ID
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">
                Parent
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">
                Phone
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">
                Email
              </th>
              <th className="px-4 py-3 text-right font-medium text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  {parents.length === 0
                    ? "No parents yet. Run a sync to import from Google Sheets."
                    : "No matches found."}
                </td>
              </tr>
            ) : (
              filtered.map((parent) => (
                <tr key={parent.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">
                    {parent.registration_id}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {parent.first_name} {parent.last_name}
                  </td>
                  <td className="px-4 py-3">{parent.phone ?? "—"}</td>
                  <td className="px-4 py-3">{parent.email ?? "—"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <ShareLinkButton registrationId={parent.registration_id} />
                    <Button asChild variant="outline" size="sm">
                      <Link href={getProfilePath(parent.registration_id)}>
                        View
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href={`/parent/${parent.id}/edit`}>Edit</Link>
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">
        Showing {filtered.length} of {parents.length} families
      </p>
    </div>
  );
}
