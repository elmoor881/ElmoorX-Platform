"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { api } from "@/lib/api";
import type { RentProject } from "@/lib/types";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ui/ProjectCard";
import { CardsSkeleton, SectionOffline, SyncLine } from "@/components/ui/SectionConn";

/** Rent marketplace preview — sync lifecycle: skeleton → retry → cards. */
export default function RentPreview() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [state, setState] = useState<"loading" | "error" | "ok">("loading");

  const load = useCallback(() => {
    setState("loading");
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        setProjects(d.projects.slice(0, 3));
        setState("ok");
      })
      .catch(() => setState("error"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section id="rent" className="relative py-14 sm:py-16 border-y border-line bg-surface/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <Reveal>
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-3">
              <KeyRound size={13} /> سوق الإيجار
            </span>
            <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
              استأجر نظاماً جاهزاً <span className="text-gradient">واربح من أول يوم</span>
            </h2>
            <p className="mt-3 text-muted leading-7.5 max-w-2xl">
              أنظمة كاملة (مطاعم، عيادات، متاجر، صالات رياضية…) تُستأجر شهرياً بدل بنائها من الصفر — مع تأمين مسترد
              وعقود واضحة وبيانات دخول تجريبية فور التفعيل.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <Link href="/rent" className="btn btn-ghost !px-5 whitespace-nowrap">
              كل الأنظمة المتاحة
              <ArrowLeft size={15} />
            </Link>
          </Reveal>
        </div>

        {(state === "loading" || state === "error") && (
          <div className="mb-6">
            <SyncLine label="RENT_MARKET" />
          </div>
        )}

        {state === "loading" && <CardsSkeleton count={3} />}
        {state === "error" && <SectionOffline label="أنظمة الإيجار" onRetry={load} />}

        {state === "ok" && projects.length > 0 && (
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {projects.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 80}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
