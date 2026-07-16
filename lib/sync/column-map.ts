export type ChildColumnSlot = {
  slot: number;
  name: string;
  lastName: string;
  age: string;
  track: string;
};

export const SHEET_CONFIG = {
  tab: "bootcamp",
  parent: {
    registrationId: "Registration ID",
    firstName: "Parent Name",
    lastName: "Parent Last name",
    phone: "Parent Phone",
    email: "Parent Email",
  },
  children: [
    {
      slot: 1,
      name: "Child 1 Name",
      lastName: "Child 1 last name",
      age: "Child 1 Age",
      track: "Child 1 Track",
    },
    {
      slot: 2,
      name: "Child 2 Name",
      lastName: "Child 2 last name",
      age: "Child 2 Age",
      track: "Child 2 Track",
    },
    {
      slot: 3,
      name: "Child 3 Name",
      lastName: "Child 3 last name",
      age: "Child 3 Age",
      track: "Child 3 Track",
    },
    {
      slot: 4,
      name: "Child 4 Name",
      lastName: "Child 4 last name",
      age: "Child 4 Age",
      track: "Child 4 Track",
    },
    {
      slot: 5,
      name: "Child 5 Name",
      lastName: "",
      age: "Child 5 Age",
      track: "Child 5 Track",
    },
  ] satisfies ChildColumnSlot[],
} as const;

export function buildHeaderIndex(headers: string[]): Record<string, number> {
  const index: Record<string, number> = {};
  headers.forEach((header, i) => {
    const trimmed = header.trim();
    if (trimmed) index[trimmed] = i;
  });
  return index;
}

export function getCell(
  row: string[],
  headerIndex: Record<string, number>,
  columnName: string
): string {
  const idx = headerIndex[columnName];
  if (columnName === "" || idx === undefined) return "";
  return (row[idx] ?? "").trim();
}
