"use client";

import { useCallback, useEffect, useState } from "react";
import { Wallet, PlusCircle, ArrowUpRight, ArrowDownLeft, Info } from "lucide-react";
import { api, egp, fmtDateTime, TX_KIND } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useAuth } from "@/lib/auth";
import type { Tx } from "@/lib/types";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import TechSpinner from "@/components/ui/TechSpinner";

export default function WalletPage() {
  const { updateUser } = useAuth();
  const toast = useToast();
  const [balance, setBalance] = useState<number | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api<{ balance_egp: number; transactions: Tx[] }>("/api/wallet")
        .then((d) => {
          setBalance(d.balance_egp);
          setTxs(d.transactions);
          setLoadError(false);
          // single source of truth: mirror the server balance into auth context
          updateUser((u) => (u ? { ...u, balance_egp: d.balance_egp } : u));
        })
        .catch(() => setLoadError(true))
        .finally(() => setLoading(false)),
    [updateUser]
  );

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, [load]);

  const topup = async (value: number) => {
    if (!(value > 0) || value > 1000000) {
      toast.error("قيمة غير صالحة", "أدخل مبلغاً بين 1 و 1,000,000 ج.م");
      return;
    }
    setBusy(true);
    try {
      await api("/api/wallet/topup", { method: "POST", body: { amount: value } });
      toast.success(`تم شحن ${egp(value)} بنجاح`, "بوابة الدفع التجريبية — وصلتك إشعار لحظي");
      setAmount("");
      await load(); // load() already syncs the auth-context balance from the server
    } catch (err) {
      toast.error("تعذر الشحن", err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingState />;
  if (loadError && balance === null)
    return <ErrorState onRetry={() => { setLoading(true); load(); }} />;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* balance card */}
      <div className="relative overflow-hidden card-elevated p-7">
        <div className="absolute -top-16 -start-16 w-56 h-56 rounded-full blur-3xl" style={{ background: "var(--glow-primary)" }} aria-hidden />
        <div className="relative">
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <Wallet size={15} className="text-primary" />
            الرصيد الحالي
          </div>
          <div className="mt-2 text-4xl font-black text-gradient tnum">{balance === null ? "…" : egp(balance)}</div>
          <p className="mt-2 text-[12px] text-faint">جميع المدفوعات والاسترجاعات داخل المنصة تُدار من هذه المحفظة</p>
        </div>
      </div>

      {/* topup */}
      <div className="card p-6">
        <h2 className="font-black text-content text-[15px] mb-1.5">شحن المحفظة</h2>
        <p className="text-[12px] text-faint mb-5 flex items-center gap-1.5">
          <Info size={13} />
          بوابة دفع تجريبية للعرض — تُضاف القيمة فوراً مع إشعار لحظي
        </p>
        <div className="flex flex-wrap gap-2.5 mb-4">
          {[500, 1000, 5000, 10000].map((v) => (
            <button
              key={v}
              onClick={() => topup(v)}
              disabled={busy}
              className="chip !py-2.5 !px-4 text-content hover:text-primary hover:border-[color-mix(in_srgb,var(--primary)_40%,transparent)] transition-all tnum disabled:opacity-50"
            >
              <PlusCircle size={14} className="text-primary" />
              +{v.toLocaleString("en-US")} ج.م
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = parseFloat(amount);
            if (!isNaN(v)) topup(v);
          }}
          className="flex gap-2.5 max-w-md"
        >
          <input
            dir="ltr"
            type="number"
            min={50}
            max={200000}
            className="input text-start tnum"
            placeholder="قيمة مخصصة: 50 - 200000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit" disabled={busy} className="btn btn-primary !py-3 shrink-0 text-[13px]">
            {busy ? <TechSpinner size={15} /> : "شحن"}
          </button>
        </form>
      </div>

      {/* transactions */}
      <div className="card p-6">
        <h2 className="font-black text-content text-[15px] mb-5">سجل الحركات</h2>
        {txs.length === 0 ? (
          <EmptyState icon={<Wallet size={20} />} title="لا توجد حركات بعد" hint="اشحن محفظتك لتبدأ الطلب أو الاستئجار." />
        ) : (
          <div className="space-y-3">
            {txs.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-elevated border border-line px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`grid place-items-center w-9 h-9 rounded-xl border shrink-0 ${
                      t.amount_egp >= 0
                        ? "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_25%,transparent)]"
                        : "!bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_25%,transparent)]"
                    }`}
                  >
                    {t.amount_egp >= 0 ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-content truncate">{t.note || TX_KIND[t.kind] || t.kind}</div>
                    <div className="text-[11px] text-faint">{TX_KIND[t.kind] || t.kind} · {fmtDateTime(t.created_at)}</div>
                  </div>
                </div>
                <span className={`font-black tnum text-[14px] shrink-0 ${t.amount_egp >= 0 ? "text-success" : "text-danger"}`} dir="ltr">
                  {t.amount_egp >= 0 ? "+" : "−"}{egp(Math.abs(t.amount_egp))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
