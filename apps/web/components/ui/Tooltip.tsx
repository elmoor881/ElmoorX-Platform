"use client";

import type { ReactNode } from "react";

/** CSS-only tooltip — no JS cost. */
export default function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="relative inline-flex group/tt">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-content bg-elevated border border-line shadow-card opacity-0 translate-y-1 transition-all duration-200 group-hover/tt:opacity-100 group-hover/tt:translate-y-0"
      >
        {label}
      </span>
    </span>
  );
}
