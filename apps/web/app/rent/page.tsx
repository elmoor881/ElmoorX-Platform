"use client";

import { useEffect, useState } from "react";
import { KeyRound, Store, CalendarClock, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { api } from "@/lib/api";
import type { RentProject } from "@/lib/types";
import ProjectCard from "@/components/ui/ProjectCard";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";

export default function RentPage() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        setProjects(d.projects);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [tick]);

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-4">
              <KeyRound size={13} /> سوق تأجير الأنظمة
            </span>
            <h1 className="text-4xl font-black text-content leading-[1.35]">
              أنظمة جاهزة <span className="text-gradient">تُستأجر شهرياً</span>
            </h1>
            <p className="mt-4 text-muted leading-8">
              لماذا تنتظر 3 أشهر لبناء نظام؟ اختر نظاماً جاهزاً، استأجره الآن، وفعّله باسم علامتك التجارية —
              التأمين مسترد بالكامل عند إنهاء العقد.
            </p>
          </div>

          {loading ? (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : loadError && projects.length === 0 ? (
            <div className="mt-12">
              <ErrorState onRetry={() => { setLoading(true); setTick((t) => t + 1); }} />
            </div>
          ) : projects.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, idx) => (
                <Reveal key={p.id} delay={idx * 60}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-12">
              <EmptyState
                icon={<Store size={22} />}
                title="لا توجد أنظمة متاحة حالياً"
                hint="يعمل فريقنا على إضافة أنظمة جديدة — تابع الصفحة أو تواصل معنا لبناء نظام مخصص لك."
              />
            </div>
          )}

          {/* how rental works — same facts as before */}
          <Reveal className="mt-16">
            <div className="glass-strong p-7 sm:p-9">
              <h2 className="text-xl font-black text-content mb-6 flex items-center gap-2.5">
                <CalendarClock size={20} className="text-primary" />
                كيف يعمل الاستئجار؟
              </h2>
              <div className="grid sm:grid-cols-3 gap-5">
                {[
                  { icon: <Store size={18} className="text-primary" />, t: "1. اختر نظامك", d: "استعرض الأنظمة المتاحة وافتح صفحة التفاصيل لتعرف التقنيات والأسعار." },
                  { icon: <CalendarClock size={18} className="text-primary" />, t: "2. حدد المدة وادفع", d: "مدة من شهر إلى سنة — الدفع من محفظة المنصة مع تأمين مسترد بالكامل." },
                  { icon: <ShieldCheck size={18} className="text-success" />, t: "3. استلم وفعّل", d: "تصلك بيانات الدخول التجريبية فور التفعيل مع إشعار لحظي ودعم فني متواصل." },
                ].map((s) => (
                  <div key={s.t} className="card p-5">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--primary-soft)] border border-[color-mix(in_srgb,var(--primary)_25%,transparent)]">
                      {s.icon}
                    </span>
                    <h3 className="mt-3.5 font-extrabold text-content text-[14.5px]">{s.t}</h3>
                    <p className="mt-1.5 text-[12.5px] text-muted leading-6">{s.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
