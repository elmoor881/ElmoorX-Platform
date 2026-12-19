"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wallet, ShoppingBag, KeyRound, Bell, ArrowLeft, FlaskConical, Layers } from "lucide-react";
import { api, egp, fmtDateTime, ORDER_STATUS, TX_KIND } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Order, Rental, Tx, AppNotification } from "@/lib/types";
import { ErrorState } from "@/components/ui/States";
import TechSpinner from "@/components/ui/TechSpinner";

export default function DashboardHome() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [notifs, setNotifs] = useState<AppNotification[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () => {
    Promise.all([
      api<{ orders: Order[] }>("/api/orders"),
      api<{ rentals: Rental[] }>("/api/rentals"),
      api<{ balance_egp: number; transactions: Tx[] }>("/api/wallet"),
      api<{ notifications: AppNotification[] }>("/api/notifications"),
    ])
      .then(([o, r, w, n]) => {
        setOrders(o.orders);
        setRentals(r.rentals);
        setTxs(w.transactions.slice(0, 5));
        setBalance(w.balance_egp);
        setNotifs(n.notifications);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // event-driven refresh only (no polling)
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const activeOrders = orders.filter((o) => ["pending", "in_progress", "review"].includes(o.status));
  const activeRentals = rentals.filter((r) => r.status === "active");
  const unread = notifs.filter((n) => !n.read).length;

  const cards = [
    { label: "رصيد المحفظة", value: balance === null ? "…" : egp(balance), icon: Wallet, href: "/dashboard/wallet" },
    { label: "طلبات نشطة", value: `${activeOrders.length} / ${orders.length}`, icon: ShoppingBag, href: "/dashboard/orders" },
    { label: "اشتراكات نشطة", value: `${activeRentals.length} / ${rentals.length}`, icon: KeyRound, href: "/dashboard/subscriptions" },
    { label: "إشعارات جديدة", value: String(unread), icon: Bell, href: "/dashboard/notifications" },
  ];

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <TechSpinner size={34} />
      </div>
    );
  }

  if (loadError && orders.length === 0 && balance === null) {
    return (
      <div className="max-w-5xl">
        <ErrorState onRetry={() => { setLoading(true); load(); }} />
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-6xl">
      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card card-hover p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] text-muted font-bold">{c.label}</span>
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_22%,transparent)]">
                <c.icon size={16} />
              </span>
            </div>
            <div className="mt-2.5 text-[22px] font-black text-content tnum">{c.value}</div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* orders progress — min-w-0 lets the card shrink on phones (grid
            items otherwise refuse to go below their min-content width and
            spill horizontally past the viewport) */}
        <div className="lg:col-span-3 card p-6 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-content text-[15px]">آخر طلباتك</h2>
            <Link href="/dashboard/orders" className="text-[12px] text-primary font-bold flex items-center gap-1 hover:underline">
              كل الطلبات <ArrowLeft size={13} />
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-[13px] text-muted">لا توجد طلبات بعد — ابدأ مشروعك الأول اليوم.</p>
              <Link href="/dashboard/services" className="btn btn-primary btn-sm">اطلب خدمة الآن</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 4).map((o) => {
                const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
                return (
                  <div key={o.id} className="rounded-2xl bg-elevated border border-line p-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="min-w-0">
                        <div className="font-bold text-content text-[14px] truncate">{o.title}</div>
                        <div className="text-[12px] text-faint mt-0.5">{o.service_name} · {fmtDateTime(o.created_at)}</div>
                      </div>
                      <span className={`chip border ${st.cls}`}>{st.label}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 grow rounded-full bg-[color-mix(in_srgb,var(--bg)_60%,var(--elevated))] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${o.progress}%`, background: "linear-gradient(90deg, var(--primary), var(--secondary))" }}
                        />
                      </div>
                      <span className="text-[12px] font-black text-primary tnum w-10">{o.progress}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* recent transactions */}
        <div className="lg:col-span-2 card p-6 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-content text-[15px]">آخر حركات المحفظة</h2>
            <Link href="/dashboard/wallet" className="text-[12px] text-primary font-bold flex items-center gap-1 hover:underline">
              المحفظة <ArrowLeft size={13} />
            </Link>
          </div>
          {txs.length === 0 ? (
            <p className="text-[13px] text-muted py-8 text-center">لا توجد حركات بعد</p>
          ) : (
            <div className="space-y-3">
              {txs.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-elevated border border-line px-3.5 py-3">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-content truncate">{t.note || TX_KIND[t.kind] || t.kind}</div>
                    <div className="text-[11px] text-faint">{fmtDateTime(t.created_at)}</div>
                  </div>
                  <span className={`font-black tnum text-[14px] ${t.amount_egp >= 0 ? "text-success" : "text-danger"}`} dir="ltr">
                    {t.amount_egp >= 0 ? "+" : "−"}{egp(Math.abs(t.amount_egp))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* quick actions */}
      <div className="card p-6">
        <h2 className="font-black text-content text-[15px] mb-4">إجراءات سريعة</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/services" className="btn btn-primary btn-sm">
            <Layers size={14} />
            اطلب خدمة جديدة
          </Link>
          <Link href="/rent" className="btn btn-ghost btn-sm">
            <KeyRound size={14} />
            استأجر نظاماً جاهزاً
          </Link>
          <Link href="/dashboard/demos" className="btn btn-ghost btn-sm">
            <FlaskConical size={14} />
            المشاريع التجريبية
          </Link>
          <Link href="/dashboard/wallet" className="btn btn-ghost btn-sm">
            <Wallet size={14} />
            اشحن المحفظة
          </Link>
        </div>
      </div>
    </div>
  );
}
