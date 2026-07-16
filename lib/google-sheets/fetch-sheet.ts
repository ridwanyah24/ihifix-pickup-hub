import { google } from "googleapis";

function getServiceAccountCredentials() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json) {
    return null;
  }
  return JSON.parse(json);
}

type GvizResponse = {
  table?: {
    cols?: Array<{ label?: string }>;
    rows?: Array<{ c?: Array<{ v?: string | number | null } | null> }>;
  };
};

function parseGvizResponse(raw: string): string[][] {
  const jsonStart = raw.indexOf("{");
  const jsonEnd = raw.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error("Invalid response from Google Sheets export");
  }

  const payload = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as GvizResponse;
  const table = payload.table;
  if (!table?.cols || !table.rows) {
    return [];
  }

  const headers = table.cols.map((col) => col.label ?? "");
  const rows = table.rows.map((row) =>
    (row.c ?? []).map((cell) => {
      const value = cell?.v;
      return value == null ? "" : String(value);
    })
  );

  return [headers, ...rows];
}

async function fetchPublicSheetRows(
  sheetId: string,
  tab: string
): Promise<string[][]> {
  const gid = process.env.GOOGLE_SHEET_GID;
  const query = gid
    ? `tqx=out:json&gid=${encodeURIComponent(gid)}`
    : `tqx=out:json&sheet=${encodeURIComponent(tab)}`;

  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?${query}`;
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(
      `Could not read public sheet (HTTP ${response.status}). Share the sheet as "Anyone with the link can view".`
    );
  }

  return parseGvizResponse(await response.text());
}

async function fetchAuthenticatedSheetRows(
  sheetId: string,
  tab: string
): Promise<string[][]> {
  const credentials = getServiceAccountCredentials();
  if (!credentials) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not configured");
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: tab,
  });

  return (response.data.values as string[][]) ?? [];
}

export async function fetchSheetRows(): Promise<string[][]> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID is not configured");
  }

  const tab = process.env.GOOGLE_SHEET_TAB ?? "bootcamp";
  const credentials = getServiceAccountCredentials();

  if (credentials) {
    return fetchAuthenticatedSheetRows(sheetId, tab);
  }

  return fetchPublicSheetRows(sheetId, tab);
}
