"use client";

import { useTransition } from "react";
import Link from "next/link";
import { EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { removePost, togglePost } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function PostRowActions({ id, title, published }: { id: string; title: string; published: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 items-center gap-0.5" aria-busy={pending}>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={pending}
        onClick={() => startTransition(() => togglePost(id))}
        aria-label={published ? `Masquer « ${title} » du site` : `Publier « ${title} »`}
      >
        {published ? <EyeIcon /> : <EyeOffIcon />}
      </Button>
      <Button asChild variant="ghost" size="icon-sm" aria-label={`Modifier « ${title} »`}>
        <Link href={`/admin/journal/${id}`}>
          <PencilIcon />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={pending}
        className="hover:text-destructive"
        onClick={() => {
          if (window.confirm(`Supprimer « ${title} » ? Ses images seront aussi supprimées.`)) {
            startTransition(() => removePost(id));
          }
        }}
        aria-label={`Supprimer « ${title} »`}
      >
        <Trash2Icon />
      </Button>
    </div>
  );
}
