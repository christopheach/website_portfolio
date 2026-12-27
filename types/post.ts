import type { GalleryMedia, StoredMedia } from "@/types/project";

/** A journal article managed from the backoffice (/admin/journal). */
export type Post = {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  /** Paragraphs separated by a blank line; "## " starts a subtitle, "> " a quote. */
  body: string;
  cover: StoredMedia & { alt: string };
  gallery: GalleryMedia[];
  /** YYYY-MM-DD */
  date: string;
  published: boolean;
  updatedAt: string;
};

export type PostInput = Omit<Post, "id" | "updatedAt">;

/** What the public pages need. */
export type Article = Omit<Post, "id" | "updatedAt" | "published">;
