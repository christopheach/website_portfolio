import { getArticles } from "@/lib/posts";
import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { JsonLd } from "@/components/seo/json-ld";
import { AllProjectsBand } from "@/components/site/all-projects-band";
import { ClientWall } from "@/components/site/client-wall";
import { Closing } from "@/components/site/closing";
import { ParallaxCover } from "@/components/site/cover";
import { JournalRows } from "@/components/site/journal-rows";
import { ArrowButton } from "@/components/site/links";
import { Page } from "@/components/site/page";
import { FitTitle, Tag } from "@/components/site/type";
import { WorkCard } from "@/components/site/work-card";

const WIDE = "(min-width: 810px) 97vw, 92vw";
const HALF = "(min-width: 810px) 48vw, 92vw";

export default async function HomePage() {
  const [t, projects, articles] = await Promise.all([getContent(), getShowcase(), getArticles()]);
  const { pages } = t;

  // One wide video, two photo projects side by side, another wide video: whatever is missing is filled in order.
  const videos = projects.filter((project) => project.featured);
  const photos = projects.filter((project) => !project.featured);
  const picks = [videos[0], photos[0], photos[1], videos[1]];
  const spare = projects.filter((project) => !picks.includes(project));
  const selected = picks.map((project) => project ?? spare.shift()).filter((project) => project !== undefined);

  return (
    <Page>
      <section className="gutter flex flex-col gap-6 pt-20 pb-16">
        <div data-rise className="sticky top-16 z-2 mix-blend-difference">
          <FitTitle as="h1" text={t.site.name} />
        </div>
        <div data-rise className="relative">
          <ParallaxCover
            asset={t.hero.image}
            sizes={WIDE}
            preload
            className="h-[80svh] tab:h-[45rem]"
            imageClassName="tab:object-[50%_30%]"
          />
        </div>
      </section>

      <section className="gutter grid gap-10 pt-16 pb-16 tab:grid-cols-[1fr_1.4fr_1fr] tab:gap-6 tab:py-32">
        <div>
          <div className="space-y-6 tab:sticky tab:top-[23rem]">
            <Tag rise>{pages.home.intro}</Tag>
            {t.about.paragraphs.map((paragraph, index) => (
              <p key={index} data-rise className="mono max-w-80">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        <ParallaxCover
          axis="x"
          asset={t.about.image}
          imageClassName="object-top"
          sizes="(min-width: 810px) 45vw, 100vw"
          className="h-[30rem] tab:h-[47.5rem]"
        />
        <div className="flex flex-col justify-end">
          <div className="space-y-6 tab:sticky tab:top-[23rem]">
            <p data-rise className="mono max-w-80">
              {t.services.description}
            </p>
            <div data-rise>
              <ArrowButton href="/a-propos">{pages.home.aboutCta}</ArrowButton>
            </div>
          </div>
        </div>
      </section>

      <section className="gutter pt-16 tab:pt-32">
        <FitTitle text={t.work.title} rise />
        <div className="grid tab:grid-cols-2">
          {selected.map((project, index) => {
            const wide = index % 3 === 0;
            return (
              <WorkCard
                key={project.slug}
                project={project}
                sizes={wide ? WIDE : HALF}
                className={wide ? "tab:col-span-2 tab:h-140" : "tab:h-170"}
              />
            );
          })}
        </div>
        <AllProjectsBand
          href="/projets"
          label={pages.home.allProjects}
          images={projects.map((project) => project.cover).filter((cover) => cover.src)}
        />
      </section>

      <section aria-label={t.hero.titleLines.join(" ")} className="overflow-clip pt-10 pb-24 tab:pt-0 tab:pb-32">
        <div
          data-marquee
          aria-hidden
          className="display flex w-max items-center text-[7rem] leading-none! whitespace-nowrap tab:text-[20rem]"
        >
          {[0, 1, 2].map((copy) => (
            <span key={copy} className="flex items-center">
              {t.hero.titleLines.join(" ")}
              <span className="mx-[0.3em] size-[0.14em] bg-current" />
            </span>
          ))}
        </div>
      </section>

      <ClientWall label={pages.home.clients} items={t.clients.items} />

      <section className="gutter bg-paper pt-12 pb-24 text-ink">
        <FitTitle text={pages.home.journalTitle} rise />
        <div className="mt-4 mb-12 flex tab:justify-end desk:pr-[4.5rem]">
          <p data-rise className="mono max-w-80">
            {pages.home.journalIntro}
          </p>
        </div>
        <JournalRows articles={articles.slice(0, 5)} />
      </section>

      <Closing content={pages.closing} place={pages.place} />
      <JsonLd dictionary={t} page="home" />
    </Page>
  );
}
