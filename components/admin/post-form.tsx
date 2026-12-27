"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";

import { savePost, type FormState } from "@/app/admin/actions";
import type { Post } from "@/types/post";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Checkbox, FieldError, TextArea } from "@/components/admin/fields";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import { ImageUpload } from "@/components/admin/image-upload";

export function PostForm({ post, today }: { post?: Post; today: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(savePost.bind(null, post?.id ?? null), {});
  const [uploads, setUploads] = useState(0);
  const errors = state.fieldErrors ?? {};
  const trackUpload = (uploading: boolean) => setUploads((count) => count + (uploading ? 1 : -1));
  const field = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form
      // Submitting through onSubmit keeps the typed values if the server returns validation errors.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="space-y-6"
      noValidate
    >
      <Card className="gap-5">
        <h2 className="font-medium">Article</h2>
        <div className="space-y-2">
          <Label htmlFor="title">Titre</Label>
          <Input {...field("title")} defaultValue={post?.title} maxLength={120} required />
          <FieldError id="title-error" message={errors.title} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="category">Rubrique</Label>
            <Input {...field("category")} defaultValue={post?.category} placeholder="Coulisses" maxLength={40} required />
            <FieldError id="category-error" message={errors.category} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input {...field("date")} type="date" defaultValue={post?.date ?? today} required />
            <FieldError id="date-error" message={errors.date} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="excerpt">Introduction</Label>
          <TextArea {...field("excerpt")} defaultValue={post?.excerpt} rows={3} maxLength={400} required />
          <FieldError id="excerpt-error" message={errors.excerpt} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="body">Texte</Label>
          <TextArea {...field("body")} defaultValue={post?.body} rows={14} maxLength={40000} />
          <p className="text-xs text-muted-foreground">
            Laissez une ligne vide entre deux paragraphes. Commencez une ligne par « ## » pour un sous-titre, par « &gt; »
            pour une citation.
          </p>
          <FieldError id="body-error" message={errors.body} />
        </div>
      </Card>

      <Card className="gap-5">
        <h2 className="font-medium">Images</h2>
        <ImageUpload
          name="cover"
          label="Image de couverture"
          hint="JPG, PNG ou WebP, 20 Mo max."
          defaultValue={post?.cover}
          error={errors.cover}
          onUploadingChange={trackUpload}
        />
        <div className="space-y-2">
          <Label htmlFor="coverAlt">Description de la couverture</Label>
          <Input id="coverAlt" name="coverAlt" defaultValue={post?.cover.alt} maxLength={200} />
        </div>
        <GalleryUpload
          hint="Placées entre les parties du texte : une en grand, puis deux côte à côte, et ainsi de suite."
          defaultValue={post?.gallery}
          error={errors.gallery}
          onUploadingChange={trackUpload}
        />
      </Card>

      <Card className="gap-4">
        <Checkbox
          name="published"
          label="Publier sur le site"
          description="Décochez pour garder l'article en brouillon."
          defaultChecked={post?.published ?? true}
        />
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {state.error && (
          <p role="alert" className="mr-auto text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button asChild variant="ghost">
          <Link href="/admin/journal">Annuler</Link>
        </Button>
        <Button type="submit" disabled={pending || uploads > 0}>
          {pending ? "Enregistrement…" : uploads > 0 ? "Envoi des images…" : post ? "Enregistrer" : "Créer l'article"}
        </Button>
      </div>
    </form>
  );
}
