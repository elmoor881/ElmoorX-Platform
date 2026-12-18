"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { api, egp, fmtDateTime, ORDER_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { Order } from "@/lib/types";

const STATUSES = ["pending", "in_progress", "review", "completed", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<Order | null>(null);
  const [status, setStatus] = useState("pending");
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const filterRef = useRef("");

  const load = (f?: string) => {
    const cur = f ?? filterRef.current;
    return api<{ orders: Order[] }>(`/api/admin/orders${cur ? `?status=${cur}` : ""}`)
      .then((d) => {
        setOrders(d.orders);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const openEdit = (o: Order) => {
    setEditing(o);
    setStatus(o.status);
    setProgress(o.progress);
    setNotes(o.notes);
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      await api(`/api/admin/orders/${editing.id}`, { method: "POST", body: { status, progress, notes } });
      setMsg({ ok: true, text: "تم تحديث الطلب وإشعار العميل لحظياً" });
      setEditing(null);
      load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex gap-2 flex-wrap">
        {[["", "الكل"], ["pending", "قيد المراجعة"], ["in_progress", "جاري التنفيذ"], ["review", "تحت المراجعة"], ["completed", "مكتمل"], ["cancelled", "ملغي"]].map(([k, label]) => (
          <button
            key={k}
            onClick={() => {
              setFilter(k);
              filterRef.current = k;
              load(k);
            }}
            className={`chip !py-2 !px-4 border transition-all ${
              filter === k ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_40%,transparent)]" : "bg-elevated text-muted border-line hover:border-line-strong"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
      ) : loadError ? (
        <ErrorState onRetry={() => { setLoading(true); load(); }} />
      ) : orders.length === 0 ? (
        <div className="card p-10 text-center text-muted text-[14px]">لا توجد طلبات في هذا التصنيف</div>
      ) : (
        <div className="space-y-3.5">
          {orders.map((o) => {
            const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
            return (
              <div key={o.id} className="card p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-content text-[14.5px]">{o.title}</h3>
                    <p className="text-[12px] text-faint mt-1">{o.service_name} · {fmtDateTime(o.created_at)}</p>
                    {o.details && <p className="mt-2 text-[13px] text-muted leading-7 line-clamp-2">{o.details}</p>}
                  </div>
                  <div className="text-end shrink-0 flex items-center gap-3">
                    <div>
                      <span className={`chip border ${st.cls}`}>{st.label}</span>
                      <div className="text-[12px] text-primary font-black tnum mt-1.5">{egp(o.price_egp)}</div>
                    </div>
                    <button onClick={() => openEdit(o)} className="btn btn-primary !py-2 !px-3.5 text-[12px]">إدارة</button>
                  </div>
                </div>
                <div className="mt-3.5 flex items-center gap-3">
                  <div className="h-2 grow rounded-full bg-elevated overflow-hidden">
                    <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--secondary))]" style={{ width: `${o.progress}%` }} />
                  </div>
                  <span className="text-[12px] font-black text-primary tnum w-10">{o.progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* edit modal */}
      {editing && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setEditing(null)}>
          <div className="glass-strong w-full max-w-md p-7 space-y-4 relative" role="dialog" aria-modal="true" aria-label="إدارة الطلب" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setEditing(null)} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-elevated text-muted" aria-label="إغلاق"><X size={18} /></button>
            <h3 className="text-lg font-black text-content">إدارة الطلب: {editing.title}</h3>

            <div className="space-y-1.5">
              <label className="text-[13px] font-bold text-muted">الحالة</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-elevated">{ORDER_STATUS[s].label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-bold text-muted">نسبة الإنجاز: <span className="tnum text-primary">{progress}%</span></label>
              <input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(parseInt(e.target.value))} className="w-full accent-primary" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-bold text-muted">ملاحظة للعميل (تظهر في طلبه)</label>
              <textarea rows={3} className="input resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="مثال: بانتظار صور المنتجات من العميل" />
            </div>

            <p className="text-[11.5px] text-faint">عند الاختيار «ملغي» يُسترجع مبلغ الطلب تلقائياً لمحفظة العميل.</p>

            <button onClick={save} disabled={busy} className="btn btn-primary w-full !py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              حفظ وإشعار العميل
            </button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
