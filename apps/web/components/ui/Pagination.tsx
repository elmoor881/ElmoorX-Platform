"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  if (pages <= 1) return null;
  const nums: number[] = [];
  const from = Math.max(1, Math.min(page - 2, pages - 4));
  for (let i = from; i <= Math.min(pages, from + 4); i++) nums.push(i);

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-8" aria-label="تنقل الصفحات">
      <button
        className="btn btn-ghost btn-sm !p-2 disabled:opacity-40"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="السابق"
      >
        <ChevronRight size={16} />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-9 h-9 rounded-xl text-[13px] font-black tnum border transition-all ${
            n === page
              ? "bg-[var(--primary-soft)] text-primary border-[color-mix(in_srgb,var(--primary)_40%,transparent)]"
              : "text-muted border-line hover:text-content hover:border-line-strong"
          }`}
          aria-current={n === page ? "page" : undefined}
        >
          {n}
        </button>
      ))}
      <button
        className="btn btn-ghost btn-sm !p-2 disabled:opacity-40"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        aria-label="التالي"
      >
        <ChevronLeft size={16} />
      </button>
    </nav>
  );
}
