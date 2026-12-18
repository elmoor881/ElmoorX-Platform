"use client";

import type { ReactNode } from "react";

type Tone = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  default: "",
  primary: "!bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_38%,transparent)]",
  secondary: "!bg-[var(--secondary-soft)] !text-secondary !border-[color-mix(in_srgb,var(--secondary)_38%,transparent)]",
  success: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_38%,transparent)]",
  warning: "!bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_38%,transparent)]",
  danger: "!bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_38%,transparent)]",
};

export default function Badge({
  tone = "default",
  dot = false,
  className = "",
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={`chip ${TONES[tone]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
