import Reveal from "@/components/Reveal";
import {
  ShieldCheck, Zap, Wallet, Headset, Code2, Gauge,
} from "lucide-react";

const REASONS = [
  {
    icon: Wallet,
    title: "أسعار مصرية واضحة",
    desc: "كل الأسعار بالجنيه المصري ومعروضة أمامك قبل البدء — تُدفع من محفظة داخل المنصة دون رسوم مخفية.",
  },
  {
    icon: Zap,
    title: "تحديثات لحظية",
    desc: "بنية WebSocket بالكامل: نسبة إنجاز طلبك والإشعارات تصل في نفس اللحظة، بدون أي فحص دوري.",
  },
  {
    icon: ShieldCheck,
    title: "تأمين مسترد",
    desc: "في تأجير الأنظمة يُسترد التأمين بالكامل عند إنهاء العقد — عقود واضحة وبيانات دخول فورية.",
  },
  {
    icon: Code2,
    title: "كود مصدري موثق",
    desc: "تسليم كود كامل بتقنيات حديثة (Flutter، Next.js، Rust) مع توثيق وشرح البنية لفريقك.",
  },
  {
    icon: Gauge,
    title: "أداء مؤسسي",
    desc: "خوادم Rust عالية الأداء، واجهات PWA سريعة، ونشر على بنية سحابية موثوقة بمراقبة مستمرة.",
  },
  {
    icon: Headset,
    title: "دعم فني 24/7",
    desc: "فريق دعم يجيب داخل المنصة لحظياً — من كل محافظات مصر، من الاستشارة الأولى حتى بعد التسليم.",
  },
];

export default function WhyUs() {
  return (
    <section id="why" className="py-11 sm:py-14 border-t border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-3">لماذا ElmoorX؟</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            شريك تقني <span className="text-gradient">لا مجرد مورّد</span>
          </h2>
          <p className="mt-3 text-muted leading-7.5">
            نبني منتجات رقمية تُشغّل أعمالاً حقيقية — بمعايير عالمية وسعر مصري.
          </p>
        </Reveal>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((r, i) => (
            <Reveal key={r.title} delay={i * 70}>
              <div className="card card-hover p-5 h-full">
                <span className="grid place-items-center w-10 h-10 rounded-2xl bg-[var(--primary-soft)] text-primary border border-[color-mix(in_srgb,var(--primary)_25%,transparent)]">
                  <r.icon size={19} />
                </span>
                <h3 className="mt-3.5 font-extrabold text-content text-[15px]">{r.title}</h3>
                <p className="mt-1.5 text-[12.5px] text-muted leading-6.5">{r.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
