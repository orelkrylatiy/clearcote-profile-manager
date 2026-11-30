"use client";

import { useWorkspaceColors, accentStyle } from "./WorkspaceColors";
import { profileColor } from "@/lib/workspaceColors";

import { useEffect, useRef, useState } from "react";
import { COLUMNS, COLUMN_KEYS, WIDTH_KEY, normalizeWidths, clampWidth, type Column, type Widths } from "@/lib/tableAppearance";
import TagPill from "./TagPill";
import UiIcon from "./UiIcon";

// The list as a dense table, for people with dozens or hundreds of profiles: one line each, the
// facts that tell profiles apart in columns, and the same ⋯ menu as a card. Clicking a row opens
// its details beside the list.

import { t } from "@/lib/i18n";
import { displayName, geoLabel, proxySummary, relativeTime, versionInfo } from "@/lib/profileList";
import { personaLabel } from "@/lib/workspace";
import Menu from "./Menu";
import { profileMenuItems, type CardProps } from "./ProfileCard";

export interface RowProps extends CardProps {
  /** Why this profile needs attention, if it does (the Issues column). */
  attention: { text: string }[];
  /** The row whose details are open. */
  open: boolean;
}

function Status({ p }: { p: RowProps }) {
  if (p.cloud) return <span title={t("Running on Clearcote's servers")} className="block h-2 w-2 rounded-full bg-iris" />;
  if (p.running) return <span title={t("Open on this computer")} className="block h-2 w-2 animate-pulse rounded-full bg-accent" />;
  if (p.launching || p.cloudStarting) return <span title={t("Launching…")} className="block h-2 w-2 animate-pulse rounded-full bg-fog/40" />;
  if (p.attention.length) return <span title={p.attention[0].text} className="block h-2 w-2 rounded-full bg-warn" />;
  return <span className="block h-2 w-2 rounded-full bg-line-strong" />;
}

function Row(props: RowProps) {
  const p = props.profile;
  const { colors } = useWorkspaceColors();
  const color = profileColor(colors, p);
  const name = displayName(p);
  const geo = geoLabel(p);
  const proxy = proxySummary(p.proxy);
  const used = relativeTime(p.lastLaunchedAt);
  const version = versionInfo(p.browserVersion);
  const tags = p.tags ?? [];
  const busyHere = props.running || props.launching || props.cloudStarting;

  function onKeyDown(e: React.KeyboardEvent<HTMLTableRowElement>) {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") {
      e.preventDefault();
      props.onDetails?.();
    } else if (e.key === " ") {
      e.preventDefault();
      props.onToggleSelect({ range: e.shiftKey });
    } else if (e.key === "e" || e.key === "E") {
      e.preventDefault();
      props.onEdit();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      props.onArrow(e.key);
    }
  }

  return (
    <tr
      data-row={p.id}
      style={accentStyle(color)}
      tabIndex={0}
      aria-selected={props.selected}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        // Controls inside the row do their own thing.
        if ((e.target as HTMLElement).closest("button, input, a, [role=menu]")) return;
        props.onDetails?.();
      }}
      className={
        "workspace-colored-row group cursor-pointer border-b border-line outline-none transition focus-visible:bg-accent/5 " +
        (props.open ? "bg-elevate " : props.selected ? "bg-accent/5 " : "hover:bg-elevate/60 ")
      }
    >
      <td className="py-3 pl-4 pr-1">
        <input
          type="checkbox"
          aria-label={t("Select {name}", { name })}
          checked={props.selected}
          onChange={() => {}}
          onClick={(e) => props.onToggleSelect({ range: e.shiftKey })}
          className={
            "h-3.5 w-3.5 accent-[#38e0d6] transition-opacity " +
            (props.selecting || props.selected ? "opacity-100" : "opacity-0 focus:opacity-100 group-hover:opacity-100")
          }
        />
      </td>
      <td className="px-1">
        <Status p={props} />
      </td>
      <td className="min-w-0 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2 text-[15px] font-semibold" title={name}>
          {color && <span className="workspace-color-dot" aria-hidden="true" />}
          <span className="truncate">{name}</span>
        </div>
        {p.group && <div className="mt-0.5 truncate text-xs text-fog/55">{p.group}</div>}
      </td>
      <td className="px-3 py-3 text-sm">
        {props.cloud ? (
          <span className="text-iris">{props.cloud.exit ?? t("cloud")}</span>
        ) : geo ? (
          <span className="block truncate text-accent" title={t(geo.title)}>
            {geo.text}
          </span>
        ) : proxy ? (
          <span className="block truncate font-mono text-xs text-fog/65" title={proxy}>
            {proxy}
          </span>
        ) : (
          <span className="text-fog/35">{t("this computer")}</span>
        )}
      </td>
      <td className="px-3 py-3 text-sm text-fog/70">
        <span className="block truncate">{personaLabel(p)}</span>
        {version.kind !== "latest" && <span className="block truncate text-[11px] text-iris">{t(version.label)}</span>}
      </td>
      <td className="px-3 py-3">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <TagPill key={tag} tag={tag} onClick={() => props.onFilterTag(tag)} />)}
        </div>
      </td>
      <td className="truncate whitespace-nowrap px-3 py-3 text-sm text-fog/60">{used ?? t("never")}</td>
      <td className="px-2 py-2">
        {props.attention.length > 0 && (
          <span className="whitespace-nowrap rounded bg-warn/10 px-1.5 py-px text-[11px] text-warn" title={props.attention.map((a) => a.text).join("\n")}>
            ▲ {props.attention.length}
          </span>
        )}
      </td>
      <td className="whitespace-nowrap py-2 pl-2 pr-3 text-right">
        <div className="inline-flex items-center gap-1">
          {props.cloud ? (
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-2.5 py-2 text-xs font-semibold hover:bg-elevate disabled:opacity-50"
              onClick={props.onCloudOpen}
              disabled={props.cloud.status !== "running"}
            >
              {t("Open window")}
            </button>
          ) : props.running ? (
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-2.5 py-2 text-xs font-semibold hover:bg-elevate" onClick={props.onStop}>
              <UiIcon name="stop" /> {t("Stop")}
            </button>
          ) : (
            <button
              className="inline-flex items-center gap-1.5 rounded-lg bg-sheen px-3 py-2 text-xs font-semibold text-[#07080a] hover:opacity-95 disabled:opacity-50"
              onClick={props.onLaunch}
              disabled={busyHere}
            >
              <UiIcon name="play" /> {props.launching ? (props.download ? `${props.download.pct}%` : t("Launching…")) : t("Launch")}
            </button>
          )}
          <Menu label={t("More actions for {name}", { name })} items={profileMenuItems(props)} />
        </div>
      </td>
    </tr>
  );
}

