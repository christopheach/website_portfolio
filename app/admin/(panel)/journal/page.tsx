import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { formatDay } from "@/lib/article";
import { listPosts } from "@/lib/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PostRowActions } from "@/components/admin/post-row-actions";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminJournalPage() {
  const posts = await listPosts();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium tracking-tight">Journal</h1>
          <p className="text-sm text-muted-foreground">
            {posts.some((post) => post.published)
              ? "Les articles publiés, du plus récent au plus ancien."
              : "Tant qu'aucun article n'est publié, le site affiche des articles d'exemple."}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/journal/new">
            <PlusIcon aria-hidden />
            Nouvel article
          </Link>
        </Button>
      </div>

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id}>
            <Card size="none" className="flex-row items-center gap-4 p-3">
              <img src={post.cover.url} alt="" loading="lazy" className="size-14 shrink-0 rounded-md bg-muted object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/journal/${post.id}`} className="truncate font-medium hover:underline">
                    {post.title}
                  </Link>
                  {!post.published && (
                    <Badge variant="outline" size="sm" className="text-muted-foreground">
                      Masqué
                    </Badge>
                  )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {formatDay(post.date, "long")}, {post.category}
                </p>
              </div>
              <PostRowActions id={post.id} title={post.title} published={post.published} />
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
