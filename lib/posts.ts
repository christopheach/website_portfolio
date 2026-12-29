import "server-only";

import { randomUUID } from "node:crypto";
import { cache } from "react";

import { starterArticles } from "@/content/journal";
import { db, isDatabaseConfigured, readForSite } from "@/lib/db";
import type { Article, Post, PostInput } from "@/types/post";
import type { GalleryMedia } from "@/types/project";

/** Journal articles live in Postgres (table `posts`, see db/schema.sql). */

type PostRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  cover_url: string;
  cover_file_id: string | null;
  cover_alt: string;
  gallery: GalleryMedia[];
  day: string;
  published: boolean;
  updated_at: Date;
};

const COLUMNS = [
  "slug",
  "title",
  "category",
  "excerpt",
  "body",
  "cover_url",
  "cover_file_id",
  "cover_alt",
  "gallery",
  "published_on",
  "published",
] as const;

function fromRow(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    excerpt: row.excerpt,
    body: row.body,
    cover: { url: row.cover_url, fileId: row.cover_file_id ?? undefined, alt: row.cover_alt },
    gallery: row.gallery,
    date: row.day,
    published: row.published,
    updatedAt: row.updated_at.toISOString(),
  };
}

function toColumns(input: PostInput) {
  return {
    slug: input.slug,
    title: input.title,
    category: input.category,
    excerpt: input.excerpt,
    body: input.body,
    cover_url: input.cover.url,
    cover_file_id: input.cover.fileId ?? null,
    cover_alt: input.cover.alt,
    gallery: db().json(input.gallery),
    published_on: input.date,
    published: input.published,
  } satisfies Record<(typeof COLUMNS)[number], unknown>;
}

export async function listPosts() {
  const rows = await db()<PostRow[]>`
    SELECT *, published_on::text AS day FROM posts ORDER BY published_on DESC, created_at DESC
  `;
  return rows.map(fromRow);
}

export async function getPost(id: string) {
  const [row] = await db()<PostRow[]>`SELECT *, published_on::text AS day FROM posts WHERE id = ${id}`;
  return row ? fromRow(row) : null;
}

/** Every category already used, for suggestions. */
export async function listCategories() {
  const rows = await db()<{ category: string }[]>`SELECT DISTINCT category FROM posts ORDER BY category`;
  return rows.map((row) => row.category);
}

/** Returns a slug no other article uses. */
export async function freeSlug(slug: string, id: string | null) {
  const rows = await db()<{ slug: string }[]>`
    SELECT slug FROM posts WHERE starts_with(slug, ${slug}) AND id IS DISTINCT FROM ${id}::uuid
  `;
  const taken = new Set(rows.map((row) => row.slug));
  let free = slug;
  for (let n = 2; taken.has(free); n++) free = `${slug}-${n}`;
  return free;
}

export async function createPost(input: PostInput) {
  const id = randomUUID();
  await db()`INSERT INTO posts ${db()({ id, ...toColumns(input) })}`;
  return id;
}

/** Returns the previous version (to clean up replaced files) or null if the article doesn't exist. */
export async function updatePost(id: string, input: PostInput) {
  return db().begin(async (sql) => {
    const [previous] = await sql<PostRow[]>`
      SELECT *, published_on::text AS day FROM posts WHERE id = ${id} FOR UPDATE
    `;
    if (!previous) return null;
    await sql`UPDATE posts SET ${sql(toColumns(input), ...COLUMNS)}, updated_at = now() WHERE id = ${id}`;
    return fromRow(previous);
  });
}

export async function togglePostPublished(id: string) {
  await db()`UPDATE posts SET published = NOT published, updated_at = now() WHERE id = ${id}`;
}

export async function deletePost(id: string) {
  const [row] = await db()<PostRow[]>`DELETE FROM posts WHERE id = ${id} RETURNING *, published_on::text AS day`;
  return row ? fromRow(row) : null;
}

/** Published articles, newest first; the starter articles until one is published. */
export const getArticles = cache(async (): Promise<Article[]> => {
  if (!isDatabaseConfigured()) return starterArticles;
  const posts = await readForSite("posts", async () => (await listPosts()).filter((post) => post.published));
  return posts.length > 0 ? posts : starterArticles;
});