export default function ProfileTable({ rows }: { rows: RowProps[] }) {
  const [widths, setWidths] = useState<Widths>(() => normalizeWidths(null));
  const [ready, setReady] = useState(false);
  const drag = useRef<{ key: Column; x: number; width: number; pointer: number } | null>(null);
  useEffect(() => {
    try { setWidths(normalizeWidths(JSON.parse(localStorage.getItem(WIDTH_KEY) ?? "null"))); } catch { /* use defaults */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(WIDTH_KEY, JSON.stringify(widths)); } catch { /* optional preference */ }
  }, [ready, widths]);
  const resize = (key: Column, width: number) => setWidths(prev => ({ ...prev, [key]: clampWidth(key, width) }));
  const labels: Record<Column, string> = {
    name: t("Name"), exit: t("Exit"), persona: t("Persona"), tags: t("Tags"),
    used: t("Last used"), issues: t("Issues"), actions: t("Actions"),
  };
  return (
    <div className="profile-table-shell overflow-x-auto rounded-2xl border border-line bg-surface shadow-card">
      <table className="profile-table table-fixed border-collapse" style={{ width: 58 + COLUMN_KEYS.reduce((sum, key) => sum + widths[key], 0), minWidth: "100%" }} data-profile-table>
        <colgroup><col style={{ width: 38 }} /><col style={{ width: 20 }} />
          {COLUMN_KEYS.map(key => <col key={key} style={{ width: widths[key] }} />)}
        </colgroup>
        <thead className="border-b border-line bg-panel">
          <tr>
            <th scope="col" /><th scope="col" />
            {COLUMN_KEYS.map(key => (
              <th key={key} scope="col" className="relative px-3 py-3 text-left text-xs font-semibold text-fog/65">
                <span className="block truncate pr-2">{labels[key]}</span>
                <span role="separator" aria-orientation="vertical" aria-label={labels[key] + " — resize"}
                  aria-valuemin={COLUMNS[key].min} aria-valuemax={COLUMNS[key].max} aria-valuenow={widths[key]}
                  tabIndex={0} className="column-resizer" title="Drag to resize · double-click to reset"
                  onPointerDown={e => {
                    if (e.button !== 0) return;
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = { key, x: e.clientX, width: widths[key], pointer: e.pointerId };
                  }}
                  onPointerMove={e => {
                    const d = drag.current;
                    if (d?.key === key && d.pointer === e.pointerId) resize(key, d.width + e.clientX - d.x);
                  }}
                  onLostPointerCapture={() => { drag.current = null; }}
                  onPointerUp={() => { drag.current = null; }}
                  onPointerCancel={() => { drag.current = null; }}
                  onDoubleClick={() => resize(key, COLUMNS[key].initial)}
                  onKeyDown={e => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home") return;
                    e.preventDefault(); e.stopPropagation();
                    resize(key, e.key === "Home" ? COLUMNS[key].initial : widths[key] + (e.key === "ArrowRight" ? 16 : -16));
                  }}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => <Row key={r.profile.id} {...r} />)}
        </tbody>
      </table>
    </div>
  );
}
