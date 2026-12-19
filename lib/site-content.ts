import "server-only";

import { cache } from "react";

import { getDictionary } from "@/content";
import mediaManifest from "@/config/media-manifest.json";
import { conform, isObject, type ConformOptions } from "@/lib/content-shape";
import { db, isDatabaseConfigured } from "@/lib/db";
import type { Dictionary } from "@/types/content";

/**
 * Home page sections editable from the backoffice (/admin/content).
 * Edits are stored in Postgres (table `site_content`, see db/schema.sql) and replace the default content from
 * /content/fr. A section without a saved edit shows its default content.
 */
export const EDITABLE_SECTIONS = [
  {
    key: "hero",
    label: "Accueil",
    description: "Grand titre, texte d'introduction, boutons et photo du haut de page.",
  },
  {
    key: "featured",
    label: "Vidéos à la une",
    description: "Les grandes vidéos sous l'accueil : titre, texte et bouton.",
  },
  { key: "services", label: "Services", description: "Les prestations, leurs textes, boutons et visuels." },
  {
    key: "work",
    label: "Projets (textes)",
    description: "Titre et libellés de la section Projets. Les projets eux-mêmes se gèrent dans l'onglet Projets.",
    hiddenKeys: ["items"],
  },
  { key: "process", label: "Méthode", description: "Les étapes de travail et le bouton de réservation." },
  { key: "about", label: "À propos", description: "Votre présentation, votre photo et le bouton de contact." },
  { key: "clients", label: "Clients", description: "Les logos qui défilent." },
  { key: "stats", label: "Chiffres", description: "Les chiffres clés animés." },
  { key: "testimonials", label: "Témoignages", description: "Les avis clients." },
  { key: "pricing", label: "Tarifs", description: "Les formules, leurs prix et ce qu'elles incluent." },
  { key: "booking", label: "Réservation", description: "Le calendrier, les créneaux et le message envoyé par e-mail." },
  { key: "faq", label: "FAQ", description: "Les questions fréquentes." },
  { key: "navigation", label: "Menu", description: "Les liens du menu en haut de page." },
  { key: "footer", label: "Pied de page", description: "Le texte et les liens en bas de page." },
] as const satisfies readonly {
  key: keyof Dictionary;
  label: string;
  description: string;
  hiddenKeys?: readonly string[];
}[];

export type EditableSection = (typeof EDITABLE_SECTIONS)[number]["key"];

export function getEditableSection(key: string) {
  return EDITABLE_SECTIONS.find((section) => section.key === key);
}

/** Image hosts next/image is configured for (see next.config.ts). */
function isAllowedImage(src: string) {
  if (src.startsWith("/")) return true;
  const zipline = process.env.ZIPLINE_URL?.replace(/\/+$/, "");
  if (zipline && src.startsWith(`${zipline}/raw/`)) return true;
  if (Object.values(mediaManifest).includes(src)) return true;
  return /^https:\/\/(fastly\.)?picsum\.photos\//.test(src);
}

const conformOptions: ConformOptions = { isAllowedImage };

type Row = { section: string; data: unknown; updated_at: Date };

/** Default content of a section, as written in /content/fr. */
export function getDefaultSection<K extends EditableSection>(key: K): Dictionary[K] {
  return getDictionary()[key];
}

/** Cleans submitted content: same shape as the default, anchor ids untouched. */
export function sanitizeSection<K extends EditableSection>(key: K, value: unknown): Dictionary[K] {
  const fallback = getDefaultSection(key);
  const clean = conform(fallback as never, value, conformOptions) as Dictionary[K];
  if (isObject(fallback) && "id" in fallback && isObject(clean)) {
    (clean as { id: unknown }).id = (fallback as { id: unknown }).id;
  }
  return clean;
}

async function readRows(): Promise<Row[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await db()<Row[]>`SELECT section, data, updated_at FROM site_content`;
  } catch (error) {
    // The site keeps working with its default content if the database is down or not migrated yet.
    console.error("[site-content] Could not read edited content, using the defaults.", error);
    return [];
  }
}

/** Site content with the backoffice edits applied. Cached per request. */
export const getContent = cache(async (): Promise<Dictionary> => {
  const dictionary = { ...getDictionary() };
  for (const row of await readRows()) {
    const section = getEditableSection(row.section);
    if (section) (dictionary as Record<string, unknown>)[section.key] = sanitizeSection(section.key, row.data);
  }
  return dictionary;
});

/** Last edit date of every edited section. */
export async function listEditedSections(): Promise<Map<string, Date>> {
  const rows = await readRows();
  return new Map(rows.map((row) => [row.section, row.updated_at]));
}

export async function saveSection<K extends EditableSection>(key: K, value: unknown) {
  const data = sanitizeSection(key, value);
  await db()`
    INSERT INTO site_content (section, data, updated_at)
    VALUES (${key}, ${db().json(data as never)}, now())
    ON CONFLICT (section) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
  `;
}

export async function resetSection(key: EditableSection) {
  await db()`DELETE FROM site_content WHERE section = ${key}`;
}
