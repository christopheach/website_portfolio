import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { removePost, togglePost } from "@/app/admin/actions";
import { formatDay } from "@/lib/article";
import { listPosts } from "@/lib/posts";
import { ItemList } from "@/components/admin/item-list";
import { Notice, PageHead, SavedNotice } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminJournalPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [{ saved }, posts] = await Promise.all([searchParams, listPosts()]);
  const savedPost = posts.find((post) => post.id === saved);

  return (
    <>
      {savedPost && <SavedNotice title={savedPost.title} published={savedPost.published} href={`/journal/${savedPost.slug}`} />}
      <PageHead title="Journal" text="Les articles sont classés par date, du plus récent au plus ancien.">
        <Button asChild size="lg">
          <Link href="/admin/journal/new">
            <PlusIcon aria-hidden />
            Nouvel article
          </Link>
        </Button>
      </PageHead>
      {!posts.some((post) => post.published) && (
        <Notice>
          {posts.length === 0 ? "Aucun article pour l'instant." : "Aucun article en ligne."} En attendant, le site montre des
          articles d&apos;exemple.
        </Notice>
      )}
      <ItemList
        items={posts.map((post) => ({
          id: post.id,
          title: post.title,
          meta: `${formatDay(post.date, "long")} ▪ ${post.category}`,
          cover: post.cover.url,
          published: post.published,
          editHref: `/admin/journal/${post.id}`,
          siteHref: `/journal/${post.slug}`,
        }))}
        onToggle={togglePost}
        onRemove={removePost}
      />
    </>
  );
}
