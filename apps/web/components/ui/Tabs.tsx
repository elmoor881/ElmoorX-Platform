"use client";

import type { ReactNode } from "react";

export default function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: string; label: string; icon?: ReactNode; count?: number }[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold whitespace-nowrap border transition-all ${
              isActive
                ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_40%,transparent)]"
                : "text-muted border-line hover:text-content hover:border-line-strong"
            }`}
          >
            {t.icon}
            {t.label}
            {typeof t.count === "number" && (
              <span className="chip !px-2 !py-0 !text-[10.5px] tnum">{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
