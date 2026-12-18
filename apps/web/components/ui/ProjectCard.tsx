"use client";

import Link from "next/link";
import { ArrowLeft, MonitorPlay, ShieldCheck, CalendarDays } from "lucide-react";
import type { RentProject } from "@/lib/types";
import { egp } from "@/lib/api";
import Badge from "@/components/ui/Badge";
import { RentIcon, accentFor } from "@/components/ui/icons";

export default function ProjectCard({ project, delay = 0 }: { project: RentProject; delay?: number }) {
  const [c1, c2] = accentFor(project.id);
  const techs = project.tech.split("+").map((t) => t.trim()).filter(Boolean);
  const hasDemo = Boolean(project.demo_url);

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block card card-hover overflow-hidden h-full focus-visible:outline-2 focus-visible:outline-primary"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* cover */}
      <div
        className="relative h-36 overflow-hidden grid place-items-center"
        style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 15%, transparent), color-mix(in srgb, ${c2} 10%, transparent)), var(--elevated)` }}
        aria-hidden
      >
        <div className="absolute inset-0 grid-bg opacity-60" />
        <span
          className="relative grid place-items-center w-16 h-16 rounded-2xl border transition-transform duration-500 group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 18%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`,
            borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`,
            color: c1,
            boxShadow: `0 12px 32px -12px color-mix(in srgb, ${c1} 40%, transparent)`,
          }}
        >
          <RentIcon icon={project.icon} size={28} />
        </span>
        <div className="absolute top-3 start-3 flex gap-2">
          <Badge tone="primary">{project.category}</Badge>
        </div>
        <div className="absolute top-3 end-3">
          {project.active ? (
            <Badge tone="success" dot>متاح</Badge>
          ) : (
            <Badge tone="warning">موقوف مؤقتاً</Badge>
          )}
        </div>
      </div>

      {/* body */}
      <div className="p-4 flex flex-col grow">
        <h3 className="font-extrabold text-content text-[15px] group-hover:text-primary transition-colors">
          {project.name}
        </h3>
        <p className="mt-1.5 text-[12.5px] text-muted leading-6 grow line-clamp-2">{project.description}</p>

        <div className="mt-2.5 flex flex-wrap gap-1.5" dir="ltr">
          {techs.map((t) => (
            <span key={t} className="chip !text-[10.5px] font-mono">{t}</span>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-line flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-gradient tnum">{egp(project.monthly_price_egp)}</span>
              <span className="text-[11px] text-muted">/ شهرياً</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-[10.5px] text-faint">
              <ShieldCheck size={12} className="text-success" />
              تأمين مسترد {egp(project.deposit_egp)}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {hasDemo && (
              <span
                className="grid place-items-center w-9 h-9 rounded-xl border border-line text-secondary hover:bg-[var(--secondary-soft)] transition-colors"
                title="تجربة النسخة التجريبية"
              >
                <MonitorPlay size={16} />
              </span>
            )}
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] transition-transform group-hover:-translate-x-1">
              <ArrowLeft size={16} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Compact rental-plan row used on project details. */
export function RentPlanRow({ project, months }: { project: RentProject; months: number }) {
  const total = project.monthly_price_egp * months + project.deposit_egp;
  return (
    <div className="flex items-center justify-between px-4 py-3 text-[13px] text-muted">
      <span className="flex items-center gap-2">
        <CalendarDays size={14} className="text-primary" />
        {months} {months === 1 ? "شهر" : "أشهر"} × {egp(project.monthly_price_egp)}
      </span>
      <b className="text-content tnum">{egp(total)}</b>
    </div>
  );
}
