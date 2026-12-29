import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { getArticles } from "@/lib/posts";
import { getShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles] = await Promise.all([getShowcase(), getArticles()]);
  const page = (path: string, priority: number, lastModified?: string) => ({
    url: `${siteConfig.url}${path}`,
    priority,
    lastModified,
  });

  return [
    page("", 1),
    page("/projets", 0.9),
    page("/a-propos", 0.8),
    page("/contact", 0.8),
    page("/journal", 0.7),
    ...projects.map((project) => page(`/projets/${project.slug}`, 0.7)),
    ...articles.map((article) => page(`/journal/${article.slug}`, 0.5, article.date)),
  ];
}
