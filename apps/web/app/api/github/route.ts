import { NextResponse } from "next/server";

/**
 * Server-side GitHub stats with in-memory cache + graceful degradation.
 * Only renders real numbers — if the repo is not configured or the API
 * fails / rate-limits, the endpoint returns nulls and the UI hides the block.
 */
const CACHE_TTL_MS = 5 * 60 * 1000;
let cache: { at: number; data: GithubStats | null } = { at: 0, data: null };

interface GithubStats {
  repo: string;
  stars: number;
  forks: number;
  open_issues: number;
}

export async function GET() {
  const repo = process.env.GITHUB_REPO || process.env.NEXT_PUBLIC_GITHUB_REPO || "";
  if (!repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    return NextResponse.json({ stats: null, reason: "not_configured" });
  }

  const now = Date.now();
  if (cache.data && now - cache.at < CACHE_TTL_MS) {
    return NextResponse.json({ stats: cache.data, cached: true });
  }

  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "ElmoorX",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const res = await fetch(`https://api.github.com/repos/${repo}`, { headers, next: { revalidate: 300 } });
    if (res.status === 403 || res.status === 429) {
      // rate limited — serve stale cache if present
      if (cache.data) return NextResponse.json({ stats: cache.data, cached: true, degraded: true });
      return NextResponse.json({ stats: null, reason: "rate_limited" }, { status: 200 });
    }
    if (!res.ok) {
      return NextResponse.json({ stats: null, reason: `github_${res.status}` }, { status: 200 });
    }
    const j = (await res.json()) as { stargazers_count?: number; forks_count?: number; open_issues_count?: number };
    const data: GithubStats = {
      repo,
      stars: j.stargazers_count ?? 0,
      forks: j.forks_count ?? 0,
      open_issues: j.open_issues_count ?? 0,
    };
    cache = { at: now, data };
    return NextResponse.json({ stats: data });
  } catch {
    if (cache.data) return NextResponse.json({ stats: cache.data, cached: true, degraded: true });
    return NextResponse.json({ stats: null, reason: "network_error" }, { status: 200 });
  }
}
