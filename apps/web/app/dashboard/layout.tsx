"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, KeyRound, Wallet, Bell, User, LogOut, Loader2, X, Menu,
  Repeat, FlaskConical, Layers, ReceiptText, Settings, ChevronLeft, ExternalLink,
} from "lucide-react";
import Logo from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { egp, api } from "@/lib/api";
import { realtime, startRealtime, warmApi } from "@/lib/realtime";
import type { AppNotification } from "@/lib/types";

const NAV = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "الطلبات", icon: ShoppingBag },
  { href: "/dashboard/rentals", label: "الاستئجارات", icon: KeyRound },
  { href: "/dashboard/subscriptions", label: "الاشتراكات", icon: Repeat },
  { href: "/dashboard/demos", label: "المشاريع التجريبية", icon: FlaskConical },
  { href: "/dashboard/services", label: "الخدمات", icon: Layers },
  { href: "/dashboard/invoices", label: "الفواتير", icon: ReceiptText },
  { href: "/dashboard/wallet", label: "المحفظة", icon: Wallet },
  { href: "/dashboard/notifications", label: "الإشعارات", icon: Bell },
  { href: "/dashboard/profile", label: "الملف الشخصي", icon: User },
  { href: "/dashboard/settings", label: "إعدادات الحساب", icon: Settings },
];

const GROUP_TITLES: [number, string][] = [
  [0, "الرئيسية"],
  [1, "أعمالك"],
  [8, "الحساب"],
];

interface Toast {
  id: number;
  title: string;
  body?: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [online, setOnline] = useState<number | null>(null);
  const [rtStatus, setRtStatus] = useState("idle");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // auth guard
  useEffect(() => {
    warmApi();
    if (!loading && !user) {
      // preserve the full deep-link (path + query) so ?service= presets survive the login round-trip
      const qs = typeof window !== "undefined" ? window.location.search : "";
      const full = pathname + qs;
      router.replace("/login?next=" + encodeURIComponent(full));
    }
  }, [user, loading, router, pathname]);

  // realtime lifecycle (lazy + auto-reconnect inside lib)
  useEffect(() => {
    startRealtime();
    const offStatus = realtime.onStatus((s) => setRtStatus(s));
    const offPresence = realtime.onEvent((ev) => {
      if (ev.type === "presence") setOnline(Number(ev.online));
    });
    return () => {
      offStatus();
      offPresence();
    };
  }, []);

