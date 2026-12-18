"use client";

import { useState, type FormEvent } from "react";
import { BellRing, Send, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { AdminToast } from "@/components/AdminShell";

const KINDS = [
  ["info", "معلومة"], ["success", "نجاح"], ["warning", "تحذير"], ["system", "نظام"], ["order", "طلبات"], ["rental", "إيجار"], ["wallet", "محفظة"],
];

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [kind, setKind] = useState("info");
  const [target, setTarget] = useState("all");
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api<{ recipients: number }>("/api/admin/notifications/broadcast", {
        method: "POST",
        body: { title, body, kind, target: target === "user" ? `user:${userId}` : target },
      });
      setMsg({ ok: true, text: `تم الإرسال إلى ${data.recipients} مستخدم — وصلت لحظياً عبر WebSocket` });
      setTitle("");
      setBody("");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "خطأ" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <form onSubmit={submit} className="card p-7 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid place-items-center w-10 h-10 rounded-2xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_20%,transparent)]">
            <BellRing size={18} />
          </span>
          <div>
            <h2 className="font-black text-content text-[15px]">بث إشعار لحظي</h2>
            <p className="text-[12px] text-faint">يصل فوراً — بدون تحديث الصفحة وبدون Polling</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map(([v, l]) => (
              <option key={v} value={v} className="bg-elevated">{l}</option>
            ))}
          </select>
          <select className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="all" className="bg-elevated">كل المستخدمين</option>
            <option value="admins" className="bg-elevated">المشرفين فقط</option>
            <option value="user" className="bg-elevated">مستخدم محدد (ID)</option>
          </select>
        </div>

        {target === "user" && (
          <input dir="ltr" className="input text-start" placeholder="معرف المستخدم (UUID)" value={userId} onChange={(e) => setUserId(e.target.value)} required />
        )}

        <input className="input" placeholder="عنوان الإشعار" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea rows={4} className="input resize-none" placeholder="نص الإشعار..." value={body} onChange={(e) => setBody(e.target.value)} required />

        <button type="submit" disabled={busy} className="btn btn-primary w-full !py-3.5">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
          {busy ? "جاري الإرسال..." : "بث الإشعار الآن"}
        </button>
      </form>

      <div className="mt-5 rounded-2xl bg-[var(--primary-soft)] border border-[color-mix(in_srgb,var(--primary)_20%,transparent)] px-5 py-4 text-[12.5px] text-primary/80 leading-7">
        <b className="block mb-1">كيف تعمل المنطقة اللحظية؟</b>
        الواجهات متصلة بمحرك الإشعارات (Rust WebSocket) عبر مسار <code dir="ltr">/rt</code>، والخادم يدفع الأحداث للمشتركين
        المستهدفين (كل المستخدمين / دور / مستخدم واحد) في نفس اللحظة، مع إعادة اتصال تلقائي ذكية عند الانقطاع.
      </div>

      <AdminToast msg={msg} />
    </div>
  );
}
