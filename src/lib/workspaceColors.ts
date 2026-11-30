// UI-only colors, deliberately separate from browser identity settings.
export const COLOR_KEY = "clearcote.workspace-colors.v1";
export const PALETTE = ["#38a6ed", "#29b77e", "#9569ed", "#ed9345", "#e36a9f", "#20b9bc", "#c5a02d", "#6476e7", "#e26a65", "#8291a7"] as const;
export type ColorScope = "profile" | "group" | "tag";
export type ColorValue = string | "none";
export type Colors = Record<string, ColorValue>;
export function colorKey(scope: ColorScope, name: string): string {
  return scope + ":" + (scope === "profile" ? name : name.trim().toLowerCase());
}
export function normalizeColor(value: unknown): ColorValue | undefined {
  if (value === "none") return value;
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : undefined;
}
export function normalizeColors(raw: unknown): Colors {
  const result: Colors = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return result;
  for (const [key, value] of Object.entries(raw)) {
    const color = normalizeColor(value);
    if (/^(profile|group|tag):.+$/.test(key) && color !== undefined) result[key] = color;
  }
  return result;
}
export function autoColor(name: string): string {
  let hash = 0;
  for (const ch of name.trim().toLowerCase()) hash = (Math.imul(hash, 31) + (ch.codePointAt(0) ?? 0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
export function namedColor(colors: Colors, scope: "group" | "tag", name: string): string | undefined {
  if (!name.trim()) return undefined;
  const value = colors[colorKey(scope, name)];
  return value === "none" ? undefined : value ?? autoColor(name);
}
export function profileColor(colors: Colors, p: { id: string; group?: string; tags?: string[] }): string | undefined {
  const explicit = colors[colorKey("profile", p.id)];
  if (explicit !== undefined) return explicit === "none" ? undefined : explicit;
  if (p.group?.trim()) return namedColor(colors, "group", p.group);
  const tags = (p.tags ?? []).filter(tag => tag.trim()).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "en"));
  return tags[0] ? namedColor(colors, "tag", tags[0]) : undefined;
}
export function changeColors(colors: Colors, scope: ColorScope, names: string[], value?: ColorValue): Colors {
  const next = { ...colors };
  for (const name of names) {
    const key = colorKey(scope, name);
    if (value === undefined) delete next[key];
    else if (normalizeColor(value) !== undefined) next[key] = normalizeColor(value)!;
  }
  return next;
}
export function renameGroupColor(colors: Colors, from: string, to: string): Colors {
  const old = colorKey("group", from), next = colorKey("group", to);
  if (old === next || !Object.hasOwn(colors, old)) return colors;
  const result = { ...colors };
  if (to.trim() && !Object.hasOwn(result, next)) result[next] = result[old];
  delete result[old];
  return result;
}
