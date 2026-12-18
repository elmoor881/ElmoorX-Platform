import Reveal from "@/components/Reveal";

const TESTIMONIALS = [
  {
    name: "م. كريم الشريف",
    role: "صاحب سلسلة مطاعم — القاهرة",
    text: "استأجرت نظام المطاعم من ElmoorX بدل ما أبنِ تطبيق من الصفر، وفي أسبوع كان التطبيق شغال بطلب وتوصيل وعملاء واثقين. الوفر كان بالمئات من الجنيهات.",
    stars: 5,
  },
  {
    name: "د. منى فتحي",
    role: "مديرة مركز طبي — الجيزة",
    text: "نظام العيادات غيّر طريقة عملنا: الحجوزات بتنظم نفسها والمرضى بيستلموا تذكير لحظي. والدعم الفني بيرد فوراً من داخل المنصة.",
    stars: 5,
  },
  {
    name: "أحمد سمير",
    role: "مؤسس متجر إلكتروني — الإسكندرية",
    text: "طلبت متجر إلكتروني ومدفوعات فوري وانستاباي — التسليم كان قبل الموعد، ولوحة التحكم بالعربي وسهلة. تجربة تُنصح بها.",
    stars: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="chip !text-warning !border-[color-mix(in_srgb,var(--warning)_35%,transparent)] !bg-[var(--warning-soft)] mb-3">قالوا عن ElmoorX</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            قصص استخدام <span className="text-gradient">من السوق المصري</span>
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}>
              <figure className="glass card-hover p-5 h-full flex flex-col">
                <div className="flex gap-1 text-warning" aria-label={`${t.stars} نجوم`}>
                  {Array.from({ length: t.stars }).map((_, s) => (
                    <svg key={s} viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path d="M9.05 2.9c.3-.9 1.6-.9 1.9 0l1.3 4h4.2c.95 0 1.35 1.2.58 1.8l-3.4 2.5 1.3 4c.3.9-.75 1.65-1.53 1.1L10 13.9l-3.4 2.4c-.78.55-1.83-.2-1.53-1.1l1.3-4-3.4-2.5c-.77-.6-.37-1.8.58-1.8h4.2l1.3-4z" />
                    </svg>
                  ))}
                </div>
                <blockquote className="mt-3 text-[13.5px] text-muted leading-7 grow">«{t.text}»</blockquote>
                <figcaption className="mt-4 pt-3.5 border-t border-line flex items-center gap-3">
                  <span
                    className="grid place-items-center w-10 h-10 rounded-full font-black text-white text-[15px]"
                    style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
                  >
                    {t.name.replace("م. ", "").replace("د. ", "").charAt(0)}
                  </span>
                  <span>
                    <span className="block font-extrabold text-content text-[14px]">{t.name}</span>
                    <span className="block text-[12px] text-faint">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
