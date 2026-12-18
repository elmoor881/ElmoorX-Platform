"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Power, X, Star } from "lucide-react";
import { api, egp } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { Service } from "@/lib/types";

const EMPTY = { name: "", slug: "", description: "", category: "mobile", price_egp: 10000, delivery_days: 14, features: "", popular: false };

const CAT_AR: Record<string, string> = {
  mobile: "موبايل",
  web: "ويب",
  design: "تصميم",
  backend: "خوادم",
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<(Service | null) | "new">(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [busy, setBusy] = useState(false);

  const load = () =>
    api<{ services: Service[] }>("/api/admin/services")
      .then((d) => {
        setServices(d.services);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh") load();
    });
    return () => off();
  }, []);

  const openNew = () => {
    setForm({ ...EMPTY });
    setEditing("new");
  };

  const openEdit = (s: Service) => {
    setForm({
      name: s.name,
      slug: s.slug,
      description: s.description,
      category: s.category,
      price_egp: s.price_egp,
      delivery_days: s.delivery_days,
      features: s.features.join("، "),
      popular: s.popular,
    });
    setEditing(s);
  };

  const save = async () => {
    setBusy(true);
    const body = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      category: form.category,
      price_egp: parseFloat(String(form.price_egp)) || 0,
      delivery_days: parseInt(String(form.delivery_days)) || 14,
      features: form.features.split(/[،,]/).map((x) => x.trim()).filter(Boolean),
      popular: form.popular,
    };
    try {
      if (editing === "new") {
        await api("/api/admin/services", { method: "POST", body });
        setMsg({ ok: true, text: "تمت إضافة الخدمة" });
      } else if (editing) {
        await api(`/api/admin/services/${editing.id}`, { method: "PUT", body });
        setMsg({ ok: true, text: "تم تحديث الخدمة والأسعار لحظياً" });
      }
      setEditing(null);
      load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (s: Service) => {
    await api(`/api/admin/services/${s.id}/toggle`, { method: "POST" }).catch(() => {});
    load();
  };

  if (loading) {
    return <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  if (loadError) {
    return <div className="max-w-7xl"><ErrorState onRetry={() => { setLoading(true); load(); }} /></div>;
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-[13px] text-muted">تحكّم في الخدمات والأسعار المعروضة على الموقع — التحديث يظهر للعملاء فوراً.</p>
        <button onClick={openNew} className="btn btn-primary !py-2.5 text-[13px]"><Plus size={15} /> خدمة جديدة</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s) => (
          <div key={s.id} className={`card p-5 ${!s.active ? "opacity-55" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="chip bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] text-[11px]">{CAT_AR[s.category] || s.category}</span>
              {s.popular && <span className="chip chip-hot text-[10px]"><Star size={11} /> الأكثر طلباً</span>}
            </div>
            <h3 className="mt-3 font-extrabold text-content text-[15px]">{s.name}</h3>
            <p className="mt-1 text-[12px] text-faint line-clamp-2">{s.description}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-xl font-black text-gradient tnum">{egp(s.price_egp)}</span>
              <span className="text-[11px] text-faint">/ {s.delivery_days} يوم</span>
            </div>
            <div className="mt-4 flex gap-1.5">
              <button onClick={() => openEdit(s)} className="btn btn-ghost !py-2 !px-3 text-[12px] flex-1"><Pencil size={13} /> تعديل</button>
              <button onClick={() => toggle(s)} className={`p-2.5 rounded-xl border ${s.active ? "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_25%,transparent)]" : "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_25%,transparent)]"}`} title={s.active ? "إخفاء" : "تفعيل"}>
                <Power size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* edit/new modal */}
      {editing !== null && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setEditing(null)}>
          <div className="glass-strong w-full max-w-lg p-7 space-y-4 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setEditing(null)} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-elevated text-muted"><X size={18} /></button>
            <h3 className="text-lg font-black text-content">{editing === "new" ? "خدمة جديدة" : "تعديل الخدمة"}</h3>

            <div className="grid grid-cols-2 gap-3">
              <input className="input" placeholder="اسم الخدمة" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input" placeholder="المعرّف (slug) — بالإنجليزية" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <textarea rows={3} className="input resize-none" placeholder="الوصف" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {[["mobile", "موبايل"], ["web", "ويب"], ["design", "تصميم"], ["backend", "خوادم"]].map(([v, l]) => (
                  <option key={v} value={v} className="bg-elevated">{l}</option>
                ))}
              </select>
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="السعر (ج.م)" value={form.price_egp} onChange={(e) => setForm({ ...form, price_egp: parseFloat(e.target.value) })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="مدة التنفيذ (أيام)" value={form.delivery_days} onChange={(e) => setForm({ ...form, delivery_days: parseInt(e.target.value) })} />
              <label className="flex items-center gap-2.5 px-4 rounded-xl bg-elevated border border-line cursor-pointer">
                <input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })} className="accent-primary" />
                <span className="text-[13px] text-muted">الأكثر طلباً</span>
              </label>
            </div>
            <input className="input" placeholder="المميزات مفصولة بفواصل: كود مصدري، دعم 3 أشهر..." value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />

            <button onClick={save} disabled={busy} className="btn btn-primary w-full !py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={15} />}
              {editing === "new" ? "إضافة الخدمة" : "حفظ التغييرات"}
            </button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
