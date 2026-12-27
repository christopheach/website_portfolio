import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { Cover } from "@/components/site/cover";
import { Gallery } from "@/components/site/gallery";
import { ScreenHero } from "@/components/site/hero";
import { ArrowButton, Disc } from "@/components/site/links";
import { Page } from "@/components/site/page";
import { Meta, Tag } from "@/components/site/type";
import { VideoPlayer } from "@/components/site/video-player";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getShowcase()).map(({ slug }) => ({ slug }));
}

async function findProject({ params }: Props) {
  const [{ slug }, projects] = await Promise.all([params, getShowcase()]);
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();
  return { project: projects[index], next: projects[(index + 1) % projects.length] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project } = await findProject(props);
  const description = project.story[0] ?? [project.title, project.client, project.category].join(", ");
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: { title: project.title, description, images: project.cover.src ? [project.cover.src] : undefined },
  };
}

export default async function ProjectPage(props: Props) {
  const [{ project, next }, t] = await Promise.all([findProject(props), getContent()]);
  const { projects } = t.pages;
  // The hero crops portraits: photo projects open their gallery with the whole cover.
  const photos = project.video || !project.cover.src ? project.gallery : [project.cover, ...project.gallery];
  const hasStory = project.story.length > 0 || project.link;

  return (
    <Page>
      <ScreenHero
        asset={project.cover}
        video={project.video}
        left={project.category}
        title={project.title}
        right={[project.year && `/${project.year}`, project.client, projects.role]}
      />

      {hasStory && (
        <section className="gutter grid gap-4 py-16 tab:grid-cols-[1.6fr_1fr] tab:gap-6 tab:py-32">
          <Tag rise>{projects.story}</Tag>
          <div className="space-y-10">
            {project.story.map((paragraph, index) => (
              <p key={index} data-rise className="story">
                {paragraph}
              </p>
            ))}
            {project.link && (
              <div data-rise>
                <ArrowButton href={project.link}>{projects.link}</ArrowButton>
              </div>
            )}
          </div>
        </section>
      )}

      {(photos.length > 0 || project.embed) && (
        <section className={`gutter grid gap-1 pb-16 ${hasStory ? "" : "pt-1"}`}>
          {project.embed && (
            <VideoPlayer
              embed={project.embed}
              poster={project.cover.src}
              title={project.title}
              playLabel={t.work.playLabel}
            />
          )}
          <Gallery photos={photos} />
        </section>
      )}

      {next !== project && (
        <Link
          href={`/projets/${next.slug}`}
          className="group gutter relative flex h-135 flex-col justify-end gap-4 overflow-hidden pt-6 pb-4 focus-visible:-outline-offset-4! tab:h-162 tab:pb-6"
        >
          <Cover
            asset={{ ...next.cover, alt: "" }}
            video={next.video}
            className="absolute! inset-0 scale-106 transition-transform duration-900 ease-swift group-hover:scale-100"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-ink/62 transition-colors duration-600 ease-swift group-hover:bg-ink/35"
          />
          <span className="mono relative">[ {projects.next} ]</span>
          <span className="display relative text-5xl leading-[0.9]! tab:text-[6rem]">{next.title}</span>
          <span className="relative flex items-center justify-between">
            <Meta parts={[next.year, next.category]} />
            <Disc icon="next" />
          </span>
        </Link>
      )}
    </Page>
  );
}
