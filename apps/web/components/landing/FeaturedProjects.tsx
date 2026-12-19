"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Crown } from "lucide-react";
import { api, egp } from "@/lib/api";
import type { RentProject } from "@/lib/types";
import Reveal from "@/components/Reveal";
import { RentIcon, accentFor } from "@/components/ui/icons";
import Badge from "@/components/ui/Badge";
import { RowsSkeleton, SectionOffline, SyncLine } from "@/components/ui/SectionConn";

/** Featured projects — the 3 most premium rentable systems (real data).
 *  Full sync lifecycle: skeleton → retryable connection error → content. */
export default function FeaturedProjects() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [state, setState] = useState<"loading" | "error" | "ok">("loading");

  const load = useCallback(() => {
    setState("loading");
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        const active = d.projects.filter((p) => p.active);
        const featured = [...active].sort((a, b) => b.deposit_egp - a.deposit_egp).slice(0, 3);
        setProjects(featured);
        setState("ok");
      })
      .catch(() => setState("error"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state === "ok" && !projects.length) return null;

  return (
    <section id="featured" className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <Reveal>
            <span className="chip !text-warning !border-[color-mix(in_srgb,var(--warning)_35%,transparent)] !bg-[var(--warning-soft)] mb-3">
              <Crown size={13} /> المشاريع المميزة
            </span>
            <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
              أنظمتنا الأكثر <span className="text-gradient">اكتمالاً وجاهزية</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <Link href="/projects" className="btn btn-ghost btn-sm whitespace-nowrap">
              كل المشاريع
              <ArrowLeft size={14} />
            </Link>
          </Reveal>
        </div>

        {(state === "loading" || state === "error") && (
          <div className="mb-6">
            <SyncLine label="FEATURED_SYSTEMS" />
          </div>
        )}

        {state === "loading" && <RowsSkeleton count={3} />}
        {state === "error" && <SectionOffline label="المشاريع المميزة" onRetry={load} />}

        {state === "ok" && (
          <div className="mt-7 space-y-4">
            {projects.map((p, idx) => {
            const [c1, c2] = accentFor(p.id);
            const techs = p.tech.split("+").map((t) => t.trim()).filter(Boolean);
            return (
              <Reveal key={p.id} delay={idx * 80}>
                <Link
                  href={`/projects/${p.id}`}
                  className="group card card-hover p-0 overflow-hidden grid md:grid-cols-[220px_1fr] focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <div
                    className="relative hidden md:grid place-items-center min-h-[130px]"
                    style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 15%, transparent), color-mix(in srgb, ${c2} 9%, transparent)), var(--elevated)` }}
                    aria-hidden
                  >
                    <div className="absolute inset-0 grid-bg opacity-50" />
                    <span
                      className="relative grid place-items-center w-16 h-16 rounded-2xl border transition-transform duration-500 group-hover:scale-110"
                      style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 19%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`, color: c1 }}
                    >
                      <RentIcon icon={p.icon} size={30} />
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[16px] font-black text-content group-hover:text-primary transition-colors">{p.name}</h3>
                      <Badge tone="primary">{p.category}</Badge>
                      {p.active && <Badge tone="success" dot>متاح الآن</Badge>}
                    </div>
                    <p className="mt-2 text-[13px] text-muted leading-7">{p.description}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5" dir="ltr">
                        {techs.map((t) => (
                          <span key={t} className="chip !text-[10.5px] font-mono">{t}</span>
                        ))}
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-gradient tnum">{egp(p.monthly_price_egp)}</span>
                        <span className="text-[11px] text-faint">/ شهرياً</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
          </div>
        )}
      </div>
    </section>
  );
}
