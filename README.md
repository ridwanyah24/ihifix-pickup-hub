# IHIFIX Bootcamp Pickup Hub

Staff portal for managing parent and child registration data and authorized pickup verification at the IHIFIX Summer Bootcamp.

## Features

- **Google Sheet sync** — Idempotent import from the `bootcamp` tab (wide format: one row per family)
- **Admin directory** — Search by name, phone, email, or registration ID
- **Pickup profiles** — Shareable `/parent/[id]` pages with parent, children, and guardian photos
- **Staff editing** — Update records and upload photos (saved to Supabase, not back to the sheet)
- **Guardian management** — Add authorized pickup contacts with photos (app-only, not in sheet)

## Tech Stack

- Next.js 16 (App Router)
- Supabase (Postgres, Auth, Storage)
- Google Sheets API
- Vercel (hosting + cron)

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run the migration in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) via the SQL editor.
3. Create a staff user under **Authentication → Users** (email + password).
4. Copy your project URL, anon key, and service role key.

### 2. Google Sheets

1. Create a Google Cloud service account with the **Google Sheets API** enabled.
2. Download the JSON key and share your registration sheet with the service account email (Viewer access).
3. Note the spreadsheet ID from the sheet URL.
4. Ensure the `bootcamp` tab uses headers matching [`lib/sync/column-map.ts`](lib/sync/column-map.ts) (adjust column names there if needed).

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
CRON_SECRET=your-random-secret
```

`GOOGLE_SERVICE_ACCOUNT_JSON` must be the full JSON on one line (or use Vercel's env UI for multiline).

### 4. Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the staff account.

### 5. Deploy to Vercel

1. Push to GitHub and import the repo in Vercel.
2. Add all environment variables from `.env.example`.
3. Deploy — the cron in `vercel.json` syncs every 6 hours.
4. For Vercel Cron auth, set `CRON_SECRET` and Vercel will send `Authorization: Bearer <CRON_SECRET>` automatically.

## Routes

| Route | Access |
|-------|--------|
| `/login` | Public |
| `/admin` | Staff |
| `/parent/[id]` | Public (shareable) |
| `/parent/[id]/edit` | Staff |
| `POST /api/sync` | Staff session or cron secret |

## Sheet column mapping

Edit [`lib/sync/column-map.ts`](lib/sync/column-map.ts) if your sheet headers differ. Payment/fee/status columns are intentionally excluded from sync.

## Photo storage

Photos are stored in the Supabase `photos` bucket:

- `{parent_id}/parent.jpg`
- `{parent_id}/children/{child_id}.jpg`
- `{parent_id}/guardians/{guardian_id}.jpg`

Signed URLs are generated server-side for display.
