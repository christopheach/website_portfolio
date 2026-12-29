import "server-only";

import { cache } from "react";

import { projectGalleries } from "@/config/galleries";
import { videoFromUrl, type MediaAsset, type VideoAsset } from "@/config/media";
import { getPublishedProjects } from "@/lib/projects";
import { getContent } from "@/lib/site-content";
import { slugify } from "@/lib/slug";
import { youtubeCover } from "@/lib/youtube-cover";
import { getVideoEmbed, type VideoEmbed } from "@/lib/video-embed";

/** A project as the public pages show it: featured videos and backoffice projects share this shape. */
export type ShowcaseProject = {
  /** Projects of the backoffice only. */
  id?: string;
  slug: string;
  /** From "Vidéos à la une". With a YouTube link there is no `video`: the cover is shown and `embed` plays it. */
  featured?: boolean;
  title: string;
  /** "Photo", "Vidéo"… */
  category: string;
  year?: string;
  client: string;
  cover: MediaAsset;
  /** Muted loop shown instead of the cover. */
  video?: VideoAsset;
  /** One string per paragraph. */
  story: string[];
  gallery: MediaAsset[];
  /** Player shown on the project page. */
  embed?: VideoEmbed;
  /** External page (Instagram…). */
  link?: string;
};

/**
 * Every project of the site: the featured videos (Contenu > Vidéos à la une) first,
 * then the projects of the backoffice, in their order.
 */
export const getShowcase = cache(async (): Promise<ShowcaseProject[]> => {
  const [t, projects] = await Promise.all([getContent(), getPublishedProjects()]);
  const label = (category: string) => t.work.filters.find((f) => f.value === category)?.label ?? category;

  const featured = await Promise.all(
    t.featured.items.map(async (item): Promise<ShowcaseProject> => {
      const embed = getVideoEmbed(item.videoSrc) ?? undefined;
      const video = embed?.kind === "iframe" ? undefined : videoFromUrl(item.videoSrc);
      const cover = embed?.kind === "iframe" && embed.provider === "youtube" ? await youtubeCover(embed.id) : video?.poster;
      const slug = item.cta.href.startsWith("/") ? slugify(item.cta.href.split("/").pop() ?? "") : slugify(item.title);
      return {
        slug,
        featured: true,
        title: item.title,
        category: label("film"),
        year: item.year || undefined,
        client: item.client,
        cover: { src: cover ?? "", alt: item.title },
        video,
        story: [item.description, ...item.story].filter(Boolean),
        gallery: projectGalleries[slug] ?? [],
        embed,
      };
    }),
  );

  const managed = projects
    ? projects.map((project): ShowcaseProject => {
        const slug = slugify(project.title);
        const embed = project.category === "film" ? (getVideoEmbed(project.href) ?? undefined) : undefined;
        return {
          id: project.id,
          slug,
          title: project.title,
          category: label(project.category),
          year: project.year?.toString(),
          client: project.kind === "personal" ? t.work.personalLabel : project.client.name || t.work.clientLabel,
          cover: { src: project.cover.url, alt: project.cover.alt },
          story: project.description.split(/\n\s*\n/).filter((p) => p.trim()),
          gallery: project.gallery.length
            ? project.gallery.map(({ url, alt }) => ({ src: url, alt }))
            : (projectGalleries[slug] ?? []),
          embed,
          link: embed ? undefined : project.href,
        };
      })
    : t.work.items.map(
        (item): ShowcaseProject => ({
          slug: slugify(item.title),
          title: item.title,
          category: label(item.category),
          client: item.client.name || t.work.clientLabel,
          cover: item.image,
          story: [],
          gallery: [],
        }),
      );

  // Two projects can share a title: number the later ones so every page keeps its own address.
  const seen = new Set<string>();
  return [...featured, ...managed].map((project) => {
    let slug = project.slug;
    for (let n = 2; seen.has(slug); n++) slug = `${project.slug}-${n}`;
    seen.add(slug);
    return { ...project, slug };
  });
});
