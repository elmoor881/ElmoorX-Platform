import Reveal from "@/components/Reveal";
import { MessagesSquare, FileText, Code2, Rocket } from "lucide-react";

const STEPS = [
  { icon: MessagesSquare, title: "استشارة مجانية", desc: "نستمع لفكرتك ونحدد المتطلبات الفنية والتسليمات في اجتماع قصير." },
  { icon: FileText, title: "عرض سعر واضح", desc: "عرض بالجنيه المصري مع جدول زمني ومخرجات مفصلة — بدون مفاجآت." },
  { icon: Code2, title: "تنفيذ وتتبع لحظي", desc: "فريق البناء يعمل بينما تتابع نسبة الإنجاز وتحديثات كل مرحلة في لوحتك لحظياً." },
  { icon: Rocket, title: "تسليم ونشر", desc: "نشر على الاستضافة، ربط المتاجر والمدفوعات، تدريب فريقك، ودعم بعد التسليم." },
];

export default function Process() {
  return (
    <section id="process" className="py-11 sm:py-14 border-y border-line bg-surface/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)] mb-3">آلية العمل</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            من الفكرة إلى التطبيق <span className="text-gradient">في 4 خطوات</span>
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 relative">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <div className="relative glass card-hover p-5 h-full">
                <span className="absolute -top-4 right-6 grid place-items-center w-9 h-9 rounded-xl text-white font-black text-lg shadow-lg" style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}>
                  {i + 1}
                </span>
                <span className="grid place-items-center w-10 h-10 rounded-2xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] mt-1.5">
                  <s.icon size={19} />
                </span>
                <h3 className="mt-3.5 font-extrabold text-content text-[14.5px]">{s.title}</h3>
                <p className="mt-1.5 text-[12.5px] text-muted leading-6.5">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
