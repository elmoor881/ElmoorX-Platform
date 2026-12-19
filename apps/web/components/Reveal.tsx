"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealDir = "up" | "start" | "end" | "zoom" | "fade";

/** Scroll-triggered reveal with direction variants, spring easing and an
 *  IntersectionObserver safety net — content is NEVER left invisible. */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  dir = "up",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  dir?: RevealDir;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // safety net: browsers without IntersectionObserver (or IO failures)
    // must never leave content permanently invisible.
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.style.transitionDelay = `${delay}ms`;
            el.classList.add("is-visible");
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`reveal reveal-${dir} ${className}`}>
      {children}
    </div>
  );
}
