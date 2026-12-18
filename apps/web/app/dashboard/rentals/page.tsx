"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { api, egp, fmtDate, RENTAL_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Rental } from "@/lib/types";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/States";
import Badge from "@/components/ui/Badge";
import { RentIcon, accentFor } from "@/components/ui/icons";

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [icons, setIcons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    api<{ rentals: Rental[] }>("/api/rentals")
      .then((d) => {
        setRentals(d.rentals);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  // fetch real project icons so each rental card shows its own system icon
  useEffect(() => {
    api<{ projects: { id: string; icon: string }[] }>("/api/rentals/projects")
      .then((d) => {
        const m: Record<string, string> = {};
        d.projects.forEach((p) => (m[p.id] = p.icon));
        setIcons(m);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  if (loading) return <LoadingState />;
  if (loadError && rentals.length === 0)
    return (
      <div className="max-w-5xl">
        <ErrorState onRetry={() => { setLoading(true); load(); }} />
      </div>
    );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13px] text-muted">
          إجمالي <b className="text-content tnum">{rentals.length}</b> عقد إيجار — الإشعارات اللحظية تصلك فور أي تحديث على عقودك.
        </p>
        <Link href="/rent" className="btn btn-primary btn-sm">
          <KeyRound size={15} />
          استأجر نظاماً جديداً
        </Link>
      </div>

      {rentals.length === 0 ? (
        <EmptyState
          icon={<KeyRound size={22} />}
          title="لا توجد استئجارات بعد"
          hint="تصفح سوق الأنظمة الجاهزة وابدأ ربحك من أول يوم — بتأمين مسترد بالكامل."
          action={
            <Link href="/rent" className="btn btn-primary btn-sm">
              تصفح السوق
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rentals.map((r) => {
            const st = RENTAL_STATUS[r.status] || RENTAL_STATUS.pending;
            const [c1, c2] = accentFor(r.project_id);
            return (
              <div key={r.id} className="card card-hover p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="grid place-items-center w-11 h-11 rounded-2xl border shrink-0"
                      style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 14%, transparent), color-mix(in srgb, ${c2} 9%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 30%, transparent)`, color: c1 }}
                    >
                      <RentIcon icon={icons[r.project_id] || "store"} size={20} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-content text-[14.5px] truncate">{r.project_name}</h3>
                      <p className="text-[12px] text-faint">{r.months} {r.months === 1 ? "شهر" : "أشهر"} · {egp(r.monthly_price_egp)}/شهر</p>
                    </div>
                  </div>
                  <Badge tone={r.status === "active" ? "success" : r.status === "pending" ? "warning" : r.status === "cancelled" ? "danger" : "default"}>
                    {st.label}
                  </Badge>
                </div>

                <div className="mt-4 rounded-2xl bg-elevated border border-line px-4 py-3 text-[12.5px] space-y-1.5">
                  <div className="flex justify-between text-muted">
                    <span>التأمين المسترد</span>
                    <span className="tnum">{egp(r.deposit_egp)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>إجمالي المدفوع</span>
                    <b className="text-gradient tnum">{egp(r.total_egp)}</b>
                  </div>
                  {r.starts_at && (
                    <div className="flex justify-between text-faint">
                      <span>فترة العقد</span>
                      <span className="tnum">{fmtDate(r.starts_at)} → {fmtDate(r.ends_at)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
