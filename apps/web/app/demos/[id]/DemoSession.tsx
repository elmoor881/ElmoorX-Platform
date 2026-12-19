"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  PlayCircle, MonitorPlay, RotateCcw, PauseCircle, Clock3,
  ShieldAlert, MousePointerClick, LogIn, ExternalLink,
} from "lucide-react";
import { accentFor } from "@/components/ui/icons";
import Badge from "@/components/ui/Badge";
import CopyButton from "@/components/ui/CopyButton";
import TechSpinner from "@/components/ui/TechSpinner";

type Phase = "launch" | "starting" | "running" | "idle" | "paused" | "restarting" | "ended" | "unavailable";

const IDLE_AFTER_MS = 5 * 60 * 1000; // 5 min without interaction → idle overlay
const SESSION_MS = 30 * 60 * 1000; // 30 min session cap

function fmtClock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function DemoSession({ id, name, demoUrl }: { id: string; name: string; demoUrl: string }) {
  const [phase, setPhase] = useState<Phase>("launch");
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activity = useRef(Date.now());
  const [c1, c2] = useMemo(() => accentFor(id), [id]);

  const available = Boolean(demoUrl) && name !== "";

  const clearIdle = useCallback(() => {
    if (idleTimer.current) {
      clearTimeout(idleTimer.current);
      idleTimer.current = null;
    }
  }, []);

  const armIdle = useCallback(() => {
    clearIdle();
    idleTimer.current = setTimeout(() => {
      setPhase((p) => {
        if (p === "running") {
          activity.current = Date.now();
          return "idle";
        }
        return p;
      });
    }, IDLE_AFTER_MS);
  }, [clearIdle]);

  // activity tracking — event listeners only, zero polling
  useEffect(() => {
    if (phase !== "running") return;
    const onAct = () => {
      activity.current = Date.now();
      armIdle();
    };
    window.addEventListener("mousemove", onAct, { passive: true });
    window.addEventListener("keydown", onAct);
    window.addEventListener("touchstart", onAct, { passive: true });
    window.addEventListener("scroll", onAct, { passive: true });
    document.addEventListener("visibilitychange", onAct);
    armIdle();
    return () => {
      window.removeEventListener("mousemove", onAct);
      window.removeEventListener("keydown", onAct);
      window.removeEventListener("touchstart", onAct);
      window.removeEventListener("scroll", onAct);
      document.removeEventListener("visibilitychange", onAct);
      clearIdle();
    };
  }, [phase, armIdle, clearIdle]);

  // session clock — rAF-driven while running
  useEffect(() => {
    if (phase !== "running") return;
    let raf = 0;
    const tick = () => {
      const el = Date.now() - startRef.current;
      setElapsed(el);
      if (el >= SESSION_MS) {
        setPhase("ended");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const start = () => {
    if (!available) return;
    setPhase("starting");
    // graceful load-in (presentation pacing, not backend mechanics)
    setTimeout(() => {
      startRef.current = Date.now();
      setElapsed(0);
      activity.current = Date.now();
      setPhase("running");
    }, 1600);
  };

  const restart = () => {
    setPhase("restarting");
    setTimeout(() => {
      startRef.current = Date.now();
      setElapsed(0);
      activity.current = Date.now();
      setPhase("running");
    }, 1800);
  };

  const resume = () => {
    setPhase("running");
    activity.current = Date.now();
    armIdle();
  };

  if (!available) {
    return (
      <div className="mt-6">
        <div className="card grid place-items-center text-center py-16 px-6">
          <span className="grid place-items-center w-16 h-16 rounded-3xl bg-elevated border border-line text-muted mb-5">
            <ShieldAlert size={28} />
          </span>
          <h1 className="text-xl font-black text-content">النسخة التجريبية غير متوفرة حالياً</h1>
          <p className="mt-3 text-[13.5px] text-muted leading-8 max-w-md">
            نسخة التجربة لهذا النظام لم تُفتح للعامة بعد — فريقنا يجهّزها الآن.
            يمكنك طلب معاينة خاصة عبر جهاز التسويق أو استكشاف تفاصيل النظام كاملة من صفحة المشروع.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/projects/${id}`} className="btn btn-primary btn-sm">
              تفاصيل المشروع
            </Link>
            <Link href="/marketing" className="btn btn-ghost btn-sm">
              طلب معاينة خاصة
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.min(100, (elapsed / SESSION_MS) * 100);

  return (
    <div className="mt-6">
      {/* session bar (running) */}
      {phase === "running" && (
        <div className="card-elevated px-4 sm:px-5 py-3.5 flex items-center gap-3 sm:gap-5 mb-4 flex-wrap">
          <Badge tone="success" dot>النسخة تعمل</Badge>
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-muted tnum">
            <Clock3 size={14} className="text-primary" />
            {fmtClock(elapsed)} / 30:00
          </span>
          <div className="hidden sm:block grow h-1.5 rounded-full bg-elevated overflow-hidden border border-line">
            <div
              className="h-full rounded-full transition-[width] duration-1000"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, var(--primary), var(--secondary))" }}
            />
          </div>
          <button onClick={() => setPhase("paused")} className="btn btn-ghost btn-sm">
            <PauseCircle size={14} />
            إيقاف مؤقت
          </button>
          <button onClick={restart} className="btn btn-ghost btn-sm">
            <RotateCcw size={14} />
            إعادة التشغيل
          </button>
        </div>
      )}

      {/* stage */}
      <div className="card overflow-hidden min-h-[540px] relative">
        {phase === "launch" && (
          <div className="grid place-items-center text-center py-20 px-6">
            <span
              className="grid place-items-center w-20 h-20 rounded-3xl border mb-6 animate-float"
              style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 18%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`, color: c1 }}
            >
              <MonitorPlay size={34} />
            </span>
            <h1 className="text-2xl font-black text-content">تجربة حية — {name}</h1>
            <p className="mt-3 text-[13.5px] text-muted leading-8 max-w-lg">
              ستحصل على جلسة تجربة مدتها 30 دقيقة بنفس واجهات النظام الكامل.
              تدخل النسخة وضع الخمول تلقائياً بعد 5 دقائق من عدم النشاط، ويمكنك استئنافها أو إعادة تشغيلها في أي وقت.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={start} className="btn btn-primary btn-lg">
                <PlayCircle size={19} />
                ابدأ التجربة الآن
              </button>
              <Link href={`/projects/${id}`} className="btn btn-ghost btn-lg">
                تفاصيل المشروع والاستئجار
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[12px] text-faint">
              <span className="flex items-center gap-1.5"><Clock3 size={13} /> جلسة 30 دقيقة</span>
              <span className="flex items-center gap-1.5"><MousePointerClick size={13} /> تجربة تفاعلية كاملة</span>
              <span className="flex items-center gap-1.5"><RotateCcw size={13} /> إعادة تشغيل فورية</span>
            </div>
          </div>
        )}

        {phase === "starting" && (
          <div className="grid place-items-center text-center py-24 px-6">
            <span className="relative grid place-items-center w-20 h-20 mb-6">
              <span className="absolute inset-0 rounded-full border-2 border-line" />
              <TechSpinner size={38} />
            </span>
            <h2 className="text-lg font-black text-content">جاري تهيئة النسخة التجريبية...</h2>
            <p className="mt-2 text-[13px] text-muted">تحضير البيانات وواجهة النظام — لحظات ويكون جاهزاً.</p>
            <div className="mt-6 w-64 h-1.5 rounded-full bg-elevated border border-line overflow-hidden">
              <div className="h-full w-1/2 shimmer rounded-full" style={{ background: "var(--primary-soft)" }} />
            </div>
          </div>
        )}

        {phase === "restarting" && (
          <div className="grid place-items-center text-center py-24 px-6">
            <RotateCcw size={36} className="animate-spin-slow text-secondary mb-5" />
            <h2 className="text-lg font-black text-content">إعادة تشغيل النسخة التجريبية</h2>
            <p className="mt-2 text-[13px] text-muted">تصفير الجلسة وتجهيز بيئة نظيفة من جديد...</p>
          </div>
        )}

        {phase === "running" && (
          <div className="relative bg-[color-mix(in_srgb,var(--bg)_70%,var(--surface))]">
            <iframe
              key={startRef.current}
              src={demoUrl}
              title={`تجربة ${name}`}
              className="w-full h-[560px] bg-white"
              sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
            />
            <div className="absolute top-3 end-3 flex items-center gap-2">
              <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="chip hover:!text-content transition-colors">
                <ExternalLink size={12} />
                فتح في نافذة كاملة
              </a>
            </div>
          </div>
        )}

        {phase === "idle" && (
          <div className="grid place-items-center text-center py-24 px-6">
            <span className="grid place-items-center w-16 h-16 rounded-3xl bg-[var(--warning-soft)] border border-[color-mix(in_srgb,var(--warning)_30%,transparent)] text-warning mb-5">
              <PauseCircle size={28} />
            </span>
            <h2 className="text-xl font-black text-content">النسخة في وضع الخمول</h2>
            <p className="mt-3 text-[13.5px] text-muted leading-8 max-w-md">
              لم نلاحظ نشاطاً لمدة 5 دقائق فأوقفنا الجلسة مؤقتاً حفاظاً على الموارد.
              بيانات التجربة محفوظة — استأنف من حيث توقفت أو أعد التشغيل لجلسة جديدة.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={resume} className="btn btn-primary">
                <PlayCircle size={17} />
                استئناف الجلسة
              </button>
              <button onClick={restart} className="btn btn-ghost">
                <RotateCcw size={15} />
                إعادة التشغيل
              </button>
            </div>
          </div>
        )}

        {phase === "paused" && (
          <div className="grid place-items-center text-center py-24 px-6">
            <span className="grid place-items-center w-16 h-16 rounded-3xl bg-[var(--secondary-soft)] border border-[color-mix(in_srgb,var(--secondary)_30%,transparent)] text-secondary mb-5">
              <PauseCircle size={28} />
            </span>
            <h2 className="text-xl font-black text-content">أوقفتَ الجلسة مؤقتاً</h2>
            <p className="mt-3 text-[13.5px] text-muted leading-8 max-w-md">
              أوقفتَ التجربة يدوياً — الوقت المتبقي من جلستك محفوظ.
              استأنف من حيث توقفت أو أعد التشغيل لجلسة جديدة كاملة.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={resume} className="btn btn-primary">
                <PlayCircle size={17} />
                استئناف الجلسة
              </button>
              <button onClick={restart} className="btn btn-ghost">
                <RotateCcw size={15} />
                إعادة التشغيل
              </button>
            </div>
          </div>
        )}

        {phase === "ended" && (
          <div className="grid place-items-center text-center py-24 px-6">
            <span className="grid place-items-center w-16 h-16 rounded-3xl bg-elevated border border-line text-muted mb-5">
              <Clock3 size={26} />
            </span>
            <h2 className="text-xl font-black text-content">انتهت جلسة التجربة</h2>
            <p className="mt-3 text-[13.5px] text-muted leading-8 max-w-md">
              استهلكت 30 دقيقة التجربة المجانية لـ «{name}».
              أعجبك ما رأيته؟ استأجر النظام الآن وفعّله باسم علامتك التجارية خلال أيام — أو أعد تشغيل جلسة جديدة.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/projects/${id}`} className="btn btn-primary">
                استأجر النظام الآن
              </Link>
              <button onClick={restart} className="btn btn-ghost">
                <RotateCcw size={15} />
                جلسة جديدة
              </button>
            </div>
          </div>
        )}
      </div>

      {/* helper strip */}
      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[12px] text-faint flex items-center gap-2">
          <LogIn size={13} />
          للحصول على بيانات دخول كاملة للنسخة، استأجر النظام وستصلك فور التفعيل.
        </p>
        <CopyButton value={typeof window !== "undefined" ? window.location.href : `/demos/${id}`} label="نسخ رابط التجربة" compact />
      </div>
    </div>
  );
}
