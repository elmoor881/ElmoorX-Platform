"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Search, Ban, CheckCircle2, PlusCircle, X } from "lucide-react";
import { api, egp, fmtDateTime } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { User as U } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<U[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [creditFor, setCreditFor] = useState<U | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const qRef = useRef("");
  const seqRef = useRef(0);

  const load = (query = "") => {
    const seq = ++seqRef.current;
    return api<{ users: U[] }>(`/api/admin/users?q=${encodeURIComponent(query)}`)
      .then((d) => {
        if (seq !== seqRef.current) return; // stale response — ignore
        setUsers(d.users);
        setLoadError(false);
      })
      .catch(() => {
        if (seq !== seqRef.current) return;
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  };

  // debounce search (300ms) — one request per pause, never per keystroke
  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== qRef.current) {
        qRef.current = q;
        load(q);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["refresh", "notification"].includes(ev.type)) load(qRef.current);
    });
    return () => off();
  }, []);

  const toggleStatus = async (u: U) => {
    try {
      await api(`/api/admin/users/${u.id}/status`, { method: "POST", body: { status: u.status === "active" ? "suspended" : "active" } });
      setMsg({ ok: true, text: `تم ${u.status === "active" ? "تعليق" : "تنشيط"} حساب ${u.name}` });
      load(q);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  const submitCredit = async () => {
    if (!creditFor) return;
    const v = parseFloat(amount);
    if (isNaN(v) || v === 0) return;
    try {
      await api(`/api/admin/users/${creditFor.id}/credit`, { method: "POST", body: { amount: v, note } });
      setMsg({ ok: true, text: `تم تحديث رصيد ${creditFor.name}` });
      setCreditFor(null);
      setAmount("");
      setNote("");
      load(q);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="card p-4 flex items-center gap-3">
        <Search size={17} className="text-faint" />
        <input
          className="input !border-0 !bg-transparent !shadow-none focus:!shadow-none"
          placeholder="ابحث بالاسم أو البريد..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
      ) : loadError ? (
        <ErrorState onRetry={() => { setLoading(true); load(qRef.current); }} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="text-muted border-b border-line text-[12.5px]">
                <th className="text-start px-5 py-3.5 font-bold">المستخدم</th>
                <th className="text-start px-3 py-3.5 font-bold">الهاتف</th>
                <th className="text-start px-3 py-3.5 font-bold">الرصيد</th>
                <th className="text-start px-3 py-3.5 font-bold">الحالة</th>
                <th className="text-start px-3 py-3.5 font-bold">تاريخ التسجيل</th>
                <th className="text-start px-5 py-3.5 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line hover:bg-elevated transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-content">{u.name}</div>
                    <div className="text-[11.5px] text-faint" dir="ltr">{u.email}</div>
                  </td>
                  <td className="px-3 py-3.5 text-muted tnum" dir="ltr">{u.phone || "—"}</td>
                  <td className="px-3 py-3.5 font-black text-primary tnum">{egp(u.balance_egp)}</td>
                  <td className="px-3 py-3.5">
                    <span className={`chip border text-[11px] ${u.role === "admin" ? "bg-[var(--secondary-soft)] text-secondary border-[color-mix(in_srgb,var(--secondary)_30%,transparent)]" : u.status === "active" ? "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]" : "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_30%,transparent)]"}`}>
                      {u.role === "admin" ? "مشرف" : u.status === "active" ? "نشط" : "معلق"}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-muted text-[12px]">{fmtDateTime(u.created_at)}</td>
                  <td className="px-5 py-3.5">
                    {u.role !== "admin" && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setCreditFor(u)}
                          className="p-2 rounded-lg bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--primary)_22%,transparent)]"
                          title="تعديل الرصيد"
                          aria-label={`تعديل رصيد ${u.name}`}
                        >
                          <PlusCircle size={15} />
                        </button>
                        <button
                          onClick={() => toggleStatus(u)}
                          className={`p-2 rounded-lg border ${u.status === "active" ? "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--danger)_22%,transparent)]" : "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_25%,transparent)] hover:bg-[color-mix(in_srgb,var(--success)_22%,transparent)]"}`}
                          title={u.status === "active" ? "تعليق الحساب" : "تنشيط الحساب"}
                          aria-label={u.status === "active" ? `تعليق حساب ${u.name}` : `تنشيط حساب ${u.name}`}
                        >
                          {u.status === "active" ? <Ban size={15} /> : <CheckCircle2 size={15} />}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* credit modal */}
      {creditFor && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setCreditFor(null)}>
        <div className="glass-strong w-full max-w-md p-7 space-y-4 relative" role="dialog" aria-modal="true" aria-label="تعديل رصيد المستخدم" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setCreditFor(null)} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-elevated text-muted" aria-label="إغلاق"><X size={18} /></button>
            <h3 className="text-lg font-black text-content">تعديل رصيد: {creditFor.name}</h3>
            <p className="text-[12px] text-muted">الرصيد الحالي: <b className="text-primary tnum">{egp(creditFor.balance_egp)}</b> — استخدم قيمة سالبة للخصم.</p>
            <input dir="ltr" type="number" className="input text-start tnum" placeholder="مثال: 1000 أو -500" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <input className="input" placeholder="سبب التعديل (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} />
            <button onClick={submitCredit} className="btn btn-primary w-full !py-3">تنفيذ</button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
