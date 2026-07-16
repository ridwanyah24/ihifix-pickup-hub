"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

type SyncButtonProps = {
  lastSync: {
    started_at: string;
    finished_at: string | null;
    status: string;
    parents_upserted: number;
    children_upserted: number;
  } | null;
};

export function SyncButton({ lastSync }: SyncButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSync() {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Sync failed");
      }

      setMessage(
        `Synced ${data.parentsUpserted} parents, ${data.childrenUpserted} children.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button onClick={handleSync} disabled={loading} size="sm">
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        {loading ? "Syncing…" : "Sync Now"}
      </Button>
      {lastSync && (
        <p className="text-xs text-gray-500">
          Last sync:{" "}
          {new Date(lastSync.finished_at ?? lastSync.started_at).toLocaleString()}{" "}
          — {lastSync.status} ({lastSync.parents_upserted} parents,{" "}
          {lastSync.children_upserted} children)
        </p>
      )}
      {message && <p className="text-xs text-green-600">{message}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
