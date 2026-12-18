import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProjectDetailsClient from "@/app/projects/[id]/ProjectDetailsClient";

const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:4000";

interface RentProjectApi {
  id: string;
  name: string;
  description: string;
  category: string;
  tech: string;
  monthly_price_egp: number;
  deposit_egp: number;
  demo_url: string;
  icon: string;
  active: boolean;
}

async function fetchProjects(): Promise<RentProjectApi[]> {
  try {
    const res = await fetch(`${BACKEND}/api/rentals/projects`, { cache: "no-store" });
    if (!res.ok) return [];
    const j = (await res.json()) as { projects?: RentProjectApi[] };
    return j.projects || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const projects = await fetchProjects();
  const p = projects.find((x) => x.id === id);
  if (!p) return { title: "المشروع غير موجود" };
  return {
    title: `${p.name} — نظام جاهز للاستئجار الشهري`,
    description: p.description,
  };
}

export default async function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projects = await fetchProjects();
  const project = projects.find((x) => x.id === id);
  if (!project) notFound();

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "المشاريع", href: "/projects" }, { label: project.name }]} />
          <ProjectDetailsClient initial={project} />
        </div>
      </main>
      <Footer />
    </>
  );
}
