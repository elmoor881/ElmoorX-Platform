"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Service } from "@/lib/types";
import ServiceCard from "@/components/ui/ServiceCard";
import { LoadingState, EmptyState } from "@/components/ui/States";
import Tabs from "@/components/ui/Tabs";
import { LayoutGrid, Smartphone, Globe, Palette, Server } from "lucide-react";

const TABS = [
  { key: "all", label: "الكل", icon: <LayoutGrid size={14} /> },
  { key: "mobile", label: "موبايل", icon: <Smartphone size={14} /> },
  { key: "web", label: "ويب", icon: <Globe size={14} /> },
  { key: "design", label: "تصميم", icon: <Palette size={14} /> },
  { key: "backend", label: "خوادم", icon: <Server size={14} /> },
];

export default function DashboardServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("all");

  useEffect(() => {
    const load = () =>
      api<{ services: Service[] }>("/api/services")
        .then((d) => setServices(d.services))
        .catch(() => {})
        .finally(() => setLoading(false));
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh" && String(ev.topic) === "services") load();
    });
    return () => off();
  }, []);

  if (loading) return <LoadingState />;

  const filtered = cat === "all" ? services : services.filter((s) => s.category === cat);

  return (
    <div className="space-y-6 max-w-6xl">
      <p className="text-[13px] text-muted">
        كل الخدمات المتاحة بأسعار مصرية — اختر خدمة واطلبها مباشرة من محفظتك، وستتابع التقدم لحظياً في «الطلبات».
      </p>

      <Tabs
        tabs={TABS.map((t) => ({
          ...t,
          count: t.key === "all" ? services.length : services.filter((s) => s.category === t.key).length,
        }))}
        active={cat}
        onChange={setCat}
      />

      {filtered.length === 0 ? (
        <EmptyState title="لا توجد خدمات في هذا التصنيف" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </div>
  );
}
