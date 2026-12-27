import { media, mediaUrl } from "@/config/media";
import { faq } from "@/content/fr/pricing";
import { process } from "@/content/fr/about";
import { services } from "@/content/fr/services";
import type { Article } from "@/types/post";

/**
 * Starter articles, shown until one is published from the backoffice (/admin/journal).
 * They only reuse texts that already exist on the site. The dates are placeholders.
 */
const photo = (number: string, alt: string) => ({ url: mediaUrl(`/images/carousel/campagne-${number}.jpg`), alt });
const poster = (name: string, alt: string) => ({ url: mediaUrl(`/videos/${name}-poster.jpg`), alt });
const service = (id: string) => services.items.find((item) => item.id === id)!.paragraphs;

const [campaign, shortForm, narrative, grading] = ["campaign", "short-form", "narrative", "grading"].map(service);

export const starterArticles: Article[] = [
  {
    slug: "les-secrets-de-loly-le-film-de-noel",
    title: "Les secrets de Loly, le film de Noël",
    category: "Projet",
    excerpt: "Des vidéos courtes, des campagnes, et le film de Noël 2026.",
    body: "Les Secrets de Loly prend soin des cheveux bouclés, frisés et crépus depuis des années, avec une communauté très présente sur les réseaux.\n\nJ'ai accompagné la marque sur plusieurs formats : des vidéos courtes pour Instagram et TikTok, des campagnes, et le film de Noël 2026.",
    cover: poster("LSL_NOEL_2026_VDEF_169_SANS_ST", "Image du film de Noël 2026 des Secrets de Loly"),
    gallery: [],
    date: "2026-12-18",
  },
  {
    slug: "du-brief-a-l-image-finale",
    title: "Du brief à l'image finale",
    category: "Méthode",
    excerpt: process.description,
    body: process.steps.map((step) => `## ${step.title}\n\n${step.description}`).join("\n\n"),
    cover: photo("13", "Mannequin en bonnet derrière le guidon d'une moto"),
    gallery: [
      photo("09", "Portrait en blouson de cuir sur une moto"),
      photo("10", "Mannequin accoudée à une moto en studio"),
      photo("12", "Mannequin adossée à une moto en studio"),
    ],
    date: "2026-12-04",
  },
  {
    slug: "une-campagne-commence-par-un-moodboard",
    title: "Une campagne commence par un moodboard",
    category: "Photo",
    excerpt: campaign[0],
    body: campaign[1],
    cover: photo("02", "Gros plan sur un maquillage vert, cache-oreilles blanc"),
    gallery: [photo("01", "Portrait au cache-oreilles en fausse fourrure")],
    date: "2026-11-20",
  },
  {
    slug: "accrocher-des-la-premiere-seconde",
    title: "Accrocher dès la première seconde",
    category: "Vidéo",
    excerpt: shortForm[0],
    body: shortForm[1],
    cover: poster("hair-style-check", "Extrait de la vidéo verticale « Hair Style Check »"),
    gallery: [],
    date: "2026-11-06",
  },
  {
    slug: "une-vraie-image-de-cinema",
    title: "Une vraie image de cinéma",
    category: "Clips et fiction",
    excerpt: narrative[0],
    body: narrative[1],
    cover: { url: media.showreel.cover.src, alt: media.showreel.cover.alt },
    gallery: [],
    date: "2026-10-23",
  },
  {
    slug: "etalonner-plan-par-plan",
    title: "Étalonner plan par plan",
    category: "Étalonnage",
    excerpt: grading[0],
    body: grading[1],
    cover: photo("14", "Mannequin en costume brun dans un champ de blé"),
    gallery: [photo("15", "Mannequin en costume brun sautant dans un champ de blé")],
    date: "2026-10-09",
  },
  {
    slug: "avant-de-reserver",
    title: "Avant de réserver",
    category: "Questions",
    excerpt: faq.description,
    body: faq.items.map((item) => `## ${item.question}\n\n${item.answer}`).join("\n\n"),
    cover: photo("08", "Portrait grimaçant avec un bonnet bleu"),
    gallery: [],
    date: "2026-09-25",
  },
];
