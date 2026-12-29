import type { SiteContent, UiStrings, NavigationContent, FooterContent } from "@/types/content";

export const site = {
  locale: "fr",
  intlLocale: "fr-FR",
  name: "Studio Cabines",
  shortName: "Fayad",
  initials: "FA",
  jobTitle: "Photographe & vidéaste",
  title: "Studio Cabines | Photographe & vidéaste à Paris",
  description:
    "Studio Cabines, photographe et vidéaste basé à Paris : campagnes, portraits, clips et vidéos courtes pour les marques, les artistes et les créateurs.",
  keywords: [
    "photographe Paris",
    "vidéaste Paris",
    "directeur de la photographie Paris",
    "réalisateur de clips",
    "photographie de marque",
    "photographie de campagne",
    "vidéo courte",
    "étalonnage",
    "Studio Cabines",
  ],
  location: { city: "Paris", region: "Île-de-France", country: "France", countryCode: "FR" },
  email: "studiocabinesfr@gmail.com",
  socials: [
    { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/studio.cabines/" },
    { platform: "threads", label: "Threads", href: "https://www.threads.com/@studio.cabines" },
  ],
} satisfies SiteContent;

export const ui = {
  skipToContent: "Aller au contenu",
  openMenu: "Ouvrir le menu",
  closeMenu: "Fermer le menu",
  menuTitle: "Navigation",
  homeLabel: "Studio Cabines, retour en haut de page",
  previousMonth: "Mois précédent",
  nextMonth: "Mois suivant",
  showSlide: "Afficher l'image {index} sur {total}",
  compareLabel: "Faites glisser pour comparer avant et après l'étalonnage",
  ratingLabel: "Noté {value} sur {max}",
} satisfies UiStrings;

export const navigation = {
  links: [
    { label: "Projets", href: "/projets" },
    { label: "À propos", href: "/a-propos" },
    { label: "Journal", href: "/journal" },
    { label: "Contact", href: "/contact" },
  ],
  cta: { label: "Réserver un appel", href: "/contact" },
} satisfies NavigationContent;

export const footer = {
  tagline: "Photo et vidéo pour les marques, les artistes et les créateurs. Basé à Paris, disponible partout.",
  links: [
    { label: "Projets", href: "/projets" },
    { label: "Services", href: "/a-propos#services" },
    { label: "Contact", href: "/contact" },
  ],
  copyright: "© {year} Studio Cabines. Tous droits réservés.",
  backToTop: "Retour en haut",
} satisfies FooterContent;
