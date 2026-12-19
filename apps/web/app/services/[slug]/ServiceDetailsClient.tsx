"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, Timer, ShieldCheck, Copy, Banknote, ArrowLeft,
  MessagesSquare, FileText, Code2, Rocket, Star, ChevronDown, Sparkles,
} from "lucide-react";
import { egp } from "@/lib/api";
import type { Service } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import CopyButton from "@/components/ui/CopyButton";
import ServiceCard from "@/components/ui/ServiceCard";
import Reveal from "@/components/Reveal";
import { ServiceIcon, SERVICE_CAT_LABEL, accentFor } from "@/components/ui/icons";

/* نفس خطوات آلية العمل المعتمدة في الصفحة الرئيسية — نسخة موحدة */
const STEPS = [
  { icon: MessagesSquare, title: "استشارة مجانية", desc: "نستمع لفكرتك ونحدد المتطلبات الفنية والتسليمات في اجتماع قصير." },
  { icon: FileText, title: "عرض سعر واضح", desc: "عرض بالجنيه المصري مع جدول زمني ومخرجات مفصلة — بدون مفاجآت." },
  { icon: Code2, title: "تنفيذ وتتبع لحظي", desc: "تتابع نسبة الإنجاز وتحديثات كل مرحلة في لوحتك لحظياً." },
  { icon: Rocket, title: "تسليم ونشر", desc: "نشر على الاستخدامات، تدريب فريقك، ودعم بعد التسليم." },
];

const GUARANTEES = [
  { icon: Code2, title: "الكود ملكك بالكامل", desc: "تسليم الكود المصدري جزء من المخرجات مع توثيق وشرح البنية." },
  { icon: Banknote, title: "سعر بالجنيه المصري", desc: "بدون رسوم مخفية وبدون عمولات مفاجئة — الدفع عبر محفظة المنصة." },
  { icon: ShieldCheck, title: "دعم بعد التسليم", desc: "فترة دعم مجانية تشمل إصلاح الأخطاء وتحديثات الأمان." },
  { icon: Sparkles, title: "خدمة لكل المحافظات", desc: "كل الأعمال إلكترونية: اجتماعات وتسليم رقمي ودعم لحظي." },
];

