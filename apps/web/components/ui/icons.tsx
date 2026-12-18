import type { ReactNode } from "react";
import {
  Store, Stethoscope, ShoppingCart, Dumbbell, GraduationCap, Building2,
  Smartphone, Globe, Palette, Server, LayoutGrid, type LucideIcon,
} from "lucide-react";

export const RENT_ICONS: Record<string, LucideIcon> = {
  store: Store,
  clinic: Stethoscope,
  cart: ShoppingCart,
  gym: Dumbbell,
  school: GraduationCap,
  hotel: Building2,
};

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  mobile: Smartphone,
  web: Globe,
  design: Palette,
  backend: Server,
};

export const SERVICE_CAT_LABEL: Record<string, string> = {
  mobile: "موبايل",
  web: "ويب",
  design: "تصميم",
  backend: "خوادم",
};

/**
 * Deterministic accent pair per key — presentation only, never fake data.
 * Values are CSS variables defined per theme in globals.css (--a1..--a6),
 * so accents stay accessible in both dark and light palettes.
 */
const ACCENTS: [string, string][] = [
  ["var(--a1)", "var(--a2)"],
  ["var(--a2)", "var(--a5)"],
  ["var(--a1)", "var(--a4)"],
  ["var(--a3)", "var(--a4)"],
  ["var(--a5)", "var(--a2)"],
  ["var(--a6)", "var(--a1)"],
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function accentFor(key: string): [string, string] {
  return ACCENTS[hash(key || "x") % ACCENTS.length];
}

export function RentIcon({ icon, size = 22, className = "" }: { icon: string; size?: number; className?: string }) {
  const Icon = RENT_ICONS[icon] || LayoutGrid;
  return <Icon size={size} className={className} />;
}

export function ServiceIcon({ category, size = 20, className = "" }: { category: string; size?: number; className?: string }) {
  const Icon = SERVICE_ICONS[category] || Globe;
  return <Icon size={size} className={className} />;
}

export function IconGlyph({ glyph, children }: { glyph?: ReactNode; children: ReactNode }) {
  void glyph;
  return <>{children}</>;
}
