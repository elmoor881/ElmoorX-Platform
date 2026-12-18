import type { CSSProperties } from "react";

/**
 * ElmoorX logo — identity v7 (Cyber Glass).
 * Uses the OFFICIAL brand artwork as-is (transparent emblem: the split
 * silver/electric X wrapped in its glowing orbit), plus a typographic
 * wordmark matching the kit treatment: «Elmoor» liquid silver + «X» electric.
 */

const MARK = "/brand/logo-mark.webp"; // transparent emblem, aspect ≈ 419:208 (2.01:1)
const MARK_LIGHT = "/brand/logo-mark-light.png"; // solid navy ink for light surfaces

export function Emblem({
  size = 40,
  className = "",
  forLight = false,
  style,
}: {
  size?: number;
  className?: string;
  forLight?: boolean;
  style?: CSSProperties;
}) {
  const w = Math.round(size * 2.0144);
  const img = (src: string, cls: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={w}
      height={size}
      aria-hidden="true"
      draggable={false}
      className={`block select-none ${cls} ${className}`}
      style={style}
    />
  );
  if (forLight) return img(MARK_LIGHT, "");
  // theme-aware: official silver emblem on dark, navy ink silhouette on light
  return (
    <span className="emblem-wrap inline-flex">
      {img(MARK, "emblem-dark")}
      {img(MARK_LIGHT, "emblem-light")}
    </span>
  );
}

/** Typographic wordmark — «Elmoor» silver + «X» electric blue. */
export function Wordmark({
  size = 22,
  className = "",
  withTagline = false,
}: {
  size?: number;
  className?: string;
  withTagline?: boolean;
}) {
  return (
    <span className={`inline-flex flex-col items-start leading-none ${className}`} dir="ltr" aria-label="ElmoorX">
      <span
        className="font-display font-black tracking-tight"
        style={{ fontSize: size, letterSpacing: "-0.02em" }}
      >
        <span className="text-silver-gradient">Elmoor</span>
        <span className="text-gold-gradient">X</span>
      </span>
      {withTagline && (
        <span
          className="tagline-track mt-1 font-semibold text-faint uppercase"
          style={{ fontSize: Math.max(size * 0.32, 8.5) }}
          dir="ltr"
        >
          Build • Innovate • Grow
        </span>
      )}
    </span>
  );
}

/** Full logo: emblem + wordmark inline. */
export default function Logo({
  size = "md",
  withTagline = false,
  className = "",
  href = "/",
}: {
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
  className?: string;
  href?: string | null;
}) {
  const dims = { sm: 22, md: 30, lg: 40 }[size];
  const word = { sm: 16, md: 21, lg: 28 }[size];

  const inner = (
    <span className="inline-flex items-center gap-2.5 group">
      <span className="relative shrink-0 transition-transform duration-500 group-hover:scale-105">
        <Emblem size={dims} />
        <span
          aria-hidden
          className="absolute inset-0 rounded-full opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-60"
          style={{ background: "radial-gradient(60% 70% at 50% 50%, rgba(0,163,255,0.35), transparent 70%)" }}
        />
      </span>
      <Wordmark size={word} withTagline={withTagline} />
    </span>
  );

  if (!href) return <span className={className}>{inner}</span>;
  return (
    <a href={href} className={className} aria-label="ElmoorX — الصفحة الرئيسية">
      {inner}
    </a>
  );
}
