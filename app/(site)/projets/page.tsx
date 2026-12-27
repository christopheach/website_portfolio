import type { Metadata } from "next";

import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { Page } from "@/components/site/page";
import { Tag } from "@/components/site/type";
import { WorkCard } from "@/components/site/work-card";
import { WorkIndex } from "@/components/site/work-index";

export async function generateMetadata(): Promise<Metadata> {
  const { work } = await getContent();
  return { title: work.eyebrow, description: work.description, alternates: { canonical: "/projets" } };
}

export default async function ProjectsPage() {
  const [t, projects] = await Promise.all([getContent(), getShowcase()]);

  return (
    <Page>
      <h1 className="sr-only">{t.work.title}</h1>
      <WorkIndex label={t.pages.projects.label} projects={projects} />
      <section className="gutter pt-24 pb-16 desk:hidden">
        <Tag rise>{t.pages.projects.label}</Tag>
        <ul className="mt-8 grid gap-6 tab:grid-cols-2">
          {projects.map((project) => (
            <li key={project.slug} data-rise>
              <WorkCard project={project} sizes="(min-width: 810px) 48vw, 92vw" className="tab:h-140" />
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
