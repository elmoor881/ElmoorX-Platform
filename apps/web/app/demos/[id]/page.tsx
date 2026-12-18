import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DemoSession from "@/app/demos/[id]/DemoSession";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:4000";

async function fetchProject(id: string) {
  try {
    const res = await fetch(`${BACKEND}/api/rentals/projects`, { cache: "no-store" });
    if (!res.ok) return null;
    const j = (await res.json()) as { projects?: { id: string; name: string; demo_url: string }[] };
    return j.projects?.find((p) => p.id === id) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await fetchProject(id);
  return { title: p ? `تجربة ${p.name} — نسخة حية` : "نسخة تجريبية" };
}

export default async function DemoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await fetchProject(id);

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "النسخ التجريبية", href: "/demos" }, { label: project?.name || "تجربة" }]} />
          <DemoSession
            id={id}
            name={project?.name || ""}
            demoUrl={project?.demo_url || ""}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
