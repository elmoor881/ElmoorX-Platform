"use client";

import { useEffect, useState } from "react";
import { Loader2, Wifi, WifiOff, ShoppingBag, Banknote } from "lucide-react";
import { api, egp, fmtDateTime, ORDER_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { StatCard } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";

interface Overview {
  stats: {
    total_users: number;
    total_orders: number;
    pending_orders: number;
    active_orders: number;
    completed_orders: number;
    total_rentals: number;
    active_rentals: number;
    revenue_egp: number;
    wallet_total_egp: number;
    new_leads: number;
    open_messages: number;
    active_campaigns: number;
  };
  realtime: { online_users: number; online_guests: number; engine_alive: boolean };
  recent_orders: Array<{ id: string; title: string; service_name: string; price_egp: number; status: string; progress: number; created_at: string; user_name: string }>;
  recent_transactions: Array<{ id: string; amount_egp: number; kind: string; note: string; created_at: string; user_name: string }>;
}

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    api<Overview>("/api/admin/overview")
      .then((d) => {
        // defensive contract check — a malformed payload must degrade to
        // the error state, never crash the whole admin shell.
        if (!d || typeof d !== "object" || !d.stats || !d.realtime) {
          setData(null);
          setLoadError(true);
          return;
        }
        setData(d);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "presence"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  if (loading || !data) {
    return <div className="grid place-items-center py-24"><Loader2 size={30} className="animate-spin text-primary" /></div>;
  }

  if (loadError && !data) {
    return <ErrorState onRetry={() => { setLoading(true); load(); }} />;
  }

  const s = data.stats;
  const rt = data.realtime;
  const engineAlive = Boolean(rt.engine_alive);
  const onlineUsers = Number(rt.online_users) || 0;
  const onlineGuests = Number(rt.online_guests) || 0;

  return (
    <div className="space-y-7 max-w-7xl">
      {/* realtime bar */}
      <div className="card p-5 flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex items-center gap-2.5">
          {engineAlive ? <Wifi size={18} className="text-success" /> : <WifiOff size={18} className="text-danger" />}
          <span className="font-bold text-content text-[14px]">محرك الإشعارات</span>
          <span className={`chip border text-[11px] ${engineAlive ? "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]" : "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_30%,transparent)]"}`}>
            {engineAlive ? "متصل" : "غير متصل"}
          </span>
        </div>
        <div className="tnum text-[13px] text-muted">
          <b className="text-primary">{(onlineUsers + onlineGuests).toLocaleString("en-US")}</b> متصل الآن
          <span className="text-faint"> ({onlineUsers} مستخدم + {onlineGuests} زائر)</span>
        </div>
        <span className="text-[11px] text-faint ms-auto">الأرقام لحظية من محرك WebSocket — بدون أي Polling</span>
      </div>

      {/* stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="إجمالي العملاء" value={s.total_users} hint="حسابات مسجلة" accent="cyan" />
        <StatCard label="إيرادات المنصة" value={egp(s.revenue_egp)} hint="طلبات + استئجارات" accent="emerald" />
        <StatCard label="الطلبات" value={s.total_orders} hint={`${s.pending_orders} بالانتظار · ${s.active_orders} نشط · ${s.completed_orders} مكتمل`} accent="violet" />
        <StatCard label="إيجارات نشطة" value={s.active_rentals} hint={`من إجمالي ${s.total_rentals} عقد`} accent="amber" />
        <StatCard label="أرصدة المحافظ" value={egp(s.wallet_total_egp)} hint="إجمالي المبالغ لدى العملاء" accent="cyan" />
        <StatCard label="عملاء محتملون" value={s.new_leads} hint="من نموذج التسويق" accent="rose" />
        <StatCard label="رسائل الدعم المفتوحة" value={s.open_messages} hint="بحاجة لرد" accent="amber" />
        <StatCard label="حملات نشطة" value={s.active_campaigns} hint="جهاز التسويق" accent="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* recent orders */}
        <div className="lg:col-span-3 card p-6 min-w-0">
          <h2 className="font-black text-content text-[15px] mb-5 flex items-center gap-2">
            <ShoppingBag size={16} className="text-primary" /> آخر الطلبات
          </h2>
          {!(data.recent_orders || []).length ? (
            <p className="text-[13px] text-muted py-8 text-center">لا توجد طلبات بعد</p>
          ) : (
            <div className="space-y-3.5">
              {(data.recent_orders || []).map((o) => {
                const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
                return (
                  <div key={o.id} className="rounded-2xl bg-elevated border border-line p-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="min-w-0">
                        <div className="font-bold text-content text-[14px] truncate">{o.title}</div>
                        <div className="text-[12px] text-faint mt-0.5">{o.user_name} · {o.service_name} · {fmtDateTime(o.created_at)}</div>
                      </div>
                      <div className="text-end shrink-0">
                        <span className={`chip border ${st.cls}`}>{st.label}</span>
                        <div className="text-[12px] text-primary font-black tnum mt-1.5">{egp(o.price_egp)}</div>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 rounded-full bg-elevated overflow-hidden">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--secondary))]" style={{ width: `${o.progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* recent transactions */}
        <div className="lg:col-span-2 card p-6 min-w-0">
          <h2 className="font-black text-content text-[15px] mb-5 flex items-center gap-2">
            <Banknote size={16} className="text-success" /> آخر الحركات المالية
          </h2>
          {!(data.recent_transactions || []).length ? (
            <p className="text-[13px] text-muted py-8 text-center">لا توجد حركات</p>
          ) : (
            <div className="space-y-3">
              {(data.recent_transactions || []).map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-elevated border border-line px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-content truncate">{t.user_name}</div>
                    <div className="text-[11px] text-faint truncate">{t.note || t.kind} · {fmtDateTime(t.created_at)}</div>
                  </div>
                  <span className={`font-black tnum text-[13.5px] shrink-0 ${t.amount_egp >= 0 ? "text-success" : "text-danger"}`} dir="ltr">
                    {t.amount_egp >= 0 ? "+" : "−"}{egp(Math.abs(t.amount_egp))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
