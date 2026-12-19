"use client";

/** ElmoorX branded spinner — two counter-rotating electric rings with a
 *  pulsing core. Pure SVG + CSS, theme-aware, no re-renders. */
export default function TechSpinner({
  size = 34,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span
      className={`relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="جاري التحميل"
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 animate-spin-slow">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeOpacity="0.28"
          strokeWidth="2"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={`${c * 0.72} ${c}`}
          style={{ filter: "drop-shadow(0 0 5px rgba(56,189,248,0.8))" }}
        />
      </svg>
      <svg
        width={size * 0.62}
        height={size * 0.62}
        viewBox={`0 0 ${size * 0.62} ${size * 0.62}`}
        className="absolute"
        style={{ animation: "spin-slow 1.15s linear infinite reverse" }}
      >
        <circle
          cx={(size * 0.62) / 2}
          cy={(size * 0.62) / 2}
          r={(size * 0.62 - 5) / 2}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${c * 0.13} ${c}`}
          style={{ filter: "drop-shadow(0 0 4px rgba(0,163,255,0.75))" }}
        />
      </svg>
      <span
        className="rounded-full animate-glow"
        style={{
          width: Math.max(3, size * 0.12),
          height: Math.max(3, size * 0.12),
          background: "linear-gradient(135deg, #7DD3FC, #00A3FF)",
          boxShadow: "0 0 10px rgba(0,163,255,0.9)",
        }}
      />
    </span>
  );
}
