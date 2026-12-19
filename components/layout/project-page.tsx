import type { Metadata } from "next";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/content";

/**
 * A project page (e.g. /les-secrets-de-loly): big title, then the text laid out like an article,
 * then links back to the home page. Each page only declares its texts.
 */
export type Project = {
  /** URL path, e.g. "/les-secrets-de-loly". */
  path: string;
  title: string;
  /** One string per paragraph. Can be empty while the text isn't written yet. */
  paragraphs: string[];
};

export function projectMetadata({ path, title, paragraphs }: Project): Metadata {
  const description = paragraphs.join(" ") || undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description },
  };
}

export function ProjectPage({ project }: { project: Project }) {
  const { site } = getDictionary();

  return (
    <>
      <header className="container-page flex items-center justify-between py-6">
        <Logo name={site.name} href="/" label={`${site.name}, retour à l'accueil`} />
        <Button asChild variant="ghost">
          <a href="/">← Retour à l&apos;accueil</a>
        </Button>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <section aria-labelledby="project-title" className="container-page pt-16 pb-16 md:pt-28 md:pb-24">
          <div className="mx-auto max-w-4xl">
            <h1
              id="project-title"
              className="text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance uppercase md:text-7xl xl:text-8xl"
            >
              {project.title}
            </h1>
            {project.paragraphs.length > 0 && (
              <div className="mt-10 max-w-3xl space-y-6 text-base leading-[1.75] text-pretty text-foreground/90 md:mt-14 md:text-lg">
                {project.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="container-page pb-24 text-center md:pb-32">
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <a href="/#contact">Réserver un appel</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="/#work">Voir les autres projets</a>
            </Button>
          </div>
        </section>
      </main>
    </>
  );
}
