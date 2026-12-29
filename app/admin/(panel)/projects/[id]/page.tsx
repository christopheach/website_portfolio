import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getProject } from "@/lib/projects";
import { getShowcase } from "@/lib/showcase";
import { ProjectForm } from "@/components/admin/project-form";
import { PageHead, SiteButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Modifier le projet" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, showcase] = await Promise.all([getProject(id), getShowcase()]);
  if (!project) notFound();
  const online = showcase.find((item) => item.id === id);

  return (
    <>
      <PageHead title={project.title} back={{ href: "/admin/projects", label: "Projets" }}>
        {online && <SiteButton href={`/projets/${online.slug}`} />}
      </PageHead>
      <ProjectForm key={project.updatedAt} project={project} />
    </>
  );
}
