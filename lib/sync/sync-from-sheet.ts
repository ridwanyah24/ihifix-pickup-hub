import { fetchSheetRows } from "@/lib/google-sheets/fetch-sheet";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  SHEET_CONFIG,
  buildHeaderIndex,
  getCell,
} from "@/lib/sync/column-map";

export type SyncResult = {
  logId: string;
  parentsUpserted: number;
  childrenUpserted: number;
  errors: string[];
};

function parseAge(value: string): number | null {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

export async function syncFromSheet(
  supabase: SupabaseClient
): Promise<SyncResult> {
  const errors: string[] = [];
  let parentsUpserted = 0;
  let childrenUpserted = 0;

  const { data: log, error: logError } = await supabase
    .from("sync_logs")
    .insert({ status: "running" })
    .select("id")
    .single();

  if (logError || !log) {
    throw new Error(logError?.message ?? "Failed to create sync log");
  }

  const logId = log.id;

  try {
    const rows = await fetchSheetRows();
    if (rows.length < 2) {
      throw new Error("Sheet has no data rows");
    }

    const [headerRow, ...dataRows] = rows;
    const headerIndex = buildHeaderIndex(headerRow);
    const now = new Date().toISOString();

    for (const row of dataRows) {
      const registrationId = getCell(
        row,
        headerIndex,
        SHEET_CONFIG.parent.registrationId
      );
      if (!registrationId) continue;

      try {
        const parentPayload = {
          registration_id: registrationId,
          first_name: getCell(row, headerIndex, SHEET_CONFIG.parent.firstName),
          last_name: getCell(row, headerIndex, SHEET_CONFIG.parent.lastName),
          phone: getCell(row, headerIndex, SHEET_CONFIG.parent.phone) || null,
          email: getCell(row, headerIndex, SHEET_CONFIG.parent.email) || null,
          synced_at: now,
          updated_at: now,
        };

        const { data: existingParent } = await supabase
          .from("parents")
          .select("id, photo_path")
          .eq("registration_id", registrationId)
          .maybeSingle();

        let parentId: string;

        if (existingParent) {
          const { error: updateError } = await supabase
            .from("parents")
            .update({
              first_name: parentPayload.first_name,
              last_name: parentPayload.last_name,
              phone: parentPayload.phone,
              email: parentPayload.email,
              synced_at: now,
              updated_at: now,
            })
            .eq("id", existingParent.id);

          if (updateError) throw updateError;
          parentId = existingParent.id;
        } else {
          const { data: inserted, error: insertError } = await supabase
            .from("parents")
            .insert(parentPayload)
            .select("id")
            .single();

          if (insertError || !inserted) throw insertError;
          parentId = inserted.id;
        }

        parentsUpserted++;

        const activeSlots: number[] = [];

        for (const childCol of SHEET_CONFIG.children) {
          const firstName = getCell(row, headerIndex, childCol.name);
          if (!firstName) continue;

          activeSlots.push(childCol.slot);

          const childPayload = {
            parent_id: parentId,
            slot: childCol.slot,
            first_name: firstName,
            last_name: getCell(row, headerIndex, childCol.lastName) || null,
            age: parseAge(getCell(row, headerIndex, childCol.age)),
            track: getCell(row, headerIndex, childCol.track) || null,
          };

          const { data: existingChild } = await supabase
            .from("children")
            .select("id, photo_path")
            .eq("parent_id", parentId)
            .eq("slot", childCol.slot)
            .maybeSingle();

          if (existingChild) {
            const { error: childUpdateError } = await supabase
              .from("children")
              .update({
                first_name: childPayload.first_name,
                last_name: childPayload.last_name,
                age: childPayload.age,
                track: childPayload.track,
              })
              .eq("id", existingChild.id);

            if (childUpdateError) throw childUpdateError;
          } else {
            const { error: childInsertError } = await supabase
              .from("children")
              .insert(childPayload);

            if (childInsertError) throw childInsertError;
          }

          childrenUpserted++;
        }

        // Remove children whose slots are now empty in the sheet
        if (activeSlots.length > 0) {
          const { data: allChildren } = await supabase
            .from("children")
            .select("id, slot")
            .eq("parent_id", parentId);

          const staleIds = (allChildren ?? [])
            .filter((c) => !activeSlots.includes(c.slot))
            .map((c) => c.id);

          if (staleIds.length > 0) {
            await supabase.from("children").delete().in("id", staleIds);
          }
        } else {
          await supabase.from("children").delete().eq("parent_id", parentId);
        }
      } catch (rowError) {
        errors.push(
          `Registration ${registrationId}: ${rowError instanceof Error ? rowError.message : "Unknown error"}`
        );
      }
    }

    await supabase
      .from("sync_logs")
      .update({
        finished_at: new Date().toISOString(),
        status: errors.length > 0 ? "error" : "success",
        parents_upserted: parentsUpserted,
        children_upserted: childrenUpserted,
        errors: errors.length > 0 ? errors : null,
      })
      .eq("id", logId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    errors.push(message);

    await supabase
      .from("sync_logs")
      .update({
        finished_at: new Date().toISOString(),
        status: "error",
        parents_upserted: parentsUpserted,
        children_upserted: childrenUpserted,
        errors,
      })
      .eq("id", logId);

    throw error;
  }

  return { logId, parentsUpserted, childrenUpserted, errors };
}
