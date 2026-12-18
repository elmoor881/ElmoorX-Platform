/**
 * ElmoorX official emblem — identity v7 «Cyber Glass».
 * The REAL logo artwork is used as-is (no recreation): the split silver/electric X
 * wrapped in its glowing blue orbit (transparent, aspect 419:208 ≈ 2.014:1).
 * Theme-aware: official emblem on dark, navy-ink silhouette on light surfaces.
 * The admin app is served under basePath "/admin" (see next.config.ts) —
 * public asset URLs must include it explicitly.
 */
const DARK = "/admin/brand/logo-mark.webp?v=7";
const LIGHT = "/admin/brand/logo-mark-light.png?v=7";

export default function EmblemX({ size = 36, className = "" }: { size?: number; className?: string }) {
  const w = Math.round(size * 2.0144);
  const img = (src: string, extra: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={w}
      height={size}
      aria-hidden="true"
      draggable={false}
      className={`block select-none ${extra} ${className}`}
    />
  );
  return (
    <span className="emblem-wrap inline-flex">
      {img(DARK, "emblem-dark")}
      {img(LIGHT, "emblem-light")}
    </span>
  );
}
