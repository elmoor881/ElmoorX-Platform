"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const QA = [
  {
    q: "هل الأسعار فعلاً بالجنيه المصري؟",
    a: "نعم، جميع الأسعار على المنصة بالجنيه المصري وتُدفع عبر المحفظة داخل المنصة (بوابة دفع تجريبية حالياً للعرض). لا رسوم مخفية ولا عمولات مفاجئة.",
  },
  {
    q: "ما الفرق بين بناء نظام من الصفر وتأجيره؟",
    a: "البناء من الصفر يمنحك ملكية كاملة وتخصيصاً مطلقاً ويناسب الأعمال ذات المتطلبات الخاصة. التأجير يمنحك نظاماً جاهزاً خلال أيام بتكلفة شهرية منخفضة مع تأمين مسترد عند إرجاع النظام — مناسب للمشاريع التي تريد البدء السريع.",
  },
  {
    q: "كيف أتابع تقدم مشروعي؟",
    a: "من لوحة التحكم تتابع حالة كل طلب ونسبة الإنجاز لحظياً، وتصلك الإشعارات فوراً عند كل تحديث — عبر اتصال لحظي WebSocket وليس فحصاً دورياً، فالتحديث يصل في نفس اللحظة.",
  },
  {
    q: "هل أحصل على الكود المصدري؟",
    a: "في خدمات البناء الكامل نعم — تسليم الكود المصدري جزء من المخرجات، مع توثيق وشرح البنية. أما الأنظمة المستأجرة فتبقى ملكية تقنية للمنصة مقابل التكلفة الشهرية المنخفضة.",
  },
  {
    q: "ماذا يشمل الدعم بعد التسليم؟",
    a: "كل خدمة تشمل فترة دعم مجانية (3 أشهر للتطبيقات المتقدمة و شهر واحد للباقي) تشمل إصلاح الأخطاء وتحديثات الأمان، مع إمكانية التعاقد على عقد صيانة شهري.",
  },
  {
    q: "هل تخدمون مدنًا خارج القاهرة؟",
    a: "نعم — كل أعمالنا إلكترونية: اجتماعات عبر الإنترنت، تسليم رقمي، ودعم لحظي داخل المنصة. خدمة عملاء من كل محافظات مصر.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-11 sm:py-14 border-t border-line bg-surface/40">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center">
          <span className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)] mb-3">أسئلة شائعة</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            كل ما تريد <span className="text-gradient">معرفته</span>
          </h2>
        </div>

        <div className="mt-7 space-y-2.5">
          {QA.map((item, i) => (
            <div key={i} className="glass overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-start"
                aria-expanded={open === i}
              >
                <span className="font-extrabold text-[15px] text-content">{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`text-primary shrink-0 transition-transform duration-300 ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              <div
                className="grid transition-all duration-300 ease-out"
                style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-[13px] text-muted leading-7.5">{item.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
