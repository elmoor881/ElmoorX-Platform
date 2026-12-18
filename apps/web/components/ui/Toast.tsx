"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";

type ToastKind = "success" | "info" | "warning" | "error";

interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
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
  success: <CheckCircle2 size={17} className="text-success" />,
  info: <Info size={17} className="text-primary" />,
  warning: <AlertTriangle size={17} className="text-warning" />,
  error: <XCircle size={17} className="text-danger" />,
};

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
      setItems((prev) => [...prev.slice(-3), { id, kind, title, body }]);
      setTimeout(() => remove(id), 5500);
    },
    [remove]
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
      <div className="fixed bottom-5 start-5 z-[90] space-y-2.5 w-[min(360px,90vw)]" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="glass-strong p-4 flex items-start gap-3 animate-toast">
            <span className="mt-0.5 shrink-0">{ICONS[t.kind]}</span>
            <div className="min-w-0 grow">
              <div className="font-extrabold text-content text-[13.5px]">{t.title}</div>
              {t.body && <p className="mt-1 text-[12.5px] text-muted leading-6">{t.body}</p>}
            </div>
            <button onClick={() => remove(t.id)} className="p-1 rounded-lg text-muted hover:text-content" aria-label="إخفاء">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}
