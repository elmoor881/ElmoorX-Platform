"use client";

import { useRef, useState } from "react";
import { Copy, Check } from "lucide-react";

/** Copy-Flash: copies text and flashes a success ring + icon swap. */
export default function CopyButton({
  value,
  label,
  compact = false,
  className = "",
}: {
  value: string;
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    btn.current?.classList.remove("copy-flash");
    void btn.current?.offsetWidth;
    btn.current?.classList.add("copy-flash");
    setTimeout(() => setDone(false), 1800);
  };

  return (
    <button
      ref={btn}
      onClick={copy}
      title={label ? `نسخ: ${label}` : "نسخ"}
      className={`inline-flex items-center gap-1.5 rounded-lg border transition-all ${
        done
          ? "border-[color-mix(in_srgb,var(--success)_45%,transparent)] text-success bg-[var(--success-soft)]"
          : "border-line text-muted hover:text-content hover:border-line-strong"
      } ${compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-[12px]"} ${className}`}
      aria-label="نسخ"
    >
      {done ? <Check size={13} /> : <Copy size={13} />}
      {label && <span>{done ? "تم النسخ" : label}</span>}
    </button>
  );
}
