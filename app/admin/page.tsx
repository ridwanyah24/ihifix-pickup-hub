import { AppHeader } from "@/components/layout/app-header";
import { DirectoryTable } from "@/components/admin/directory-table";
import { SyncButton } from "@/components/admin/sync-button";
import {
  getAllParentsForDirectory,
  getLatestSyncLog,
} from "@/lib/data/parents";

export default async function AdminPage() {
  const [parents, lastSync] = await Promise.all([
    getAllParentsForDirectory(),
    getLatestSyncLog(),
  ]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Parent Directory
            </h1>
            <p className="text-sm text-gray-500">
              Search and manage pickup records for the bootcamp.
            </p>
          </div>
          <SyncButton lastSync={lastSync} />
        </div>
        <DirectoryTable parents={parents} />
      </main>
    </>
  );
}
