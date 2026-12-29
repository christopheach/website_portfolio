import type { PagesContent } from "@/types/content";

export const pages = {
  place: "Paris ▪ Disponible partout",
  latest: "Dernier projet :",
  home: {
    intro: "Intro",
    aboutCta: "À propos",
    allProjects: "Voir tous les projets",
    clients: "Clients",
    journalTitle: "Le journal",
    journalIntro: "Ce que les images ne montrent pas : la méthode, les tournages et les réponses aux questions qu'on me pose souvent.",
  },
  closing: { intro: "Vous avez un projet ou une idée\u00a0?", title: "Parlons-en", cta: { label: "Réserver un appel", href: "/contact" } },
  projects: {
    label: "Index",
    role: "Photographie & vidéographie",
    story: "Le projet",
    next: "Projet suivant",
    link: "Voir la publication",
  },
  about: {
    label: "À propos",
    name: "Fayad Aiechou",
    role: "Photographe & vidéaste",
    title: "On fait parler",
    statement:
      "Je photographie et je filme des marques et des artistes, à Paris et partout en Europe, avec une intention, une atmosphère et une obsession du détail.",
    photoBand: ["Photo", "Et", "Vidéo"],
    videoBand: ["Paris", "Et", "Ailleurs"],
    commissions: "Services",
    quote: "« Un pro vous semble cher ? Attendez de voir ce que coûte un amateur. »",
  },
  journal: { title: "Journal", read: "Lire", minutes: "min de lecture", more: "À lire aussi" },
  contact: {
    workWithMe: "Travailler ensemble",
    intro:
      "Campagnes, portraits, clips et vidéos courtes, à Paris et partout ailleurs. Parlez-moi de votre projet, de vos dates et de votre budget : je réponds sous 24 heures.",
    basedIn: "Basé à",
    socials: "Réseaux",
    direct: "Ou écrivez directement à",
  },
  menu: { label: "Menu", notes: ["Mes Projets", "Le photographe", "Notes de tournage", "Réserver un appel"] },
  notFound: {
    label: "Erreur 404",
    title: "Hors cadre",
    text: "La page que vous cherchez est sortie du cadre. Le lien a changé, ou la lumière.",
    home: "Accueil",
    work: "Voir les projets",
  },
} satisfies PagesContent;
