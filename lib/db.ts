import "server-only";

import postgres from "postgres";

/**
 * Shared Postgres connection pool (DATABASE_URL). The schema lives in db/schema.sql (`npm run db:migrate`).
 * Kept on globalThis so dev hot-reloads don't open a new pool each time.
 */

const globalForDb = globalThis as typeof globalThis & { sql?: postgres.Sql; lastRead?: Map<string, unknown> };

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function db(): postgres.Sql {
  if (!globalForDb.sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL must be set.");
    globalForDb.sql = postgres(url, { max: 5, idle_timeout: 30, connect_timeout: 5 });
  }
  return globalForDb.sql;
}

/**
 * Reads what the public pages show. Pages are rendered on every visit, so if the database is briefly unreachable they
 * get the result of the last successful read. With nothing to fall back on the error is thrown: showing the default
 * content instead would look like the edits were lost.
 */
export async function readForSite<T>(key: string, read: () => Promise<T>): Promise<T> {
  const lastRead = (globalForDb.lastRead ??= new Map());
  try {
    const value = await read();
    lastRead.set(key, value);
    return value;
  } catch (error) {
    console.error(`[db] Could not read "${key}".`, error);
    if (lastRead.has(key)) return lastRead.get(key) as T;
    throw error;
  }
}
