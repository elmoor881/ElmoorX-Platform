"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MonitorPlay, PlayCircle, FlaskConical, Globe } from "lucide-react";
import { api, egp } from "@/lib/api";
import type { RentProject } from "@/lib/types";
import Reveal from "@/components/Reveal";
import Badge from "@/components/ui/Badge";
import { accentFor } from "@/components/ui/icons";
import { CardsSkeleton, SectionOffline, SyncLine } from "@/components/ui/SectionConn";

/**
 * Rich idle showcase for the demos section — an animated browser mockup
 * that visualizes what the live demo will look like. Replaces the old
 * near-empty placeholder while keeping the data-driven idle mechanism
 * untouched (shows only when no demo_url is configured server-side).
 */
function DemoIdleShowcase({ pending }: { pending: RentProject[] }) {
  return (
    <div className="relative mx-auto max-w-4xl">
      {/* soft glow behind the browser */}
      <div
        className="absolute -inset-8 rounded-[2.5rem] blur-3xl pointer-events-none animate-glow"
        style={{ background: "linear-gradient(120deg, var(--glow-color-secondary), var(--glow-color-primary))" }}
        aria-hidden
      />

      <div className="relative glass-strong p-1.5">
        {/* browser chrome */}
        <div className="flex items-center gap-2 px-4 py-2.5">
          <span className="w-3 h-3 rounded-full bg-danger/80" />
          <span className="w-3 h-3 rounded-full bg-warning/80" />
          <span className="w-3 h-3 rounded-full bg-success/80" />
          <div className="ms-3 flex-1 flex items-center gap-2 rounded-lg bg-[color-mix(in_srgb,var(--bg)_75%,var(--surface))] border border-line px-3 py-1.5" dir="ltr">
            <Globe size={12} className="text-faint shrink-0" />
            <span className="text-[11px] text-muted font-mono truncate">demo.elmoorx.eg</span>
            <span className="ms-auto chip !text-[9px] !py-0.5 !bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_35%,transparent)]">
              قيد التجهيز
            </span>
          </div>
        </div>

        {/* mock dashboard inside the browser */}
        <div className="rounded-[1.15rem] border border-line overflow-hidden bg-[color-mix(in_srgb,var(--bg)_72%,var(--surface))]">
          <div className="flex min-h-[300px]">
            {/* sidebar */}
            <div className="hidden sm:flex w-44 shrink-0 flex-col gap-2.5 border-e border-line bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] p-4">
              <div className="h-7 w-24 rounded-lg shimmer" />
              <div className="mt-3 space-y-2.5">
                {[92, 76, 84, 68, 58].map((w, i) => (
                  <div key={i} className="h-6 rounded-lg skeleton !rounded-lg" style={{ width: `${w}%` }} />
                ))}
              </div>
              <div className="mt-auto space-y-2.5">
                <div className="h-6 w-3/4 rounded-lg skeleton" />
                <div className="h-6 w-2/3 rounded-lg skeleton" />
              </div>
            </div>

            {/* main panel */}
            <div className="flex-1 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="h-7 w-40 rounded-lg shimmer" />
                <div className="h-8 w-24 rounded-xl skeleton" />
              </div>

              {/* KPI cards */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="rounded-xl border border-line bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] p-3">
                    <div className="h-2.5 w-3/4 rounded skeleton" />
                    <div className="mt-2.5 h-5 w-1/2 rounded shimmer" />
                  </div>
                ))}
              </div>

              {/* animated bar chart — CSS only, reduced-motion safe */}
              <div className="mt-4 rounded-xl border border-line bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] p-4">
                <div className="h-2.5 w-28 rounded skeleton mb-4" />
                <div className="flex items-end gap-2 h-24" dir="ltr">
                  {[38, 62, 48, 76, 56, 88, 70, 94, 64, 82].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-md animate-glow"
                      style={{
                        height: `${h}%`,
                        background: `linear-gradient(180deg, var(--secondary), var(--primary))`,
                        opacity: 0.35 + (i % 5) * 0.14,
                        animationDelay: `${i * 0.22}s`,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* table rows */}
              <div className="mt-4 space-y-2">
                {[100, 88, 72].map((w, i) => (
                  <div key={i} className="h-7 rounded-lg skeleton" style={{ width: `${w}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* systems being prepared */}
      {pending.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-[13px] text-faint">أنظمة قيد تجهيز نسخها التجريبية:</span>
          {pending.map((p) => (
            <span key={p.id} className="chip">{p.name}</span>
          ))}
        </div>
      )}

      <p className="mt-5 text-center text-[13px] text-muted max-w-xl mx-auto leading-7">
        تُدار النسخ التجريبية مركزياً من لوحة الأدمن — بمجرد نشر النسخة تظهر هنا فوراً لكل الزوار عبر الاتصال اللحظي.
      </p>
    </div>
  );
}

/** Demo projects — only systems whose demo_url is actually configured.
 *  Sync lifecycle: skeleton → retryable error → live demos / idle showcase. */
export default function DemoPreview() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [allRentals, setAllRentals] = useState<RentProject[]>([]);
  const [state, setState] = useState<"loading" | "error" | "ok">("loading");

  const load = useCallback(() => {
    setState("loading");
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        setAllRentals(d.projects.filter((p) => p.active));
        setProjects(d.projects.filter((p) => p.active && p.demo_url).slice(0, 3));
        setState("ok");
      })
      .catch(() => setState("error"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section id="demos" className="py-11 sm:py-14 border-y border-line bg-surface/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <Reveal>
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-3">
              <FlaskConical size={13} /> المشاريع التجريبية
            </span>
            <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
              جرّب النظام <span className="text-gradient">قبل أن تستأجر</span>
            </h2>
            <p className="mt-3 text-muted leading-7.5 max-w-xl">
              نسخ تجريبية حية تعمل بنفس واجهات النظام الكامل — جرّبها بنفسك قبل الالتزام بالاستئجار.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <Link href="/demos" className="btn btn-ghost btn-sm whitespace-nowrap">
              كل التجارب
              <ArrowLeft size={14} />
            </Link>
          </Reveal>
        </div>

        {(state === "loading" || state === "error") && (
          <div className="mb-6">
            <SyncLine label="LIVE_DEMOS" />
          </div>
        )}

        {state === "loading" && <CardsSkeleton count={3} />}
        {state === "error" && <SectionOffline label="النسخ التجريبية" onRetry={load} />}

        {state === "ok" && projects.length ? (
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {projects.map((p, idx) => {
              const [c1, c2] = accentFor(p.id);
              return (
                <Reveal key={p.id} delay={idx * 80}>
                  <div className="card card-hover p-5 h-full flex flex-col">
                    <div className="flex items-center justify-between">
                      <span
                        className="grid place-items-center w-10 h-10 rounded-2xl border"
                        style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 14%, transparent), color-mix(in srgb, ${c2} 9%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 30%, transparent)`, color: c1 }}
                      >
                        <MonitorPlay size={20} />
                      </span>
                      <Badge tone="success" dot>نسخة حية</Badge>
                    </div>
                    <h3 className="mt-4 font-extrabold text-content">{p.name}</h3>
                    <p className="mt-2 text-[12.5px] text-muted leading-6 grow line-clamp-2">{p.description}</p>
                    <div className="mt-3 text-[11px] text-faint tnum">الاستئجار من {egp(p.monthly_price_egp)} / شهرياً</div>
                    <Link href={`/demos/${p.id}`} className="btn btn-secondary w-full !py-2.5 mt-3 text-[13px]">
                      <PlayCircle size={15} />
                      ابدأ التجربة الآن
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        ) : state === "ok" ? (
          <div className="mt-8">
            <DemoIdleShowcase pending={allRentals.slice(0, 5)} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
