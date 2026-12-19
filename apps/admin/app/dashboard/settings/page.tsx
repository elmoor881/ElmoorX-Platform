"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Info, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";

const FIELDS: Array<[string, string, "text" | "textarea", string]> = [
  ["site_name", "اسم الموقع", "text", "ElmoorX"],
  ["tagline", "الشعار المختصر", "text", "BUILD • INNOVATE • GROW"],
  ["hero_title", "عنوان الواجهة الرئيسية", "text", "نحوّل فكرتك إلى تطبيق أو موقع احترافي"],
  ["hero_sub", "وصف الواجهة الرئيسية", "textarea", "وصف مختصر لخدمات المنصة يظهر تحت العنوان الرئيسي"],
  ["announcement", "الشريط الإعلاني (يظهر أعلى الموقع)", "text", "مثال: خصم 20% على أول طلب"],
  ["phone", "رقم الهاتف", "text", "+20 1XX XXX XXXX"],
  ["whatsapp", "واتساب (بصيغة دولية بدون +)", "text", "20XXXXXXXXXX"],
  ["email", "البريد الإلكتروني", "text", "info@elmoorx.eg"],
  ["address", "العنوان", "text", "القاهرة الجديدة، مصر"],
  ["stat_projects", "إحصائية: عدد المشاريع", "text", "150"],
  ["stat_clients", "إحصائية: عدد العملاء", "text", "85"],
  ["stat_satisfaction", "إحصائية: نسبة الرضا %", "text", "98"],
  ["stat_rentals", "إحصائية: عدد الأنظمة المستأجرة", "text", "40"],
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwOld, setPwOld] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const load = () =>
    api<{ settings: Record<string, string> }>("/api/admin/settings")
      .then((d) => setSettings(d.settings))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh") load();
    });
    return () => off();
  }, []);

  const save = async () => {
    setBusy(true);
    try {
      await api("/api/admin/settings", { method: "PUT", body: { settings } });
      setMsg({ ok: true, text: "تم حفظ الإعدادات — تظهر على الموقع فوراً" });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async () => {
    if (!pwOld || pwNew.length < 8) {
      setMsg({ ok: false, text: "أدخل كلمة المرور الحالية والجديدة (8 أحرف على الأقل)" });
      return;
    }
    setPwBusy(true);
    try {
      await api("/api/me/password", { method: "PUT", body: { old_password: pwOld, new_password: pwNew } });
      setPwOld("");
      setPwNew("");
      setMsg({ ok: true, text: "تم تغيير كلمة المرور بنجاح" });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "تعذر تغيير كلمة المرور" });
    } finally {
      setPwBusy(false);
    }
  };

  if (loading) {
    return <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="rounded-2xl bg-[var(--primary-soft)] border border-[color-mix(in_srgb,var(--primary)_20%,transparent)] px-5 py-4 text-[12.5px] text-primary/80 flex gap-2.5">
        <Info size={16} className="shrink-0 mt-0.5" />
        <span>
          هذه الإعدادات تتحكم في محتوى الموقع العام مباشرة: نصوص الصفحة الرئيسية، بيانات التواصل، الشريط الإعلاني،
          والإحصائيات — التغييرات تظهر للزوار فوراً بدون إعادة نشر.
        </span>
      </div>

      <div className="card p-7 space-y-4">
        {FIELDS.map(([key, label, type, hint]) => (
          <div key={key} className="space-y-1.5">
            <label className="text-[13px] font-bold text-muted">{label}</label>
            {type === "textarea" ? (
              <textarea
                rows={2}
                className="input resize-none"
                placeholder={hint}
                value={settings[key] || ""}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              />
            ) : (
              <input
                className="input"
                placeholder={hint}
                value={settings[key] || ""}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              />
            )}
          </div>
        ))}

        <button onClick={save} disabled={busy} className="btn btn-primary w-full !py-3.5">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          حفظ الإعدادات
        </button>
      </div>

      <div className="card p-7 space-y-4">
        <div className="flex items-center gap-2 font-extrabold text-content text-sm">
          <ShieldCheck size={16} className="text-success" />
          تغيير كلمة المرور
        </div>
        <p className="text-[12px] text-muted -mt-2">
          يُنصح بتغيير كلمة المرور الافتراضية فوراً وحفظ الجديدة في مكان آمن — الحساب يتحكم في المنصة بالكامل.
        </p>
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted" htmlFor="pw-old">كلمة المرور الحالية</label>
          <input id="pw-old" dir="ltr" type="password" className="input text-start" placeholder="••••••••" value={pwOld} onChange={(e) => setPwOld(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted" htmlFor="pw-new">كلمة المرور الجديدة (8 أحرف على الأقل)</label>
          <input id="pw-new" dir="ltr" type="password" className="input text-start" placeholder="••••••••••" value={pwNew} onChange={(e) => setPwNew(e.target.value)} />
        </div>
        <button onClick={changePassword} disabled={pwBusy} className="btn btn-ghost w-full !py-3">
          {pwBusy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          تحديث كلمة المرور
        </button>
      </div>

      <AdminToast msg={msg} />
    </div>
  );
}
