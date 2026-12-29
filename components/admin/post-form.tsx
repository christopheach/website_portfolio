"use client";

import { useState } from "react";

import { savePost } from "@/app/admin/actions";
import type { Post } from "@/types/post";
import { BodyEditor } from "@/components/admin/body-editor";
import { FormField, SaveBar, Switch, TextArea, useAdminForm } from "@/components/admin/form";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import { ImageUpload } from "@/components/admin/image-upload";
import { FormSection } from "@/components/admin/ui";
import { Input } from "@/components/ui/input";

/** `categories`: the ones already used, offered as suggestions. */
export function PostForm({ post, today, categories }: { post?: Post; today: string; categories: string[] }) {
  const { errors, field, formProps, uploadProps, bar, onEdit } = useAdminForm(savePost.bind(null, post?.id ?? null));
  const [published, setPublished] = useState(post?.published ?? true);

  return (
    <form {...formProps}>
      <FormSection title="Article" text="Le titre et l'introduction donnent envie de lire la suite.">
        <FormField name="title" label="Titre" error={errors.title}>
          <Input {...field("title")} defaultValue={post?.title} maxLength={120} required />
        </FormField>
        <div className="grid gap-6 tab:grid-cols-2">
          <FormField name="category" label="Rubrique" error={errors.category}>
            <Input {...field("category")} defaultValue={post?.category} placeholder="Coulisses" maxLength={40} list="categories" autoComplete="off" required />
            <datalist id="categories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </FormField>
          <FormField name="date" label="Date" error={errors.date}>
            <Input {...field("date")} type="date" defaultValue={post?.date ?? today} required />
          </FormField>
        </div>
        <FormField name="excerpt" label="Introduction" hint="Deux ou trois phrases, 400 caractères maximum." error={errors.excerpt}>
          <TextArea {...field("excerpt")} defaultValue={post?.excerpt} rows={3} maxLength={400} required />
        </FormField>
        <FormField
          name="body"
          label="Texte"
          hint="Laissez une ligne vide entre deux paragraphes. Pour un sous-titre ou une citation, placez le curseur sur la ligne et cliquez sur le bouton."
          error={errors.body}
        >
          <BodyEditor {...field("body")} defaultValue={post?.body} rows={16} maxLength={40000} onEdit={onEdit} />
        </FormField>
      </FormSection>

      <FormSection title="Images" text="La couverture apparaît dans la liste des articles et en haut de la page.">
        <ImageUpload name="cover" label="Couverture" hint="JPG, PNG ou WebP, 20 Mo maximum." defaultValue={post?.cover} error={errors.cover} {...uploadProps} />
        <FormField name="coverAlt" label="Ce que montre la couverture" optional hint="Aide Google et les personnes malvoyantes.">
          <Input {...field("coverAlt")} defaultValue={post?.cover.alt} maxLength={200} />
        </FormField>
        <GalleryUpload
          hint="Placées entre les parties du texte : une en grand, puis deux côte à côte, et ainsi de suite."
          defaultValue={post?.gallery}
          error={errors.gallery}
          {...uploadProps}
        />
      </FormSection>

      <FormSection title="Publication" text="Un brouillon reste ici, invisible pour les visiteurs.">
        <Switch name="published" checked={published} onChange={(event) => setPublished(event.target.checked)} label={published ? "En ligne" : "Brouillon"} />
      </FormSection>

      <SaveBar
        {...bar}
        back={{ href: "/admin/journal", label: "Annuler" }}
        label={!published ? "Enregistrer le brouillon" : post?.published ? "Enregistrer" : "Publier"}
      />
    </form>
  );
}
