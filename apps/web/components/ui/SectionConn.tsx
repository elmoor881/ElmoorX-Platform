"use client";

import { RadioTower, RefreshCw, WifiOff } from "lucide-react";
import { Skeleton } from "./Skeleton";

/* ===================== حالات القسم: تحميل + اتصال =====================
 * «تحميل الكاروسيل واتصاله» — كل قسم يعتمد على البيانات يعرض الآن:
 *  SYNC  → هيكل زجاجي مطابق للشكل النهائي (بلا قفز تخطيط)
 *  LINK  → خط حالة أحادي تقني يوضح ماذا يُجلب الآن
 *  DOWN  → بطاقة «انقطع الاتصال» مع زر إعادة محاولة حقيقي
 * ================================================================== */

/** Mono status line shown while a section syncs — tech, honest, tiny. */
export function SyncLine({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-2.5 font-mono text-[10px] font-semibold tracking-[0.24em] uppercase text-faint"
      dir="ltr"
      aria-hidden
    >
      <RadioTower size={12} className="text-secondary animate-glow" />
      <span>
        SYNC<span className="text-secondary">·</span>
        <span className="text-muted">{label}</span>
      </span>
      <span className="pulse-dot" />
    </div>
  );
}

/** Skeleton grid that mirrors ProjectCard's shape (cover + body). */
export function CardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-7 grid gap-4 md:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="relative h-36 grid place-items-center bg-[color-mix(in_srgb,var(--surface)_60%,transparent)]">
            <Skeleton className="h-16 w-16 !rounded-2xl" />
          </div>
          <div className="p-4 space-y-2.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
            <div className="flex items-center justify-between pt-1.5">
              <Skeleton className="h-6 w-24 !rounded-lg" />
              <Skeleton className="h-6 w-16 !rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton rows that mirror the featured-projects stacked rows. */
export function RowsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-7 space-y-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden grid md:grid-cols-[220px_1fr]">
          <div className="hidden md:block min-h-[130px] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)]" />
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-6 w-20 !rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-[90%]" />
            <Skeleton className="h-3.5 w-[70%]" />
            <div className="flex items-center justify-between pt-1.5">
              <Skeleton className="h-5 w-44 !rounded-lg" />
              <Skeleton className="h-6 w-24 !rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Connection lost — retryable, tech but calm. */
export function SectionOffline({ label, onRetry }: { label: string; onRetry: () => void }) {
  return (
    <div className="mt-7 glass rounded-2xl px-6 py-9 flex flex-col items-center text-center border-dashed">
      <span
        className="grid place-items-center w-12 h-12 rounded-2xl border animate-glow"
        style={{
          color: "var(--danger)",
          background: "color-mix(in srgb, var(--danger) 12%, transparent)",
          borderColor: "color-mix(in srgb, var(--danger) 38%, transparent)",
        }}
        aria-hidden
      >
        <WifiOff size={21} />
      </span>
      <p className="mt-4 font-extrabold text-content text-[15px]">انقطع الاتصال — تعذّر جلب {label}</p>
      <p className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-faint" dir="ltr" aria-hidden>
        LINK_DOWN · RETRY_AVAILABLE
      </p>
      <button onClick={onRetry} className="btn btn-secondary btn-sm mt-5">
        <RefreshCw size={15} />
        إعادة المحاولة
      </button>
    </div>
  );
}
