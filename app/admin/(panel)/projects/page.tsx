import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { removeProject, saveProjectOrder, togglePublished } from "@/app/admin/actions";
import { listProjects } from "@/lib/projects";
import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { ItemList } from "@/components/admin/item-list";
import { Notice, PageHead, SavedNotice } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Projets" };

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [{ saved }, projects, showcase, { featured }] = await Promise.all([searchParams, listProjects(), getShowcase(), getContent()]);
  const siteHrefs = new Map(showcase.map((project) => [project.id, `/projets/${project.slug}`]));
  const savedProject = projects.find((project) => project.id === saved);

  return (
    <>
      {savedProject && (
        <SavedNotice title={savedProject.title} published={savedProject.published} href={siteHrefs.get(savedProject.id)} />
      )}
      <PageHead title="Projets" text="L'ordre de la liste est celui du site. Déplacez les lignes pour le changer.">
        <Button asChild size="lg">
          <Link href="/admin/projects/new">
            <PlusIcon aria-hidden />
            Nouveau projet
          </Link>
        </Button>
      </PageHead>
      {featured.items.length > 0 && (
        <Notice link={{ href: "/admin/content/featured", label: "Modifier les vidéos" }}>
          <span className="text-mute">Toujours en premier, les vidéos à la une : </span>
          {featured.items.map((item) => item.title).join(", ")}
        </Notice>
      )}
      {!projects.some((project) => project.published) && (
        <Notice>
          {projects.length === 0 ? "Aucun projet pour l'instant." : "Aucun projet en ligne."} En attendant, le site montre des
          projets d&apos;exemple.
        </Notice>
      )}
      <ItemList
        items={projects.map((project) => ({
          id: project.id,
          title: project.title,
          meta: [
            project.category === "film" ? "Vidéo" : "Photo",
            project.kind === "personal" ? "Projet personnel" : project.client.name,
            project.year,
          ]
            .filter(Boolean)
            .join(" ▪ "),
          cover: project.cover.url,
          published: project.published,
          editHref: `/admin/projects/${project.id}`,
          siteHref: siteHrefs.get(project.id),
        }))}
        onToggle={togglePublished}
        onRemove={removeProject}
        onReorder={saveProjectOrder}
      />
    </>
  );
}
