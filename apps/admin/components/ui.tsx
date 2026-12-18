"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2, CheckCircle2, Info, AlertTriangle, XCircle, X, RefreshCw, SearchX } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/* ---------------------------------- Button --------------------------------- */

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

export function Button({
  variant = "primary",
  loading = false,
  icon,
  full = false,
  sm = false,
  className = "",
  children,
  disabled,
  ...rest
}: {
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
  full?: boolean;
  sm?: boolean;
  className?: string;
  children?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`btn ${VARIANT[variant]} ${sm ? "btn-sm" : ""} ${full ? "w-full" : ""} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

type Tone = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  default: "",
  primary: "!bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_38%,transparent)]",
  secondary: "!bg-[var(--secondary-soft)] !text-secondary !border-[color-mix(in_srgb,var(--secondary)_38%,transparent)]",
  success: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_38%,transparent)]",
  warning: "!bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_38%,transparent)]",
  danger: "!bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_38%,transparent)]",
};

export function Badge({ tone = "default", dot = false, className = "", children }: { tone?: Tone; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={`chip ${TONES[tone]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  wide = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-black/65 backdrop-blur-sm px-4 py-8 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`glass-strong w-full ${wide ? "max-w-3xl" : "max-w-lg"} p-6 sm:p-7 relative animate-rise`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 end-4 p-2 rounded-xl hover:bg-white/10 text-muted transition-colors"
          aria-label="إغلاق"
        >
          <X size={18} />
        </button>
        {title && <h3 className="text-lg font-black text-content pe-10 mb-4">{title}</h3>}
        {children}
      </div>
    </div>
  );
}

/* ----------------------------------- Tabs ---------------------------------- */

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12.5px] font-bold whitespace-nowrap border transition-all ${
              isActive
                ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_40%,transparent)]"
                : "text-muted border-line hover:text-content hover:border-line-strong"
            }`}
          >
            {t.label}
            {typeof t.count === "number" && <span className="chip !px-2 !py-0 !text-[10.5px] tnum">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------- States --------------------------------- */

export function LoadingState({ label = "جاري التحميل..." }: { label?: string }) {
  return (
    <div className="grid place-items-center py-16 text-center">
      <Loader2 size={30} className="animate-spin text-primary" />
      <p className="mt-3 text-[13px] text-muted font-bold">{label}</p>
    </div>
  );
}

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="card grid place-items-center text-center py-14 px-6">
      <span className="grid place-items-center w-14 h-14 rounded-2xl bg-elevated border border-line text-muted mb-4">
        {icon || <SearchX size={24} />}
      </span>
      <h3 className="font-extrabold text-content text-[15px]">{title}</h3>
      {hint && <p className="mt-2 text-[13px] text-muted leading-7 max-w-sm">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="card grid place-items-center text-center py-12 px-6">
      <span className="grid place-items-center w-14 h-14 rounded-2xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] text-danger mb-4">
        <RefreshCw size={22} />
      </span>
      <h3 className="font-extrabold text-content text-[15px]">حدث خطأ غير متوقع</h3>
      <p className="mt-2 text-[13px] text-muted leading-7 max-w-sm">
        {message || "تعذر تحميل البيانات — أعد المحاولة بعد لحظات."}
      </p>
      {onRetry && (
        <Button variant="secondary" sm icon={<RefreshCw size={14} />} className="mt-5" onClick={onRetry}>
          إعادة المحاولة
        </Button>
      )}
    </div>
  );
}

/* ----------------------------------- Card ---------------------------------- */

export function Card({ elevated = false, hover = false, className = "", children }: { elevated?: boolean; hover?: boolean; className?: string; children: ReactNode }) {
  return <div className={`${elevated ? "card-elevated" : "card"} ${hover ? "card-hover" : ""} ${className}`}>{children}</div>;
}

export function CardHeader({ title, subtitle, icon, action }: { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] shrink-0">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="font-extrabold text-content text-[15px] truncate">{title}</h3>
          {subtitle && <p className="text-[12px] text-muted mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`px-5 pb-5 ${className}`}>{children}</div>;
}

/* --------------------------------- StatCard -------------------------------- */

export function StatCard({
  label,
  value,
  hint,
  accent = "primary",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "primary" | "secondary" | "success" | "warning" | "danger";
}) {
  const cls: Record<string, string> = {
    primary: "text-primary bg-[var(--primary-soft)] border-[color-mix(in_srgb,var(--primary)_22%,transparent)]",
    secondary: "text-secondary bg-[var(--secondary-soft)] border-[color-mix(in_srgb,var(--secondary)_22%,transparent)]",
    success: "text-success bg-[var(--success-soft)] border-[color-mix(in_srgb,var(--success)_22%,transparent)]",
    warning: "text-warning bg-[var(--warning-soft)] border-[color-mix(in_srgb,var(--warning)_22%,transparent)]",
    danger: "text-danger bg-[var(--danger-soft)] border-[color-mix(in_srgb,var(--danger)_22%,transparent)]",
  };
  return (
    <div className="card card-hover p-5">
      <div className="text-[12.5px] text-muted font-bold">{label}</div>
      <div className="mt-2 text-[22px] font-black text-content tnum">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-faint">{hint}</div>}
      <span className={`mt-3 grid place-items-center w-8 h-8 rounded-lg border ${cls[accent]}`} aria-hidden>
        <span className="w-2 h-2 rounded-full bg-current" />
      </span>
    </div>
  );
}

/* ----------------------------------- Toast --------------------------------- */

type ToastKind = "success" | "info" | "warning" | "error";

interface ToastItem {
  id: number;
  kind: ToastKind;
  text: string;
}

interface ToastCtx {
  success: (text: string) => void;
  info: (text: string) => void;
  warning: (text: string) => void;
  error: (text: string) => void;
}

const ToastCtxDef = createContext<ToastCtx>({
  success: () => {},
  info: () => {},
  warning: () => {},
  error: () => {},
});

const TOAST_ICON: Record<ToastKind, ReactNode> = {
  success: <CheckCircle2 size={16} className="text-success" />,
  info: <Info size={16} className="text-primary" />,
  warning: <AlertTriangle size={16} className="text-warning" />,
  error: <XCircle size={16} className="text-danger" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const push = useCallback((kind: ToastKind, text: string) => {
    idRef.current += 1;
    const id = idRef.current;
    setItems((prev) => [...prev.slice(-3), { id, kind, text }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 5000);
  }, []);

  const value = useMemo<ToastCtx>(
    () => ({
      success: (t) => push("success", t),
      info: (t) => push("info", t),
      warning: (t) => push("warning", t),
      error: (t) => push("error", t),
    }),
    [push]
  );

  return (
    <ToastCtxDef.Provider value={value}>
      {children}
      <div className="fixed bottom-5 start-5 z-[90] space-y-2.5 w-[min(380px,90vw)]">
        {items.map((t) => (
          <div key={t.id} className="glass-strong p-3.5 flex items-center gap-3 animate-toast">
            {TOAST_ICON[t.kind]}
            <p className="text-[13px] font-bold text-content grow">{t.text}</p>
            <button onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))} className="p-1 rounded-lg text-muted hover:text-content" aria-label="إخفاء">
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtxDef.Provider>
  );
}

export function useToast() {
  return useContext(ToastCtxDef);
}

/* --------------------------------- Skeleton -------------------------------- */

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}
