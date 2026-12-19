"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Top route-transition progress bar — tech-styled electric line with a glow
 * head and a mono percentage readout. Starts on internal link clicks /
 * back-forward navigation, completes when the route settles.
 *
 * Implementation is DOM-driven (refs only) so it never re-renders the tree.
 */
export default function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const barRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const valueRef = useRef(0);
  const shownRef = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const setValue = (v: number) => {
    valueRef.current = v;
    if (pctRef.current) pctRef.current.textContent = String(Math.round(v));
    if (barRef.current) barRef.current.style.width = `${v}%`;
  };

  const show = () => {
    if (shownRef.current) return;
    shownRef.current = true;
    setValue(0);
    if (wrapRef.current) {
      wrapRef.current.style.opacity = "1";
      wrapRef.current.style.pointerEvents = "auto";
    }
    // ease towards 88% while the new route streams in
    const grow = () => {
      if (!shownRef.current) return;
      const next = valueRef.current + (90 - valueRef.current) * 0.09;
      setValue(next);
      if (next < 88) requestAnimationFrame(grow);
    };
    requestAnimationFrame(grow);
  };

  const finish = () => {
    if (!shownRef.current) return;
    setValue(100);
    const t = setTimeout(() => {
      if (wrapRef.current) {
        wrapRef.current.style.opacity = "0";
        wrapRef.current.style.pointerEvents = "none";
      }
      shownRef.current = false;
      const reset = setTimeout(() => setValue(0), 260);
      timers.current.push(reset);
    }, 180);
    timers.current.push(t);
  };

  useEffect(() => {
    // route settled → complete the bar
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (!href || href.startsWith("#") || a.hasAttribute("download") || a.target === "_blank") return;
      // same-origin only
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      show();
    };
    const onPop = () => show();
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      timers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={wrapRef}
      className="route-progress"
      style={{ opacity: 0, pointerEvents: "none" }}
      aria-hidden
    >
      <div className="route-progress-track">
        <div ref={barRef} className="route-progress-bar" style={{ width: "0%" }} />
      </div>
      <span ref={labelRef} className="route-progress-label font-mono text-[9.5px] font-bold tracking-[0.14em] text-secondary tnum" dir="ltr">
        ELMOORX<span className="text-faint">/</span>LOADING <span ref={pctRef} className="text-primary">0</span>%
      </span>
    </div>
  );
}
