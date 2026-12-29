import type { Metadata } from "next";

import { listCategories } from "@/lib/posts";
import { PostForm } from "@/components/admin/post-form";
import { PageHead } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Nouvel article" };

export default async function NewPostPage() {
  const categories = await listCategories();
  return (
    <>
      <PageHead title="Nouvel article" back={{ href: "/admin/journal", label: "Journal" }} />
      <PostForm categories={categories} today={new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date())} />
    </>
  );
}