export default function ServiceDetailsClient({ service, related }: { service: Service; related: Service[] }) {
  const [c1, c2] = accentFor(service.slug);
  const [faqOpen, setFaqOpen] = useState(0);
  const orderHref = `/dashboard/orders?service=${service.slug}`;

  const faq = [
    {
      q: "كيف أطلب هذه الخدمة؟",
      a: "أنشئ حساباً مجانياً ثم اطلب الخدمة من لوحة التحكم — تحصل على رصيد ترحيبي 500 ج.م، وتُدفع باقي القيمة عبر محفظة المنصة بالجنيه المصري.",
    },
    {
      q: "هل أحصل على الكود المصدري؟",
      a: "نعم — تسليم الكود المصدري جزء من مخرجات خدمات البناء الكامل، مع توثيق وشرح البنية. أما الأنظمة المستأجرة فتبقى ملكيتها التقنية للمنصة مقابل التكلفة الشهرية.",
    },
    {
      q: "كيف أتابع تنفيذ طلبي؟",
      a: "من لوحة التحكم تتابع حالة الطلب ونسبة الإنجاز لحظياً عبر اتصال WebSocket، وتصلك إشعارات فورية عند كل تحديث أو مرحلة مراجعة.",
    },
    {
      q: "ماذا لو احتجت تعديلات أثناء العمل؟",
      a: "كل طلب يمر بمراحل مراجعة واضحة — ترى المخرجات وتطلب تعديلاتك قبل الاعتماد النهائي لكل مرحلة، فلا مفاجآت عند التسليم.",
    },
  ];

  /* mobile sticky order bar → lift the global back-to-top above it */
  useEffect(() => {
    document.body.classList.add("has-sticky-cta");
    return () => document.body.classList.remove("has-sticky-cta");
  }, []);

  return (
    <div className="mt-6">
      {/* ============ hero band ============ */}
      <Reveal dir="fade">
        <div className="card overflow-hidden">
          <div
            className="relative h-44 sm:h-56 grid place-items-center"
            style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 16%, transparent), color-mix(in srgb, ${c2} 10%, transparent)), var(--elevated)` }}
          >
            <div className="absolute inset-0 grid-bg opacity-60" />
            <span
              className="relative grid place-items-center w-[74px] h-[74px] rounded-3xl border"
              style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 20%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`,
                borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`,
                color: c1,
                boxShadow: `0 16px 40px -14px color-mix(in srgb, ${c1} 47%, transparent)`,
              }}
            >
              <ServiceIcon category={service.category} size={32} />
            </span>
            <div className="absolute top-4 start-4 flex flex-wrap gap-2">
              <Badge tone="primary">{SERVICE_CAT_LABEL[service.category] || service.category}</Badge>
              {service.popular && (
                <Badge tone="warning">
                  <Star size={11} className="fill-current" />
                  الأكثر طلباً
                </Badge>
              )}
            </div>
          </div>
          <div className="p-6">
            <h1 className="text-[1.5rem] sm:text-[1.9rem] font-black text-content leading-snug">{service.name}</h1>
            <p className="mt-2.5 text-[14px] text-muted leading-8 max-w-3xl">{service.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip !py-1.5 text-[12px]">
                <Timer size={13} className="text-primary" />
                التسليم خلال {service.delivery_days} يوم
              </span>
              <span className="chip !py-1.5 text-[12px]">
                <Banknote size={13} className="text-success" />
                الدفع بالجنيه المصري
              </span>
              <span className="chip !py-1.5 text-[12px]">
                <Code2 size={13} className="text-secondary" />
                كود مصدري مملوك لك
              </span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ============ body grid ============ */}
      <div className="mt-6 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        {/* ---- main column ---- */}
        <div className="space-y-6 min-w-0">
          {/* features */}
          <Reveal>
            <div className="card p-6">
              <h2 className="text-lg font-black text-content mb-4">ما تحصل عليه</h2>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {service.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2.5 text-[13.5px] text-muted bg-elevated border border-line rounded-xl px-3.5 py-2.5"
                  >
                    <CheckCircle2 size={15} className="text-success shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* process */}
          <Reveal>
            <div className="card p-6">
              <h2 className="text-lg font-black text-content mb-5">كيف نعمل — 4 خطوات</h2>
              <ol className="space-y-4">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className="grid place-items-center w-9 h-9 rounded-xl text-white font-black text-[13px] shrink-0"
                        style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
                      >
                        {i + 1}
                      </span>
                      {i < STEPS.length - 1 && <span className="w-px grow bg-line mt-1.5" />}
                    </div>
                    <div className="pb-1 min-w-0">
                      <h3 className="font-extrabold text-content text-[14.5px] flex items-center gap-2">
                        <s.icon size={15} className="text-secondary" />
                        {s.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] text-muted leading-6.5">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* guarantees */}
          <Reveal>
            <div className="card p-6">
              <h2 className="text-lg font-black text-content mb-4">ضمانات ElmoorX</h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {GUARANTEES.map((g) => (
                  <div key={g.title} className="rounded-xl border border-line bg-elevated px-3.5 py-3">
                    <h3 className="flex items-center gap-2 text-[13.5px] font-extrabold text-content">
                      <g.icon size={15} className="text-primary shrink-0" />
                      {g.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] text-muted leading-6.5 ps-6">{g.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* FAQ */}
          <Reveal>
            <div className="card p-6">
              <h2 className="text-lg font-black text-content mb-4">أسئلة قبل الطلب</h2>
              <div className="space-y-2">
                {faq.map((f, i) => (
                  <div key={f.q} className="rounded-xl border border-line bg-elevated overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-start text-[13.5px] font-bold text-content hover:text-primary transition-colors"
                      onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}
                      aria-expanded={faqOpen === i}
                    >
                      {f.q}
                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-faint transition-transform duration-300 ${faqOpen === i ? "rotate-180" : ""}`}
                      />
                    </button>
                    <div
                      className="grid transition-[grid-template-rows] duration-300"
                      style={{ gridTemplateRows: faqOpen === i ? "1fr" : "0fr" }}
                    >
                      <div className="overflow-hidden">
                        <p className="px-4 pb-4 text-[12.5px] text-muted leading-7">{f.a}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---- sticky sidebar ---- */}
        <Reveal dir="fade" delay={100}>
          <aside className="card-elevated p-6 space-y-5 lg:sticky lg:top-24">
            <div>
              <div className="text-[12px] text-muted font-bold">قيمة الخدمة</div>
              <div className="mt-1 text-[30px] font-black text-gradient tnum leading-none">{egp(service.price_egp)}</div>
              <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-faint">
                <Timer size={13} className="text-primary" />
                تسليم متوقع خلال {service.delivery_days} يوم من اعتماد الطلب
              </div>
            </div>

            <Link href={orderHref} className="btn btn-primary w-full !py-3.5">
              <ArrowLeft size={17} />
              اطلب الخدمة الآن
            </Link>
            <a
              href={`https://wa.me/201000000001?text=${encodeURIComponent(`السلام عليكم، مهتم بخدمة «${service.name}» من ElmoorX — ممكن تفاصيل أكثر؟`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary w-full !py-3.5"
            >
              <MessagesSquare size={17} />
              استفسر عبر واتساب
            </a>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
              <span className="text-[11.5px] text-faint flex items-center gap-1.5">
                <Copy size={12} />
                رابط الخدمة
              </span>
              <CopyButton
                value={typeof window !== "undefined" ? window.location.href : `/services/${service.slug}`}
                label="نسخ"
                compact
              />
            </div>

            <div className="flex items-center gap-2 text-[11.5px] text-faint">
              <Banknote size={13} className="text-success" />
              الدفع من محفظة المنصة — بدون عمولات خارجية
            </div>
          </aside>
        </Reveal>
      </div>

      {/* ============ related ============ */}
      {related.length > 0 && (
        <section className="mt-14">
          <Reveal dir="fade">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[1.35rem] font-black text-content">خدمات ذات صلة</h2>
              <Link href="/services" className="text-[13px] font-bold text-primary hover:underline">
                كل الخدمات
                <ArrowLeft size={13} className="inline-block ms-1" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s, i) => (
              <Reveal key={s.id} delay={i * 60}>
                <ServiceCard service={s} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ============ mobile sticky order bar ============ */}
      <div className="svc-order-bar lg:hidden" role="complementary" aria-label="شريط الطلب">
        <div className="min-w-0">
          <div className="text-[17px] font-black text-gradient tnum leading-none">{egp(service.price_egp)}</div>
          <div className="mt-1 text-[10.5px] text-faint truncate">التسليم خلال {service.delivery_days} يوم</div>
        </div>
        <Link href={orderHref} className="btn btn-primary !py-2.5 !px-5 shrink-0">
          اطلب الخدمة
          <ArrowLeft size={15} />
        </Link>
      </div>
    </div>
  );
}
