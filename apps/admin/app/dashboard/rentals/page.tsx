"use client";

import { useEffect, useState } from "react";
import { Loader2, Play, XCircle, CheckCircle2 } from "lucide-react";
import { api, egp, fmtDate, RENTAL_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { Rental } from "@/lib/types";

export default function AdminRentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    api<{ rentals: Rental[] }>("/api/admin/rentals")
      .then((d) => {
        setRentals(d.rentals);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const act = async (id: string, status: string, label: string) => {
    try {
      await api(`/api/admin/rentals/${id}`, { method: "POST", body: { status } });
      setMsg({ ok: true, text: `تم ${label} العقد وإشعار العميل لحظياً` });
      load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  if (loading) {
    return <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  if (loadError) {
    return <div className="max-w-7xl"><ErrorState onRetry={() => { setLoading(true); load(); }} /></div>;
  }

  return (
    <div className="space-y-5 max-w-7xl">
      {rentals.length === 0 ? (
        <div className="card p-10 text-center text-muted text-[14px]">لا توجد عقود إيجار بعد</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="text-muted border-b border-line text-[12.5px]">
                <th className="text-start px-5 py-3.5 font-bold">النظام</th>
                <th className="text-start px-3 py-3.5 font-bold">المدة</th>
                <th className="text-start px-3 py-3.5 font-bold">الإجمالي</th>
                <th className="text-start px-3 py-3.5 font-bold">الحالة</th>
                <th className="text-start px-3 py-3.5 font-bold">فترة العقد</th>
                <th className="text-start px-5 py-3.5 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => {
                const st = RENTAL_STATUS[r.status] || RENTAL_STATUS.pending;
                return (
                  <tr key={r.id} className="border-b border-line hover:bg-elevated transition-colors">
                    <td className="px-5 py-3.5 font-bold text-content">{r.project_name}</td>
                    <td className="px-3 py-3.5 text-muted tnum">{r.months} شهر × {egp(r.monthly_price_egp)}</td>
                    <td className="px-3 py-3.5 font-black text-primary tnum">{egp(r.total_egp)}</td>
                    <td className="px-3 py-3.5"><span className={`chip border text-[11px] ${st.cls}`}>{st.label}</span></td>
                    <td className="px-3 py-3.5 text-muted text-[12px] tnum">
                      {r.starts_at ? `${fmtDate(r.starts_at)} → ${fmtDate(r.ends_at)}` : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1.5">
                        {r.status !== "active" && r.status !== "ended" && (
                          <button onClick={() => act(r.id, "active", "تفعيل")} className="p-2 rounded-lg bg-[var(--success-soft)] text-success border border-[color-mix(in_srgb,var(--success)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--success)_22%,transparent)]" title="تفعيل" aria-label={`تفعيل عقد ${r.project_name}`}>
                            <Play size={14} />
                          </button>
                        )}
                        {r.status !== "ended" && r.status === "active" && (
                          <button onClick={() => act(r.id, "ended", "إنهاء")} className="p-2 rounded-lg bg-[var(--warning-soft)] text-warning border border-[color-mix(in_srgb,var(--warning)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--warning)_22%,transparent)]" title="إنهاء" aria-label={`إنهاء عقد ${r.project_name}`}>
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                        {r.status !== "cancelled" && (
                          <button onClick={() => act(r.id, "cancelled", "إلغاء واسترجاع")} className="p-2 rounded-lg bg-[var(--danger-soft)] text-danger border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--danger)_22%,transparent)]" title="إلغاء + استرجاع" aria-label={`إلغاء عقد ${r.project_name}`}>
                            <XCircle size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <AdminToast msg={msg} />
    </div>
  );
}
