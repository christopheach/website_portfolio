import type { PagesContent } from "@/types/content";

export const pages = {
  place: "Paris ▪ Worldwide",
  latest: "Latest work:",
  home: {
    intro: "Intro",
    aboutCta: "About me",
    allProjects: "View all projects",
    clients: "Clients",
    journalTitle: "From the journal",
    journalIntro: "What the pictures leave out: the method, the shoots and answers to the questions I get most.",
  },
  closing: { intro: "Have a project or an idea?", title: "Let's talk", cta: { label: "Book a call", href: "/contact" } },
  projects: { label: "Index", role: "Photography & videography", story: "The story", next: "Next project", link: "View the post" },
  about: {
    label: "About",
    name: "Fayad Aiechou",
    role: "Photographer & cinematographer",
    title: "What moves me",
    statement: "I photograph and film brands and artists, in Paris and across Europe, with intention, atmosphere and an obsession with detail.",
    photoBand: ["Stills", "And", "Motion"],
    videoBand: ["Paris", "And", "Beyond"],
    commissions: "Services",
    quote: "“If a pro feels expensive, wait until you see what an amateur costs.”",
  },
  journal: { title: "Journal", read: "Read", minutes: "min read", more: "More notes" },
  contact: {
    workWithMe: "Work with me",
    intro: "Campaigns, portraits, music videos and short films, in Paris and beyond. Tell me about your project, dates and budget: I reply within 24 hours.",
    basedIn: "Based in",
    socials: "Socials",
    direct: "Or write directly to",
  },
  menu: { label: "Menu", notes: ["Selected projects", "The photographer", "Field notes", "Book a call"] },
  notFound: {
    label: "Error 404",
    title: "Out of frame",
    text: "The page you were looking for slipped out of the frame. The link moved, or the light did.",
    home: "Go home",
    work: "Back to the work",
  },
} satisfies PagesContent;
