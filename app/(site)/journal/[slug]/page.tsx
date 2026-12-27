import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { articleSections, formatDay, readingMinutes, type ArticleBlock } from "@/lib/article";
import { getArticles } from "@/lib/posts";
import { getContent } from "@/lib/site-content";
import type { GalleryMedia } from "@/types/project";
import { ArticleGrid } from "@/components/site/article-card";
import { Cover } from "@/components/site/cover";
import { Page } from "@/components/site/page";
import { Tag } from "@/components/site/type";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getArticles()).map(({ slug }) => ({ slug }));
}

async function findArticle({ params }: Props) {
  const [{ slug }, articles] = await Promise.all([params, getArticles()]);
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  return { article, others: articles.filter((item) => item !== article).slice(0, 3) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article } = await findArticle(props);
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.date,
      images: [article.cover.url],
    },
  };
}

/** One picture, then two, then one… : the photos placed after each part of the text. */
function groupPhotos(photos: GalleryMedia[]) {
  const groups: GalleryMedia[][] = [];
  for (let start = 0; start < photos.length; ) {
    const size = groups.length % 2 === 0 ? 1 : 2;
    groups.push(photos.slice(start, start + size));
    start += size;
  }
  return groups;
}

function Block({ block }: { block: ArticleBlock }) {
  if (block.type === "heading") return <h2 className="display text-[2.5rem] tab:text-[4rem]">{block.text}</h2>;
  if (block.type === "quote") {
    return <blockquote className="copy border-l border-current pl-6 text-mute italic">{block.text}</blockquote>;
  }
  return <p className="story">{block.text}</p>;
}

function Photos({ photos }: { photos: GalleryMedia[] }) {
  return (
    <div className="gutter grid gap-1 tab:flex">
      {photos.map((photo) => (
        <Cover
          key={photo.url}
          asset={{ src: photo.url, alt: photo.alt }}
          sizes={photos.length > 1 ? "(min-width: 810px) 48vw, 92vw" : "97vw"}
          className={photos.length > 1 ? "aspect-4/5 flex-1 tab:aspect-auto tab:h-[70svh]" : "h-[60svh] flex-1 tab:h-[80svh]"}
        />
      ))}
    </div>
  );
}

export default async function ArticlePage(props: Props) {
  const [{ article, others }, { pages }] = await Promise.all([findArticle(props), getContent()]);
  const sections = articleSections(article.body);
  const photos = groupPhotos(article.gallery);

  return (
    <Page>
      <article>
        <Cover
          asset={{ src: article.cover.url, alt: article.cover.alt }}
          preload
          className="h-[56svh] tab:h-[64svh] desk:h-[80svh]"
        />
        <header className="gutter space-y-4 pt-10 tab:pt-16">
          <p data-rise className="mono flex flex-wrap gap-x-2 text-mute">
            <time dateTime={article.date}>{formatDay(article.date, "long")}</time>
            <span aria-hidden>▪</span>
            <span>{article.category}</span>
            <span aria-hidden>▪</span>
            <span>
              {readingMinutes(article)} {pages.journal.minutes}
            </span>
          </p>
          <h1 data-rise className="display text-[clamp(3.5rem,11.1vw,10rem)] leading-[0.95]! text-balance">
            {article.title}
          </h1>
        </header>

        {[...sections, ...photos.slice(sections.length).map(() => [])].map((blocks, index) => (
          <div key={index}>
            {(blocks.length > 0 || index === 0) && (
              <div className="gutter grid gap-6 py-12 tab:grid-cols-[1fr_2.7fr] tab:py-16">
                <div>{index === 0 && <Tag rise>{pages.journal.title}</Tag>}</div>
                <div data-rise className="max-w-180 space-y-8 tab:space-y-10">
                  {index === 0 && <p className="story">{article.excerpt}</p>}
                  {blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </div>
              </div>
            )}
            {photos[index] && <Photos photos={photos[index]} />}
          </div>
        ))}
      </article>

      {others.length > 0 && (
        <section className="mt-16 bg-paper text-ink">
          <Tag className="gutter pt-16 pb-6 text-ink-mute">{pages.journal.more}</Tag>
          <ArticleGrid articles={others} readLabel={pages.journal.read} minutesLabel={pages.journal.minutes} />
        </section>
      )}
    </Page>
  );
}
