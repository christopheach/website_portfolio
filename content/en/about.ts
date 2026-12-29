import { media } from "@/config/media";
import type { AboutContent, ProcessContent } from "@/types/content";

export const process = {
  id: "process",
  eyebrow: "Process",
  title: "From brief to final frame.",
  description: "Four steps that keep every shoot on schedule and on budget.",
  steps: [
    {
      title: "Brief & moodboard",
      figure: "15 min",
      points: ["Moodboard", "Shot list", "Schedule"],
      description: "A 15-minute call, then a moodboard, shot list and schedule for you to approve.",
    },
    {
      title: "Shoot day",
      figure: "f/1.8",
      points: ["Location", "Light", "Direction"],
      description: "I handle location, light and direction. You focus on being in front of the camera.",
    },
    {
      title: "Edit & grade",
      figure: "24 fps",
      points: ["Selects and retouching", "Sound and colour", "One round of notes"],
      description: "Selects, retouching, editing, sound and colour, with one round of notes included.",
    },
    {
      title: "Delivery",
      figure: "48 h",
      points: ["First selects", "Platform-ready exports", "Private gallery"],
      description: "High-resolution files and platform-ready exports in a private online gallery.",
    },
  ],
  cta: { label: "Book a 15-min call", href: "#contact" },
} satisfies ProcessContent;

export const about = {
  id: "about",
  title: "About me",
  name: "",
  role: "Photographer & cinematographer, Paris",
  paragraphs: [
    "I'm a photographer and cinematographer based in Paris. I started by filming friends' skate sessions in the 11th arrondissement and now shoot campaigns, music videos and short films for brands and artists across Europe.",
  ],
  image: media.about.portrait,
  cta: { label: "Get in touch", href: "#contact" },
} satisfies AboutContent;
