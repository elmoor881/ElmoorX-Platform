"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Power, X } from "lucide-react";
import { api, egp } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { RentProject } from "@/lib/types";

const EMPTY = { name: "", description: "", category: "", tech: "", monthly_price_egp: 4000, deposit_egp: 15000, demo_url: "", icon: "store" };
const ICONS = [
  ["store", "مطعم/متجر"], ["clinic", "عيادة"], ["cart", "متجر"], ["gym", "صالة رياضية"], ["school", "مدرسة"], ["hotel", "فندق"],
];

export default function AdminRentProjectsPage() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<(RentProject | null) | "new">(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [busy, setBusy] = useState(false);

  const load = () =>
    api<{ projects: RentProject[] }>("/api/admin/rent-projects")
      .then((d) => {
        setProjects(d.projects);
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

  const save = async () => {
    setBusy(true);
    const body = {
      name: form.name,
      description: form.description,
      category: form.category,
      tech: form.tech,
      monthly_price_egp: parseFloat(String(form.monthly_price_egp)) || 0,
      deposit_egp: parseFloat(String(form.deposit_egp)) || 0,
      demo_url: form.demo_url,
      icon: form.icon,
    };
    try {
      if (editing === "new") {
        await api("/api/admin/rent-projects", { method: "POST", body });
        setMsg({ ok: true, text: "تمت إضافة النظام لسوق الإيجار" });
      } else if (editing) {
        await api(`/api/admin/rent-projects/${editing.id}`, { method: "PUT", body });
        setMsg({ ok: true, text: "تم تحديث النظام" });
      }
      setEditing(null);
      load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (p: RentProject) => {
    await api(`/api/admin/rent-projects/${p.id}/toggle`, { method: "POST" }).catch(() => {});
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
        <p className="text-[13px] text-muted">إدارة أنظمة السوق الجاهزة للتأجير الشهري.</p>
        <button
          onClick={() => {
            setForm({ ...EMPTY });
            setEditing("new");
          }}
          className="btn btn-primary !py-2.5 text-[13px]"
        >
          <Plus size={15} /> نظام جديد
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <div key={p.id} className={`card p-5 ${!p.active ? "opacity-55" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="chip bg-[var(--secondary-soft)] text-secondary border border-[color-mix(in_srgb,var(--secondary)_25%,transparent)] text-[11px]">{p.category}</span>
              <span className="font-mono text-[10px] text-faint" dir="ltr">{p.tech}</span>
            </div>
            <h3 className="mt-3 font-extrabold text-content text-[15px]">{p.name}</h3>
            <p className="mt-1 text-[12px] text-faint line-clamp-2">{p.description}</p>
            <div className="mt-3 flex items-center gap-3 text-[13px]">
              <span className="font-black text-gradient tnum">{egp(p.monthly_price_egp)}</span>
              <span className="text-faint">/ شهر</span>
              <span className="text-muted text-[11px] ms-auto">تأمين: {egp(p.deposit_egp)}</span>
            </div>
            <div className="mt-4 flex gap-1.5">
              <button
                onClick={() => {
                  setForm({
                    name: p.name, description: p.description, category: p.category, tech: p.tech,
                    monthly_price_egp: p.monthly_price_egp, deposit_egp: p.deposit_egp, demo_url: p.demo_url, icon: p.icon,
                  });
                  setEditing(p);
                }}
                className="btn btn-ghost !py-2 !px-3 text-[12px] flex-1"
              >
                <Pencil size={13} /> تعديل
              </button>
              <button onClick={() => toggle(p)} className={`p-2.5 rounded-xl border ${p.active ? "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_25%,transparent)]" : "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_25%,transparent)]"}`}>
                <Power size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setEditing(null)}>
          <div className="glass-strong w-full max-w-lg p-7 space-y-4 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setEditing(null)} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-elevated text-muted"><X size={18} /></button>
            <h3 className="text-lg font-black text-content">{editing === "new" ? "نظام جديد للإيجار" : "تعديل النظام"}</h3>

            <input className="input" placeholder="اسم النظام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <textarea rows={3} className="input resize-none" placeholder="الوصف" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input" placeholder="التصنيف (مطاعم، صحة...)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <input className="input" placeholder="التقنيات" dir="ltr" value={form.tech} onChange={(e) => setForm({ ...form, tech: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="الإيجار الشهري" value={form.monthly_price_egp} onChange={(e) => setForm({ ...form, monthly_price_egp: parseFloat(e.target.value) })} />
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="التأمين المسترد" value={form.deposit_egp} onChange={(e) => setForm({ ...form, deposit_egp: parseFloat(e.target.value) })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select className="input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                {ICONS.map(([v, l]) => (
                  <option key={v} value={v} className="bg-elevated">{l}</option>
                ))}
              </select>
              <input dir="ltr" className="input text-start" placeholder="رابط النسخة التجريبية (اختياري)" value={form.demo_url} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} />
            </div>

            <button onClick={save} disabled={busy} className="btn btn-primary w-full !py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={15} />}
              حفظ
            </button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
