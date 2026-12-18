"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, LogIn, ShieldCheck } from "lucide-react";
import { api, getToken, setToken, clearToken } from "@/lib/api";
import { startRealtime, warmApi, realtime } from "@/lib/realtime";
import type { User } from "@/lib/types";
import EmblemX from "@/components/EmblemX";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // already logged in as admin? go straight to dashboard
    if (getToken()) {
      api<{ user: User }>("/api/me")
        .then((d) => {
          if (d.user.role === "admin") router.replace("/dashboard");
          else clearToken();
        })
        .catch(() => clearToken());
    }
    startRealtime();
  }, [router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    warmApi();
    try {
      const data = await api<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      if (data.user.role !== "admin") {
        clearToken();
        setError("هذا الحساب ليس حساب مشرف — لوحة الأدمن للمشرفين فقط");
        setBusy(false);
        return;
      }
      setToken(data.token);
      window.dispatchEvent(new Event("elmoorx:login"));
      realtime.authenticate();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تسجيل الدخول");
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid place-items-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-70" aria-hidden />
      <div className="absolute inset-0 bloom-bg opacity-50" aria-hidden />
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[420px] blur-[150px] pointer-events-none animate-glow"
        style={{ background: "var(--glow-primary, radial-gradient(circle, rgba(139, 47, 255, 0.18), transparent 65%))" }}
        aria-hidden
      />
      <div
        className="absolute bottom-0 -right-32 w-[380px] h-[380px] rounded-full blur-[130px] pointer-events-none"
        style={{ background: "var(--glow-accent)" }}
        aria-hidden
      />
      <form onSubmit={onSubmit} className="glass-strong p-8 w-full max-w-md space-y-5 relative animate-rise">
        <div className="text-center">
          <div className="mx-auto w-fit mb-4 drop-shadow-[0_10px_30px_rgba(139,47,255,0.38)]">
            <EmblemX size={64} />
          </div>
          <h1 className="text-2xl font-black text-content">
            <span dir="ltr" className="font-display">
              <span className="text-silver-gradient">Elmoor</span>
              <span className="text-gold-gradient">X</span>
            </span>{" "}
            — لوحة الأدمن
          </h1>
          <p className="mt-2 text-[13px] text-muted">دخول المشرفين فقط — تحكم كامل بالمنصة و Render</p>
        </div>

        {error && (
          <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">{error}</div>
        )}

        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted" htmlFor="admin-email">البريد الإلكتروني</label>
          <input id="admin-email" dir="ltr" type="email" required className="input text-start" placeholder="name@elmoorx.eg" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted" htmlFor="admin-pass">كلمة المرور</label>
          <input id="admin-pass" dir="ltr" type="password" required className="input text-start" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <button type="submit" disabled={busy} className="btn btn-primary w-full !py-3.5">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}
          {busy ? "جاري التحقق..." : "دخول لوحة الأدمن"}
        </button>

        <div className="rounded-xl bg-elevated border border-line px-4 py-3 text-[12px] text-muted text-center">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <ShieldCheck size={14} className="text-success" />
            لوحة محمية — بيانات الدخول لدى إدارة المنصة فقط
          </span>
        </div>
      </form>
    </main>
  );
}
