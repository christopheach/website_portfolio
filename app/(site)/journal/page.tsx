import type { Metadata } from "next";

import { getArticles } from "@/lib/posts";
import { getContent } from "@/lib/site-content";
import { ArticleGrid, FeaturedArticle } from "@/components/site/article-card";
import { Page } from "@/components/site/page";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent();
  return { title: pages.journal.title, description: pages.home.journalIntro, alternates: { canonical: "/journal" } };
}

export default async function JournalPage() {
  const [{ pages }, [latest, ...others]] = await Promise.all([getContent(), getArticles()]);
  const labels = { readLabel: pages.journal.read, minutesLabel: pages.journal.minutes };

  return (
    <Page className="bg-paper pt-16 text-ink">
      <h1 className="sr-only">{pages.journal.title}</h1>
      {latest && <FeaturedArticle article={latest} {...labels} />}
      {others.length > 0 && <ArticleGrid articles={others} {...labels} />}
    </Page>
  );
}
