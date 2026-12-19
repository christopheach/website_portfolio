import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${siteConfig.url}/les-secrets-de-loly`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.7 },
    { url: `${siteConfig.url}/projet-personnel`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.7 },
  ];
}
