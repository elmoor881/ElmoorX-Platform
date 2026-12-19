"use client";

/** Lazy single-flight loader for site settings — the hero, stats band and
 *  footer all need the same payload, so we fetch it exactly once per session
 *  (idle-time, deduped, cached) instead of once per component. */

export interface SiteStats {
  stat_projects: number;
  stat_clients: number;
  stat_satisfaction: number;
  stat_rentals: number;
}

export interface SiteSettings {
  hero_title?: string;
  hero_sub?: string;
  announcement?: string;
  [k: string]: unknown;
}

let cache: Promise<Record<string, unknown>> | null = null;

export function loadSite(): Promise<Record<string, unknown>> {
  if (!cache) {
    cache = fetch("/api/site")
      .then((r) => r.json())
      .then((d) => (d?.settings as Record<string, unknown>) || {})
      .catch(() => ({}) as Record<string, unknown>);
  }
  return cache;
}

/** Run the fetch when the browser is idle — never blocks first paint. */
export function loadSiteIdle(): Promise<Record<string, unknown>> {
  if (typeof window === "undefined") return Promise.resolve({});
  return new Promise((resolve) => {
    const start = () => loadSite().then(resolve);
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(start, { timeout: 2000 });
    } else {
      setTimeout(start, 200);
    }
  });
}
