import "server-only";

import { cache } from "react";

import { getDictionary } from "@/content";
import { BOOKING_EMAILS_ENABLED } from "@/config/booking";
import mediaManifest from "@/config/media-manifest.json";
import { conform, isObject, type ConformOptions } from "@/lib/content-shape";
import { db, isDatabaseConfigured, readForSite } from "@/lib/db";
import type { Dictionary } from "@/types/content";

/** The content screen lists the sections by page of the site. */
export const SECTION_GROUPS = {
  home: "Page d'accueil",
  about: "Page À propos",
  contact: "Page Contact",
  site: "Tout le site",
} as const;

/**
 * Site sections editable from the backoffice (/admin/content).
 * Edits are stored in Postgres (table `site_content`, see db/schema.sql) and replace the default content from
 * /content/fr. A section without a saved edit shows its default content.
 */
export const EDITABLE_SECTIONS = [
  {
    key: "hero",
    group: "home",
    page: "/",
    label: "Haut de page",
    description: "Photo du haut de page et phrase qui défile.",
    hiddenKeys: ["availability", "description", "primaryCta", "secondaryCta", "proof", "viewfinder"],
  },
  {
    key: "featured",
    group: "home",
    page: "/",
    label: "Vidéos à la une",
    description: "Les projets vidéo affichés en premier : vidéo, titre, client, année et texte de leur page.",
    hiddenKeys: ["items.eyebrow", "items.cta"],
  },
  {
    key: "about",
    group: "about",
    page: "/a-propos",
    label: "Présentation",
    description: "Votre présentation et votre portrait, sur l'accueil et la page À propos.",
    hiddenKeys: ["title", "name", "role", "cta"],
  },
  {
    key: "work",
    group: "site",
    page: "/projets",
    label: "Projets (textes)",
    description: "Titre et libellés des projets. Les projets eux-mêmes se gèrent dans l'onglet Projets.",
    hiddenKeys: ["items", "eyebrow", "description", "filterLabel", "verifiedLabel", "filmLabel", "viewLabel", "openLabel", "playLabel", "closeLabel", "loadingLabel"],
  },
  {
    key: "process",
    group: "about",
    page: "/a-propos",
    label: "Méthode",
    description: "Les étapes de travail de la page À propos.",
  },
  {
    key: "services",
    group: "about",
    page: "/a-propos#services",
    label: "Services",
    description: "Les prestations de la page À propos.",
    hiddenKeys: ["eyebrow", "title", "items.cta", "items.media"],
  },
  { key: "clients", group: "home", page: "/", label: "Clients", description: "Le mur de logos de l'accueil.", hiddenKeys: ["label"] },
  {
    key: "booking",
    group: "contact",
    page: "/contact",
    label: "Réservation",
    description: "Le calendrier, les créneaux et le message envoyé par e-mail.",
    // The form texts only show when bookings are sent by the site itself (config/booking.ts).
    hiddenKeys: ["emailLabel", "followLabel", ...(BOOKING_EMAILS_ENABLED ? [] : ["calendar.form"])],
  },
  { key: "faq", group: "contact", page: "/contact#faq", label: "FAQ", description: "Les questions fréquentes de la page Contact.", hiddenKeys: ["eyebrow"] },
  { key: "pages", group: "site", page: "/", label: "Titres et libellés", description: "Les grands titres, boutons et petits textes de chaque page." },
  { key: "navigation", group: "site", page: "/", label: "Menu", description: "Les liens du menu.", hiddenKeys: ["cta"] },
  { key: "footer", group: "site", page: "/", label: "Pied de page", description: "La ligne de copyright.", hiddenKeys: ["tagline", "links", "backToTop"] },
] as const satisfies readonly {
  key: keyof Dictionary;
  /** Heading it is listed under. */
  group: keyof typeof SECTION_GROUPS;
  /** Where to see it on the site. */
  page: string;
  label: string;
  description: string;
  /** Fields the site does not show. "items.media" = the `media` of every item. */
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

/** Addresses used before the site had several pages: links saved in the backoffice may still hold them. */
const MOVED_LINKS: Record<string, string> = {
  "#work": "/projets",
  "#services": "/a-propos#services",
  "#about": "/a-propos",
  "#process": "/a-propos",
  "#contact": "/contact",
  "#faq": "/contact#faq",
  "/les-secrets-de-loly": "/projets/les-secrets-de-loly",
  "/projet-personnel": "/projets/projet-personnel",
};

function updateLinks<T>(value: T): T {
  if (Array.isArray(value)) return value.map(updateLinks) as T;
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      key === "href" && typeof child === "string" ? (MOVED_LINKS[child] ?? child) : updateLinks(child),
    ]),
  ) as T;
}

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
  return db()<Row[]>`SELECT section, data, updated_at FROM site_content`;
}

/** Site content with the backoffice edits applied. Read once per request. */
export const getContent = cache(async (): Promise<Dictionary> => {
  const dictionary = { ...getDictionary() };
  for (const row of await readForSite("content", readRows)) {
    const section = getEditableSection(row.section);
    if (section) (dictionary as Record<string, unknown>)[section.key] = updateLinks(sanitizeSection(section.key, row.data));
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
