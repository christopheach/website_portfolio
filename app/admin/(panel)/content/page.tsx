import type { Metadata } from "next";
import Link from "next/link";

import { isDatabaseConfigured } from "@/lib/db";
import { EDITABLE_SECTIONS, listEditedSections, SECTION_GROUPS } from "@/lib/site-content";
import { Notice, PageHead } from "@/components/admin/ui";
import { Tag } from "@/components/site/type";

export const metadata: Metadata = { title: "Contenu du site" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });

export default async function AdminContentPage() {
  const edited = await listEditedSections();

  return (
    <>
      <PageHead title="Contenu" text="Les textes, photos et vidéos du site, rangés par page." />
      {!isDatabaseConfigured() && (
        <Notice>La base de données n&apos;est pas configurée (DATABASE_URL) : rien ne pourra être enregistré.</Notice>
      )}
      {Object.entries(SECTION_GROUPS).map(([group, label]) => (
        <section key={group} className="gutter grid gap-4 border-b border-line py-8 tab:grid-cols-[1fr_3fr] tab:gap-10 tab:py-12">
          <h2>
            <Tag>{label}</Tag>
          </h2>
          <ul className="border-t border-line">
            {EDITABLE_SECTIONS.filter((section) => section.group === group).map((section) => {
              const updatedAt = edited.get(section.key);
              return (
                <li key={section.key} className="border-b border-line">
                  <Link
                    href={`/admin/content/${section.key}`}
                    className="group grid gap-x-10 gap-y-2 py-5 transition-[padding,background-color,color] duration-500 ease-swift hover:bg-paper hover:px-4 hover:text-ink desk:grid-cols-[1fr_1fr_auto] desk:items-center"
                  >
                    <span className="display text-[2rem] tab:text-[2.5rem]">{section.label}</span>
                    <span className="copy text-mute transition-colors duration-500 group-hover:text-ink-mute">{section.description}</span>
                    <span className="mono text-mute transition-colors duration-500 group-hover:text-ink-mute desk:w-44 desk:text-right">
                      {updatedAt ? `Modifié le ${dateFormat.format(updatedAt)}` : "Contenu d'origine"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
