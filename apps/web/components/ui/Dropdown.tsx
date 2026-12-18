"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export default function Dropdown({
  trigger,
  align = "end",
  width = "w-48",
  items,
}: {
  trigger: ReactNode;
  align?: "start" | "end";
  width?: string;
  items: { label: ReactNode; onClick?: () => void; href?: string; danger?: boolean; active?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {trigger}
      </button>
      {open && (
        <div
          className={`absolute top-[calc(100%+8px)] ${align === "end" ? "end-0" : "start-0"} ${width} card-elevated p-1.5 z-50 animate-rise`}
        >
          {items.map((it, i) => {
            const cls = [
              "flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl text-[13px] font-bold text-start transition-colors",
              it.danger ? "text-danger hover:bg-[var(--danger-soft)]" : "text-muted hover:text-content hover:bg-white/5",
              it.active ? "!text-primary !bg-[var(--primary-soft)]" : "",
            ].join(" ");
            return it.href ? (
              <a key={i} href={it.href} className={cls} onClick={() => setOpen(false)}>
                {it.label}
              </a>
            ) : (
              <button
                key={i}
                className={cls}
                onClick={() => {
                  it.onClick?.();
                  setOpen(false);
                }}
              >
                {it.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
