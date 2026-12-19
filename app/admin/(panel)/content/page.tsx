import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { isDatabaseConfigured } from "@/lib/db";
import { EDITABLE_SECTIONS, listEditedSections } from "@/lib/site-content";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contenu du site" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export default async function AdminContentPage() {
  const edited = await listEditedSections();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-medium tracking-tight">Contenu du site</h1>
        <p className="text-sm text-muted-foreground">
          Textes, images et vidéos de la page d&apos;accueil, section par section. Chaque enregistrement met le site à
          jour immédiatement.
        </p>
      </div>

      {!isDatabaseConfigured() && (
        <Card variant="muted" size="sm" className="text-sm text-destructive">
          La base de données n&apos;est pas configurée (DATABASE_URL) : les modifications ne pourront pas être
          enregistrées.
        </Card>
      )}

      <ul className="space-y-2">
        {EDITABLE_SECTIONS.map((section) => {
          const updatedAt = edited.get(section.key);
          return (
            <li key={section.key}>
              <Link
                href={`/admin/content/${section.key}`}
                className="group block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <Card
                  size="none"
                  className="flex-row items-center gap-4 p-4 transition-colors group-hover:bg-secondary"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{section.label}</span>
                      {updatedAt && (
                        <Badge variant="secondary" size="sm">
                          Modifié le {dateFormat.format(updatedAt)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{section.description}</p>
                  </div>
                  <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
