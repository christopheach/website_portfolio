import type { Metadata } from "next";

import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = { title: "Nouvel article" };

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-medium tracking-tight">Nouvel article</h1>
      <PostForm today={new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date())} />
    </div>
  );
}
