"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Rocket, PauseCircle, PlayCircle, ScrollText, KeyRound, ExternalLink } from "lucide-react";
import { api, fmtDateTime } from "@/lib/api";
import { AdminToast } from "@/components/AdminShell";
import type { RenderService, RenderDeploy } from "@/lib/types";

const DEPLOY_STATUS: Record<string, { label: string; cls: string }> = {
  live: { label: "يعمل", cls: "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]" },
  build_in_progress: { label: "جاري البناء", cls: "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_30%,transparent)]" },
  created: { label: "تم الإنشاء", cls: "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_30%,transparent)]" },
  pre_deploy_in_progress: { label: "تحضير النشر", cls: "bg-[var(--secondary-soft)] text-secondary border-[color-mix(in_srgb,var(--secondary)_30%,transparent)]" },
  deactivated: { label: "معطل", cls: "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_30%,transparent)]" },
  deploy_failed: { label: "فشل", cls: "bg-[var(--danger-soft)] text-danger border-[color-mix(in_srgb,var(--danger)_30%,transparent)]" },
  canceled: { label: "ملغي", cls: "bg-elevated text-muted border-line" },
};

export default function AdminRenderPage() {
  const [services, setServices] = useState<RenderService[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deploys, setDeploys] = useState<Record<string, RenderDeploy[]>>({});
  const [logs, setLogs] = useState<Record<string, Array<{ message: string; timestamp: string; level: string }>>>({});

  const load = () =>
    api<{ services: RenderService[]; count: number; api_key_present: boolean }>("/api/admin/render/overview")
      .then((d) => setServices(d.services))
      .catch((e) => setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" }))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const triggerDeploy = async (s: RenderService) => {
    setBusyId(s.id);
    try {
      await api(`/api/admin/render/services/${s.id}/deploys`, { method: "POST" });
      setMsg({ ok: true, text: `تم تشغيل نشر جديد لـ ${s.name} — تابع الحالة من قسم النشرات` });
      if (expanded === s.id) loadDeploys(s.id);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusyId(null);
    }
  };

  const toggleSuspend = async (s: RenderService) => {
    setBusyId(s.id);
    const action = s.suspended === "suspended" ? "resume" : "suspend";
    try {
      await api(`/api/admin/render/services/${s.id}/${action}`, { method: "POST" });
      setMsg({ ok: true, text: action === "suspend" ? `تم تعليق ${s.name}` : `تم استئناف ${s.name}` });
      setTimeout(load, 1500);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    } finally {
      setBusyId(null);
    }
  };

  const loadDeploys = async (id: string) => {
    try {
      const d = await api<{ deploys: RenderDeploy[] }>(`/api/admin/render/services/${id}/deploys`);
      setDeploys((prev) => ({ ...prev, [id]: d.deploys }));
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  const loadLogs = async (id: string) => {
    try {
      const d = await api<{ logs: Array<{ message: string; timestamp: string; level: string }> }>(`/api/admin/render/logs/${id}`);
      setLogs((prev) => ({ ...prev, [id]: d.logs }));
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  const expand = async (id: string) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    if (!deploys[id]) loadDeploys(id);
    if (!logs[id]) loadLogs(id);
  };

  if (loading) {
    return <div className="grid place-items-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="card p-5 flex items-center gap-3 flex-wrap">
        <KeyRound size={18} className="text-primary" />
        <div className="text-[13px] text-muted">
          التحكم الكامل بحساب Render عبر الـ API الرسمي — تشغيل النشر، تعليق/استئناف الخدمات، وقراءة السجلات.
        </div>
        <button onClick={load} className="btn btn-ghost !py-2 !px-3 text-[12px] ms-auto">
          <RefreshCw size={14} /> تحديث
        </button>
      </div>

      {services.length === 0 ? (
        <div className="card p-10 text-center text-muted text-[14px]">لا توجد خدمات — أنشئ الخدمات من render.yaml أو من لوحة Render</div>
      ) : (
        <div className="space-y-4">
          {services.map((s) => (
            <div key={s.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-content text-[15px]">{s.name}</h3>
                    <span className={`chip border text-[10px] ${s.suspended === "suspended" ? "bg-[var(--warning-soft)] text-warning border-[color-mix(in_srgb,var(--warning)_30%,transparent)]" : "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]"}`}>
                      {s.suspended === "suspended" ? "معلقة" : "نشطة"}
                    </span>
                    <span className="chip bg-elevated text-muted border border-line text-[10px]">{s.type} · {s.plan}</span>
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-faint font-mono truncate" dir="ltr">
                    {s.repo} · {s.branch} {s.root_dir && `· ${s.root_dir}`}
                  </div>
                  <div className="text-[11px] text-faint mt-1">آخر تحديث: {fmtDateTime(String(s.updated_at))}</div>
                </div>

                <div className="flex gap-1.5 shrink-0 flex-wrap">
                  <button
                    onClick={() => triggerDeploy(s)}
                    disabled={busyId === s.id}
                    className="btn btn-primary !py-2.5 !px-4 text-[12.5px]"
                    title="نشر نسخة جديدة"
                  >
                    {busyId === s.id ? <Loader2 size={14} className="animate-spin" /> : <Rocket size={14} />}
                    نشر الآن
                  </button>
                  <button
                    onClick={() => toggleSuspend(s)}
                    disabled={busyId === s.id}
                    className={`p-2.5 rounded-xl border ${s.suspended === "suspended" ? "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_25%,transparent)]" : "bg-[var(--warning-soft)] text-warning border-[color-mix(in_srgb,var(--warning)_25%,transparent)]"}`}
                    title={s.suspended === "suspended" ? "استئناف الخدمة" : "تعليق الخدمة"}
                  >
                    {s.suspended === "suspended" ? <PlayCircle size={16} /> : <PauseCircle size={16} />}
                  </button>
                  <button onClick={() => expand(s.id)} className="btn btn-ghost !py-2.5 !px-3.5 text-[12.5px]">
                    <ScrollText size={14} /> النشرات والسجلات
                  </button>
                  {s.dashboard_url && (
                    <a href={String(s.dashboard_url)} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl border border-line text-muted hover:text-primary" title="فتح في Render">
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </div>

              {expanded === s.id && (
                <div className="mt-5 pt-5 border-t border-line grid gap-5 lg:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-content text-[13px]">آخر النشرات</h4>
                      <button onClick={() => loadDeploys(s.id)} className="text-[11px] text-primary hover:underline">تحديث</button>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pe-1">
                      {(deploys[s.id] || []).map((d) => {
                        const st = DEPLOY_STATUS[d.status] || { label: d.status, cls: "bg-elevated text-muted border-line" };
                        return (
                          <div key={d.id} className="rounded-xl bg-elevated border border-line px-3.5 py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[12px] font-bold text-content truncate" dir="ltr">{d.commit.message || "—"}</div>
                              <div className="text-[10.5px] text-faint font-mono" dir="ltr">{String(d.commit.id).slice(0, 7)} · {fmtDateTime(d.created_at)}</div>
                            </div>
                            <span className={`chip border text-[10px] shrink-0 ${st.cls}`}>{st.label}</span>
                          </div>
                        );
                      })}
                      {!deploys[s.id] && <p className="text-[12px] text-faint">جاري التحميل...</p>}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-content text-[13px]">سجلات الخدمة (آخر 60 سطر)</h4>
                      <button onClick={() => loadLogs(s.id)} className="text-[11px] text-primary hover:underline">تحديث</button>
                    </div>
                    <div className="rounded-xl bg-surface border border-line p-3 max-h-56 overflow-y-auto font-mono text-[11px] leading-5" dir="ltr">
                      {(logs[s.id] || []).length === 0 ? (
                        <span className="text-faint">لا توجد سجلات أو جاري التحميل...</span>
                      ) : (
                        logs[s.id].map((l, i) => (
                          <div key={i} className="text-muted">
                            <span className="text-faint select-none">{String(l.timestamp).slice(11, 19)} </span>
                            <span className={l.level === "error" ? "text-danger" : l.level === "warn" ? "text-warning" : "text-success/80"}>{l.message}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
