"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSession, destroySession, isPasswordValid, requireAdmin } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { createProject, deleteProject, reorderProjects, toggleProjectPublished, updateProject } from "@/lib/projects";
import { createPost, deletePost, freeSlug, togglePostPublished, updatePost } from "@/lib/posts";
import { slugify } from "@/lib/slug";
import { getEditableSection, resetSection, saveSection } from "@/lib/site-content";
import { getVideoEmbed } from "@/lib/video-embed";
import { deleteFromZiplineQuietly } from "@/lib/zipline";
import type { ProjectKind, WorkCategory } from "@/types/content";
import type { PostInput } from "@/types/post";
import type { GalleryMedia, ProjectInput } from "@/types/project";

export type FormState = { error?: string; fieldErrors?: Partial<Record<string, string>> };

const SAVE_FAILED = "L'enregistrement a échoué. Rien n'est perdu : réessayez dans un instant.";

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (!isPasswordValid(password)) {
    // Slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Mot de passe incorrect." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const CATEGORIES: WorkCategory[] = ["photo", "film"];
const KINDS: ProjectKind[] = ["client", "personal"];

/** Only accept image URLs served by our own Zipline instance. */
function isZiplineUrl(value: string) {
  const base = process.env.ZIPLINE_URL?.replace(/\/+$/, "");
  return Boolean(base) && value.startsWith(`${base}/raw/`);
}

/** Reads the photos sent by <GalleryUpload>, or null if something is wrong with them. */
function parseGallery(json: string): GalleryMedia[] | null {
  let items: unknown;
  try {
    items = JSON.parse(json || "[]");
  } catch {
    return null;
  }
  if (!Array.isArray(items) || items.length > 60) return null;
  const gallery: GalleryMedia[] = [];
  for (const item of items) {
    if (typeof item?.url !== "string" || !isZiplineUrl(item.url)) return null;
    gallery.push({
      url: item.url,
      alt: typeof item.alt === "string" ? item.alt.trim().slice(0, 200) : "",
      ...(typeof item.fileId === "string" && item.fileId ? { fileId: item.fileId } : {}),
    });
  }
  return gallery;
}

/** Files of the previous version that the new one no longer uses. */
function droppedFiles(previous: GalleryMedia[], next: GalleryMedia[]) {
  const kept = new Set(next.map((item) => item.fileId));
  return previous.map((item) => item.fileId).filter((id) => !kept.has(id));
}

function parseProject(formData: FormData): { input?: ProjectInput; fieldErrors?: FormState["fieldErrors"] } {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const fieldErrors: NonNullable<FormState["fieldErrors"]> = {};

  const title = text("title");
  const category = text("category") as WorkCategory;
  const kind = text("kind") as ProjectKind;
  const isClient = kind === "client";
  // Client fields are ignored (and their logo removed) for personal projects.
  const clientName = isClient ? text("clientName") : "";
  const duration = text("duration");
  const href = text("href");
  const coverUrl = text("coverUrl");
  const avatarUrl = isClient ? text("avatarUrl") : "";

  if (!title) fieldErrors.title = "Le titre est obligatoire.";
  else if (title.length > 120) fieldErrors.title = "120 caractères maximum.";
  if (!CATEGORIES.includes(category)) fieldErrors.category = "Choisissez Photo ou Vidéo.";
  if (!KINDS.includes(kind)) fieldErrors.kind = "Choisissez le type de projet.";
  if (clientName.length > 80) fieldErrors.clientName = "80 caractères maximum.";
  if (!coverUrl) fieldErrors.cover = "Ajoutez une image de couverture.";
  else if (!isZiplineUrl(coverUrl)) fieldErrors.cover = "Image invalide, renvoyez-la.";
  if (avatarUrl && !isZiplineUrl(avatarUrl)) fieldErrors.avatar = "Logo invalide, renvoyez-le.";
  if (category === "film" && duration && !/^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(duration)) {
    fieldErrors.duration = "Format attendu : 1:05 ou 1:02:30.";
  }
  const yearText = text("year");
  const year = yearText ? Number(yearText) : undefined;
  if (year !== undefined && !(Number.isInteger(year) && year >= 1990 && year <= 2100)) {
    fieldErrors.year = "Format attendu : 2026.";
  }
  const description = text("description");
  if (description.length > 5000) fieldErrors.description = "5 000 caractères maximum.";
  const gallery = parseGallery(text("gallery"));
  if (!gallery) fieldErrors.gallery = "Photos invalides, renvoyez-les.";
  if (href && !/^(https?:\/\/|\/|#)/.test(href)) fieldErrors.href = "Le lien doit commencer par https://";
  else if (category === "film" && href && !getVideoEmbed(href)) {
    fieldErrors.href = "Lien vidéo non reconnu : utilisez un lien YouTube, Vimeo ou un fichier .mp4.";
  }

  if (!gallery || Object.keys(fieldErrors).length > 0) return { fieldErrors };

  return {
    input: {
      title,
      category,
      kind,
      client: {
        name: clientName || undefined,
        verified: isClient && formData.get("clientVerified") === "on",
        avatar: avatarUrl ? { url: avatarUrl, fileId: text("avatarFileId") || undefined } : undefined,
      },
      cover: { url: coverUrl, fileId: text("coverFileId") || undefined, alt: text("coverAlt") || title },
      duration: category === "film" ? duration || undefined : undefined,
      href: href || undefined,
      year,
      description,
      gallery,
      published: formData.get("published") === "on",
    },
  };
}

export async function saveProject(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const { input, fieldErrors } = parseProject(formData);
  if (!input) return { error: "Corrigez les champs indiqués.", fieldErrors };

  let savedId = id;
  try {
    if (id) {
      const previous = await updateProject(id, input);
      if (!previous) return { error: "Ce projet n'existe plus." };
      // Remove images that were replaced so Zipline doesn't fill up with orphans.
      await deleteFromZiplineQuietly([
        previous.cover.fileId !== input.cover.fileId ? previous.cover.fileId : undefined,
        previous.client.avatar?.fileId !== input.client.avatar?.fileId ? previous.client.avatar?.fileId : undefined,
        ...droppedFiles(previous.gallery, input.gallery),
      ]);
    } else {
      savedId = (await createProject(input)).id;
    }
  } catch (error) {
    // Returning (not throwing) keeps what was typed on screen.
    console.error("[admin/projects]", error);
    return { error: SAVE_FAILED };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/projects?saved=${savedId}`);
}

export async function removeProject(id: string) {
  await requireAdmin();
  const removed = await deleteProject(id);
  if (removed) {
    await deleteFromZiplineQuietly([
      removed.cover.fileId,
      removed.client.avatar?.fileId,
      ...removed.gallery.map((item) => item.fileId),
    ]);
  }
  revalidatePath("/", "layout");
}

/** Every project id, in the wanted order. */
export async function saveProjectOrder(ids: string[]) {
  await requireAdmin();
  if (!Array.isArray(ids)) return;
  await reorderProjects(ids);
  revalidatePath("/", "layout");
}

export async function togglePublished(id: string) {
  await requireAdmin();
  await toggleProjectPublished(id);
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */

export async function savePost(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const fieldErrors: NonNullable<FormState["fieldErrors"]> = {};
  const [title, category, excerpt, body, date, coverUrl] = [
    text("title"),
    text("category"),
    text("excerpt"),
    text("body"),
    text("date"),
    text("coverUrl"),
  ];
  const gallery = parseGallery(text("gallery"));

  if (!title) fieldErrors.title = "Le titre est obligatoire.";
  else if (title.length > 120) fieldErrors.title = "120 caractères maximum.";
  if (!category) fieldErrors.category = "Indiquez une rubrique.";
  else if (category.length > 40) fieldErrors.category = "40 caractères maximum.";
  if (!excerpt) fieldErrors.excerpt = "L'introduction est obligatoire.";
  else if (excerpt.length > 400) fieldErrors.excerpt = "400 caractères maximum.";
  if (body.length > 40_000) fieldErrors.body = "40 000 caractères maximum.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) fieldErrors.date = "Choisissez une date.";
  if (!coverUrl) fieldErrors.cover = "Ajoutez une image de couverture.";
  else if (!isZiplineUrl(coverUrl)) fieldErrors.cover = "Image invalide, renvoyez-la.";
  if (!gallery) fieldErrors.gallery = "Photos invalides, renvoyez-les.";
  if (!gallery || Object.keys(fieldErrors).length > 0) return { error: "Corrigez les champs indiqués.", fieldErrors };

  let savedId = id;
  try {
    const input: PostInput = {
      slug: await freeSlug(slugify(title), id),
      title,
      category,
      excerpt,
      body,
      date,
      cover: { url: coverUrl, fileId: text("coverFileId") || undefined, alt: text("coverAlt") || title },
      gallery,
      published: formData.get("published") === "on",
    };
    if (id) {
      const previous = await updatePost(id, input);
      if (!previous) return { error: "Cet article n'existe plus." };
      await deleteFromZiplineQuietly([
        previous.cover.fileId !== input.cover.fileId ? previous.cover.fileId : undefined,
        ...droppedFiles(previous.gallery, gallery),
      ]);
    } else {
      savedId = await createPost(input);
    }
  } catch (error) {
    console.error("[admin/journal]", error);
    return { error: SAVE_FAILED };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/journal?saved=${savedId}`);
}

export async function removePost(id: string) {
  await requireAdmin();
  const removed = await deletePost(id);
  if (removed) await deleteFromZiplineQuietly([removed.cover.fileId, ...removed.gallery.map((item) => item.fileId)]);
  revalidatePath("/", "layout");
}

export async function togglePost(id: string) {
  await requireAdmin();
  await togglePostPublished(id);
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Site content                                                        */
/* ------------------------------------------------------------------ */

export type ContentFormState = { error?: string; savedAt?: number };

export async function saveSiteContent(sectionKey: string, json: string): Promise<ContentFormState> {
  await requireAdmin();
  const section = getEditableSection(sectionKey);
  if (!section) return { error: "Section inconnue." };
  if (!isDatabaseConfigured()) return { error: "La base de données n'est pas configurée (DATABASE_URL)." };

  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { error: "Contenu illisible, rechargez la page." };
  }

  const videos = section.key === "featured" ? (value as { items?: { title?: string; videoSrc?: string }[] } | null)?.items : undefined;
  for (const item of Array.isArray(videos) ? videos : []) {
    const link = item?.videoSrc;
    if (typeof link !== "string" || !link || link.startsWith("/") || isZiplineUrl(link)) continue;
    const embed = getVideoEmbed(link);
    if (!embed || (embed.kind === "iframe" && embed.provider !== "youtube")) {
      return { error: `Lien vidéo non reconnu${item.title ? ` pour « ${item.title} »` : ""} : utilisez un lien YouTube ou un fichier .mp4.` };
    }
  }

  try {
    await saveSection(section.key, value);
  } catch (error) {
    console.error("[admin/content]", error);
    return { error: SAVE_FAILED };
  }

  // Refreshes the backoffice lists and the pages kept by the router of this browser.
  revalidatePath("/", "layout");
  return { savedAt: Date.now() };
}

export async function resetSiteContent(sectionKey: string) {
  await requireAdmin();
  const section = getEditableSection(sectionKey);
  if (!section) return;
  await resetSection(section.key);
  revalidatePath("/", "layout");
  // A new address each time makes the editor start again from the original content.
  redirect(`/admin/content/${section.key}?reset=${Date.now()}`);
}
