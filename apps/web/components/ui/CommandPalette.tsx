"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Home, Layers, FolderSearch, KeyRound, MonitorPlay, Megaphone, LogIn,
  UserPlus, LayoutDashboard, Wallet, ClipboardList, Receipt, UserRound, Moon,
  Sun, ShieldCheck, CornerDownLeft,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { ServiceIcon } from "@/components/ui/icons";
import type { Service } from "@/lib/types";

/* ============================================================
 * ElmoorX QuickOps — لوحة أوامر عائمة (⌘K / Ctrl+K)
 * بحث ضبابي + تنقل بلوحة المفاتيح بالكامل + HUD زجاجي.
 * ============================================================ */

type Group = "التنقل" | "خدمات" | "الحساب" | "إجراءات";

interface Cmd {
  id: string;
  label: string;
  hint: string; // mono path/action tag (LTR)
  group: Group;
  icon: ReactNode;
  run: () => void;
  keywords: string; // latin search aliases
}

/** Arabic-aware fuzzy score: substring > prefix > subsequence. 0 = miss. */
function score(q: string, text: string): number {
  if (!q) return 1;
  if (text.includes(q)) return q.length === text.length ? 100 : 60 - text.indexOf(q);
  if (text.startsWith(q)) return 55;
  // subsequence
  let i = 0;
  let hits = 0;
  for (const ch of text) {
    if (ch === q[i]) {
      i++;
      hits++;
      if (i === q.length) break;
    }
  }
  return i === q.length ? 25 + hits : 0;
}

