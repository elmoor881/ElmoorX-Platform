"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import {
  Megaphone, PenTool, BarChart3, Target, Search, ArrowLeft,
} from "lucide-react";

const ITEMS = [
  { icon: Megaphone, title: "حملات إعلانية مُدارة", desc: "إدارة حملات فيسبوك وإنستجرام وجوجل وتيك توك باستهداف دقيق للسوق المصري." },
  { icon: BarChart3, title: "لوحة قياس لحظية", desc: "متابعة الميزانية والوصول والنقرات والعملاء المحتملين لحظة بلحظة من لوحة التحكم." },
  { icon: PenTool, title: "محتوى عربي احترافي", desc: "نصوص تسويقية وهوية بصرية وصور وموشن جرافيك بأسلوب يناسب جمهورك." },
  { icon: Search, title: "SEO للسوق المصري", desc: "تحسين نتائج البحث العربية، خريطة موقع، بيانات منظمة، وصفحات هبوط عالية التحويل." },
];

export default function MarketingSection() {
  return (
    <section id="marketing" className="relative py-14 sm:py-16 overflow-hidden">
      <div
        className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full blur-[130px] pointer-events-none"
        style={{ background: "var(--glow-secondary)" }}
        aria-hidden
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <Reveal>
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-3">
              <Target size={13} /> جهاز التسويق والميديا
            </span>
            <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
              مشروعك بدون تسويق <span className="text-gradient">كأنه غير موجود</span>
            </h2>
            <p className="mt-3 text-muted leading-7.5">
              جهاز تسويق وميديا متكامل داخل ElmoorX: يخطط الحملات، ينتج المحتوى، يشغّل الإعلانات، ويقيس النتائج —
              وكل شيء يظهر لك في لوحة تحكمك لحظياً بنفس المنصة.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/marketing" className="btn btn-primary !px-5">
                اكتشف جهاز التسويق
                <ArrowLeft size={15} />
              </Link>
              <Link href="/register" className="btn btn-ghost !px-5">ابدأ حسابك مجاناً</Link>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 gap-4">
            {ITEMS.map((it, i) => (
              <Reveal key={it.title} delay={i * 70}>
                <div className="glass card-hover p-4 h-full">
                  <span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--secondary-soft)] text-secondary border border-[color-mix(in_srgb,var(--secondary)_25%,transparent)]">
                    <it.icon size={18} />
                  </span>
                  <h3 className="mt-3 font-extrabold text-content text-[14.5px]">{it.title}</h3>
                  <p className="mt-1.5 text-[12px] text-muted leading-6">{it.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
