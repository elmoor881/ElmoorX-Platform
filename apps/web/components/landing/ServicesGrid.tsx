"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Service } from "@/lib/types";
import Reveal from "@/components/Reveal";
import ServiceCard from "@/components/ui/ServiceCard";
import { SkeletonCard } from "@/components/ui/Skeleton";

export default function ServicesGrid({ limit }: { limit?: number }) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = () =>
      api<{ services: Service[] }>("/api/services")
        .then((d) => setServices(limit ? d.services.slice(0, limit) : d.services))
        .catch(() => {})
        .finally(() => setLoading(false));
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh" && String(ev.topic) === "services") load();
    });
    return () => off();
  }, [limit]);

  return (
    <section id="services" className="relative py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)] mb-3">خدماتنا وأسعارنا</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            برمجة احترافية <span className="text-gradient">بأسعار مصرية</span> واضحة
          </h2>
          <p className="mt-3 text-muted leading-7.5">
            كل الأسعار بالجنيه المصري شاملة التحليل والتصميم والتنفيذ والاختبار. تُحدَّث الأسعار لحظياً من لوحة الأدمن.
          </p>
        </Reveal>

        {loading ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, idx) => (
              <Reveal key={s.id} delay={idx * 60}>
                <ServiceCard service={s} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-8 text-center">
          <p className="text-[13px] text-faint mb-3">محتاج نظاماً مخصصاً غير مذكور هنا؟ فريقنا يحلل فكرتك ويقدم عرض سعر مجاني.</p>
          <Link href="/marketing" className="btn btn-ghost !px-5">
            <ShoppingBag size={15} />
            تواصل للحصول على عرض سعر مخصص
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
