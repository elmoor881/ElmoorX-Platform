"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Code2, KeyRound, LayoutDashboard, Sparkles } from "lucide-react";
import { Emblem, Wordmark } from "@/components/Logo";

/**
 * First-visit onboarding — appears ONCE per browser (localStorage flag),
 * never again until the storage key changes. Skipped entirely on app-ish
 * routes (/dashboard, /login, /register) so it never interrupts workflows.
 */
const STORAGE_KEY = "elmoorx_onboarding_seen_v7";

type Step = {
  title: string;
  body: string;
  icon?: typeof Code2;
};

const STEPS: Step[] = [
  {
    title: "أهلاً بك في ElmoorX",
    body: "شريكك الموثوق في الخدمات البرمجية — منصة مصرية متكاملة: برمجة تطبيقات الموبايل والويب، سوق لتأجير الأنظمة الجاهزة، وجهاز تسويق وميديا. كل ذلك بأسعار بالجنيه المصري.",
  },
  {
    title: "الخدمات والمشاريع",
    body: "تصفّح خدمات البرمجة الجاهزة أو اطلب مشروعاً مخصصاً — تطبيقات موبايل، متاجر إلكترونية، وأنظمة إدارة تُسلَّم من 7 أيام.",
    icon: Code2,
  },
  {
    title: "استأجر نظاماً أو جرّب أولاً",
    body: "أنظمة مطاعم وعيادات ومتاجر جاهزة تعمل فوراً، ونسخ تجريبية مباشرة تختبر كل شيء قبل الاستئجار — بدون أي مخاطرة.",
    icon: KeyRound,
  },
  {
    title: "كل شيء في لوحة التحكم",
    body: "أنشئ حسابك المجاني لمتابعة الطلبات والفواتير والمحفظة، واستلم إشعارات لحظية فور أي تحديث في مشروعك.",
    icon: LayoutDashboard,
  },
];

export default function Onboarding() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState(0);
  const checked = useRef(false);

  const finish = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* private mode — session-only is fine */
    }
    setClosing(true);
    window.setTimeout(() => setVisible(false), 180);
  }, []);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(STORAGE_KEY);
    } catch {
      seen = null;
    }
    const blocked =
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/register");
    if (!seen && !blocked) {
      const t = window.setTimeout(() => setVisible(true), 700);
      return () => window.clearTimeout(t);
    }
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, finish]);

  if (!visible) return null;

  const last = step === STEPS.length - 1;
  const Icon = STEPS[step].icon;

  return (
    <div
      className={`fixed inset-0 z-[100] grid place-items-center px-4 py-8 bg-black/70 backdrop-blur-md transition-opacity duration-200 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="جولة تعريفية"
    >
      <div className="glass-strong w-full max-w-md p-7 sm:p-8 relative animate-rise overflow-hidden">
        {/* decorative glows */}
        <div
          className="absolute -top-24 -start-16 w-64 h-64 rounded-full blur-[90px] pointer-events-none"
          style={{ background: "rgba(0,163,255,0.16)" }}
          aria-hidden
        />
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />

        <button
          onClick={finish}
          className="absolute top-4 end-4 p-2 rounded-xl hover:bg-white/10 text-muted transition-colors text-[12px] font-bold"
        >
          تخطي
        </button>

        {/* brand */}
        <div className="relative flex flex-col items-center text-center">
          <div className="relative animate-float">
            <div
              className="absolute -inset-8 rounded-full blur-[50px]"
              style={{ background: "rgba(0,163,255,0.22)" }}
              aria-hidden
            />
            <Emblem size={64} className="relative" />
          </div>
          <Wordmark size={30} className="mt-3" />
          <p className="mt-1.5 text-[10px] tagline-track text-faint font-semibold uppercase" dir="ltr">
            Build • Innovate • Grow
          </p>
        </div>

        {/* step content */}
        <div key={step} className="relative mt-6 animate-rise text-center min-h-[150px]">
          {Icon && (
            <span className="grid place-items-center w-12 h-12 mx-auto rounded-2xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] mb-3">
              <Icon size={22} />
            </span>
          )}
          <h2 className="font-black text-content text-[17px]">{STEPS[step].title}</h2>
          <p className="mt-2.5 text-muted text-[13.5px] leading-7">{STEPS[step].body}</p>
        </div>

        {/* progress dots */}
        <div className="relative mt-2 flex items-center justify-center gap-2" dir="ltr">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? "w-7 bg-gradient-to-l from-[#38BDF8] to-[#00A3FF]" : "w-1.5 bg-[var(--border-strong)]"
              }`}
            />
          ))}
        </div>

        {/* actions */}
        <div className="relative mt-6 flex items-center gap-2.5">
          {step > 0 && (
            <button className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
              السابق
            </button>
          )}
          {last ? (
            <Link href="/register" className="btn btn-primary grow" onClick={finish}>
              <Sparkles size={16} />
              ابدأ رحلتك مجاناً
            </Link>
          ) : (
            <button className="btn btn-primary grow" onClick={() => setStep((s) => s + 1)}>
              التالي
              <ArrowLeft size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
