import type { Metadata } from "next";
import Link from "next/link";

import { getDictionary } from "@/content";
import { isDatabaseConfigured } from "@/lib/db";
import { listPosts } from "@/lib/posts";
import { listProjects } from "@/lib/projects";
import { Notice, PageHead } from "@/components/admin/ui";
import { Disc } from "@/components/site/links";
import { SquareList } from "@/components/site/rows";
import { Tag } from "@/components/site/type";

export const metadata: Metadata = { title: "Accueil" };

/** Where to go for the most common changes. */
const GUIDE = [
  { task: "La grande photo d'accueil", place: "Contenu ▪ Haut de page", href: "/admin/content/hero" },
  { task: "Les vidéos en tête du site", place: "Contenu ▪ Vidéos à la une", href: "/admin/content/featured" },
  { task: "L'ordre des projets", place: "Projets", href: "/admin/projects" },
  { task: "Mon portrait et ma présentation", place: "Contenu ▪ Présentation", href: "/admin/content/about" },
  { task: "Mes services", place: "Contenu ▪ Services", href: "/admin/content/services" },
  { task: "Les logos des clients", place: "Contenu ▪ Clients", href: "/admin/content/clients" },
  { task: "Mes jours et horaires d'appel", place: "Contenu ▪ Réservation", href: "/admin/content/booking" },
  { task: "Les questions fréquentes", place: "Contenu ▪ FAQ", href: "/admin/content/faq" },
];

const TIPS = [
  "Enregistrer suffit : le site est à jour tout de suite.",
  "Pas sûr ? Gardez le projet ou l'article en brouillon.",
  "« Contenu d'origine » annule toutes vos modifications d'une section.",
  "Fermez la session sur un ordinateur partagé.",
];

const count = (published: number, total: number) =>
  total === 0 ? "Aucun pour l'instant" : `${published} en ligne${total > published ? ` ▪ ${total - published} en brouillon` : ""}`;

export default async function AdminHomePage() {
  const { site } = getDictionary();
  const [projects, posts] = isDatabaseConfigured() ? await Promise.all([listProjects(), listPosts()]) : [[], []];
  const [onlineProjects, onlinePosts] = [projects, posts].map((list) => list.filter((item) => item.published).length);

  const actions = [
    { title: "Ajouter un projet", note: count(onlineProjects, projects.length), href: "/admin/projects/new" },
    { title: "Écrire un article", note: count(onlinePosts, posts.length), href: "/admin/journal/new" },
    { title: "Changer un texte ou une photo", note: "Toutes les pages", href: "/admin/content" },
  ];

  return (
    <>
      <PageHead title={`Bonjour ${site.shortName}`} text="Tout ce qui s'affiche sur le site se change ici." />

      {!isDatabaseConfigured() && (
        <Notice>La base de données n&apos;est pas configurée (DATABASE_URL) : rien ne pourra être enregistré.</Notice>
      )}
      {onlineProjects === 0 && (
        <Notice link={{ href: "/admin/projects/new", label: "Ajouter un projet" }}>
          Le site montre des projets d&apos;exemple. Ils disparaissent dès que vous publiez le vôtre.
        </Notice>
      )}
      {onlinePosts === 0 && (
        <Notice link={{ href: "/admin/journal/new", label: "Écrire un article" }}>
          Le journal montre des articles d&apos;exemple. Ils disparaissent dès que vous publiez le vôtre.
        </Notice>
      )}

      <ul className="grid border-b border-line tab:grid-cols-3">
        {actions.map((action) => (
          <li key={action.href} className="border-line max-tab:border-b max-tab:last:border-b-0 tab:border-r tab:last:border-r-0">
            <Link
              href={action.href}
              className="group flex h-full items-end justify-between gap-6 p-4 transition-colors duration-500 ease-swift hover:bg-paper hover:text-ink focus-visible:-outline-offset-4! tab:min-h-72 tab:flex-col tab:items-stretch tab:p-6"
            >
              <span className="mono text-mute transition-colors duration-500 group-hover:text-ink-mute max-tab:hidden">{action.note}</span>
              <span className="flex w-full items-end justify-between gap-4">
                <span className="display text-[2.25rem] text-balance desk:text-[3.5rem]">{action.title}</span>
                <Disc />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="gutter grid gap-12 py-12 desk:grid-cols-[2fr_1fr] desk:gap-16">
        <section>
          <Tag className="pb-4">Je veux changer…</Tag>
          <ul className="border-t border-line">
            {GUIDE.map((row) => (
              <li key={row.task} className="border-b border-line">
                <Link
                  href={row.href}
                  className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 transition-[padding,background-color,color] duration-500 ease-swift hover:bg-paper hover:px-4 hover:text-ink"
                >
                  <span className="display text-[1.75rem] tab:text-[2rem]">{row.task}</span>
                  <span className="mono text-mute transition-colors duration-500 group-hover:text-ink-mute">{row.place}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <Tag className="pb-4">Bon à savoir</Tag>
          <div className="space-y-8 border-t border-line pt-5">
            <SquareList items={TIPS} className="space-y-4" />
            <p className="copy text-mute">
              L&apos;e-mail, les réseaux sociaux et le mot de passe ne se changent pas ici : demandez à la personne qui
              s&apos;occupe du site.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
