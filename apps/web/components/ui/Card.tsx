"use client";

import type { ReactNode } from "react";

export default function Card({
  elevated = false,
  hover = false,
  className = "",
  children,
}: {
  elevated?: boolean;
  hover?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`${elevated ? "card-elevated" : "card"} ${hover ? "card-hover" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] shrink-0">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="font-extrabold text-content text-[15px] truncate">{title}</h3>
          {subtitle && <p className="text-[12px] text-muted mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`px-5 pb-5 ${className}`}>{children}</div>;
}
