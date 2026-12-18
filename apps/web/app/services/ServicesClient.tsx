"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Service } from "@/lib/types";
import Reveal from "@/components/Reveal";
import ServiceCard from "@/components/ui/ServiceCard";
import Tabs from "@/components/ui/Tabs";
import Pagination from "@/components/ui/Pagination";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Smartphone, Globe, Palette, Server, LayoutGrid } from "lucide-react";

const PAGE_SIZE = 9;

const TABS = [
  { key: "all", label: "الكل", icon: <LayoutGrid size={14} /> },
  { key: "mobile", label: "موبايل", icon: <Smartphone size={14} /> },
  { key: "web", label: "ويب", icon: <Globe size={14} /> },
  { key: "design", label: "تصميم", icon: <Palette size={14} /> },
  { key: "backend", label: "خوادم", icon: <Server size={14} /> },
];

export default function ServicesClient() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [cat, setCat] = useState("all");
  const [page, setPage] = useState(1);

  const load = () =>
    api<{ services: Service[] }>("/api/services")
      .then((d) => {
        setServices(d.services);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh" && String(ev.topic) === "services") load();
    });
    return () => off();
  }, []);

  const filtered = useMemo(
    () => (cat === "all" ? services : services.filter((s) => s.category === cat)),
    [services, cat]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categories = useMemo(() => {
    const have = new Set(services.map((s) => s.category));
    return TABS.filter((t) => t.key === "all" || have.has(t.key));
  }, [services]);

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Tabs
          tabs={categories.map((t) => ({
            ...t,
            count: t.key === "all" ? services.length : services.filter((s) => s.category === t.key).length,
          }))}
          active={cat}
          onChange={(k) => {
            setCat(k);
            setPage(1);
          }}
        />
        <span className="text-[12px] text-faint tnum">{filtered.length} خدمة</span>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : loadError && services.length === 0 ? (
        <div className="mt-10">
          <ErrorState onRetry={() => { setLoading(true); load(); }} />
        </div>
      ) : shown.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((s, idx) => (
            <Reveal key={s.id} delay={idx * 50}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState title="لا توجد خدمات في هذا التصنيف حالياً" hint="جرّب تصنيفاً آخر أو تواصل معنا لطلب خدمة مخصصة." />
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
