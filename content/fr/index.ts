import type { Dictionary } from "@/types/content";
import { about, process } from "./about";
import { featured, hero, showreel } from "./hero";
import { pages } from "./pages";
import { booking, faq, pricing } from "./pricing";
import { services } from "./services";
import { footer, navigation, site, ui } from "./site";
import { clients, stats, testimonials } from "./social-proof";
import { work } from "./work";

export const fr = {
  site,
  ui,
  navigation,
  hero,
  showreel,
  featured,
  services,
  work,
  process,
  about,
  clients,
  stats,
  testimonials,
  pricing,
  booking,
  faq,
  footer,
  pages,
} satisfies Dictionary;