  // initial unread count + live notification push
  useEffect(() => {
    if (!user) return;
    const load = () =>
      api<{ notifications: AppNotification[] }>("/api/notifications")
        .then((d) => setUnread(d.notifications.filter((n) => !n.read).length))
        .catch(() => {});
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "notification") {
        load();
        const n = ev.notification as { title?: string; body?: string };
        toastId.current += 1;
        const t = { id: toastId.current, title: n.title || "إشعار جديد", body: n.body };
        setToasts((prev) => [...prev.slice(-2), t]);
        setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 6000);
      }
    });
    return () => off();
  }, [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  const currentLabel = NAV.find((n) => n.href === pathname)?.label || "لوحة التحكم";

  return (
    <div className="min-h-screen flex">
      {/* sidebar (right in RTL) */}
      <aside
        className={`fixed lg:sticky top-0 h-screen w-[268px] shrink-0 z-50 bg-surface lg:bg-surface/80 lg:backdrop-blur-2xl lg:backdrop-saturate-150 border-e border-line flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-line">
          <Logo />
          <button className="lg:hidden p-2 rounded-xl hover:bg-white/10 text-muted" onClick={() => setOpen(false)} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <nav className="p-3.5 space-y-0.5 grow overflow-y-auto">
          {NAV.map((item, i) => {
            const active = pathname === item.href;
            const [from, title] = GROUP_TITLES.find(([start]) => start === i) || [null, null];
            const showTitle = from !== null;
            return (
              <div key={item.href}>
                {showTitle && title && (
                  <div className="pt-4 pb-1.5 px-4 text-[10.5px] font-black tracking-wide text-faint uppercase">{title}</div>
                )}
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13.5px] font-bold transition-all ${
                    active
                      ? "text-white shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--primary)_75%,transparent)]"
                      : "text-muted hover:text-content hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]"
                  }`}
                  style={active ? { background: "var(--btn-primary-bg)" } : undefined}
                >
                  {active && <span className="absolute inset-y-2 -start-3.5 w-1 rounded-full bg-gold" aria-hidden />}
                  <item.icon size={17} />
                  {item.label}
                  {item.href === "/dashboard/notifications" && unread > 0 && (
                    <span className="ms-auto chip !px-2 !py-0 !text-[10.5px] !bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_30%,transparent)] tnum">
                      {unread}
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-line space-y-2.5">
          <Link
            href="/dashboard/wallet"
            className="card-elevated p-4 block card-hover !rounded-2xl"
            onClick={() => setOpen(false)}
          >
            <div className="flex items-center gap-2 text-[11.5px] text-muted">
              <Wallet size={13} className="text-primary" />
              رصيد المحفظة
            </div>
            <div className="mt-1.5 text-lg font-black text-gradient tnum">{egp(user.balance_egp)}</div>
            <div className="mt-1 text-[10.5px] text-primary/80 flex items-center gap-1">
              اضغط للشحن والإدارة
              <ChevronLeft size={11} />
            </div>
          </Link>

          <Link href="/" className="btn btn-ghost btn-sm w-full !py-2.5 text-[12.5px]">
            <ExternalLink size={13} />
            العودة للموقع
          </Link>

          <div className="flex items-center gap-2 px-2 text-[11px] text-faint">
            <span
              className={`w-2 h-2 rounded-full ${
                rtStatus === "open" ? "bg-success pulse-dot" : rtStatus === "retrying" ? "bg-warning" : "bg-faint"
              }`}
            />
            {rtStatus === "open" ? "الاتصال اللحظي نشط" : rtStatus === "retrying" ? "جاري إعادة الاتصال..." : "جاهز للاتصال"}
            {online !== null && rtStatus === "open" && <span className="ms-auto tnum">{online} متصل</span>}
          </div>

          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13.5px] font-bold text-danger hover:bg-[var(--danger-soft)] transition-colors"
          >
            <LogOut size={17} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setOpen(false)} />}

      {/* main */}
      <div className="grow min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[var(--header-bg)] backdrop-blur-xl border-b border-line">
          <div className="flex items-center gap-3 px-4 sm:px-7 h-16">
            <button className="lg:hidden p-2.5 rounded-xl border border-line text-content" onClick={() => setOpen(true)} aria-label="القائمة">
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="font-black text-content text-[15px] truncate">أهلاً، {user.name}</h1>
              <p className="text-[11px] text-faint truncate">{currentLabel}</p>
            </div>
            <div className="ms-auto flex items-center gap-2.5">
              <Link href="/dashboard/wallet" className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_30%,transparent)] !bg-[var(--primary-soft)] tnum">
                <Wallet size={13} />
                {egp(user.balance_egp)}
              </Link>
              <Link
                href="/dashboard/notifications"
                className="relative grid place-items-center w-10 h-10 rounded-xl border border-line text-muted hover:text-primary hover:border-[color-mix(in_srgb,var(--primary)_40%,transparent)] transition-colors"
                aria-label="الإشعارات"
              >
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-danger text-[10px] font-black text-white tnum">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="grow p-4 sm:p-6">{children}</main>
      </div>

      {/* realtime toasts — pushed by WS, never polled */}
      <div className="fixed bottom-5 start-5 z-[80] space-y-2.5 w-80 max-w-[90vw]">
        {toasts.map((t) => (
          <div key={t.id} className="glass-strong p-4 border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] animate-toast">
            <div className="flex items-center gap-2 font-extrabold text-content text-[14px]">
              <span className="w-2 h-2 rounded-full bg-primary pulse-dot" />
              {t.title}
            </div>
            {t.body && <p className="mt-1.5 text-[12.5px] text-muted leading-6">{t.body}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
