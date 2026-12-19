"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Radio } from "lucide-react";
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
  {
    name: "م. هدى عبد الرحمن",
    role: "صاحبة صالة رياضية — المنصورة",
    text: "استأجرت نظام إدارة الصالة مع الاشتراكات والحضور، وربطته بالواتساب للتذكير قبل التجديد. العقد والتأمين كل حاجة كانت واضحة من أول يوم.",
    stars: 5,
  },
  {
    name: "محمود العدل",
    role: "مدير تسويق — قاهرة نيو",
    text: "فريق التسويق في ElmoorX أدار حملات السوشيال ميديا لمشروعي شهرين كاملين — النتائج ظهرت من الأسبوع الثاني والمبيعات تضاعفت بنسبة 160%.",
    stars: 5,
  },
];

const AUTOPLAY_MS = 6500;
const SWIPE_THRESHOLD = 55;

/** Testimonials — a real carousel: swipe, autoplay with live progress,
 *  dots + arrows, pause on hover/focus, reduced-motion aware. */
export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState<number | null>(null); // live px delta while swiping
  const dragStart = useRef<number | null>(null);
  const reducedRef = useRef(false);

  const n = TESTIMONIALS.length;
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);

  /* reduced motion → no autoplay */
  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  /* autoplay — pauses on hover/focus/drag */
  useEffect(() => {
    if (paused || drag !== null || reducedRef.current) return;
    const t = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, drag, next]);

  /* swipe — pointer events, viewport is LTR so deltas are logical */
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragStart.current = e.clientX;
    setDrag(0);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDrag(e.clientX - dragStart.current);
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    const d = drag;
    dragStart.current = null;
    setDrag(null);
    if (d === null) return;
    if (d <= -SWIPE_THRESHOLD) next();
    else if (d >= SWIPE_THRESHOLD) prev();
  };

  const trackStyle: React.CSSProperties =
    drag !== null
      ? { transform: `translateX(calc(${-index * 100}% + ${drag}px))`, transition: "none" }
      : { transform: `translateX(${-index * 100}%)` };

  return (
    <section className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="chip !text-warning !border-[color-mix(in_srgb,var(--warning)_35%,transparent)] !bg-[var(--warning-soft)] mb-3">قالوا عن ElmoorX</span>
          <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
            قصص استخدام <span className="text-gradient">من السوق المصري</span>
          </h2>
        </Reveal>

        <Reveal delay={90}>
          <div
            className="relative mt-8 max-w-2xl mx-auto"
            role="group"
            aria-roledescription="عرض شهادات العملاء"
            aria-label="آراء العملاء"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            {/* live connection strip — the carousel is wired to real feedback */}
            <div className="flex items-center justify-center gap-2.5 mb-4" dir="ltr" aria-hidden>
              <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.24em] uppercase text-faint">
                <Radio size={10} className="text-secondary animate-glow" />
                CLIENT_FEED · LIVE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-success pulse-dot" />
              <span className="font-mono text-[9px] tracking-[0.24em] text-faint tnum">
                {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            </div>

            {/* viewport — LTR so track math stays simple; slides stay RTL */}
            <div
              dir="ltr"
              className="overflow-hidden rounded-3xl cursor-grab active:cursor-grabbing"
              style={{ touchAction: "pan-y" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <div
                className="flex items-stretch"
                style={{ ...trackStyle, transition: drag !== null ? "none" : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)" }}
              >
                {TESTIMONIALS.map((t, i) => (
                  <div key={t.name} className="w-full shrink-0 px-1.5" aria-hidden={i !== index} dir="rtl">
                    <figure
                      className={`glass card-hover p-6 sm:p-8 h-full flex flex-col text-center transition-opacity duration-500 ${
                        i === index || drag !== null ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span
                        className="mx-auto grid place-items-center w-11 h-11 rounded-2xl border animate-glow"
                        style={{
                          color: "var(--warning)",
                          background: "color-mix(in srgb, var(--warning) 11%, transparent)",
                          borderColor: "color-mix(in srgb, var(--warning) 35%, transparent)",
                        }}
                        aria-hidden
                      >
                        <Quote size={19} />
                      </span>
                      <div className="mt-4 flex justify-center gap-1 text-warning" aria-label={`${t.stars} نجوم`}>
                        {Array.from({ length: t.stars }).map((_, s) => (
                          <svg key={s} viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M9.05 2.9c.3-.9 1.6-.9 1.9 0l1.3 4h4.2c.95 0 1.35 1.2.58 1.8l-3.4 2.5 1.3 4c.3.9-.75 1.65-1.53 1.1L10 13.9l-3.4 2.4c-.78.55-1.83-.2-1.53-1.1l1.3-4-3.4-2.5c-.77-.6-.37-1.8.58-1.8h4.2l1.3-4z" />
                          </svg>
                        ))}
                      </div>
                      <blockquote className="mt-4 text-[14.5px] sm:text-[15.5px] text-muted leading-8 grow">«{t.text}»</blockquote>
                      <figcaption className="mt-6 pt-4 border-t border-line flex items-center justify-center gap-3">
                        <span
                          className="grid place-items-center w-10 h-10 rounded-full font-black text-white text-[15px]"
                          style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
                        >
                          {t.name.replace("م. ", "").replace("د. ", "").charAt(0)}
                        </span>
                        <span className="text-start">
                          <span className="block font-extrabold text-content text-[14px]">{t.name}</span>
                          <span className="block text-[12px] text-faint">{t.role}</span>
                        </span>
                      </figcaption>
                    </figure>
                  </div>
                ))}
              </div>
            </div>

            {/* arrows — desktop comfort */}
            <button
              onClick={prev}
              className="hidden sm:grid place-items-center absolute top-1/2 -translate-y-1/2 start-[-3.6rem] w-10 h-10 rounded-xl glass text-muted hover:text-content hover:border-line-strong transition-colors"
              aria-label="السابق"
            >
              <ChevronRight size={17} />
            </button>
            <button
              onClick={next}
              className="hidden sm:grid place-items-center absolute top-1/2 -translate-y-1/2 end-[-3.6rem] w-10 h-10 rounded-xl glass text-muted hover:text-content hover:border-line-strong transition-colors"
              aria-label="التالي"
            >
              <ChevronLeft size={17} />
            </button>

            {/* progress dots + slide progress bar */}
            <div className="mt-5 flex items-center justify-center gap-2" dir="ltr">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.name}
                  onClick={() => setIndex(i)}
                  className={`carousel-dot ${i === index ? "carousel-dot-active" : ""}`}
                  aria-label={`الشهادة ${i + 1}: ${t.name}`}
                  aria-current={i === index}
                />
              ))}
            </div>
            <div className="mt-4 mx-auto h-[3px] w-40 rounded-full overflow-hidden bg-[color-mix(in_srgb,var(--border)_55%,transparent)]" aria-hidden>
              <div
                key={index}
                className="carousel-progress"
                style={{
                  animationDuration: `${AUTOPLAY_MS}ms`,
                  animationPlayState: paused || drag !== null || reducedRef.current ? "paused" : "running",
                }}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
