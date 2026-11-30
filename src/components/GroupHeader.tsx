"use client";

import { useWorkspaceColors, accentStyle } from "./WorkspaceColors";
import { namedColor } from "@/lib/workspaceColors";

// A group's heading: click it to fold the group away; its ⋯ menu filters to it, renames it (every
// profile in it at once — groups used to be free text you retyped on each profile), moves it, or
// dissolves it.

import Menu, { type MenuItem } from "./Menu";
import { t } from "@/lib/i18n";

export default function GroupHeader({
  name,
  count,
  running,
  collapsed,
  isGroup,
  canMoveUp,
  canMoveDown,
  onToggle,
  onFilter,
  onRename,
  onColor,
  onMove,
  onUngroup,
}: {
  name: string;
  count: number;
  running: number;
  collapsed: boolean;
  /** False for the "No group" section, which cannot be renamed or moved. */
  isGroup: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onToggle: () => void;
  onFilter: () => void;
  onRename: () => void;
  onColor?: () => void;
  onMove: (dir: -1 | 1) => void;
  onUngroup: () => void;
}) {
  const { colors } = useWorkspaceColors();
  const color = isGroup ? namedColor(colors, "group", name) : undefined;
  const items: (MenuItem | "separator")[] = [{ label: t("Show only this group"), onSelect: onFilter }];
  if (onColor) items.push({ label: t("Choose color"), onSelect: onColor });
  if (isGroup) {
    items.push(
      { label: t("Rename group…"), onSelect: onRename },
      { label: t("Move up"), onSelect: () => onMove(-1), disabled: !canMoveUp },
      { label: t("Move down"), onSelect: () => onMove(1), disabled: !canMoveDown },
      "separator",
      { label: t("Ungroup these profiles"), onSelect: onUngroup },
    );
  }
  return (
    <div className="mb-2 flex items-center gap-2">
      <h2 className="min-w-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          className="flex min-w-0 items-center gap-2 rounded-md py-0.5 pr-1.5 text-sm font-semibold text-fog/80 hover:text-fog/80"
        >
          <span aria-hidden className={"inline-block transition-transform " + (collapsed ? "" : "rotate-90")}>
            ›
          </span>
          {color && <span className="workspace-color-dot" style={accentStyle(color)} aria-hidden="true" />}
          <span className="truncate" data-group-name>
            {name}
          </span>
          <span className="font-normal normal-case tracking-normal text-fog/55">
            {count}
            {running > 0 && <span className="text-accent/80"> · {t("{n} running", { n: running })}</span>}
          </span>
        </button>
      </h2>
      <Menu quiet align="left" label={t("Group {name}", { name })} items={items} />
    </div>
  );
}
