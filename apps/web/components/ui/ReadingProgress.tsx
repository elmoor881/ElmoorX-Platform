"use client";

import { useEffect, useState } from "react";

/** Reading progress bar — top of long-form pages. Zero polling, rAF only. */
export default function ReadingProgress() {
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = document.documentElement;
        const max = el.scrollHeight - el.clientHeight;
        setP(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="fixed top-0 inset-x-0 h-[3px] z-[60] pointer-events-none" aria-hidden>
      <div
        className="h-full bg-gradient-to-l from-primary to-secondary transition-[width] duration-150 ease-out"
        style={{ width: `${p}%`, opacity: p > 0 ? 1 : 0 }}
      />
    </div>
  );
}
