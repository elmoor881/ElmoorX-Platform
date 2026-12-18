"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FolderSearch, Layers, Sparkles, Terminal } from "lucide-react";
import { realtime } from "@/lib/realtime";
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

type Line = { text: string; tone: "cmd" | "ok" | "success" | "dim"; progress: number };

const PIPELINE: Line[] = [
  { text: '$ elmoorx deploy --app "تطبيق توصيل"', tone: "cmd", progress: 8 },
  { text: "← تحليل المتطلبات واختيار المعمارية ... تم", tone: "ok", progress: 26 },
  { text: "← توليد واجهة Flutter + Next.js ... تم", tone: "ok", progress: 48 },
  { text: "← بناء خدمة Rust على Docker ... تم", tone: "ok", progress: 68 },
  { text: "← نشر على Render + إشعارات لحظية ... تم", tone: "ok", progress: 88 },
  { text: "✔ مشروعك أصبح مباشراً — متاح للمعاينة الآن", tone: "success", progress: 100 },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

/** Animated deploy pipeline — types the command, streams log lines, loops forever. */
function usePipeline() {
  const [lines, setLines] = useState<Line[]>([]);
  const [progress, setProgress] = useState(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      setLines(PIPELINE);
      setProgress(100);
      return;
    }

    let cancelled = false;

    (async () => {
      await wait(650);
      while (!cancelled) {
        setLines([]);
        setProgress(0);
        await wait(420);
        if (cancelled) return;

        for (const line of PIPELINE) {
          if (cancelled) return;
          if (line.tone === "cmd") {
            for (let c = 1; c <= line.text.length; c++) {
              if (cancelled) return;
              setLines([{ ...line, text: line.text.slice(0, c) }]);
              await wait(16);
            }
            setProgress(line.progress);
            await wait(300);
          } else {
            await wait(line.tone === "success" ? 520 : 700);
            if (cancelled) return;
            setLines((prev) => [...prev, line]);
            setProgress(line.progress);
          }
        }
        await wait(5200);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { lines, progress };
}

/** The official ElmoorX lockup on its midnight stage — obsidian plate ringed
 *  with electric orbits and halo glows (identity v7 «Cyber Glass»). */
function BrandStage() {
  return (
    <div className="brand-frame relative mx-auto w-fit px-8 py-8 sm:px-12 sm:py-10" aria-label="ElmoorX">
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
        className="absolute -inset-9 hidden sm:block rounded-[30%] border animate-orbit pointer-events-none"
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
          width={360}
          height={235}
          className="w-[280px] sm:w-[360px] h-auto drop-shadow-[0_22px_46px_rgba(0,163,255,0.35)]"
          draggable={false}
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

      {/* satellite sparkles */}
      <Sparkles size={15} className="absolute -top-2 -end-3 text-gold" aria-hidden />
      <Sparkles size={11} className="absolute -bottom-1 -start-4 text-bloom" aria-hidden />
      <span className="absolute top-1/2 -start-7 h-1.5 w-1.5 rounded-full bg-gold animate-glow" aria-hidden />
    </div>
  );
}

export default function Hero() {
  const [online, setOnline] = useState<number | null>(null);
  const [hero, setHero] = useState({ title: "نحوّل فكرتك إلى تطبيق أو موقع احترافي", sub: "" });
  const [announcement, setAnnouncement] = useState("");
  const { lines, progress } = usePipeline();
  const typingCmd =
    lines.length === 1 && !lines[0].text.includes("تم") && lines[0].tone === "cmd";

  useEffect(() => {
    const off = realtime.onEvent((ev) => {
      if (ev.type === "presence") setOnline(Number(ev.online));
    });
    realtime.connect();

    // site settings (single fetch, event-driven afterwards)
    fetch("/api/site")
      .then((r) => r.json())
      .then((d) => {
        const s = d?.settings || {};
        if (s.hero_title) setHero((h) => ({ ...h, title: s.hero_title }));
        if (s.hero_sub) setHero((h) => ({ ...h, sub: s.hero_sub }));
        if (s.announcement) setAnnouncement(s.announcement);
      })
      .catch(() => {});

    return () => {
      off();
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16">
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
        <div className="grid lg:grid-cols-2 gap-10 items-center">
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

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/projects" className="btn btn-primary btn-lg">
                <FolderSearch size={17} />
                استكشاف المشاريع
                <ArrowLeft size={16} />
              </Link>
              <Link href="/services" className="btn btn-secondary btn-lg">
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

          {/* brand stage + live pipeline */}
          <div className="relative">
            <BrandStage />

            {/* terminal card */}
            <div className="relative mt-9">
              <div
                className="absolute -inset-5 rounded-[2rem] blur-2xl pointer-events-none"
                style={{ background: "linear-gradient(135deg, rgba(0,163,255,0.20), rgba(56,189,248,0.12))" }}
                aria-hidden
              />
              <div className="relative glass-strong p-1.5">
                <div className="flex items-center gap-2 px-4 py-3">
                  <span className="w-3 h-3 rounded-full bg-danger/80" />
                  <span className="w-3 h-3 rounded-full bg-warning/80" />
                  <span className="w-3 h-3 rounded-full bg-success/80" />
                  <span className="ms-2 text-[12px] text-muted font-mono inline-flex items-center gap-1.5" dir="ltr">
                    <Terminal size={12} />
                    elmoorx-pipeline
                  </span>
                  <span
                    className={`ms-auto chip !text-[10px] !border-[color-mix(in_srgb,var(--success)_35%,transparent)] ${
                      progress === 100
                        ? "!bg-[var(--success-soft)] !text-success animate-glow"
                        : "!bg-[var(--secondary-soft)] !text-secondary"
                    }`}
                    dir="ltr"
                  >
                    {progress === 100 ? "DEPLOYED" : "BUILDING"}
                  </span>
                </div>
                <div
                  className="rounded-[1.05rem] bg-[color-mix(in_srgb,var(--bg)_80%,var(--surface))] border border-line px-4 sm:px-5 pt-3.5 pb-4 font-mono text-[11px] sm:text-[12.5px] leading-7 h-[250px] flex flex-col"
                  dir="ltr"
                >
                  {/* fixed-height viewport — the card never resizes; the text
                   * itself scrolls upward inside it (log-tail style) */}
                  <div className="term-viewport relative flex-1 flex flex-col justify-end overflow-hidden">
                    {lines.map((l, i) => (
                      <div key={`${i}-${l.text}`} className="flex gap-2 animate-rise">
                        <span className="text-faint select-none">{String(i + 1).padStart(2, "0")}</span>
                        <span
                          dir={l.tone === "cmd" ? "ltr" : "rtl"}
                          className={
                            l.tone === "success"
                              ? "text-success font-bold"
                              : l.tone === "ok"
                                ? "text-muted"
                                : l.tone === "dim"
                                  ? "text-faint"
                                  : "text-secondary"
                          }
                        >
                          {l.text}
                        </span>
                        {i === lines.length - 1 && typingCmd && <span className="caret" aria-hidden>▌</span>}
                      </div>
                    ))}
                    {!typingCmd && lines.length < PIPELINE.length && (
                      <div className="flex gap-2">
                        <span className="text-faint select-none">{String(lines.length + 1).padStart(2, "0")}</span>
                        <span className="caret" aria-hidden>▌</span>
                      </div>
                    )}
                  </div>

                  {/* pipeline progress */}
                  <div className="mt-3" dir="ltr">
                    <div className="flex items-center justify-between text-[10px] text-faint mb-1.5">
                      <span>pipeline progress</span>
                      <span className="tnum text-secondary font-bold">{progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[color-mix(in_srgb,var(--border)_70%,transparent)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-700 ease-out"
                        style={{
                          width: `${progress}%`,
                          background: "linear-gradient(90deg, #2E7CF6, #00A3FF, #38BDF8)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {announcement && (
              <div className="mt-5 mx-2 glass px-4 py-3 flex items-center gap-3 text-[13px]">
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
