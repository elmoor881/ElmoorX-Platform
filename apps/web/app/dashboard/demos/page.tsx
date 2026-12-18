"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FlaskConical, MonitorPlay, PlayCircle } from "lucide-react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Rental, RentProject } from "@/lib/types";
import { EmptyState, LoadingState } from "@/components/ui/States";
import Badge from "@/components/ui/Badge";
import { RentIcon, accentFor } from "@/components/ui/icons";

export default function DashboardDemosPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api<{ rentals: Rental[] }>("/api/rentals"),
      api<{ projects: RentProject[] }>("/api/rentals/projects"),
    ])
      .then(([r, p]) => {
        setRentals(r.rentals);
        setProjects(p.projects);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) {
        Promise.all([api<{ rentals: Rental[] }>("/api/rentals"), api<{ projects: RentProject[] }>("/api/rentals/projects")])
          .then(([r, p]) => {
            setRentals(r.rentals);
            setProjects(p.projects);
          })
          .catch(() => {});
      }
    });
    return () => off();
  }, []);

  if (loading) return <LoadingState />;

  // rented projects of this user → demo availability from real project data
  const mine = rentals
    .filter((r) => ["active", "pending"].includes(r.status))
    .map((r) => ({ rental: r, project: projects.find((p) => p.id === r.project_id) || null }));

  return (
    <div className="space-y-6 max-w-5xl">
      <p className="text-[13px] text-muted">
        النسخ التجريبية للأنظمة المستأجرة أو المؤجّرة لديك — تُفتح بجلسة تفاعلية كاملة من صفحة كل نظام.
      </p>

      {mine.length === 0 ? (
        <EmptyState
          icon={<FlaskConical size={22} />}
          title="لا توجد مشاريع مستأجرة بعد"
          hint="عند استئجار أي نظام ستظهر نسخته التجريبية هنا مع حالة التشغيل والجلسة."
          action={
            <Link href="/rent" className="btn btn-primary btn-sm">
              استأجر نظامك الأول
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {mine.map(({ rental, project }) => {
            const [c1, c2] = accentFor(rental.project_id);
            const hasDemo = Boolean(project?.demo_url);
            return (
              <div key={rental.id} className="card card-hover p-5 flex items-center gap-4">
                <span
                  className="grid place-items-center w-12 h-12 rounded-2xl border shrink-0"
                  style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 14%, transparent), color-mix(in srgb, ${c2} 9%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 30%, transparent)`, color: c1 }}
                >
                  <RentIcon icon={project?.icon || "store"} size={22} />
                </span>
                <div className="min-w-0 grow">
                  <h3 className="font-extrabold text-content text-[14.5px] truncate">{rental.project_name}</h3>
                  <div className="mt-1.5">
                    {hasDemo ? (
                      <Badge tone="success" dot>نسخة تجريبية متاحة</Badge>
                    ) : (
                      <Badge tone="warning">قيد التجهيز</Badge>
                    )}
                  </div>
                </div>
                {hasDemo && project && (
                  <Link href={`/demos/${project.id}`} className="btn btn-secondary btn-sm shrink-0">
                    <PlayCircle size={15} />
                    ابدأ التجربة
                  </Link>
                )}
                {!hasDemo && (
                  <span className="grid place-items-center w-9 h-9 rounded-xl border border-line text-faint shrink-0" title="النسخة التجريبية قيد التجهيز">
                    <MonitorPlay size={16} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
