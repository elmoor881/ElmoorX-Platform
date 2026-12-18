"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, ShoppingBag, KeyRound, Tags, Store, Megaphone, BellRing,
  CloudCog, Settings, LogOut, Loader2, Menu, X, Activity,
  Wallet, Gauge, Monitor, Moon, Sun,
} from "lucide-react";
import { useAdmin } from "@/lib/auth";
import { realtime, startRealtime } from "@/lib/realtime";
import { useTheme, type ThemeMode } from "@/lib/theme";
import { Badge, StatCard as UiStatCard } from "@/components/ui";
import EmblemX from "@/components/EmblemX";

const NAV = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/users", label: "المستخدمون", icon: Users },
  { href: "/dashboard/orders", label: "الطلبات", icon: ShoppingBag },
  { href: "/dashboard/rentals", label: "الإيجارات", icon: KeyRound },
  { href: "/dashboard/services", label: "الخدمات والأسعار", icon: Tags },
  { href: "/dashboard/rent-projects", label: "المشاريع والتجارب", icon: Store },
  { href: "/dashboard/marketing", label: "التسويق والعملاء", icon: Megaphone },
  { href: "/dashboard/payments", label: "المدفوعات", icon: Wallet },
  { href: "/dashboard/notifications", label: "بث الإشعارات", icon: BellRing },
  { href: "/dashboard/render", label: "تحكم Render", icon: CloudCog },
  { href: "/dashboard/monitoring", label: "مراقبة النظام", icon: Gauge },
  { href: "/dashboard/settings", label: "إعدادات الموقع", icon: Settings },
];

const GROUPS: [number, string][] = [
  [0, "المنصة"],
  [1, "الإدارة"],
  [9, "النظام"],
];

function ThemeBtn() {
  const { mode, setMode } = useTheme();
  const next: ThemeMode = mode === "dark" ? "light" : mode === "light" ? "system" : "dark";
  const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;
  return (
    <button
      onClick={() => setMode(next)}
      className="p-2.5 rounded-xl border border-line text-muted hover:text-primary hover:border-[color-mix(in_srgb,var(--primary)_40%,transparent)] transition-colors"
      title={`الوضع الحالي: ${mode === "dark" ? "داكن" : mode === "light" ? "فاتح" : "تلقائي"}`}
      aria-label="تبديل وضع الألوان"
    >
      <Icon size={16} />
    </button>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [rtStatus, setRtStatus] = useState("idle");
  const [presence, setPresence] = useState<{ users: number; guests: number } | null>(null);

  useEffect(() => {
    startRealtime();
    const offS = realtime.onStatus((s) => setRtStatus(s));
    const offE = realtime.onEvent((ev) => {
      if (ev.type === "presence") {
        setPresence({ users: (ev.users as number) || 0, guests: (ev.guests as number) || 0 });
      }
    });
    return () => {
      offS();
      offE();
    };
  }, []);

  useEffect(() => {
    if (!loading && !user) router.replace("/");
    if (!loading && user && user.role !== "admin") {
      logout();
      router.replace("/");
    }
  }, [user, loading, router, logout]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }


  return (
    <div className="min-h-screen flex">
      <aside
        className={`fixed lg:sticky top-0 h-screen w-[268px] shrink-0 z-50 bg-surface lg:bg-surface/90 backdrop-blur-xl border-e border-line flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-line">
          <div className="flex items-center gap-2.5">
            <EmblemX size={38} />
            <div className="leading-tight">
              <div className="font-display text-[15px] font-bold tracking-tight" dir="ltr">
                <span className="text-silver-gradient">Elmoor</span>
                <span className="text-gold-gradient">X</span>
                <span className="text-content"> Admin</span>
              </div>
              <div className="font-display text-[8.5px] font-bold tracking-[0.22em] text-faint" dir="ltr">
                BUILD <span className="text-gold">•</span> DEPLOY <span className="text-gold">•</span> GROW
              </div>
            </div>
          </div>
          <button className="lg:hidden p-2 rounded-xl hover:bg-white/10 text-muted" onClick={() => setOpen(false)} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <nav className="p-3.5 space-y-0.5 overflow-y-auto grow">
          {NAV.map((item, i) => {
            const active = pathname === item.href;
            const found = GROUPS.find(([start]) => start === i);
            return (
              <div key={item.href}>
                {found && (
                  <div className="pt-4 pb-1.5 px-4 text-[10.5px] font-black tracking-wide text-faint uppercase">{found[1]}</div>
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
                  <item.icon size={16.5} />
                  {item.label}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-line space-y-2.5">
          <div className="flex items-center gap-2 px-2 text-[11px] text-faint">
            <Activity size={13} className={rtStatus === "open" ? "text-success" : "text-faint"} />
            {rtStatus === "open" ? (
              <span className="tnum">مباشر — {presence ? `${presence.users} مستخدم + ${presence.guests} زائر` : "..."}</span>
            ) : (
              <span>جاري إعادة الاتصال...</span>
            )}
          </div>
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-elevated border border-line">
            <span className="text-[12.5px] font-bold text-content truncate">{user.name}</span>
            <button
              onClick={() => {
                logout();
                router.replace("/");
              }}
              className="p-1.5 rounded-lg text-danger hover:bg-[var(--danger-soft)]"
              aria-label="خروج"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="grow min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[var(--header-bg)] backdrop-blur-xl border-b border-line h-16 flex items-center gap-3 px-4 sm:px-7">
          <button className="lg:hidden p-2.5 rounded-xl border border-line text-content" onClick={() => setOpen(true)} aria-label="القائمة">
            <Menu size={18} />
          </button>
          <h1 className="font-black text-content text-[15px]">
            {NAV.find((n) => n.href === pathname)?.label || "لوحة الأدمن"}
          </h1>
          <div className="ms-auto flex items-center gap-2">
            <Badge tone="success" dot className="!text-[11px]">نظام لحظي</Badge>
            <ThemeBtn />
          </div>
        </header>
        <main className="grow p-4 sm:p-7">{children}</main>
      </div>
    </div>
  );
}

/** Compatibility wrapper — same props as before, new identity. */
export function AdminToast({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return (
    <div
      className={`fixed bottom-5 start-5 z-[90] rounded-2xl px-5 py-3.5 text-[13.5px] font-bold border shadow-2xl glass-strong animate-toast ${
        msg.ok
          ? "!text-success !border-[color-mix(in_srgb,var(--success)_40%,transparent)]"
          : "!text-danger !border-[color-mix(in_srgb,var(--danger)_40%,transparent)]"
      }`}
    >
      {msg.text}
    </div>
  );
}

const ACCENT_MAP: Record<string, "primary" | "secondary" | "success" | "warning" | "danger"> = {
  cyan: "primary",
  violet: "secondary",
  emerald: "success",
  amber: "warning",
  rose: "danger",
  primary: "primary",
  secondary: "secondary",
  success: "success",
  warning: "warning",
  danger: "danger",
};

/** Compatibility wrapper — accepts legacy accent names (cyan/violet/...). */
export function StatCard(props: { label: string; value: string | number; hint?: string; accent?: string }) {
  return <UiStatCard {...props} accent={ACCENT_MAP[props.accent || "primary"] || "primary"} />;
}
