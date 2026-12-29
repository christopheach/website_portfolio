import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { Cover } from "@/components/site/cover";
import { ArrowButton } from "@/components/site/links";
import { Page } from "@/components/site/page";
import { Tag } from "@/components/site/type";

export async function NotFoundScreen() {
  const [t, projects] = await Promise.all([getContent(), getShowcase()]);
  const { notFound } = t.pages;
  const picture = projects.at(-1)?.cover ?? t.hero.image;

  return (
    <Page>
      <section className="gutter relative flex min-h-svh flex-col justify-end pt-24 pb-8">
        <Cover asset={{ ...picture, alt: "" }} preload className="absolute! inset-0" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(0deg,rgb(14_14_14/0.9)_0%,rgb(14_14_14/0.45)_55%,rgb(14_14_14/0.35)_100%)]"
        />
        <div className="relative space-y-6">
          <Tag className="text-paper" rise>
            {notFound.label}
          </Tag>
          <h1 data-rise className="display text-[min(22vw,6rem)] tab:text-[10rem]">
            {notFound.title}
          </h1>
          <p data-rise className="copy max-w-md">
            {notFound.text}
          </p>
          <div data-rise className="flex flex-wrap gap-2">
            <ArrowButton href="/">{notFound.home}</ArrowButton>
            <ArrowButton href="/projets">{notFound.work}</ArrowButton>
          </div>
        </div>
      </section>
    </Page>
  );
}
