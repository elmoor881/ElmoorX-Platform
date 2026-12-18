"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Repeat, CalendarDays, ShieldCheck, ArrowLeft } from "lucide-react";
import { api, egp, fmtDate, RENTAL_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Rental } from "@/lib/types";
import { EmptyState, LoadingState } from "@/components/ui/States";
import Badge from "@/components/ui/Badge";

export default function SubscriptionsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api<{ rentals: Rental[] }>("/api/rentals")
      .then((d) => setRentals(d.rentals))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  if (loading) return <LoadingState />;

  const active = rentals.filter((r) => r.status === "active");
  const others = rentals.filter((r) => r.status !== "active");
  const monthlyTotal = active.reduce((s, r) => s + r.monthly_price_egp, 0);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">اشتراكات نشطة</div>
          <div className="mt-2 text-2xl font-black text-content tnum">{active.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">الالتزام الشهري الحالي</div>
          <div className="mt-2 text-2xl font-black text-gradient tnum">{egp(monthlyTotal)}</div>
        </div>
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">تأمينات مستردة محتجزة</div>
          <div className="mt-2 text-2xl font-black text-content tnum">{egp(active.reduce((s, r) => s + r.deposit_egp, 0))}</div>
        </div>
      </div>

      {rentals.length === 0 ? (
        <EmptyState
          icon={<Repeat size={22} />}
          title="لا توجد اشتراكات بعد"
          hint="استئجار الأنظمة يعمل باشتراك شهري — اختر نظاماً جاهزاً وابدأ من اليوم."
          action={
            <Link href="/rent" className="btn btn-primary btn-sm">
              تصفح الأنظمة
            </Link>
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-elmoorx">
            <thead>
              <tr>
                <th>النظام</th>
                <th>الحالة</th>
                <th>المدة</th>
                <th>القسط الشهري</th>
                <th>الدورة الحالية</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {[...active, ...others].map((r) => {
                const st = RENTAL_STATUS[r.status] || RENTAL_STATUS.pending;
                return (
                  <tr key={r.id}>
                    <td>
                      <span className="font-bold text-content">{r.project_name}</span>
                      <span className="block text-[11px] text-faint mt-0.5 tnum">عقد {r.id.slice(0, 8)}</span>
                    </td>
                    <td>
                      <Badge tone={r.status === "active" ? "success" : r.status === "pending" ? "warning" : r.status === "cancelled" ? "danger" : "default"}>
                        {st.label}
                      </Badge>
                    </td>
                    <td className="tnum">{r.months} {r.months === 1 ? "شهر" : "أشهر"}</td>
                    <td className="tnum font-bold text-content">{egp(r.monthly_price_egp)}</td>
                    <td className="tnum">
                      {r.starts_at ? (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={13} className="text-primary" />
                          {fmtDate(r.starts_at)} → {fmtDate(r.ends_at)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <Link href="/dashboard/rentals" className="text-primary hover:underline text-[12px] font-bold flex items-center gap-1">
                        التفاصيل <ArrowLeft size={12} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[12px] text-faint flex items-center gap-2">
        <ShieldCheck size={14} className="text-success" />
        التأمين المسترد يُعاد بالكامل إلى محفظتك عند إنهاء العقد دون مخالفات.
      </p>
    </div>
  );
}
