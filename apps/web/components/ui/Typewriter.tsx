"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Typewriter — rotates phrases with a sequential typing effect.
 * Direction-safe: Arabic phrases type naturally in RTL context,
 * Latin phrases are rendered LTR via dir="auto".
 * Respects prefers-reduced-motion (shows first phrase statically).
 */
export default function Typewriter({
  phrases,
  typingMs = 65,
  deletingMs = 32,
  holdMs = 2200,
  className = "",
}: {
  phrases: string[];
  typingMs?: number;
  deletingMs?: number;
  holdMs?: number;
  className?: string;
}) {
  const list = useMemo(() => (phrases.length ? phrases : [""]), [phrases]);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "holding" | "deleting">("typing");
  const idx = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      setText(list[0]);
      return;
    }
    setText("");
    setPhase("typing");
    idx.current = 0;
  }, [list]);

  useEffect(() => {
    if (reduced.current) return;
    const target = list[idx.current % list.length];
    let t: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (text.length < target.length) {
        t = setTimeout(() => setText(target.slice(0, text.length + 1)), typingMs);
      } else {
        t = setTimeout(() => setPhase("holding"), 60);
      }
    } else if (phase === "holding") {
      t = setTimeout(() => setPhase("deleting"), holdMs);
    } else {
      if (text.length > 0) {
        t = setTimeout(() => setText(target.slice(0, text.length - 1)), deletingMs);
      } else {
        idx.current = (idx.current + 1) % list.length;
        setPhase("typing");
      }
    }
    return () => clearTimeout(t);
  }, [text, phase, list, typingMs, deletingMs, holdMs]);

  return (
    <span className={`inline-block ${className}`} dir="auto" aria-live="polite">
      {text}
      {!reduced.current && <span className="caret text-secondary" aria-hidden>▌</span>}
    </span>
  );
}
