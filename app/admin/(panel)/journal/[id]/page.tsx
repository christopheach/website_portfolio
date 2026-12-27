import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPost } from "@/lib/posts";
import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = { title: "Modifier l'article" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-medium tracking-tight">Modifier « {post.title} »</h1>
      <PostForm key={post.updatedAt} post={post} today={post.date} />
    </div>
  );
}
