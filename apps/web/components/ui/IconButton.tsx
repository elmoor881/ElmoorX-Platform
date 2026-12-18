"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Tooltip from "./Tooltip";

export default function IconButton({
  label,
  children,
  withTooltip = true,
  className = "",
  ...rest
}: { label: string; children: ReactNode; withTooltip?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const btn = (
    <button
      className={`grid place-items-center w-10 h-10 rounded-xl border border-line text-muted hover:text-primary hover:border-[color-mix(in_srgb,var(--primary)_40%,transparent)] hover:bg-[var(--primary-soft)] transition-all ${className}`}
      aria-label={label}
      {...rest}
    >
      {children}
    </button>
  );
  return withTooltip ? <Tooltip label={label}>{btn}</Tooltip> : btn;
}
