"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeMode } from "@/lib/theme";

const OPTIONS: { key: ThemeMode; label: string; icon: typeof Sun }[] = [
  { key: "light", label: "فاتح", icon: Sun },
  { key: "dark", label: "داكن", icon: Moon },
  { key: "system", label: "تلقائي", icon: Monitor },
];

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, setMode } = useTheme();

  if (compact) {
    const next: ThemeMode = mode === "dark" ? "light" : mode === "light" ? "system" : "dark";
    const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;
    return (
      <button
        onClick={() => setMode(next)}
        className="p-2.5 rounded-xl border border-line text-muted hover:text-primary hover:border-[color-mix(in_srgb,var(--primary)_40%,transparent)] transition-colors"
        title={`الوضع الحالي: ${OPTIONS.find((o) => o.key === mode)?.label} — اضغط للتبديل`}
        aria-label="تبديل وضع الألوان"
      >
        <Icon size={17} />
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-0.5 p-1 rounded-xl border border-line bg-elevated" role="radiogroup" aria-label="وضع الألوان">
      {OPTIONS.map((o) => {
        const active = mode === o.key;
        return (
          <button
            key={o.key}
            onClick={() => setMode(o.key)}
            role="radio"
            aria-checked={active}
            title={o.label}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
              active ? "bg-[var(--primary-soft)] text-primary" : "text-muted hover:text-content"
            }`}
          >
            <o.icon size={14} />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
