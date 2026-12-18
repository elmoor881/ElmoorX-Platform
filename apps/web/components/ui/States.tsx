"use client";

import type { ReactNode } from "react";
import { Loader2, SearchX, RefreshCw } from "lucide-react";
import Button from "./Button";

export function LoadingState({ label = "جاري التحميل..." }: { label?: string }) {
  return (
    <div className="grid place-items-center py-16 text-center">
      <Loader2 size={30} className="animate-spin text-primary" />
      <p className="mt-3 text-[13px] text-muted font-bold">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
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
        {message || "تعذر تحميل البيانات — تأكد من اتصالك بالإنترنت ثم أعد المحاولة."}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} className="mt-5" onClick={onRetry}>
          إعادة المحاولة
        </Button>
      )}
    </div>
  );
}
