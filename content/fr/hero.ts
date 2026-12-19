import { media, mediaUrl } from "@/config/media";
import type { FeaturedVideosContent, HeroContent, ShowreelContent } from "@/types/content";

export const hero = {
  availability: "",
  titleLines: ["On ne fait pas", "de la pub,", "On fait parler !"],
  description:
    "Un pro vous semble cher ?\nAttendez de voir ce que coûte un amateur.",
  primaryCta: { label: "Voir les projets", href: "#work" },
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
      cta: { label: "VOIR +", href: "/les-secrets-de-loly" },
    },
    {
      videoSrc: mediaUrl("/videos/nyx.mp4"),
      eyebrow: "Photographie & vidéographie",
      title: "NYX",
      description: "",
      cta: { label: "VOIR +", href: "#work" },
    },
    {
      videoSrc: mediaUrl("/videos/iceman.mp4"),
      eyebrow: "Photographie & vidéographie",
      title: "Projet personnel",
      description: "",
      cta: { label: "VOIR +", href: "/projet-personnel" },
    },
  ],
} satisfies FeaturedVideosContent;
