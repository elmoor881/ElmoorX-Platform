"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { LogIn, Info, Eye, EyeOff } from "lucide-react";
import Logo from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { warmApi } from "@/lib/realtime";
import CopyButton from "@/components/ui/CopyButton";
import TechSpinner from "@/components/ui/TechSpinner";
import { useToast } from "@/components/ui/Toast";

function LoginForm() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  // security: only allow same-site relative paths — blocks open redirects via ?next=
  const rawNext = params.get("next") || "/dashboard";
  const nextUrl = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    warmApi();
    try {
      await login(email, password);
      toast.success("تم تسجيل الدخول بنجاح", "أهلاً بعودتك إلى ElmoorX — جاري تحويلك إلى لوحة التحكم");
      router.push(nextUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر تسجيل الدخول";
      setError(msg);
      toast.error("تعذر تسجيل الدخول", msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="glass-strong p-8 w-full max-w-md space-y-5 animate-rise">
      <div className="text-center">
        <div className="flex justify-center mb-4"><Logo size="md" /></div>
        <h1 className="text-2xl font-black text-content">أهلاً بعودتك</h1>
        <p className="mt-2 text-[13px] text-muted">سجّل دخولك لمتابعة مشاريعك وإيجاراتك</p>
      </div>

      {error && (
        <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="email">البريد الإلكتروني</label>
        <input
          id="email"
          dir="ltr"
          type="email"
          required
          className="input text-start"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="password">كلمة المرور</label>
        <div className="relative">
          <input
            id="password"
            dir="ltr"
            type={showPass ? "text" : "password"}
            required
            className="input text-start !ps-4 !pe-11"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="absolute inset-y-0 end-2.5 grid place-items-center text-faint hover:text-content transition-colors"
            aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            tabIndex={-1}
          >
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button type="submit" disabled={busy} className="btn btn-primary w-full !py-3.5">
        {busy ? <TechSpinner size={19} /> : <LogIn size={17} />}
        {busy ? "جاري الدخول..." : "تسجيل الدخول"}
      </button>

      <div className="rounded-xl bg-elevated border border-line px-4 py-3 text-[12px] text-muted space-y-2">
        <div className="flex items-center gap-1.5 font-bold text-content" dir="rtl">
          <Info size={13} /> حساب تجريبي للتجربة الفورية:
        </div>
        {[
          { role: "user", creds: "demo@elmoorx.eg / Demo@12345" },
        ].map((r) => (
          <div key={r.role} className="flex items-center justify-between gap-2" dir="ltr">
            <span>{r.role}: {r.creds}</span>
            <CopyButton value={r.creds.split(" / ")[0]} compact />
          </div>
        ))}
        <p dir="rtl" className="text-[11px] text-faint">حساب المشرفين يُدار عبر لوحة التحكم الخاصة.</p>
      </div>

      <p className="text-center text-[13px] text-muted">
        ليس لديك حساب؟{" "}
        <Link href="/register" className="text-primary font-bold hover:underline">
          أنشئ حساباً مجاناً
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen grid place-items-center px-4 py-20 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg" aria-hidden />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] blur-[140px] pointer-events-none" style={{ background: "var(--glow-primary)" }} aria-hidden />
      <Suspense fallback={<div className="text-muted">...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
