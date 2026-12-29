import "server-only";

import { randomUUID } from "node:crypto";

import { db, isDatabaseConfigured, readForSite } from "@/lib/db";
import type { GalleryMedia, Project, ProjectInput } from "@/types/project";

/**
 * Projects live in Postgres (table `projects`, see db/schema.sql). Images live on Zipline; only their URLs are kept here.
 */

type ProjectRow = {
  id: string;
  title: string;
  category: Project["category"];
  kind: Project["kind"];
  client_name: string | null;
  client_verified: boolean;
  client_avatar_url: string | null;
  client_avatar_file_id: string | null;
  cover_url: string;
  cover_file_id: string | null;
  cover_alt: string;
  duration: string | null;
  href: string | null;
  year: number | null;
  description: string;
  gallery: GalleryMedia[];
  published: boolean;
  created_at: Date;
  updated_at: Date;
};

/** Columns the backoffice form can change. */
const COLUMNS = [
  "title",
  "category",
  "kind",
  "client_name",
  "client_verified",
  "client_avatar_url",
  "client_avatar_file_id",
  "cover_url",
  "cover_file_id",
  "cover_alt",
  "duration",
  "href",
  "year",
  "description",
  "gallery",
  "published",
] as const;

function fromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    kind: row.kind,
    client: {
      name: row.client_name ?? undefined,
      verified: row.client_verified,
      avatar: row.client_avatar_url
        ? { url: row.client_avatar_url, fileId: row.client_avatar_file_id ?? undefined }
        : undefined,
    },
    cover: { url: row.cover_url, fileId: row.cover_file_id ?? undefined, alt: row.cover_alt },
    duration: row.duration ?? undefined,
    href: row.href ?? undefined,
    year: row.year ?? undefined,
    // The site can run before `db:migrate` has added these columns.
    description: row.description ?? "",
    gallery: row.gallery ?? [],
    published: row.published,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function toColumns(input: ProjectInput) {
  return {
    title: input.title,
    category: input.category,
    kind: input.kind,
    client_name: input.client.name ?? null,
    client_verified: input.client.verified,
    client_avatar_url: input.client.avatar?.url ?? null,
    client_avatar_file_id: input.client.avatar?.fileId ?? null,
    cover_url: input.cover.url,
    cover_file_id: input.cover.fileId ?? null,
    cover_alt: input.cover.alt,
    duration: input.duration ?? null,
    href: input.href ?? null,
    year: input.year ?? null,
    description: input.description,
    gallery: db().json(input.gallery),
    published: input.published,
  } satisfies Record<(typeof COLUMNS)[number], unknown>;
}

export async function listProjects() {
  const rows = await db()<ProjectRow[]>`SELECT * FROM projects ORDER BY position, created_at DESC`;
  return rows.map(fromRow);
}

export async function getProject(id: string) {
  const [row] = await db()<ProjectRow[]>`SELECT * FROM projects WHERE id = ${id}`;
  return row ? fromRow(row) : null;
}

export async function createProject(input: ProjectInput) {
  const sql = db();
  // New projects go first, like a portfolio feed. (Ties are ordered by newest, so a race here is harmless.)
  const [{ position }] = await sql<{ position: number }[]>`SELECT COALESCE(MIN(position), 0) - 1 AS position FROM projects`;
  const [row] = await sql<ProjectRow[]>`
    INSERT INTO projects ${sql({ id: randomUUID(), position, ...toColumns(input) })} RETURNING *
  `;
  return fromRow(row);
}

/** Returns the previous version (to clean up replaced files) or null if the project doesn't exist. */
export async function updateProject(id: string, input: ProjectInput) {
  return db().begin(async (sql) => {
    const [previous] = await sql<ProjectRow[]>`SELECT * FROM projects WHERE id = ${id} FOR UPDATE`;
    if (!previous) return null;
    await sql`UPDATE projects SET ${sql(toColumns(input), ...COLUMNS)}, updated_at = now() WHERE id = ${id}`;
    return fromRow(previous);
  });
}

export async function toggleProjectPublished(id: string) {
  await db()`UPDATE projects SET published = NOT published, updated_at = now() WHERE id = ${id}`;
}

/** Returns the deleted project (to clean up its files) or null. */
export async function deleteProject(id: string) {
  const [row] = await db()<ProjectRow[]>`DELETE FROM projects WHERE id = ${id} RETURNING *`;
  return row ? fromRow(row) : null;
}

/** Saves the display order. Projects missing from `ids` (added meanwhile in another tab) go first, like any new project. */
export async function reorderProjects(ids: string[]) {
  await db().begin(async (sql) => {
    // Lock the whole ordering so concurrent moves can't interleave.
    const rows = await sql<{ id: string }[]>`SELECT id FROM projects ORDER BY position, created_at DESC FOR UPDATE`;
    const current = rows.map((row) => row.id);
    const wanted = [...new Set(ids)].filter((id) => current.includes(id));
    const order = [...current.filter((id) => !wanted.includes(id)), ...wanted];
    if (order.length === 0) return;
    const values = order.map((id, index) => [id, index] as const);
    await sql`
      UPDATE projects SET position = v.position::int
      FROM (VALUES ${sql(values)}) AS v(id, position)
      WHERE projects.id = v.id::uuid
    `;
  });
}

/** Published projects, or null when none exist yet (the site then keeps its sample projects). */
export async function getPublishedProjects(): Promise<Project[] | null> {
  if (!isDatabaseConfigured()) {
    console.warn("[projects] DATABASE_URL is not set: showing the sample projects.");
    return null;
  }
  return readForSite("projects", async () => {
    const rows = await db()<ProjectRow[]>`SELECT * FROM projects WHERE published ORDER BY position, created_at DESC`;
    return rows.length > 0 ? rows.map(fromRow) : null;
  });
}
