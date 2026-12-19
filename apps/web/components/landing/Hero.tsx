"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FolderSearch, Layers, Sparkles, Headset, Rocket, ShieldCheck } from "lucide-react";
import { realtime } from "@/lib/realtime";
import { loadSite } from "@/lib/site";
import Typewriter from "@/components/ui/Typewriter";

const PHRASES = [
  "ابنِ مستقبلك الرقمي.",
  "Build Your Digital Future.",
  "حلول برمجية قوية.",
  "Powerful Software Solutions.",
  "اكتشف. استأجر. ابنِ.",
  "Discover. Rent. Build.",
  "تقنية بلا حدود.",
  "Technology Without Limits.",
];

/** Circuit traces — thin electric-blue PCB traces with right-angle turns
 *  ending in glowing cyan nodes, mirrored on both edges (identity v7). */
function CircuitTraces() {
  const trace = "var(--secondary)";
  const traceDim = "color-mix(in srgb, var(--primary) 55%, transparent)";
  const node = "var(--secondary)";
  return (
    <svg
      className="absolute inset-0 h-full w-full opacity-[0.42] pointer-events-none hidden sm:block"
      viewBox="0 0 1440 700"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
    >
      <g stroke={trace} strokeOpacity="0.5" strokeWidth="1.4">
        <path d="M0 150 H150 L190 190 H300" stroke={traceDim} />
        <path d="M0 260 H110 L150 300 H240" />
        <path d="M0 420 H180" stroke={traceDim} />
        <path d="M0 540 H130 L170 500 H260" stroke={traceDim} />
      </g>
      <g fill={node}>
        <circle cx="300" cy="190" r="3.2" />
        <circle cx="240" cy="300" r="2.6" opacity="0.8" />
        <circle cx="180" cy="420" r="3" opacity="0.75" />
        <circle cx="260" cy="500" r="2.6" opacity="0.8" />
      </g>
      <g stroke={trace} strokeOpacity="0.5" strokeWidth="1.4">
        <path d="M1440 130 H1300 L1260 170 H1140" stroke={traceDim} />
        <path d="M1440 310 H1330 L1290 350 H1200" />
        <path d="M1440 450 H1260" />
        <path d="M1440 590 H1310 L1270 550 H1180" stroke={traceDim} />
      </g>
      <g fill={node}>
        <circle cx="1140" cy="170" r="3.2" />
        <circle cx="1200" cy="350" r="2.6" opacity="0.8" />
        <circle cx="1260" cy="450" r="3" opacity="0.75" />
        <circle cx="1180" cy="550" r="2.6" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Floating satellite chips — tiny glass micro-cards orbiting the brand stage.
 *  Purely decorative + one live (presence) so the stage feels alive without
 *  the heavy pipeline terminal. */
function StageSatellites({ online }: { online: number | null }) {
  const items = [
    {
      icon: <Rocket size={13} />,
      label: "تسليم من 7 أيام",
      pos: "-top-3 start-0 sm:start-2",
      anim: "chip-float-a",
      delay: "0.6s",
    },
    {
      icon: <ShieldCheck size={13} />,
      label: "ضمان و دعم 24/7",
      pos: "top-[42%] -end-1 sm:-end-3",
      anim: "chip-float-b",
      delay: "1.4s",
    },
    {
      icon: <Headset size={13} />,
      label:
        online !== null
          ? `${online.toLocaleString("en-US")} متصل الآن`
          : "منصة مصرية 100%",
      pos: "-bottom-4 start-3 sm:start-14",
      anim: "chip-float-a",
      delay: "2.1s",
      live: online !== null,
    },
  ];
  return (
    <>
      {items.map((it, i) => (
        <span
          key={i}
          className={`absolute ${it.pos} z-10 ${it.anim} glass rounded-2xl px-3.5 py-2 inline-flex items-center gap-2 text-[11.5px] font-bold text-content shadow-pop pointer-events-none select-none`}
          style={{ animationDelay: it.delay }}
          aria-hidden
        >
          <span className={`text-secondary ${it.live ? "animate-glow" : ""}`}>{it.icon}</span>
          <span className="tnum">{it.label}</span>
        </span>
      ))}
    </>
  );
}

/** The official ElmoorX lockup on its midnight stage — obsidian plate ringed
 *  with electric orbits and halo glows (identity v7 «Cyber Glass»). */
function BrandStage({ parallaxRef }: { parallaxRef?: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={parallaxRef} className="stage-parallax">
      <div className="brand-frame relative mx-auto w-fit px-10 py-10 sm:px-16 sm:py-14" aria-label="ElmoorX">
        {/* halo glows behind the mark */}
        <div
          className="absolute -inset-12 sm:-inset-16 rounded-full blur-[90px] animate-glow animate-aurora pointer-events-none"
          style={{ background: "radial-gradient(closest-side, rgba(0,163,255,0.30), rgba(46,124,246,0.12) 60%, transparent)" }}
          aria-hidden
        />
        <div
          className="absolute inset-0 rounded-full blur-[70px] pointer-events-none opacity-70"
          style={{ background: "radial-gradient(closest-side, rgba(56,189,248,0.18), transparent)" }}
          aria-hidden
        />
        {/* star sparks */}
        <div className="absolute -inset-8 bloom-bg opacity-80 pointer-events-none" aria-hidden />

        {/* rotating orbits — the official mark's electric orbit, echoed twice */}
        <span
          className="absolute -inset-5 rounded-[30%] border-2 border-dashed animate-orbit pointer-events-none"
          style={{ borderColor: "color-mix(in srgb, var(--secondary) 45%, transparent)" }}
          aria-hidden
        />
        <span
          className="absolute -inset-10 hidden sm:block rounded-[30%] border animate-orbit pointer-events-none"
          style={{
            borderColor: "color-mix(in srgb, var(--primary) 38%, transparent)",
            animationDirection: "reverse",
            animationDuration: "22s",
          }}
          aria-hidden
        />

        {/* THE OFFICIAL LOGO — used exactly as it is (full lockup) */}
        <div className="relative animate-float">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-full.webp"
            alt="ElmoorX"
            width={420}
            height={274}
            className="w-[320px] sm:w-[420px] h-auto drop-shadow-[0_22px_46px_rgba(0,163,255,0.35)]"
            draggable={false}
            fetchPriority="high"
          />
        </div>

        {/* stage platform — the electric ring beneath the mark */}
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[112%] h-9 rounded-[50%] border-2 animate-glow pointer-events-none"
          style={{
            borderColor: "color-mix(in srgb, var(--primary) 55%, transparent)",
            boxShadow: "0 12px 44px -8px rgba(0,163,255,0.55), inset 0 0 26px -10px rgba(0,163,255,0.55)",
          }}
          aria-hidden
        />
        <div
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[150%] h-12 rounded-[50%] blur-xl opacity-70 pointer-events-none"
          style={{ background: "rgba(0,163,255,0.30)" }}
          aria-hidden
        />
      </div>
    </div>
  );
}

export default function Hero() {
  const [online, setOnline] = useState<number | null>(null);
  const [hero, setHero] = useState({ title: "نحوّل فكرتك إلى تطبيق أو موقع احترافي", sub: "" });
  const [announcement, setAnnouncement] = useState("");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const parallaxRAF = useRef(0);

  useEffect(() => {
    const off = realtime.onEvent((ev) => {
      if (ev.type === "presence") setOnline(Number(ev.online));
    });
    realtime.connect();

    // site settings — lazy connection: single-flight cached fetch, kicked off
    // when the browser is idle so the hero paints instantly.
    const fetchSite = () => {
      loadSite()
        .then((s: Record<string, unknown>) => {
          if (s.hero_title) setHero((h) => ({ ...h, title: String(s.hero_title) }));
          if (s.hero_sub) setHero((h) => ({ ...h, sub: String(s.hero_sub) }));
          if (s.announcement) setAnnouncement(String(s.announcement));
        })
        .catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(fetchSite, { timeout: 1800 });
      return () => {
        cancelIdleCallback(id);
        off();
      };
    }
    const t = setTimeout(fetchSite, 250);
    return () => {
      clearTimeout(t);
      off();
    };
  }, []);

  /* Desktop-only subtle pointer parallax on the brand stage (flexible,
   * spring-eased, disabled for touch + reduced-motion users). */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(parallaxRAF.current);
      parallaxRAF.current = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 14;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;
        stage.style.setProperty("--px", `${x.toFixed(2)}px`);
        stage.style.setProperty("--py", `${y.toFixed(2)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(parallaxRAF.current);
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-28 pb-14 sm:pt-32 sm:pb-20">
      {/* midnight tech background — grid + circuit traces + star sparks */}
      <div className="absolute inset-0 grid-bg" aria-hidden />
      <CircuitTraces />
      <div className="absolute inset-0 bloom-bg opacity-60" aria-hidden />
      <div
        className="absolute -top-44 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-[150px] pointer-events-none animate-glow animate-aurora"
        style={{ background: "rgba(0,163,255,0.13)" }}
        aria-hidden
      />
      <div
        className="absolute top-1/4 -right-40 w-[460px] h-[460px] rounded-full blur-[130px] pointer-events-none"
        style={{ background: "rgba(46,124,246,0.10)" }}
        aria-hidden
      />
      <div
        className="absolute bottom-0 -left-32 w-[420px] h-[420px] rounded-full blur-[130px] pointer-events-none animate-glow"
        style={{ background: "rgba(56,189,248,0.10)" }}
        aria-hidden
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* copy */}
          <div>
            <div className="inline-flex items-center gap-2 chip chip-gold mb-5">
              <Sparkles size={14} />
              منصة مصرية 100% — أسعار بالجنيه المصري
            </div>

            <h1 className="text-[1.55rem] sm:text-[1.9rem] xl:text-[2.2rem] font-black leading-[1.32] text-content">
              {hero.title}
            </h1>

            {/* typewriter rotation — direction-safe (AR/EN) */}
            <div className="mt-3 h-8 text-lg sm:text-xl font-extrabold">
              <span className="text-gradient">
                <Typewriter phrases={PHRASES} />
              </span>
            </div>

            <p className="mt-3 text-muted text-[14.5px] leading-8 max-w-xl">
              {hero.sub || (
                <>
                  <bdi className="font-bold text-content">ElmoorX</bdi> شريكك الموثوق في الخدمات البرمجية — تطوير تطبيقات
                  الموبايل والويب، سوق لتأجير الأنظمة الجاهزة، وجهاز تسويق متكامل يعمل لحساب مشروعك.
                </>
              )}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <Link href="/projects" className="btn btn-primary btn-lg w-full sm:w-auto">
                <FolderSearch size={17} />
                استكشاف المشاريع
                <ArrowLeft size={16} />
              </Link>
              <Link href="/services" className="btn btn-secondary btn-lg w-full sm:w-auto">
                <Layers size={17} />
                استعراض الخدمات
              </Link>
            </div>

            {/* official brand tagline — ornamental flourish */}
            <div className="flourish mt-6 max-w-xs" dir="ltr" aria-hidden>
              <span className="font-display text-[11px] font-bold tracking-[0.3em] text-gold whitespace-nowrap">
                BUILD <span className="text-primary">•</span> INNOVATE <span className="text-primary">•</span> GROW
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13px] text-muted">
              <span className="flex items-center gap-2">
                <span className="pulse-dot" />
                اتصال لحظي نشط
              </span>
              {online !== null && (
                <span className="tnum">
                  <b className="text-primary">{online.toLocaleString("en-US")}</b> متصل الآن
                </span>
              )}
              <span>دعم فني 24/7</span>
              <span>تسليم من 7 أيام</span>
            </div>
          </div>

          {/* brand stage + floating satellite chips (pipeline card removed) */}
          <div className="relative py-8 sm:py-10">
            <StageSatellites online={online} />
            <BrandStage parallaxRef={stageRef} />

            {announcement && (
              <div className="mt-8 mx-2 glass px-4 py-3 flex items-center gap-3 text-[13px] animate-rise">
                <span className="chip chip-hot shrink-0">عرض خاص</span>
                <span className="text-muted">{announcement}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
