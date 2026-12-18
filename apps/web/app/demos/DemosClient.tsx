"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MonitorPlay, PlayCircle, Cog } from "lucide-react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { RentProject } from "@/lib/types";
import Reveal from "@/components/Reveal";
import Badge from "@/components/ui/Badge";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { RentIcon, accentFor } from "@/components/ui/icons";

export default function DemosClient() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        setProjects(d.projects);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh" && String(ev.topic) === "projects") load();
    });
    return () => off();
  }, []);

  if (loading) {
    return (
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (loadError && projects.length === 0) {
    return (
      <div className="mt-10">
        <ErrorState onRetry={() => { setLoading(true); load(); }} />
      </div>
    );
  }

  const ready = projects.filter((p) => p.active && p.demo_url);
  const pending = projects.filter((p) => p.active && !p.demo_url);

  return (
    <div className="mt-10 space-y-10">
      {ready.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ready.map((p, idx) => {
            const [c1, c2] = accentFor(p.id);
            return (
              <Reveal key={p.id} delay={idx * 70}>
                <Link href={`/demos/${p.id}`} className="group card card-hover overflow-hidden block h-full">
                  <div
                    className="relative h-36 grid place-items-center"
                    style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 15%, transparent), color-mix(in srgb, ${c2} 10%, transparent)), var(--elevated)` }}
                    aria-hidden
                  >
                    <div className="absolute inset-0 grid-bg opacity-60" />
                    <span
                      className="relative grid place-items-center w-14 h-14 rounded-2xl border transition-transform duration-500 group-hover:scale-110"
                      style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 18%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`, color: c1 }}
                    >
                      <RentIcon icon={p.icon} size={26} />
                    </span>
                    <div className="absolute top-3 end-3">
                      <Badge tone="success" dot>نسخة حية</Badge>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-extrabold text-content group-hover:text-primary transition-colors">{p.name}</h3>
                    <p className="mt-2 text-[12.5px] text-muted leading-6 line-clamp-2">{p.description}</p>
                    <span className="btn btn-secondary btn-sm w-full mt-4">
                      <PlayCircle size={15} />
                      افتح صفحة التجربة
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      )}

      {pending.length > 0 && (
        <div>
          <h2 className="font-extrabold text-content text-[15px] mb-4 flex items-center gap-2">
            <Cog size={16} className="text-muted" />
            نسخ قيد التجهيز
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((p) => (
              <div key={p.id} className="card p-5 flex items-center gap-3.5 opacity-80">
                <span className="grid place-items-center w-11 h-11 rounded-2xl bg-elevated border border-line text-muted shrink-0">
                  <RentIcon icon={p.icon} size={20} />
                </span>
                <div className="min-w-0 grow">
                  <div className="font-bold text-content text-[14px] truncate">{p.name}</div>
                  <div className="text-[11.5px] text-faint mt-0.5">النسخة التجريبية قيد التجهيز — اطلب معاينة خاصة من التسويق</div>
                </div>
                <Link href="/marketing" className="btn btn-ghost btn-sm shrink-0">معاينة</Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {!ready.length && !pending.length && (
        <div className="card grid place-items-center text-center py-14">
          <MonitorPlay size={26} className="text-muted mb-3" />
          <h3 className="font-extrabold text-content">لا توجد أنظمة متاحة حالياً</h3>
        </div>
      )}
    </div>
  );
}
