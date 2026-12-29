import Link from "next/link";

import type { Article } from "@/types/post";
import { formatDay } from "@/lib/article";
import { Cover } from "@/components/site/cover";
import { Disc } from "@/components/site/links";

/** The latest articles, one per line. On hover, the cover slides down behind the line. */
export function JournalRows({ articles }: { articles: Article[] }) {
  return (
    <ul className="border-t border-ink-line">
      {articles.map((article) => (
        <li key={article.slug} data-rise className="border-b border-ink-line">
          <Link
            href={`/journal/${article.slug}`}
            className="group relative flex flex-col gap-3 overflow-hidden py-6 transition-[color,padding] duration-600 ease-swift tab:min-h-[6.5625rem] tab:flex-row tab:items-center tab:gap-6 tab:pr-6 tab:hover:pl-6 tab:hover:text-paper"
          >
            <span
              aria-hidden
              className="absolute inset-0 hidden -translate-y-[102%] overflow-hidden transition-transform duration-600 ease-swift group-hover:translate-y-0 tab:block"
            >
              <Cover asset={{ src: article.cover.url, alt: "" }} className="size-full scale-108" />
              <span className="absolute inset-0 bg-ink/55" />
            </span>
            <time
              dateTime={article.date}
              className="mono relative w-24 shrink-0 text-ink-mute transition-colors duration-600 group-hover:tab:text-paper"
            >
              {formatDay(article.date)}
            </time>
            <h3 className="display relative min-w-0 flex-1 text-[2rem] tab:text-[2.5rem] desk:text-5xl desk:leading-[0.9]">
              {article.title}
            </h3>
            <p className="mono relative line-clamp-3 max-w-80 text-ink-mute transition-colors duration-600 group-hover:tab:text-paper tab:w-52 tab:shrink-0 desk:w-80">
              {article.excerpt}
            </p>
            <Disc className="relative" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
