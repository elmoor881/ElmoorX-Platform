"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle, X, Cpu } from "lucide-react";

type ToastKind = "success" | "info" | "warning" | "error";

interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  duration?: number;
}

interface ToastCtx {
  push: (kind: ToastKind, title: string, body?: string) => void;
  success: (title: string, body?: string) => void;
  info: (title: string, body?: string) => void;
  warning: (title: string, body?: string) => void;
  error: (title: string, body?: string) => void;
}

const Ctx = createContext<ToastCtx>({
  push: () => {},
  success: () => {},
  info: () => {},
  warning: () => {},
  error: () => {},
});

const ICONS: Record<ToastKind, ReactNode> = {
  success: <CheckCircle2 size={17} />,
  info: <Info size={17} />,
  warning: <AlertTriangle size={17} />,
  error: <XCircle size={17} />,
};

const SYS_TAG: Record<ToastKind, string> = {
  success: "ELMOORX · OPERATION_COMPLETE",
  info: "ELMOORX · SYSTEM_NOTICE",
  warning: "ELMOORX · ATTENTION_REQUIRED",
  error: "ELMOORX · OPERATION_FAILED",
};

const ACCENT: Record<ToastKind, string> = {
  success: "var(--success)",
  info: "var(--primary)",
  warning: "var(--warning)",
  error: "var(--danger)",
};

const DEFAULT_MS = 4200;

/** One floating HUD toast — auto-dismiss countdown with pause-on-hover,
 *  driven by rAF + direct DOM writes (no re-renders while counting). */
function ToastCard({
  item,
  onDone,
}: {
  item: ToastItem;
  onDone: (id: number) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const closedRef = useRef(false);

  const finish = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    setLeaving(true);
    setTimeout(() => onDone(item.id), 300);
  }, [item.id, onDone]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(finish, 1600);
      return () => clearTimeout(t);
    }
    const total = item.duration ?? DEFAULT_MS;
    let start = performance.now();
    let raf = 0;
    let elapsed = 0;
    const tick = (now: number) => {
      if (pausedRef.current) {
        start = now - elapsed;
      } else {
        elapsed = now - start;
        if (barRef.current) {
          const pct = Math.min(1, elapsed / total);
          barRef.current.style.transform = `scaleX(${1 - pct})`;
        }
        if (elapsed >= total) {
          finish();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finish, item.duration]);

  const accent = ACCENT[item.kind];

  return (
    <div
      className={`toast-card glass-strong relative w-[min(400px,88vw)] rounded-2xl px-5 pt-3.5 pb-[18px] overflow-hidden ${leaving ? "toast-out" : ""}`}
      role="status"
      onPointerEnter={() => (pausedRef.current = true)}
      onPointerLeave={() => (pausedRef.current = false)}
    >
      {/* HUD corner brackets */}
      <span className="toast-corner top-1.5 start-1.5 border-t-2 border-s-2" style={{ borderColor: accent }} aria-hidden />
      <span className="toast-corner top-1.5 end-1.5 border-t-2 border-e-2" style={{ borderColor: accent }} aria-hidden />
      <span className="toast-corner bottom-1.5 start-1.5 border-b-2 border-s-2" style={{ borderColor: accent }} aria-hidden />
      <span className="toast-corner bottom-1.5 end-1.5 border-b-2 border-e-2" style={{ borderColor: accent }} aria-hidden />

      <div className="flex items-center gap-3.5">
        {/* icon tile with glow ring */}
        <span
          className="grid place-items-center shrink-0 w-10 h-10 rounded-xl border animate-glow"
          style={{
            color: accent,
            background: `color-mix(in srgb, ${accent} 13%, transparent)`,
            borderColor: `color-mix(in srgb, ${accent} 40%, transparent)`,
            boxShadow: `0 0 22px -6px color-mix(in srgb, ${accent} 55%, transparent)`,
          }}
        >
          {ICONS[item.kind]}
        </span>

        <div className="min-w-0 grow">
          {/* tech mono status line */}
          <div
            className="font-mono text-[9px] font-bold tracking-[0.18em] uppercase tnum flex items-center gap-1.5"
            style={{ color: `color-mix(in srgb, ${accent} 80%, var(--text-2))` }}
            dir="ltr"
          >
            <Cpu size={9} />
            {SYS_TAG[item.kind]}
          </div>
          <div className="mt-1 font-extrabold text-content text-[14px] leading-6">{item.title}</div>
          {item.body && <p className="mt-0.5 text-[12.5px] text-muted leading-6">{item.body}</p>}
        </div>

        <button
          onClick={finish}
          className="p-1.5 rounded-lg text-faint hover:text-content hover:bg-[var(--primary-soft)] transition-colors shrink-0"
          aria-label="إخفاء التنبيه"
        >
          <X size={14} />
        </button>
      </div>

      {/* countdown bar */}
      <div className="absolute bottom-0 inset-x-0 h-[3px] bg-[color-mix(in_srgb,var(--border)_60%,transparent)]" aria-hidden>
        <div
          ref={barRef}
          className="h-full origin-left"
          style={{ background: `linear-gradient(90deg, color-mix(in srgb, ${accent} 45%, transparent), ${accent})` }}
        />
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (kind: ToastKind, title: string, body?: string) => {
      idRef.current += 1;
      const id = idRef.current;
      setItems((prev) => [...prev.slice(-2), { id, kind, title, body }]);
    },
    []
  );

  const value = useMemo<ToastCtx>(
    () => ({
      push,
      success: (t, b) => push("success", t, b),
      info: (t, b) => push("info", t, b),
      warning: (t, b) => push("warning", t, b),
      error: (t, b) => push("error", t, b),
    }),
    [push]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {/* floating response messages — centered on screen, tech & elegant */}
      <div className="toast-stage" role="status" aria-live="polite">
        {items.map((t) => (
          <ToastCard key={t.id} item={t} onDone={remove} />
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}
