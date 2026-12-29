import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPost, listCategories } from "@/lib/posts";
import { PostForm } from "@/components/admin/post-form";
import { PageHead, SiteButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Modifier l'article" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, categories] = await Promise.all([getPost(id), listCategories()]);
  if (!post) notFound();

  return (
    <>
      <PageHead title={post.title} back={{ href: "/admin/journal", label: "Journal" }}>
        {post.published && <SiteButton href={`/journal/${post.slug}`} />}
      </PageHead>
      <PostForm key={post.updatedAt} post={post} today={post.date} categories={categories} />
    </>
  );
}
