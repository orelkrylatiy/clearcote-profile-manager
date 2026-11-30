"use client";
import { createContext, useContext, useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { COLOR_KEY, PALETTE, colorKey, normalizeColor, normalizeColors, changeColors, renameGroupColor, type ColorScope, type ColorValue, type Colors } from "@/lib/workspaceColors";
import { t } from "@/lib/i18n";
import Dialog, { DialogHeader, DialogFooter } from "./Dialog";

type Target = { scope: ColorScope; names: string[]; label: string };
type ColorContext = { colors: Colors; open: (target: Target) => void; renameGroup: (from: string, to: string) => void };
const Context = createContext<ColorContext>({ colors: {}, open: () => {}, renameGroup: () => {} });
export const useWorkspaceColors = () => useContext(Context);
export function accentStyle(color?: string): CSSProperties | undefined {
  return { "--workspace-color": color ?? "transparent" } as CSSProperties;
}
export default function WorkspaceColors({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<Colors>({});
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  useEffect(() => {
    try { setColors(normalizeColors(JSON.parse(localStorage.getItem(COLOR_KEY) ?? "null"))); } catch { /* defaults */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(COLOR_KEY, JSON.stringify(colors)); } catch { /* preference is optional */ }
  }, [colors, ready]);
  return <Context.Provider value={{ colors, open: setTarget, renameGroup: (from, to) => setColors(prev => renameGroupColor(prev, from, to)) }}>
    {children}
    {target && <ColorDialog key={target.scope + ":" + JSON.stringify(target.names)} target={target} colors={colors}
      onClose={() => setTarget(null)} onSave={value => {
        setColors(prev => changeColors(prev, target.scope, target.names, value));
        setTarget(null);
      }} />}
  </Context.Provider>;
}

function ColorDialog({ target, colors, onClose, onSave }: {
  target: Target; colors: Colors; onClose: () => void; onSave: (value?: ColorValue) => void;
}) {
  const id = useId();
  const values = target.names.map(name => colors[colorKey(target.scope, name)]);
  const initial = values.every(v => v === values[0]) ? values[0] : undefined;
  const [mode, setMode] = useState<"auto" | "none" | "custom">(initial === "none" ? "none" : initial ? "custom" : "auto");
  const [hex, setHex] = useState<string>(initial && initial !== "none" ? initial : PALETTE[0]);
  const valid = normalizeColor(hex);
  const button = "rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-elevate focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";
  return <Dialog variant="fit" className="workspace-color-dialog max-w-md" labelledBy={id} onClose={onClose} layer="top">
    <DialogHeader id={id} title={t("Choose color")} onClose={onClose} />
    <div className="space-y-4 p-5">
      <div className="break-words text-base font-semibold">{target.label}</div>
      <p className="text-sm text-fog/65">{t("Colors are saved on this computer and do not change browser settings.")}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} aria-pressed={mode === "auto"} onClick={() => setMode("auto")}>{t("Automatic")}</button>
        <button type="button" className={button} aria-pressed={mode === "none"} onClick={() => setMode("none")}>{t("No color")}</button>
      </div>
      <div className="grid grid-cols-5 gap-2" role="group" aria-label={t("Color palette")}>
        {PALETTE.map(color => <button key={color} type="button" title={color} aria-label={color}
          aria-pressed={mode === "custom" && hex.toLowerCase() === color}
          className="workspace-color-swatch h-10 rounded-lg border border-line-strong"
          style={{ backgroundColor: color }} onClick={() => { setHex(color); setMode("custom"); }} />)}
      </div>
      <label className="flex items-center gap-3 text-sm font-medium">
        <span>{t("Custom color")}</span>
        <input type="color" aria-label={t("Custom color")} className="h-10 w-14 cursor-pointer rounded border border-line bg-transparent"
          value={valid && valid !== "none" ? valid : PALETTE[0]} onChange={e => { setHex(e.target.value); setMode("custom"); }} />
        <input aria-label="HEX" className="min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2 font-mono text-sm"
          value={hex} maxLength={7} placeholder="#38a6ed" onChange={e => { setHex(e.target.value); setMode("custom"); }} />
      </label>
      <div className="workspace-color-preview rounded-xl border border-line p-4 text-sm font-semibold" style={accentStyle(mode === "custom" && valid !== "none" ? valid : undefined)}>
        {target.label}
      </div>
    </div>
    <DialogFooter>
      <button className={button} onClick={onClose}>{t("Cancel")}</button>
      <span className="flex-1" />
      <button className="rounded-lg bg-sheen px-4 py-2 text-sm font-semibold text-[#07080a] disabled:opacity-40"
        disabled={mode === "custom" && (!valid || valid === "none")} onClick={() => onSave(mode === "auto" ? undefined : mode === "none" ? "none" : valid)}>{t("Save")}</button>
    </DialogFooter>
  </Dialog>;
}
