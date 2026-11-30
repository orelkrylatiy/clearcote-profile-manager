"use client";
import { tagColorIndex } from "@/lib/tableAppearance";
import { t } from "@/lib/i18n";

export default function TagPill({ tag, onClick, active, count }: {
  tag: string; onClick: () => void; active?: boolean; count?: number;
}) {
  return (
    <button type="button" className="profile-tag" data-tone={tagColorIndex(tag)}
      aria-pressed={active} onClick={onClick}
      aria-label={t("Show only profiles tagged #{tag}", { tag })} title={t("Show only profiles tagged #{tag}", { tag })}>
      <span className="profile-tag-dot" aria-hidden="true" />
      <span className="min-w-0 truncate">#{tag}</span>
      {count !== undefined && <span className="profile-tag-count" aria-hidden="true">{count}</span>}
    </button>
  );
}
