"use client";
import { useWorkspaceColors, accentStyle } from "./WorkspaceColors";
import { colorKey, namedColor } from "@/lib/workspaceColors";
import { t } from "@/lib/i18n";

export default function TagPill({ tag, onClick, active, count }: {
  tag: string; onClick: () => void; active?: boolean; count?: number;
}) {
  const { colors } = useWorkspaceColors();
  const value = colors[colorKey("tag", tag)];
  const color = namedColor(colors, "tag", tag);
  return (
    <button type="button" className="profile-tag workspace-tag" data-neutral={value === "none" || undefined} style={accentStyle(color)}
      aria-pressed={active} onClick={onClick}
      aria-label={t("Show only profiles tagged #{tag}", { tag })} title={t("Show only profiles tagged #{tag}", { tag })}>
      <span className="profile-tag-dot" aria-hidden="true" />
      <span className="min-w-0 truncate">#{tag}</span>
      {count !== undefined && <span className="profile-tag-count" aria-hidden="true">{count}</span>}
    </button>
  );
}
