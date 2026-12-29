import { media, mediaUrl } from "@/config/media";
import type { FeaturedVideosContent, HeroContent, ShowreelContent } from "@/types/content";

export const hero = {
  availability: "",
  titleLines: ["If a pro feels", "expensive, wait", "until you see what", "an amateur costs."],
  description:
    "Campaign photography, short films and music videos for brands, artists and creators. Shot in Paris, made to stop the scroll and hold attention.",
  primaryCta: { label: "View work", href: "#work" },
  secondaryCta: { label: "", href: "" },
  proof: {
    label: "Trusted by 60+ brands & artists",
    rating: 5,
    extraCount: "+30",
    avatars: [media.clients.c2, media.clients.c1, media.clients.c9, media.clients.c10],
  },
  viewfinder: {
    rec: "REC",
    timecode: "00:02:14:08",
    settings: ["4K", "24 fps", "f/1.8", "ISO 800"],
  },
  image: media.hero.portrait,
} satisfies HeroContent;

export const showreel = {
  label: "Showreel 2026",
  caption: "Paris, Marseille and Lisbon. Twelve shoots in two minutes.",
  image: media.showreel.cover,
  playLabel: "Play the showreel",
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
      story: [],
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
      title: "Personal project",
      description: "",
      cta: { label: "VOIR +", href: "/projets/projet-personnel" },
      year: "",
      client: "Studio Cabines",
      story: [],
    },
  ],
} satisfies FeaturedVideosContent;
