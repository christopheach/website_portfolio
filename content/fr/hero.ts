import { media, mediaUrl } from "@/config/media";
import type { FeaturedVideosContent, HeroContent, ShowreelContent } from "@/types/content";

export const hero = {
  availability: "",
  titleLines: ["On ne fait pas", "de la pub,", "On fait parler !"],
  description:
    "Un pro vous semble cher ?\nAttendez de voir ce que coûte un amateur.",
  primaryCta: { label: "Voir les projets", href: "/projets" },
  secondaryCta: { label: "", href: "" },
  proof: {
    label: "Plus de 60 marques et artistes nous ont fait confiance",
    rating: 5,
    extraCount: "+30",
    avatars: [media.clients.c2, media.clients.c1, media.clients.c9, media.clients.c10],
  },
  viewfinder: {
    rec: "REC",
    timecode: "00:02:14:08",
    settings: ["4K", "24 i/s", "f/1.8", "ISO 800"],
  },
  image: media.hero.portrait,
} satisfies HeroContent;

export const showreel = {
  label: "Projet « Une histoire d'amour à Paris »",
  caption: "Paris",
  image: media.showreel.cover,
  playLabel: "Lire le showreel",
} satisfies ShowreelContent;

export const featured = {
  items: [
    {
      videoSrc: mediaUrl("/videos/LSL_NOEL_2026_VDEF_169_SANS_ST.mp4"),
      eyebrow: "Photographie & vidéographie",
      title: "Les secrets de Loly",
      description: "",
      cta: { label: "VOIR +", href: "/projets/les-secrets-de-loly" },
      year: "2026",
      client: "Les Secrets de Loly",
      story: [
        "Les Secrets de Loly prend soin des cheveux bouclés, frisés et crépus depuis des années, avec une communauté très présente sur les réseaux.",
        "J'ai accompagné la marque sur plusieurs formats : des vidéos courtes pour Instagram et TikTok, des campagnes, et le film de Noël 2026.",
      ],
    },
    {
      videoSrc: mediaUrl("/videos/nyx.mp4"),
      eyebrow: "Photographie & vidéographie",
      title: "NYX",
      description: "",
      cta: { label: "VOIR +", href: "/projets/nyx" },
      year: "",
      client: "NYX Professional Makeup",
      story: [],
    },
    {
      videoSrc: mediaUrl("/videos/iceman.mp4"),
      eyebrow: "Photographie & vidéographie",
      title: "Projet personnel",
      description: "",
      cta: { label: "VOIR +", href: "/projets/projet-personnel" },
      year: "",
      client: "Studio Cabines",
      story: [],
    },
  ],
} satisfies FeaturedVideosContent;
