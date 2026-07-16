import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Phone } from "lucide-react";
import type { Guardian } from "@/lib/types";

type GuardianCardProps = {
  guardian: Guardian & { photo_url: string | null };
};

export function GuardianCard({ guardian }: GuardianCardProps) {
  const parts = guardian.full_name.split(" ");
  const initials = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();

  return (
    <Card className="border-orange-200 bg-orange-50/30">
      <CardContent className="flex items-center gap-4 p-4">
        <Avatar className="h-24 w-24 ring-2 ring-orange-300">
          {guardian.photo_url && (
            <AvatarImage src={guardian.photo_url} alt={guardian.full_name} />
          )}
          <AvatarFallback className="text-xl">{initials || "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-orange-600">
            Authorized pickup
          </p>
          <p className="text-lg font-semibold">{guardian.full_name}</p>
          {guardian.relationship && (
            <p className="text-sm text-gray-600">{guardian.relationship}</p>
          )}
          {guardian.phone && (
            <p className="mt-1 flex items-center gap-1 text-sm text-gray-700">
              <Phone className="h-3.5 w-3.5" />
              {guardian.phone}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
