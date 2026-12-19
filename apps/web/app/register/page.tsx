"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { UserPlus, Eye, EyeOff } from "lucide-react";
import Logo from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { warmApi } from "@/lib/realtime";
import TechSpinner from "@/components/ui/TechSpinner";
import { useToast } from "@/components/ui/Toast";

function RegisterForm() {
  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  // security: only allow same-site relative paths — blocks open redirects via ?next=
  const rawNext = params.get("next") || "/dashboard";
  const nextUrl = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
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
      await register(name, email, password, phone);
      toast.success("تم إنشاء حسابك بنجاح", "رصيد ترحيبي 500 ج.م أُضيف إلى محفظتك — جاري تحويلك");
      router.push(nextUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر إنشاء الحساب";
      setError(msg);
      toast.error("تعذر إنشاء الحساب", msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="glass-strong p-8 w-full max-w-md space-y-4 animate-rise">
      <div className="text-center">
        <div className="flex justify-center mb-4"><Logo size="md" /></div>
        <h1 className="text-2xl font-black text-content">ابدأ مع ElmoorX</h1>
        <p className="mt-2 text-[13px] text-muted">
          حسابك مجاني — وستحصل على رصيد ترحيبي 500 ج.م لتجربة الطلب أو الاستئجار
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="name">الاسم الكامل</label>
        <input id="name" required className="input" placeholder="محمد أحمد" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="remail">البريد الإلكتروني</label>
        <input id="remail" dir="ltr" type="email" required className="input text-start" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="phone">رقم الهاتف (اختياري)</label>
        <input id="phone" dir="ltr" className="input text-start" placeholder="+20 1xx xxx xxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <label className="text-[13px] font-bold text-muted" htmlFor="rpass">كلمة المرور (6 أحرف على الأقل)</label>
        <div className="relative">
          <input
            id="rpass"
            dir="ltr"
            type={showPass ? "text" : "password"}
            required
            minLength={6}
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
        {busy ? <TechSpinner size={19} /> : <UserPlus size={17} />}
        {busy ? "جاري الإنشاء..." : "إنشاء الحساب"}
      </button>

      <p className="text-center text-[13px] text-muted">
        لديك حساب بالفعل؟{" "}
        <Link href="/login" className="text-primary font-bold hover:underline">
          سجّل دخولك
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <main className="min-h-screen grid place-items-center px-4 py-20 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg" aria-hidden />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] blur-[140px] pointer-events-none" style={{ background: "var(--glow-secondary)" }} aria-hidden />
      <Suspense fallback={<div className="text-muted">...</div>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
