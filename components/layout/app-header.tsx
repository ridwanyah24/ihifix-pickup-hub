import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

export async function AppHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href={user ? "/admin" : "/login"} className="flex flex-col">
          <span className="text-lg font-bold text-orange-600">IHIFIX</span>
          <span className="text-sm text-gray-600">Bootcamp Pickup Hub</span>
        </Link>
        {user && (
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        )}
      </div>
    </header>
  );
}
