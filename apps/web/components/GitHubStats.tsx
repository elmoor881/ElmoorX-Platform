"use client";

import { useEffect, useState } from "react";
import { Star, GitFork } from "lucide-react";

interface Stats {
  repo: string;
  stars: number;
  forks: number;
  open_issues: number;
}

/**
 * Real GitHub stars/forks only — rendered server-validated via /api/github.
 * Hidden entirely when no repo is linked or the API is unavailable.
 */
export default function GitHubStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/github", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setStats(d?.stats || null))
      .catch(() => {});
  }, []);

  if (!stats) return null;

  return (
    <a
      href={`https://github.com/${stats.repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 card px-3.5 py-2.5 !rounded-xl hover:border-[color-mix(in_srgb,var(--primary)_40%,var(--border))] transition-colors"
    >
      <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" className="text-content" aria-hidden>
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.66.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
      <span className="flex items-center gap-1.5 text-[12px] font-bold text-muted tnum">
        <Star size={13} className="text-warning fill-current" />
        {stats.stars.toLocaleString("en-US")}
      </span>
      <span className="flex items-center gap-1.5 text-[12px] font-bold text-muted tnum">
        <GitFork size={13} className="text-primary" />
        {stats.forks.toLocaleString("en-US")}
      </span>
    </a>
  );
}
