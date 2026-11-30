// UI-only preferences. No profile data is stored or changed here.
export const WIDTH_KEY = "clearcote.profile-table.widths.v1";
export const COLUMNS = {
  name: { initial: 240, min: 150, max: 720 },
  exit: { initial: 180, min: 120, max: 540 },
  persona: { initial: 180, min: 120, max: 540 },
  tags: { initial: 250, min: 140, max: 800 },
  used: { initial: 130, min: 105, max: 360 },
  issues: { initial: 72, min: 60, max: 180 },
  actions: { initial: 156, min: 140, max: 360 },
} as const;
export type Column = keyof typeof COLUMNS;
export type Widths = Record<Column, number>;
export const COLUMN_KEYS = Object.keys(COLUMNS) as Column[];
export function clampWidth(key: Column, value: number): number {
  const { initial, min, max } = COLUMNS[key];
  return Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : initial;
}
export function normalizeWidths(value: unknown): Widths {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return Object.fromEntries(COLUMN_KEYS.map(key => [
    key, clampWidth(key, typeof raw[key] === "number" ? raw[key] : COLUMNS[key].initial),
  ])) as Widths;
}
export function tagColorIndex(tag: string): number {
  let hash = 0;
  for (const char of tag.trim().toLowerCase()) hash = (Math.imul(hash, 31) + (char.codePointAt(0) ?? 0)) >>> 0;
  return hash % 8;
}
