import { describe, expect, it } from "vitest";
import { COLUMNS, clampWidth, normalizeWidths, tagColorIndex } from "../src/lib/tableAppearance";
describe("profile table appearance", () => {
  it("uses safe defaults for missing or malformed preferences", () => {
    expect(normalizeWidths(null).name).toBe(COLUMNS.name.initial);
    expect(normalizeWidths({ name: "bad", tags: Infinity }).name).toBe(COLUMNS.name.initial);
    expect(normalizeWidths({ tags: Infinity }).tags).toBe(COLUMNS.tags.initial);
  });
  it("bounds and rounds persisted widths, ignores unknown columns", () => {
    const widths = normalizeWidths({ name: 9999, tags: -20, exit: 191.8, unknown: 10 });
    expect(widths.name).toBe(COLUMNS.name.max);
    expect(widths.tags).toBe(COLUMNS.tags.min);
    expect(widths.exit).toBe(192);
    expect(widths).not.toHaveProperty("unknown");
    expect(clampWidth("used", NaN)).toBe(COLUMNS.used.initial);
  });
  it("assigns stable colors across views and casing", () => {
    expect(tagColorIndex(" Work ")).toBe(tagColorIndex("work"));
    expect(tagColorIndex("Работа")).toBe(tagColorIndex("работа"));
    expect(new Set(["sales","work","test","personal","urgent","new"].map(tagColorIndex)).size).toBeGreaterThan(1);
    expect(tagColorIndex("🌿")).toBeLessThan(8);
  });
});
