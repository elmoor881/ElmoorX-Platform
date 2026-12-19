"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { KeyRound, X, CalendarClock, ShieldCheck } from "lucide-react";
import { api, egp } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { RentProject } from "@/lib/types";
import TechSpinner from "@/components/ui/TechSpinner";
import { useToast } from "@/components/ui/Toast";

/**
 * Rental flow modal — same business logic as before (POST /api/rentals),
 * now themed with the unified design system and reused across /rent and /projects/[id].
 */
export default function RentModal({ project, onClose }: { project: RentProject; onClose: () => void }) {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [months, setMonths] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const total = project.monthly_price_egp * months + project.deposit_egp;

  // Escape closes the modal — consistent keyboard behavior
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      await api("/api/rentals", { method: "POST", body: { project_id: project.id, months } });
      await refresh(); // sync wallet balance immediately after the charge
      setDone(true);
      toast.success("تم إرسال طلب الاستئجار", `طلب «${project.name}» قيد التأكيد — سيصلك إشعار لحظي فور التفعيل`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر إرسال الطلب";
      setError(msg);
      toast.error("تعذر إرسال الطلب", msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="glass-strong w-full max-w-lg p-7 space-y-5 relative animate-rise" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-white/10 text-muted" aria-label="إغلاق">
          <X size={18} />
        </button>

        {done ? (
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-[var(--success-soft)] text-success border border-[color-mix(in_srgb,var(--success)_30%,transparent)]">
              <ShieldCheck size={26} />
            </div>
            <h3 className="text-xl font-black text-content">تم إرسال طلب الاستئجار!</h3>
            <p className="text-[13px] text-muted leading-7">
              طلب استئجار «{project.name}» قيد التأكيد الآن — سيصلك إشعار لحظي فور التفعيل مع بيانات النسخة التجريبية.
            </p>
            <Link href="/dashboard/rentals" className="btn btn-primary !py-3 mt-2">متابعة في لوحة التحكم</Link>
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-xl font-black text-content flex items-center gap-2.5">
                <KeyRound size={20} className="text-secondary" />
                استئجار «{project.name}»
              </h3>
              <p className="mt-2 text-[13px] text-muted">اختر مدة الاستئجار — كل ما يزيد تقل تكلفة الشهر.</p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 6, 12].map((m) => (
                <button
                  key={m}
                  onClick={() => setMonths(m)}
                  className={`rounded-xl py-3 text-center border transition-all ${
                    months === m
                      ? "border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-[var(--primary-soft)] text-primary"
                      : "border-line text-muted hover:border-line-strong"
                  }`}
                >
                  <span className="block font-black text-lg tnum">{m}</span>
                  <span className="block text-[11px]">{m === 1 ? "شهر" : "أشهر"}</span>
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-elevated border border-line divide-y divide-line/70 text-[13px]">
              <div className="flex justify-between px-4 py-3 text-muted">
                <span>الإيجار ({months} × {egp(project.monthly_price_egp)})</span>
                <span className="tnum">{egp(project.monthly_price_egp * months)}</span>
              </div>
              <div className="flex justify-between px-4 py-3 text-muted">
                <span className="flex items-center gap-1.5">تأمين مسترد <ShieldCheck size={13} className="text-success" /></span>
                <span className="tnum">{egp(project.deposit_egp)}</span>
              </div>
              <div className="flex justify-between px-4 py-3 font-black text-content">
                <span>الإجمالي المطلوب الآن</span>
                <span className="text-gradient tnum text-lg">{egp(total)}</span>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">{error}</div>
            )}

            {user ? (
              <button onClick={submit} disabled={busy} className="btn btn-primary w-full !py-3.5">
                {busy ? <TechSpinner size={19} /> : <CalendarClock size={17} />}
                {busy ? "جاري الإرسال..." : "تأكيد الاستئجار والدفع من المحفظة"}
              </button>
            ) : (
              <Link href={`/login?next=/rent`} className="btn btn-primary w-full !py-3.5">سجّل دخولك للاستئجار</Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
