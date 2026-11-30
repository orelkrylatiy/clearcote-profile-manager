import { describe, expect, it } from "vitest";
import { autoColor, changeColors, colorKey, namedColor, normalizeColors, profileColor, renameGroupColor } from "../src/lib/workspaceColors";
describe("workspace colors", () => {
  const p = { id: "p1", group: "Work", tags: ["Other"] };
  it("uses arbitrary groups and tags with stable defaults", () => {
    expect(profileColor({}, p)).toBe(autoColor("work"));
    expect(profileColor({}, { id: "p2", tags: ["Z", "A"] })).toBe(profileColor({}, { id: "p2", tags: ["A", "Z"] }));
    expect(profileColor({}, { id: "p2" })).toBeUndefined();
  });
  it("supports overrides, neutral and automatic reset", () => {
    let c = changeColors({}, "group", [" Work "], "#ABCDEF");
    expect(profileColor(c, p)).toBe("#abcdef");
    c = changeColors(c, "profile", ["p1", "p2"], "#123456");
    expect(profileColor(c, p)).toBe("#123456");
    c = changeColors(c, "profile", ["p1"], "none");
    expect(profileColor(c, p)).toBeUndefined();
    c = changeColors(c, "profile", ["p1"]);
    expect(profileColor(c, p)).toBe("#abcdef");
    expect(c[colorKey("profile", "p2")]).toBe("#123456");
  });
  it("validates stored colors and preserves group rename", () => {
    const c = normalizeColors({ "group:work": "#ABCDEF", "tag:bad": "url(evil)", "tag:ok": "none", unrelated: "#111111" });
    expect(c).toEqual({ "group:work": "#abcdef", "tag:ok": "none" });
    expect(namedColor(renameGroupColor(c, "work", "New"), "group", "new")).toBe("#abcdef");
    expect(namedColor(c, "tag", "ok")).toBeUndefined();
  });
});
