import Link from "next/link";
import { ChevronLeft, Home } from "lucide-react";
import type { ReactNode } from "react";

export default function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex items-center flex-wrap gap-1.5 text-[12.5px] text-muted" aria-label="مسار التنقل">
      <Link href="/" className="flex items-center gap-1 hover:text-primary transition-colors">
        <Home size={13} />
        الرئيسية
      </Link>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronLeft size={13} className="text-faint" />
          {it.href ? (
            <Link href={it.href} className="hover:text-primary transition-colors">
              {it.label}
            </Link>
          ) : (
            <span className="font-bold text-content">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export type Crumb = { label: ReactNode; href?: string };
