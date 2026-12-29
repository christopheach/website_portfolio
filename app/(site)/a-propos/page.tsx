import type { Metadata } from "next";

import { media, videoAsset } from "@/config/media";
import { getContent } from "@/lib/site-content";
import { ParallaxCover } from "@/components/site/cover";
import { ScreenHero } from "@/components/site/hero";
import { LineArt } from "@/components/site/line-art";
import { ArrowButton } from "@/components/site/links";
import { Page } from "@/components/site/page";
import { Rows, SquareList } from "@/components/site/rows";
import { SplitSection } from "@/components/site/split-section";
import { FitTitle, LitText, Tag } from "@/components/site/type";
import { WordBand } from "@/components/site/word-band";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent();
  return { title: pages.about.label, description: pages.about.statement, alternates: { canonical: "/a-propos" } };
}

export default async function AboutPage() {
  const { pages, about, process, services, site } = await getContent();
  const { about: page } = pages;
  const recap = videoAsset("recap");
  const film = videoAsset("iceman");

  return (
    <Page>
      <ScreenHero
        parallax
        asset={{ src: recap.poster!, alt: "" }}
        video={recap}
        left={`[ ${page.label} ]`}
        title={page.name}
        right={[site.location.city, page.role]}
      />

      <section className="gutter pt-8 pb-16 tab:pt-0 tab:pb-6">
        <FitTitle text={page.title} rise />
        <LitText
          text={page.statement}
          className="mt-6 font-display text-[clamp(1.75rem,6vw,5.4rem)] leading-[0.95] font-semibold tracking-[-0.03em] tab:mt-0"
        />
        <div className="mt-24 grid gap-8 tab:mt-46 tab:grid-cols-2 tab:gap-6">
          <ParallaxCover
            axis="x"
            asset={about.image}
            imageClassName="object-top"
            sizes="(min-width: 810px) 45vw, 92vw"
            className="h-114 tab:h-[35.2rem] tab:max-w-[40.8rem]"
          />
          <div className="space-y-8 tab:ml-auto tab:w-full tab:max-w-101">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index} data-rise className="copy">
                {paragraph}
              </p>
            ))}
            <p data-rise className="copy text-mute">
              [ {pages.place} ]
            </p>
          </div>
        </div>
      </section>

      <WordBand asset={media.showreel.cover} words={page.photoBand} />

      <SplitSection
        id="methode"
        label={process.eyebrow}
        title={process.title}
        aside={
          <ol>
            {process.steps.map((step, index) => (
              <li
                key={index}
                className="gutter flex flex-col justify-between gap-8 border-line pt-8 pb-10 not-last:border-b tab:min-h-160 tab:pb-8"
              >
                <div className="flex flex-col gap-3 tab:flex-row tab:gap-4">
                  <span className="mono w-12 shrink-0 text-mute">{String(index + 1).padStart(2, "0")}</span>
                  <h3 data-rise className="display text-[2.5rem] tab:text-[4rem]">
                    {step.title}
                  </h3>
                </div>
                <div className="flex flex-col justify-between gap-6 tab:flex-row tab:pl-16">
                  <p data-rise className="mono text-mute tab:max-w-60">
                    {step.description}
                  </p>
                  <LineArt index={index} className="w-55 shrink-0 tab:w-60" />
                </div>
                <div className="flex flex-col justify-between gap-6 tab:flex-row tab:items-end">
                  <p data-rise className="display text-[5rem] leading-[0.8]! whitespace-nowrap tab:text-[8rem]">
                    {step.figure}
                  </p>
                  <SquareList items={step.points} className="shrink-0 tab:w-60" />
                </div>
              </li>
            ))}
          </ol>
        }
      >
        <p data-rise className="copy">
          {process.description}
        </p>
        <div data-rise>
          <ArrowButton href={process.cta.href}>{process.cta.label}</ArrowButton>
        </div>
      </SplitSection>

      <WordBand asset={{ src: film.poster!, alt: "" }} video={film} words={page.videoBand} />

      <section id={services.id} className="gutter pt-24 pb-16 tab:pt-32 tab:pb-8">
        <div className="mb-16 grid gap-6 tab:mb-24 tab:grid-cols-[2fr_1fr]">
          <Tag rise>{page.commissions}</Tag>
          <p data-rise className="copy">
            {services.description}
          </p>
        </div>
        <Rows
          rows={services.items.map((item) => ({
            title: item.title,
            meta: item.meta,
            text: item.paragraphs[0] ?? "",
            points: item.paragraphs.slice(1),
          }))}
        />
      </section>

      <section className="gutter grid h-[42rem] place-items-center tab:h-[50.625rem]">
        <LitText
          as="blockquote"
          text={page.quote}
          className="display max-w-[43.75rem] text-center text-[2rem] leading-[0.95] tab:text-[4rem]"
        />
      </section>
    </Page>
  );
}
