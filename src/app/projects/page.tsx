import type { Metadata } from "next";
import { getProjects } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ProjectsDirectoryClient } from "@/components/ProjectsDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & Products",
  description:
    "Explore the Forge software ecosystem: AI infrastructure, agentic development environments, desktop AI applications, and developer tools.",
};

export default async function ProjectsPage() {
  const projects = await getProjects({ publishedOnly: true });

  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 64 }}>
        <div className="container">
          <div style={{ maxWidth: 680, marginBottom: 24 }}>
            <span className="eyebrow">Product Catalog</span>
            <h1 className="h1" style={{ fontSize: "clamp(2rem, 4vw, 3.1rem)" }}>
              Forge Projects & Software
            </h1>
            <p className="lead" style={{ marginTop: 14 }}>
              Tools, gateways, and applications engineered and maintained by Forge. Filter by domain, development stage, or search across capabilities.
            </p>
          </div>

          <ProjectsDirectoryClient projects={projects} />
        </div>
      </section>
    </PublicShell>
  );
}
