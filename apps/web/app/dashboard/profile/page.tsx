"use client";

import { useState, type FormEvent } from "react";
import { Save, User, Mail, Smartphone, ShieldCheck, CalendarDays, Wallet } from "lucide-react";
import { api, fmtDate, egp } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import TechSpinner from "@/components/ui/TechSpinner";

export default function ProfilePage() {
  const { user, updateUser, refresh } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api<{ user: typeof user }>("/api/me/profile", { method: "PUT", body: { name, phone } });
      if (data.user) updateUser(data.user);
      toast.success("تم حفظ التغييرات بنجاح");
      refresh();
    } catch (err) {
      toast.error("تعذر الحفظ", err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-3 max-w-5xl">
      <div className="card p-6 text-center h-fit">
        <div
          className="mx-auto grid place-items-center w-20 h-20 rounded-3xl border border-line text-3xl font-black text-white"
          style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
        >
          {user.name.charAt(0)}
        </div>
        <h2 className="mt-4 font-black text-content text-lg">{user.name}</h2>
        <p className="text-[12px] text-faint mt-1">{user.role === "admin" ? "مدير المنصة" : "عميل"}</p>
        <div className="mt-5 rounded-2xl bg-elevated border border-line p-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between text-muted">
            <span className="flex items-center gap-2"><Wallet size={14} /> الرصيد</span>
            <b className="text-gradient tnum">{egp(user.balance_egp)}</b>
          </div>
          <div className="flex items-center justify-between text-muted">
            <span className="flex items-center gap-2"><CalendarDays size={14} /> العضو منذ</span>
            <span>{fmtDate(user.created_at)}</span>
          </div>
          <div className="flex items-center justify-between text-muted">
            <span className="flex items-center gap-2"><ShieldCheck size={14} /> الحالة</span>
            <span className={user.status === "active" ? "text-success" : "text-danger"}>
              {user.status === "active" ? "نشط" : "معلق"}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="lg:col-span-2 card p-6 space-y-5">
        <h2 className="font-black text-content text-[15px]">تعديل البيانات</h2>

        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted flex items-center gap-1.5"><User size={13} /> الاسم</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        </div>
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted flex items-center gap-1.5"><Smartphone size={13} /> الهاتف</label>
          <input dir="ltr" className="input text-start" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 1xx xxx xxxx" />
        </div>
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted flex items-center gap-1.5"><Mail size={13} /> البريد (غير قابل للتعديل)</label>
          <input dir="ltr" className="input text-start opacity-60" value={user.email} disabled />
        </div>

        <button type="submit" disabled={busy} className="btn btn-primary !py-3 !px-6 text-[14px]">
          {busy ? <TechSpinner size={16} /> : <Save size={16} />}
          حفظ التغييرات
        </button>
      </form>
    </div>
  );
}
