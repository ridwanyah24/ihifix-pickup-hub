import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Child } from "@/lib/types";

type ChildCardProps = {
  child: Child & { photo_url: string | null };
};

export function ChildCard({ child }: ChildCardProps) {
  const initials = `${child.first_name[0] ?? ""}${child.last_name?.[0] ?? ""}`.toUpperCase();

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <Avatar className="h-20 w-20">
          {child.photo_url && (
            <AvatarImage src={child.photo_url} alt={child.first_name} />
          )}
          <AvatarFallback className="text-lg">{initials || "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold">
            {child.first_name} {child.last_name}
          </p>
          <p className="text-sm text-gray-600">
            Age {child.age ?? "—"}
          </p>
          {child.track && <Badge className="mt-2">{child.track}</Badge>}
        </div>
      </CardContent>
    </Card>
  );
}
