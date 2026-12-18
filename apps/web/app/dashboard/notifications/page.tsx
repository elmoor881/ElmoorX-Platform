"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck, ShoppingBag, KeyRound, Wallet, Info, AlertTriangle, Megaphone } from "lucide-react";
import { api, fmtDateTime } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { AppNotification } from "@/lib/types";
import { EmptyState, LoadingState } from "@/components/ui/States";

const KIND_STYLE: Record<string, { icon: React.ComponentType<{ size?: number | string; className?: string }>; cls: string }> = {
  order: { icon: ShoppingBag, cls: "!bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_25%,transparent)]" },
  rental: { icon: KeyRound, cls: "!bg-[var(--secondary-soft)] !text-secondary !border-[color-mix(in_srgb,var(--secondary)_25%,transparent)]" },
  wallet: { icon: Wallet, cls: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_25%,transparent)]" },
  info: { icon: Info, cls: "!bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_25%,transparent)]" },
  success: { icon: CheckCheck, cls: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_25%,transparent)]" },
  warning: { icon: AlertTriangle, cls: "!bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_25%,transparent)]" },
  system: { icon: Megaphone, cls: "" },
};

export default function NotificationsPage() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api<{ notifications: AppNotification[] }>("/api/notifications")
      .then((d) => setItems(d.notifications))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // push-driven list: new WS events trigger a refetch (no polling)
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const markAll = async () => {
    await api("/api/notifications/read-all", { method: "POST" }).catch(() => {});
    load();
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[13px] text-muted">
          <b className="text-content tnum">{items.filter((n) => !n.read).length}</b> إشعار غير مقروء — تصل لحظياً عبر WebSocket
        </p>
        <button onClick={markAll} className="btn btn-ghost btn-sm">
          <CheckCheck size={15} />
          تحديد الكل كمقروء
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={<Bell size={22} />} title="لا توجد إشعارات بعد" hint="ستصلك هنا كل تحديثات طلباتك واستئجاراتك ومحفظتك لحظياً." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => {
            const st = KIND_STYLE[n.kind] || KIND_STYLE.info;
            return (
              <div
                key={n.id}
                className={`card p-4 flex gap-3.5 items-start ${
                  !n.read ? "!border-[color-mix(in_srgb,var(--primary)_40%,var(--border))] !bg-[color-mix(in_srgb,var(--primary)_5%,var(--surface))]" : ""
                }`}
              >
                <span className={`grid place-items-center w-10 h-10 rounded-2xl border shrink-0 ${st.cls}`}>
                  <st.icon size={17} />
                </span>
                <div className="min-w-0 grow">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-content text-[14px]">{n.title}</h3>
                    {!n.read && (
                      <span className="chip !text-[10px] !py-0.5 !bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_30%,transparent)]">جديد</span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-muted leading-7">{n.body}</p>
                  <p className="mt-1.5 text-[11px] text-faint">{fmtDateTime(n.created_at)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
