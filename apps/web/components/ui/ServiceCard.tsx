"use client";

import Link from "next/link";
import { Check, Star, Timer, ArrowLeft } from "lucide-react";
import type { Service } from "@/lib/types";
import { egp } from "@/lib/api";
import Badge from "@/components/ui/Badge";
import { ServiceIcon, SERVICE_CAT_LABEL, accentFor } from "@/components/ui/icons";

export default function ServiceCard({ service }: { service: Service }) {
  const [c1, c2] = accentFor(service.slug);

  return (
    <div className={`group card card-hover p-5 h-full flex flex-col relative ${service.popular ? "!border-[color-mix(in_srgb,var(--primary)_45%,var(--border))]" : ""}`}>
      {service.popular && (
        <span className="absolute -top-3 right-5 chip !bg-primary !text-white !border-transparent text-[11px] font-black shadow-[0_8px_20px_-8px_var(--primary)]">
          <Star size={12} className="fill-current" />
          الأكثر طلباً
        </span>
      )}

      <div className="flex items-center justify-between">
        <span
          className="grid place-items-center w-10 h-10 rounded-2xl border transition-transform duration-500 group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 14%, transparent), color-mix(in srgb, ${c2} 9%, transparent))`,
            borderColor: `color-mix(in srgb, ${c1} 30%, transparent)`,
            color: c1,
          }}
        >
          <ServiceIcon category={service.category} />
        </span>
        <Badge>{SERVICE_CAT_LABEL[service.category] || service.category}</Badge>
      </div>

      <h3 className="mt-4 text-[15.5px] font-extrabold text-content group-hover:text-primary transition-colors">
        <Link href={`/services/${service.slug}`}>{service.name}</Link>
      </h3>
      <p className="mt-1.5 text-[12.5px] text-muted leading-6.5 grow">{service.description}</p>

      <ul className="mt-3 space-y-1.5">
        {service.features.slice(0, 4).map((f) => (
          <li key={f} className="flex items-center gap-2 text-[13px] text-muted">
            <Check size={14} className="text-success shrink-0" />
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-end justify-between gap-x-3 gap-y-2.5">
        <div>
          <div className="text-[21px] font-black text-gradient tnum">{egp(service.price_egp)}</div>
          <div className="text-[11.5px] text-faint mt-1 flex items-center gap-1.5">
            <Timer size={12.5} />
            التسليم خلال {service.delivery_days} يوم
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/services/${service.slug}`}
            className="btn btn-secondary btn-sm"
            aria-label={`تفاصيل خدمة ${service.name}`}
          >
            التفاصيل
          </Link>
          <Link
            href={`/dashboard/orders?service=${service.slug}`}
            className="btn btn-primary btn-sm group/btn"
            aria-label={`طلب خدمة ${service.name}`}
          >
            اطلبها
            <ArrowLeft size={14} className="transition-transform group-hover/btn:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
