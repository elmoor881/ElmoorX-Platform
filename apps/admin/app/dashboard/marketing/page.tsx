"use client";

import { useEffect, useState } from "react";
import { Loader2, Megaphone, UserPlus, Mail, Plus, X } from "lucide-react";
import { api, egp, fmtDateTime } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { AdminToast } from "@/components/AdminShell";
import { ErrorState } from "@/components/ui";
import type { Campaign, Lead, MessageItem } from "@/lib/types";

const CHANNEL_LABEL: Record<string, string> = {
  facebook: "فيسبوك", instagram: "انستجرام", google: "جوجل", tiktok: "تيك توك", email: "بريد",
};

type Tab = "campaigns" | "leads" | "messages";

export default function AdminMarketingPage() {
  const [tab, setTab] = useState<Tab>("campaigns");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", channel: "facebook", budget_egp: 5000, target: "" });

  const load = async () => {
    try {
      const [c, l, m] = await Promise.all([
        api<{ campaigns: Campaign[] }>("/api/admin/campaigns"),
        api<{ leads: Lead[] }>("/api/admin/leads"),
        api<{ messages: MessageItem[] }>("/api/admin/messages"),
      ]);
      setCampaigns(c.campaigns);
      setLeads(l.leads);
      setMessages(m.messages);
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const createCampaign = async () => {
    try {
      await api("/api/admin/campaigns", { method: "POST", body: { ...form, status: "active" } });
      setMsg({ ok: true, text: "تم إنشاء الحملة" });
      setCreating(false);
      load();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "خطأ" });
    }
  };

  const setCampaignStatus = async (id: string, status: string) => {
    await api(`/api/admin/campaigns/${id}`, { method: "PUT", body: { status } }).catch(() => {});
    load();
  };

  const setLeadStatus = async (id: string, status: string) => {
    await api(`/api/admin/leads/${id}`, { method: "POST", body: { status } }).catch(() => {});
    load();
  };

  const setMessageStatus = async (id: string, status: string) => {
    await api(`/api/admin/messages/${id}`, { method: "POST", body: { status } }).catch(() => {});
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
      <div className="flex gap-2">
        {([["campaigns", `الحملات (${campaigns.length})`], ["leads", `العملاء المحتملون (${leads.length})`], ["messages", `رسائل الدعم (${messages.length})`]] as [Tab, string][]).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`chip !py-2.5 !px-4 border transition-all ${
              tab === k ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_40%,transparent)]" : "bg-elevated text-muted border-line hover:border-line-strong"
            }`}
          >
            {k === "campaigns" ? <Megaphone size={14} className="inline" /> : k === "leads" ? <UserPlus size={14} className="inline" /> : <Mail size={14} className="inline" />}
            {" "}{label}
          </button>
        ))}
      </div>

      {/* campaigns */}
      {tab === "campaigns" && (
        <div className="space-y-4">
          <button onClick={() => setCreating(true)} className="btn btn-primary !py-2.5 text-[13px]"><Plus size={15} /> حملة جديدة</button>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {campaigns.map((c) => {
              const budgetPct = c.budget_egp > 0 ? Math.min(100, (c.spent_egp / c.budget_egp) * 100) : 0;
              return (
                <div key={c.id} className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-content text-[14px] truncate">{c.name}</h3>
                    <span className={`chip border text-[10px] shrink-0 ${c.status === "active" ? "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]" : c.status === "paused" ? "bg-[var(--warning-soft)] text-warning border-[color-mix(in_srgb,var(--warning)_30%,transparent)]" : "bg-elevated text-muted border-line"}`}>
                      {c.status === "active" ? "نشطة" : c.status === "paused" ? "متوقفة" : "مسودة"}
                    </span>
                  </div>
                  <div className="mt-2 text-[12px] text-muted">{CHANNEL_LABEL[c.channel] || c.channel} · {c.target}</div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-elevated border border-line py-2.5">
                      <div className="text-[15px] font-black text-content tnum">{c.impressions.toLocaleString("en-US")}</div>
                      <div className="text-[10px] text-faint">ظهور</div>
                    </div>
                    <div className="rounded-xl bg-elevated border border-line py-2.5">
                      <div className="text-[15px] font-black text-primary tnum">{c.clicks.toLocaleString("en-US")}</div>
                      <div className="text-[10px] text-faint">نقرات</div>
                    </div>
                    <div className="rounded-xl bg-elevated border border-line py-2.5">
                      <div className="text-[15px] font-black text-secondary tnum">{c.leads.toLocaleString("en-US")}</div>
                      <div className="text-[10px] text-faint">عملاء</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[11.5px] text-muted mb-1.5">
                      <span>الميزانية</span>
                      <span className="tnum">{egp(c.spent_egp)} / {egp(c.budget_egp)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-elevated overflow-hidden">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--secondary))]" style={{ width: `${budgetPct}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex gap-1.5">
                    {c.status !== "active" && (
                      <button onClick={() => setCampaignStatus(c.id, "active")} className="btn btn-primary !py-2 !px-3 text-[11.5px] flex-1">تشغيل</button>
                    )}
                    {c.status === "active" && (
                      <button onClick={() => setCampaignStatus(c.id, "paused")} className="btn btn-ghost !py-2 !px-3 text-[11.5px] flex-1">إيقاف مؤقت</button>
                    )}
                    {c.status !== "completed" && (
                      <button onClick={() => setCampaignStatus(c.id, "completed")} className="btn btn-ghost !py-2 !px-3 text-[11.5px]">إنهاء</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* leads */}
      {tab === "leads" && (
        <div className="space-y-3.5">
          {leads.length === 0 ? (
            <div className="card p-10 text-center text-muted text-[14px]">لا يوجد عملاء محتملون بعد</div>
          ) : (
            leads.map((l) => (
              <div key={l.id} className="card p-5 flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-content text-[14.5px]">{l.name}</h3>
                    <span className={`chip border text-[10px] ${l.status === "new" ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_30%,transparent)]" : l.status === "converted" ? "bg-[var(--success-soft)] text-success border-[color-mix(in_srgb,var(--success)_30%,transparent)]" : "bg-elevated text-muted border-line"}`}>
                      {l.status === "new" ? "جديد" : l.status === "contacted" ? "تم التواصل" : l.status === "converted" ? "تحول لعميل" : "مغلق"}
                    </span>
                  </div>
                  <div className="mt-1 text-[12px] text-faint" dir="ltr">{l.email} {l.phone && `· ${l.phone}`}</div>
                  <div className="mt-1 text-[12.5px] text-primary">مهتم بـ: {l.service}</div>
                  {l.message && <p className="mt-2 text-[13px] text-muted leading-7">{l.message}</p>}
                  <div className="mt-1.5 text-[11px] text-faint">{fmtDateTime(l.created_at)}</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {l.status === "new" && (
                    <button onClick={() => setLeadStatus(l.id, "contacted")} className="btn btn-ghost !py-2 !px-3 text-[11.5px]">تم التواصل</button>
                  )}
                  <button onClick={() => setLeadStatus(l.id, "converted")} className="btn btn-primary !py-2 !px-3 text-[11.5px]">تحول لعميل</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* messages */}
      {tab === "messages" && (
        <div className="space-y-3.5">
          {messages.length === 0 ? (
            <div className="card p-10 text-center text-muted text-[14px]">لا توجد رسائل بعد</div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="card p-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-extrabold text-content text-[14.5px]">{m.subject || "بدون عنوان"}</h3>
                    <div className="text-[12px] text-faint mt-0.5">{m.name} · <span dir="ltr">{m.email}</span> · {fmtDateTime(m.created_at)}</div>
                  </div>
                  {m.status === "open" ? (
                    <button onClick={() => setMessageStatus(m.id, "answered")} className="btn btn-primary !py-2 !px-3 text-[11.5px]">تم الرد</button>
                  ) : (
                    <span className="chip bg-[var(--success-soft)] text-success border border-[color-mix(in_srgb,var(--success)_30%,transparent)] text-[11px]">تم الرد</span>
                  )}
                </div>
                <p className="mt-2.5 text-[13px] text-muted leading-7">{m.body}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* new campaign modal */}
      {creating && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setCreating(false)}>
          <div className="glass-strong w-full max-w-md p-7 space-y-4 relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setCreating(false)} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-elevated text-muted"><X size={18} /></button>
            <h3 className="text-lg font-black text-content">حملة تسويقية جديدة</h3>
            <input className="input" placeholder="اسم الحملة" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className="input" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                {Object.entries(CHANNEL_LABEL).map(([v, l]) => (
                  <option key={v} value={v} className="bg-elevated">{l}</option>
                ))}
              </select>
              <input dir="ltr" type="number" className="input text-start tnum" placeholder="الميزانية (ج.م)" value={form.budget_egp} onChange={(e) => setForm({ ...form, budget_egp: parseFloat(e.target.value) })} />
            </div>
            <input className="input" placeholder="الجمهور المستهدف" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            <button onClick={createCampaign} className="btn btn-primary w-full !py-3">إنشاء وتشغيل</button>
          </div>
        </div>
      )}

      <AdminToast msg={msg} />
    </div>
  );
}
