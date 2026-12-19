"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard, Download, Smartphone, ShieldCheck, LogIn, Sparkles, Search } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "@/lib/auth";
import { realtime } from "@/lib/realtime";
import ThemeToggle from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/services", label: "الخدمات", homeSection: "services" },
  { href: "/projects", label: "المشاريع", homeSection: "featured" },
  { href: "/rent", label: "تأجير الأنظمة", homeSection: "rent" },
  { href: "/demos", label: "التجارب", homeSection: "demos" },
  { href: "/marketing", label: "التسويق والميديا", homeSection: "marketing" },
] as const;

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState<number | null>(null);
  const [installEvt, setInstallEvt] = useState<{ prompt: () => void } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    const off = realtime.onEvent((ev) => {
      if (ev.type === "presence") setOnline(Number(ev.online));
    });
    const onInstall = (e: Event) => {
      e.preventDefault();
      const evt = e as Event & { prompt: () => void };
      setInstallEvt({ prompt: () => evt.prompt() });
    };
    const onScroll = () => setScrolled(window.scrollY > 28);
    realtime.connect();
    window.addEventListener("beforeinstallprompt", onInstall);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      off();
      window.removeEventListener("beforeinstallprompt", onInstall);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Track which homepage section is in view (IntersectionObserver — no polling)
  useEffect(() => {
    if (!isHome) return;
    const ids = LINKS.map((l) => ("homeSection" in l ? l.homeSection : null)).filter(Boolean) as string[];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    const onTop = () => {
      if (window.scrollY < 300) setActiveSection(null);
    };
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [isHome]);

  const isActive = (href: string, homeSection?: string) => {
    if (isHome && homeSection) return activeSection === homeSection;
    if (!isHome && href !== "/") return pathname.startsWith(href);
    if (href === "/") return isHome && !activeSection;
    return false;
  };

  // UX: close mobile menu on route change, lock body scroll, Escape to close.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "glass-nav" : "bg-transparent border-b border-transparent"
      }`}
    >
      {/* live strip — realtime presence badge */}
      {!scrolled && (
        <div className="h-7 flex items-center justify-center gap-2 px-4 border-b border-line bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] backdrop-blur-md text-[11.5px]">
          <span className="pulse-dot" aria-hidden />
          <span className="text-primary font-bold">الاتصال اللحظي نشط على المنصة</span>
          {online !== null && (
            <span className="text-muted hidden sm:inline font-semibold">
              — <span className="tnum text-content">{online.toLocaleString("en-US")}</span> متصل الآن
            </span>
          )}
        </div>
      )}

      <nav className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 h-16">
        <Logo />

        <div className="hidden lg:flex items-center gap-1">
          {LINKS.map((l) => {
            const active = isActive(l.href, "homeSection" in l ? l.homeSection : undefined);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                data-active={active ? "true" : "false"}
                className="navlink px-3 py-1.5 rounded-lg text-[13px]"
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-2">
          <button
            onClick={() => window.dispatchEvent(new Event("elmoorx:palette"))}
            className="flex items-center gap-2.5 rounded-xl border border-line bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] px-3 h-9 text-[12.5px] text-muted hover:text-content hover:border-line-strong transition-colors"
            aria-label="البحث السريع (Ctrl+K)"
          >
            <Search size={14} className="text-secondary" />
            بحث سريع
            <span className="cmdk-kbd" aria-hidden>⌘K</span>
          </button>
          <ThemeToggle compact />
          {installEvt && (
            <button onClick={() => installEvt.prompt()} className="btn btn-ghost btn-sm" title="ثبّت التطبيق على جهازك">
              <Smartphone size={15} />
              ثبّت التطبيق
            </button>
          )}
          {user ? (
            <>
              {user.role === "admin" && (
                <Link href="/admin/dashboard" className="btn btn-ghost btn-sm">
                  <ShieldCheck size={15} />
                  لوحة الأدمن
                </Link>
              )}
              <button onClick={logout} className="btn btn-ghost btn-sm" aria-label="تسجيل الخروج">
                خروج
              </button>
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                <LayoutDashboard size={15} />
                لوحة التحكم
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                <LogIn size={15} />
                تسجيل الدخول
              </Link>
              <Link href="/register" className="btn btn-gold btn-sm">
                <Sparkles size={15} />
                ابدأ مجاناً
              </Link>
            </>
          )}
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <button
            className="grid place-items-center w-11 h-11 rounded-xl border border-line text-content hover:border-line-strong hover:text-primary transition-colors"
            onClick={() => window.dispatchEvent(new Event("elmoorx:palette"))}
            aria-label="البحث السريع"
          >
            <Search size={19} />
          </button>
          <ThemeToggle compact />
          <button
            className="grid place-items-center w-11 h-11 rounded-xl border border-line text-content hover:border-line-strong hover:text-primary transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="القائمة"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile glass drawer */}
      {open && (
        <div className="lg:hidden">
          <button
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm cursor-default"
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة"
            tabIndex={-1}
          />
          <div className="relative z-[45] glass-rail border-t border-line px-4 py-5 space-y-1 max-h-[78vh] overflow-y-auto animate-rise">
            {LINKS.map((l) => {
              const active = isActive(l.href, "homeSection" in l ? l.homeSection : undefined);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-3.5 rounded-xl text-[14.5px] font-bold transition-colors ${
                    active
                      ? "text-primary bg-[var(--primary-soft)]"
                      : "text-content hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <div className="flourish my-4" />
            <div className="flex gap-2">
              {user ? (
                <>
                  <Link href="/dashboard" className="btn btn-primary flex-1" onClick={() => setOpen(false)}>
                    <LayoutDashboard size={16} />
                    لوحة التحكم
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setOpen(false);
                    }}
                    className="btn btn-ghost"
                  >
                    خروج
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-secondary flex-1" onClick={() => setOpen(false)}>
                    <LogIn size={16} />
                    دخول
                  </Link>
                  <Link href="/register" className="btn btn-gold flex-1" onClick={() => setOpen(false)}>
                    <Sparkles size={16} />
                    ابدأ مجاناً
                  </Link>
                </>
              )}
            </div>
            {installEvt && (
              <button className="btn btn-ghost w-full mt-2" onClick={() => installEvt.prompt()}>
                <Download size={15} /> ثبّت التطبيق (PWA)
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
