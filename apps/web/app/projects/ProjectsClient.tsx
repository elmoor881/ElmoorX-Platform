"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { RentProject } from "@/lib/types";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ui/ProjectCard";
import Tabs from "@/components/ui/Tabs";
import Pagination from "@/components/ui/Pagination";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { LayoutGrid } from "lucide-react";

const PAGE_SIZE = 9;

export default function ProjectsClient() {
  const [projects, setProjects] = useState<RentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [cat, setCat] = useState("all");
  const [page, setPage] = useState(1);

  const load = () =>
    api<{ projects: RentProject[] }>("/api/rentals/projects")
      .then((d) => {
        setProjects(d.projects);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (ev.type === "refresh" && String(ev.topic) === "projects") load();
    });
    return () => off();
  }, []);

  const categories = useMemo(() => {
    const cats = [...new Set(projects.map((p) => p.category))];
    return [
      { key: "all", label: "الكل", icon: <LayoutGrid size={14} />, count: projects.length },
      ...cats.map((c) => ({ key: c, label: c, count: projects.filter((p) => p.category === c).length })),
    ];
  }, [projects]);

  const filtered = useMemo(
    () => (cat === "all" ? projects : projects.filter((p) => p.category === cat)),
    [projects, cat]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mt-10">
      {categories.length > 1 && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Tabs
            tabs={categories}
            active={cat}
            onChange={(k) => {
              setCat(k);
              setPage(1);
            }}
          />
          <span className="text-[12px] text-faint tnum">{filtered.length} مشروع</span>
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : loadError && projects.length === 0 ? (
        <div className="mt-10">
          <ErrorState onRetry={() => { setLoading(true); load(); }} />
        </div>
      ) : shown.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, idx) => (
            <Reveal key={p.id} delay={idx * 50}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState title="لا توجد مشاريع في هذا التصنيف" hint="تصفح باقي التصنيفات أو تواصل معنا لبناء مشروعك الخاص." />
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
