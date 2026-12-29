import Link from "next/link";

import type { Article } from "@/types/post";
import { formatDay, readingMinutes } from "@/lib/article";
import { cn } from "@/lib/utils";
import { Cover } from "@/components/site/cover";
import { Roll } from "@/components/site/links";
import { Meta } from "@/components/site/type";

type ArticleCardProps = { article: Article; readLabel: string; minutesLabel: string };

const meta = (article: Article, minutesLabel: string) => [article.category, `${readingMinutes(article)} ${minutesLabel}`];

function Read({ label }: { label: string }) {
  return (
    <span className="caps flex justify-end border-t border-current/20 pt-4 [--roll:1.4em]">
      <span className="block h-[1.4em] overflow-hidden">
        <Roll>[ {label} ]</Roll>
      </span>
    </span>
  );
}

/** Latest article, across the page: the text stays in view beside the picture. */
export function FeaturedArticle({ article, readLabel, minutesLabel }: ArticleCardProps) {
  return (
    <Link
      href={`/journal/${article.slug}`}
      className="group gutter flex flex-col gap-6 pt-8 pb-4 focus-visible:-outline-offset-4! tab:grid tab:grid-cols-2 tab:pt-6 tab:pb-6"
    >
      <div className="flex flex-col gap-6 tab:sticky tab:top-32 tab:mt-10 tab:self-start">
        <time dateTime={article.date} className="display text-[5rem] leading-[0.8]! tab:text-[8rem]">
          {formatDay(article.date)}
        </time>
        <Meta parts={meta(article, minutesLabel)} className="text-ink-mute" />
        <h2 className="display max-w-110 text-[2rem] tab:text-5xl tab:leading-[0.9]!">{article.title}</h2>
        <p className="mono max-w-110 text-ink-mute">{article.excerpt}</p>
        <div className="max-tab:hidden">
          <Read label={readLabel} />
        </div>
      </div>
      <Cover
        asset={article.cover.url ? { src: article.cover.url, alt: "" } : { src: "", alt: "" }}
        preload
        sizes="(min-width: 810px) 48vw, 92vw"
        className="h-110 tab:h-180"
        imageClassName="scale-104 transition-transform duration-900 ease-swift group-hover:scale-100"
      />
      <div className="tab:hidden">
        <Read label={readLabel} />
      </div>
    </Link>
  );
}

/** Cells of the journal grid; a cell turns dark on hover. */
export function ArticleGrid({ articles, ...labels }: { articles: Article[] } & Omit<ArticleCardProps, "article">) {
  return (
    <ul className="grid border-t border-ink-line tab:grid-cols-2 desk:grid-cols-3">
      {articles.map((article) => (
        <li
          key={article.slug}
          className="border-b border-ink-line tab:border-r desk:nth-[3n]:border-r-0 tab:max-desk:nth-[2n]:border-r-0"
        >
          <Link
            href={`/journal/${article.slug}`}
            className={cn(
              "group flex h-full flex-col gap-4 px-4 py-6 transition-colors duration-500 ease-swift tab:min-h-190 tab:p-6",
              "hover:bg-ink hover:text-paper focus-visible:-outline-offset-4!",
            )}
          >
            <time dateTime={article.date} className="display text-[5rem] leading-[0.8]! tab:text-[8rem]">
              {formatDay(article.date)}
            </time>
            <Meta
              parts={meta(article, labels.minutesLabel)}
              className="mt-2 text-ink-mute transition-colors duration-500 group-hover:text-paper/62"
            />
            <h2 className="display text-[2rem] tab:text-5xl tab:leading-[0.9]!">{article.title}</h2>
            <p className="mono max-w-105 text-ink-mute transition-colors duration-500 group-hover:text-paper/62">
              {article.excerpt}
            </p>
            <div className="mt-auto flex flex-col gap-4 pt-6">
              <Cover
                asset={{ src: article.cover.url, alt: "" }}
                sizes="(min-width: 1200px) 31vw, (min-width: 810px) 47vw, 92vw"
                className="h-55 tab:h-66"
                imageClassName="scale-104 transition-transform duration-900 ease-swift group-hover:scale-100"
              />
              <Read label={labels.readLabel} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