export default function CommandPalette() {
  const router = useRouter();
  const { user } = useAuth();
  const { resolved, setMode } = useTheme();
  const toast = useToast();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSel(0);
  }, []);

  const go = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router]
  );

  /* ---- live services (fetched once per session, palette is optional sugar) ---- */
  useEffect(() => {
    let alive = true;
    api<{ services: Service[] }>("/api/services")
      .then((d) => alive && setServices(d.services.filter((s) => s.active)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  /* ---- command set (auth + theme + services aware) ---- */
  const cmds = useMemo<Cmd[]>(() => {
    const nav: Cmd[] = [
      { id: "home", label: "الرئيسية", hint: "/", group: "التنقل", icon: <Home size={16} />, run: () => go("/"), keywords: "home main landing" },
      { id: "services", label: "الخدمات البرمجية", hint: "/services", group: "التنقل", icon: <Layers size={16} />, run: () => go("/services"), keywords: "services programming apps" },
      { id: "projects", label: "المشاريع الجاهزة", hint: "/projects", group: "التنقل", icon: <FolderSearch size={16} />, run: () => go("/projects"), keywords: "projects systems rent market" },
      { id: "rent", label: "تأجير الأنظمة", hint: "/rent", group: "التنقل", icon: <KeyRound size={16} />, run: () => go("/rent"), keywords: "rent rental marketplace lease" },
      { id: "demos", label: "النسخ التجريبية", hint: "/demos", group: "التنقل", icon: <MonitorPlay size={16} />, run: () => go("/demos"), keywords: "demos trial live preview" },
      { id: "marketing", label: "التسويق والميديا", hint: "/marketing", group: "التنقل", icon: <Megaphone size={16} />, run: () => go("/marketing"), keywords: "marketing media ads campaigns" },
    ];

    const account: Cmd[] = user
      ? [
          { id: "dash", label: "لوحة التحكم", hint: "/dashboard", group: "الحساب", icon: <LayoutDashboard size={16} />, run: () => go("/dashboard"), keywords: "dashboard overview panel" },
          { id: "orders", label: "طلباتي", hint: "/dashboard/orders", group: "الحساب", icon: <ClipboardList size={16} />, run: () => go("/dashboard/orders"), keywords: "orders requests" },
          { id: "wallet", label: "المحفظة", hint: "/dashboard/wallet", group: "الحساب", icon: <Wallet size={16} />, run: () => go("/dashboard/wallet"), keywords: "wallet balance topup" },
          { id: "invoices", label: "الفواتير", hint: "/dashboard/invoices", group: "الحساب", icon: <Receipt size={16} />, run: () => go("/dashboard/invoices"), keywords: "invoices bills" },
          { id: "profile", label: "الملف الشخصي", hint: "/dashboard/profile", group: "الحساب", icon: <UserRound size={16} />, run: () => go("/dashboard/profile"), keywords: "profile account settings" },
          ...(user.role === "admin"
            ? [{ id: "admin", label: "لوحة الأدمن", hint: "/admin/dashboard", group: "الحساب" as Group, icon: <ShieldCheck size={16} />, run: () => go("/admin/dashboard"), keywords: "admin panel" }]
            : []),
        ]
      : [
          { id: "login", label: "تسجيل الدخول", hint: "/login", group: "الحساب", icon: <LogIn size={16} />, run: () => go("/login"), keywords: "login signin" },
          { id: "register", label: "إنشاء حساب جديد", hint: "/register", group: "الحساب", icon: <UserPlus size={16} />, run: () => go("/register"), keywords: "register signup create" },
        ];

    const actions: Cmd[] = [
      {
        id: "theme",
        label: resolved === "dark" ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن",
        hint: resolved === "dark" ? "LIGHT_MODE" : "DARK_MODE",
        group: "إجراءات",
        icon: resolved === "dark" ? <Sun size={16} /> : <Moon size={16} />,
        run: () => {
          setMode(resolved === "dark" ? "light" : "dark");
          toast.info(resolved === "dark" ? "تم تفعيل الوضع الفاتح" : "تم تفعيل الوضع الداكن");
          close();
        },
        keywords: "theme dark light mode appearance",
      },
    ];

    const svc: Cmd[] = services.map((s) => ({
      id: `svc-${s.id}`,
      label: s.name,
      hint: `${(s.price_egp / 1000).toFixed(0)}K EGP`,
      group: "خدمات",
      icon: <ServiceIcon category={s.category} size={16} />,
      run: () => go(`/services/${s.slug}`),
      keywords: `service ${s.slug} ${s.category} اطلب`,
    }));

    return [...nav, ...svc, ...account, ...actions];
  }, [user, resolved, setMode, toast, go, close, services]);

  /* ---- fuzzy filter ---- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cmds;
    return cmds
      .map((c) => {
        const s = Math.max(score(q, c.label.toLowerCase()), score(q, c.keywords), score(q, c.hint.toLowerCase()));
        return { c, s };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c);
  }, [cmds, query]);

  useEffect(() => setSel(0), [query]);

  /* ---- open triggers: ⌘K / Ctrl+K + custom navbar event ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("elmoorx:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("elmoorx:palette", onOpen);
    };
  }, []);

  /* ---- scroll lock + focus ---- */
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
    };
  }, [open]);

  /* ---- keyboard nav (input level, arrows won't scroll the page) ---- */
  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = filtered.length;
      if (!n) return;
      setSel((s) => (e.key === "ArrowDown" ? (s + 1) % n : (s - 1 + n) % n));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSel(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setSel(Math.max(0, filtered.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[sel]?.run();
    }
  };

  /* keep active item in view */
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>('[data-sel="true"]')?.scrollIntoView({ block: "nearest" });
  }, [sel, open]);

  if (!open) return null;

  const GROUPS: Group[] = ["التنقل", "خدمات", "الحساب", "إجراءات"];

  return (
    <div className="cmdk-overlay" role="presentation" onClick={close}>
      <div
        className="cmdk-panel glass-strong relative rounded-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="البحث السريع في المنصة"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HUD corner brackets — same language as the toasts */}
        <span className="toast-corner top-1.5 start-1.5 border-t-2 border-s-2" style={{ borderColor: "var(--secondary)" }} aria-hidden />
        <span className="toast-corner top-1.5 end-1.5 border-t-2 border-e-2" style={{ borderColor: "var(--secondary)" }} aria-hidden />
        <span className="toast-corner bottom-1.5 start-1.5 border-b-2 border-s-2" style={{ borderColor: "var(--primary)" }} aria-hidden />
        <span className="toast-corner bottom-1.5 end-1.5 border-b-2 border-e-2" style={{ borderColor: "var(--primary)" }} aria-hidden />

        {/* search header */}
        <div className="flex items-center gap-3 px-4.5 py-3.5 border-b border-line">
          <Search size={16} className="text-secondary shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="انتقل إلى صفحة، أو نفّذ إجراءً…"
            className="grow bg-transparent outline-none text-[14px] font-semibold text-content placeholder:text-faint placeholder:font-normal"
            aria-label="اكتب للبحث"
            autoComplete="off"
            spellCheck={false}
          />
          <button onClick={close} className="cmdk-kbd shrink-0" aria-label="إغلاق البحث">
            ESC
          </button>
        </div>

        {/* results */}
        <div ref={listRef} className="cmdk-list" role="listbox" aria-label="النتائج">
          {filtered.length === 0 ? (
            <div className="px-6 py-9 text-center">
              <p className="text-muted text-[13.5px] font-semibold">لا توجد نتائج — جرّب كلمة أخرى</p>
              <p className="mt-2 font-mono text-[9.5px] tracking-[0.22em] uppercase text-faint" dir="ltr" aria-hidden>
                QUERY_MISS · 0_HITS
              </p>
            </div>
          ) : (
            GROUPS.map((g) => {
              const items = filtered.filter((c) => c.group === g);
              if (!items.length) return null;
              return (
                <div key={g}>
                  <div className="cmdk-group-label" dir="rtl">
                    <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-faint me-1.5" dir="ltr">
                      {g === "التنقل" ? "NAV" : g === "خدمات" ? "SVC" : g === "الحساب" ? "ACCOUNT" : "ACTION"}
                    </span>
                    {g}
                  </div>
                  {items.map((c) => {
                    const idx = filtered.indexOf(c);
                    const active = idx === sel;
                    return (
                      <button
                        key={c.id}
                        role="option"
                        aria-selected={active}
                        data-sel={active}
                        onClick={() => c.run()}
                        onMouseEnter={() => setSel(idx)}
                        className={`cmdk-item ${active ? "cmdk-item-active" : ""}`}
                      >
                        <span className="grid place-items-center shrink-0 w-8.5 h-8.5 rounded-xl border" style={active ? { color: "var(--secondary)", background: "color-mix(in srgb, var(--secondary) 12%, transparent)", borderColor: "color-mix(in srgb, var(--secondary) 38%, transparent)" } : { color: "var(--text-2)" }}>
                          {c.icon}
                        </span>
                        <span className="grow text-start font-bold text-[13.5px] truncate">{c.label}</span>
                        <span className="font-mono text-[10px] text-faint shrink-0" dir="ltr">
                          {c.hint}
                        </span>
                        {active && <CornerDownLeft size={13} className="text-secondary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* footer hints */}
        <div className="flex items-center justify-between gap-3 px-4.5 py-2.5 border-t border-line text-faint">
          <span className="flex items-center gap-3 text-[10.5px]" dir="ltr">
            <span className="cmdk-kbd">↑↓</span> تنقل
            <span className="cmdk-kbd">↵</span> فتح
            <span className="hidden sm:inline cmdk-kbd">ESC</span> إغلاق
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase" dir="ltr" aria-hidden>
            ELMOORX · QUICKOPS
          </span>
        </div>
      </div>
    </div>
  );
}
