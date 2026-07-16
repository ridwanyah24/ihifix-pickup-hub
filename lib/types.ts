export type Parent = {
  id: string;
  registration_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  email: string | null;
  photo_path: string | null;
  updated_at: string;
  synced_at: string | null;
};

export type Child = {
  id: string;
  parent_id: string;
  slot: number;
  first_name: string;
  last_name: string | null;
  age: number | null;
  track: string | null;
  photo_path: string | null;
};

export type Guardian = {
  id: string;
  parent_id: string;
  full_name: string;
  relationship: string | null;
  phone: string | null;
  photo_path: string | null;
};

export type SyncLog = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: "running" | "success" | "error";
  parents_upserted: number;
  children_upserted: number;
  errors: string[] | null;
};

export type ParentWithRelations = Parent & {
  children: Child[];
  guardians: Guardian[];
};
