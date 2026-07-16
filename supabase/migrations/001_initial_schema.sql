-- IHIFIX Bootcamp Pickup Hub — initial schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  email TEXT,
  photo_path TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  synced_at TIMESTAMPTZ
);

CREATE TABLE children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  slot INTEGER NOT NULL CHECK (slot > 0),
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT,
  age INTEGER,
  track TEXT,
  photo_path TEXT,
  UNIQUE (parent_id, slot)
);

CREATE TABLE guardians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  relationship TEXT,
  phone TEXT,
  photo_path TEXT
);

CREATE TABLE sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'success', 'error')),
  parents_upserted INTEGER NOT NULL DEFAULT 0,
  children_upserted INTEGER NOT NULL DEFAULT 0,
  errors JSONB
);

CREATE INDEX idx_parents_registration_id ON parents(registration_id);
CREATE INDEX idx_parents_name ON parents(last_name, first_name);
CREATE INDEX idx_parents_phone ON parents(phone);
CREATE INDEX idx_children_parent_id ON children(parent_id);
CREATE INDEX idx_guardians_parent_id ON guardians(parent_id);

ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_logs ENABLE ROW LEVEL SECURITY;

-- Public read for shareable profile pages
CREATE POLICY "Public read parents" ON parents FOR SELECT USING (true);
CREATE POLICY "Public read children" ON children FOR SELECT USING (true);
CREATE POLICY "Public read guardians" ON guardians FOR SELECT USING (true);

-- Staff write (authenticated users only)
CREATE POLICY "Staff insert parents" ON parents FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff update parents" ON parents FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Staff delete parents" ON parents FOR DELETE TO authenticated USING (true);

CREATE POLICY "Staff insert children" ON children FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff update children" ON children FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Staff delete children" ON children FOR DELETE TO authenticated USING (true);

CREATE POLICY "Staff insert guardians" ON guardians FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff update guardians" ON guardians FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Staff delete guardians" ON guardians FOR DELETE TO authenticated USING (true);

CREATE POLICY "Staff read sync_logs" ON sync_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff insert sync_logs" ON sync_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff update sync_logs" ON sync_logs FOR UPDATE TO authenticated USING (true);

-- Storage bucket for photos (run in Supabase dashboard or via SQL)
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'photos');

CREATE POLICY "Staff upload photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'photos');

CREATE POLICY "Staff update photos" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'photos');

CREATE POLICY "Staff delete photos" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'photos');
