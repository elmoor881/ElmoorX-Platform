"use client";

import { useEffect, useMemo, useState } from "react";
import { Wallet, PlusCircle, Loader2, Search } from "lucide-react";
import { api, egp, fmtDateTime } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { User } from "@/lib/types";
import { AdminToast, StatCard } from "@/components/AdminShell";
import { LoadingState, EmptyState, Tabs, ErrorState } from "@/components/ui";

interface OverviewData {
  stats?: {
    revenue_egp?: number;
    wallet_total_egp?: number;
    [k: string]: unknown;
  };
  [k: string]: unknown;
}

export default function AdminPaymentsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [creditUser, setCreditUser] = useState<User | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [tab, setTab] = useState("all");

  const load = () => {
    Promise.all([
      api<{ users: User[] }>("/api/admin/users"),
      api<OverviewData>("/api/admin/overview"),
    ])
      .then(([u, o]) => {
        setUsers(u.users);
        setOverview(o);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // event-driven only — no polling
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = users;
    if (tab === "suspended") list = list.filter((u) => u.status === "suspended");
    if (needle) {
      list = list.filter(
        (u) => u.name.toLowerCase().includes(needle) || u.email.toLowerCase().includes(needle) || u.phone.toLowerCase().includes(needle)
      );
    }
    return [...list].sort((a, b) => b.balance_egp - a.balance_egp);
  }, [users, q, tab]);

  const submitCredit = async () => {
    if (!creditUser) return;
    const value = parseFloat(amount);
    if (isNaN(value) || value === 0) {
      setMsg({ ok: false, text: "أدخل قيمة صحيحة (سالبة للخصم)" });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await api(`/api/admin/users/${creditUser.id}/credit`, {
        method: "POST",
        body: { amount: value, note: note || (value > 0 ? "إضافة رصيد إدارية" : "خصم إداري") },
      });
      setMsg({ ok: true, text: `تم تنفيذ العملية على حساب ${creditUser.name}` });
      setCreditUser(null);
      setAmount("");
      setNote("");
      load();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "تعذر تنفيذ العملية" });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (loadError) {
    return <div className="max-w-7xl"><ErrorState onRetry={() => { setLoading(true); load(); }} /></div>;
  }

  const revenue = Number(overview?.stats?.revenue_egp || 0);
  const walletTotal = Number(overview?.stats?.wallet_total_egp || 0);

  return (
    <>
      <div className="space-y-6 max-w-6xl">
        {/* stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="إجمالي الإيرادات المحصلة" value={egp(revenue)} accent="success" hint="مجموع المدفوعات المخصومة من المحافظ" />
          <StatCard label="أرصدة المحافظ الحالية" value={egp(walletTotal)} accent="primary" hint="إجمالي الأموال المحتفظ بها داخل المنصة" />
          <StatCard label="عدد المحافظ النشطة" value={users.filter((u) => u.role === "user").length} accent="secondary" />
          <StatCard label="محافظ معلّقة" value={users.filter((u) => u.status === "suspended").length} accent="warning" />
        </div>

        {/* search + filter */}
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <Tabs
            tabs={[
              { key: "all", label: "كل المحافظ", count: users.length },
              { key: "suspended", label: "معلّقة", count: users.filter((u) => u.status === "suspended").length },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div className="relative w-72 max-w-full">
            <Search size={15} className="absolute top-1/2 -translate-y-1/2 start-3.5 text-faint" />
            <input
              className="input ps-10"
              placeholder="ابحث بالاسم أو البريد أو الهاتف..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        {/* wallet table */}
        {filtered.length === 0 ? (
          <EmptyState icon={<Wallet size={22} />} title="لا توجد نتائج" hint="جرّب كلمة بحث أخرى أو أزل عامل التصفية." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-elmoorx">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>البريد</th>
                  <th>الهاتف</th>
                  <th>الرصيد</th>
                  <th>الحالة</th>
                  <th>انضم</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className="flex items-center gap-2.5">
                        <span
                          className="grid place-items-center w-8 h-8 rounded-full text-white text-[12px] font-black shrink-0"
                          style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
                        >
                          {u.name.charAt(0)}
                        </span>
                        <span className="font-bold text-content">{u.name}</span>
                      </span>
                    </td>
                    <td dir="ltr" className="text-[12px]">{u.email}</td>
                    <td dir="ltr" className="text-[12px] tnum">{u.phone || "—"}</td>
                    <td className="font-black text-content tnum">{egp(u.balance_egp)}</td>
                    <td>
                      <span className={`chip ${u.status === "active" ? "!bg-[var(--success-soft)] !text-success" : "!bg-[var(--danger-soft)] !text-danger"}`}>
                        {u.status === "active" ? "نشط" : "معلق"}
                      </span>
                    </td>
                    <td className="text-[11.5px] text-faint">{fmtDateTime(u.created_at)}</td>
                    <td>
                      <button onClick={() => setCreditUser(u)} className="btn btn-secondary btn-sm">
                        <PlusCircle size={13} />
                        عملية رصيد
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[12px] text-faint">
          كل عملية رصيد (إضافة أو خصم) تُسجَّل في سجل حركات العميل وتصله بإشعار لحظي فور التنفيذ.
        </p>
      </div>

      {/* credit modal */}
      {creditUser && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/65 backdrop-blur-sm px-4" onClick={() => !busy && setCreditUser(null)}>
          <div className="glass-strong w-full max-w-md p-7 space-y-4 relative animate-rise" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-black text-content">عملية رصيد — {creditUser.name}</h3>
            <p className="text-[12.5px] text-muted">الرصيد الحالي: <b className="text-content tnum">{egp(creditUser.balance_egp)}</b></p>
            <div className="space-y-1.5">
              <label className="text-[13px] font-bold text-muted">المبلغ (بالجنيه — سالب للخصم)</label>
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="مثال: 500 أو -250" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-bold text-muted">سبب العملية (يظهر للعميل)</label>
              <input className="input" placeholder="مثال: مكافأة ترحيبية / تسوية" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            {msg && (
              <div className={`rounded-xl px-4 py-3 text-[13px] ${msg.ok ? "bg-[var(--success-soft)] text-success" : "bg-[var(--danger-soft)] text-danger"}`}>
                {msg.text}
              </div>
            )}
            <button onClick={submitCredit} disabled={busy} className="btn btn-primary w-full !py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <PlusCircle size={16} />}
              تنفيذ العملية
            </button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </>
  );
}
