"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ShoppingBag, Plus, X, Clock } from "lucide-react";
import { api, egp, fmtDateTime, ORDER_STATUS } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useAuth } from "@/lib/auth";
import type { Order, Service } from "@/lib/types";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/States";
import Tabs from "@/components/ui/Tabs";
import TechSpinner from "@/components/ui/TechSpinner";
import { useToast } from "@/components/ui/Toast";

function NewOrderModal({ services, onClose, onCreated, presetSlug = "" }: { services: Service[]; onClose: () => void; onCreated: () => void; presetSlug?: string }) {
  const { refresh } = useAuth();
  const toast = useToast();
  const [serviceId, setServiceId] = useState(
    services.find((s) => s.slug === presetSlug)?.id || services[0]?.id || ""
  );
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/orders", { method: "POST", body: { service_id: serviceId, title, details } });
      await refresh(); // sync wallet balance immediately after the charge
      toast.success("تم إنشاء طلبك بنجاح", "ستتابع حالته ونسبة الإنجاز لحظياً من هذه الصفحة");
      onCreated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر إنشاء الطلب";
      setError(msg);
      toast.error("تعذر إنشاء الطلب", msg);
      setBusy(false);
    }
  };

  const selected = services.find((s) => s.id === serviceId);

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm px-4" onClick={onClose}>
      <form onSubmit={submit} className="glass-strong w-full max-w-lg p-7 space-y-4 relative max-h-[90vh] overflow-y-auto animate-rise" role="dialog" aria-modal="true" aria-label="طلب خدمة جديدة" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-white/10 text-muted" aria-label="إغلاق">
          <X size={18} />
        </button>
        <h3 className="text-xl font-black text-content flex items-center gap-2.5">
          <Plus size={20} className="text-primary" />
          طلب خدمة جديدة
        </h3>

        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted">اختر الخدمة</label>
          <select className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            {services.map((s) => (
              <option key={s.id} value={s.id} className="bg-elevated">
                {s.name} — {egp(s.price_egp)} ({s.delivery_days} يوم)
              </option>
            ))}
          </select>
          {selected && (
            <div className="rounded-xl bg-[var(--primary-soft)] border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] px-4 py-3 text-[12.5px] text-primary mt-2">
              سيُخصم {egp(selected.price_egp)} من محفظتك فور تأكيد الطلب.
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted">عنوان المشروع</label>
          <input required className="input" placeholder="مثال: تطبيق توصيل لمطعمي في القاهرة" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-muted">تفاصيل المشروع</label>
          <textarea rows={4} className="input resize-none" placeholder="اشرح فكرتك، المميزات المطلوبة، والجمهور المستهدف..." value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>

        {error && <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">{error}</div>}

        <button type="submit" disabled={busy} className="btn btn-primary w-full !py-3.5">
          {busy ? <TechSpinner size={17} /> : <ShoppingBag size={16} />}
          {busy ? "جاري الإنشاء..." : "تأكيد الطلب"}
        </button>
      </form>
    </div>
  );
}

const FILTERS = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "قيد المراجعة" },
  { key: "in_progress", label: "جاري التنفيذ" },
  { key: "review", label: "تحت المراجعة" },
  { key: "completed", label: "مكتمل" },
  { key: "cancelled", label: "ملغي" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const [presetSlug, setPresetSlug] = useState("");

  const load = () => {
    api<{ orders: Order[] }>("/api/orders")
      .then((d) => {
        setOrders(d.orders);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    api<{ services: Service[] }>("/api/services")
      .then((d) => {
        setServices(d.services);
        // deep-link from service cards: /dashboard/orders?service=<slug>
        const slug = new URLSearchParams(window.location.search).get("service");
        if (slug) setPresetSlug(slug);
      })
      .catch(() => {});
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs
          tabs={FILTERS.map((f) => ({ ...f, count: f.key === "all" ? orders.length : orders.filter((o) => o.status === f.key).length }))}
          active={filter}
          onChange={setFilter}
        />
        <button onClick={() => setModal(true)} className="btn btn-primary btn-sm">
          <Plus size={15} />
          طلب جديد
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : loadError && filtered.length === 0 ? (
        <ErrorState onRetry={() => { setLoading(true); load(); }} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={22} />}
          title="لا توجد طلبات في هذا التصنيف"
          hint="ابدأ أول طلب الآن وسيتولى فريقنا التنفيذ بينما تتابع التقدم لحظياً."
          action={
            <button onClick={() => setModal(true)} className="btn btn-primary btn-sm">
              ابدأ أول طلب
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => {
            const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
            return (
              <div key={o.id} className="card card-hover p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-content text-[15px]">{o.title}</h3>
                    <p className="text-[12px] text-faint mt-1 flex items-center gap-1.5">
                      <Clock size={12} />
                      {o.service_name} · أُنشئ {fmtDateTime(o.created_at)}
                    </p>
                    {o.details && <p className="mt-2.5 text-[13px] text-muted leading-7 line-clamp-2">{o.details}</p>}
                    {o.notes && (
                      <div className="mt-2.5 rounded-xl bg-[var(--primary-soft)] border border-[color-mix(in_srgb,var(--primary)_22%,transparent)] px-3.5 py-2.5 text-[12.5px] text-primary">
                        <b className="block mb-0.5">ملاحظة الفريق:</b>
                        {o.notes}
                      </div>
                    )}
                  </div>
                  <div className="text-end shrink-0">
                    <span className={`chip border ${st.cls}`}>{st.label}</span>
                    <div className="mt-2 font-black text-gradient tnum">{egp(o.price_egp)}</div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-2 grow rounded-full bg-[color-mix(in_srgb,var(--bg)_55%,var(--elevated))] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${o.progress}%`, background: "linear-gradient(90deg, var(--primary), var(--secondary))" }}
                    />
                  </div>
                  <span className="text-[12px] font-black text-primary tnum w-10">{o.progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <NewOrderModal
          services={services}
          presetSlug={presetSlug}
          onClose={() => setModal(false)}
          onCreated={() => {
            setModal(false);
            load();
          }}
        />
      )}
    </div>
  );
}
