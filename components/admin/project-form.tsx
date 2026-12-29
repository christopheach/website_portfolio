"use client";

import { useState } from "react";

import { saveProject } from "@/app/admin/actions";
import type { ProjectKind, WorkCategory } from "@/types/content";
import type { Project } from "@/types/project";
import { Choice, FormField, SaveBar, Switch, TextArea, useAdminForm } from "@/components/admin/form";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import { ImageUpload } from "@/components/admin/image-upload";
import { FormSection } from "@/components/admin/ui";
import { Input } from "@/components/ui/input";

export function ProjectForm({ project }: { project?: Project }) {
  const { errors, field, formProps, uploadProps, bar } = useAdminForm(saveProject.bind(null, project?.id ?? null));
  const [category, setCategory] = useState<WorkCategory>(project?.category ?? "photo");
  const [kind, setKind] = useState<ProjectKind>(project?.kind ?? "client");
  const [published, setPublished] = useState(project?.published ?? true);
  const film = category === "film";

  return (
    <form {...formProps}>
      <FormSection title="L'essentiel" text="Un titre et une couverture suffisent. Le reste peut attendre.">
        <FormField name="title" label="Titre" error={errors.title}>
          <Input {...field("title")} defaultValue={project?.title} placeholder="Lookbook Automne/Hiver 26" maxLength={120} required />
        </FormField>
        <Choice
          name="category"
          label="Catégorie"
          options={[
            { value: "photo", label: "Photo" },
            { value: "film", label: "Vidéo" },
          ]}
          value={category}
          onChange={setCategory}
        />
        <ImageUpload
          name="cover"
          label="Couverture"
          hint="Format portrait (4:5) conseillé, 20 Mo maximum."
          defaultValue={project?.cover}
          error={errors.cover}
          {...uploadProps}
        />
        {film && (
          <FormField
            name="href"
            label="Lien de la vidéo"
            hint="Lien YouTube, Vimeo ou fichier .mp4. Elle se lit sur la page du projet."
            error={errors.href}
          >
            <Input {...field("href")} type="url" inputMode="url" defaultValue={project?.href} placeholder="https://youtube.com/watch?v=…" />
          </FormField>
        )}
      </FormSection>

      <FormSection title="Page du projet" text="Ce que voient les visiteurs quand ils ouvrent le projet.">
        <FormField name="description" label="Texte" optional hint="Laissez une ligne vide entre deux paragraphes." error={errors.description}>
          <TextArea {...field("description")} defaultValue={project?.description} rows={6} maxLength={5000} />
        </FormField>
        <GalleryUpload
          hint="Affichées dans cet ordre : une en grand, puis trois en mosaïque, et ainsi de suite."
          defaultValue={project?.gallery}
          error={errors.gallery}
          {...uploadProps}
        />
        <FormField name="year" label="Année" optional error={errors.year}>
          <Input {...field("year")} defaultValue={project?.year} placeholder="2026" inputMode="numeric" maxLength={4} className="max-w-28" />
        </FormField>
        {!film && (
          <FormField name="href" label="Lien vers la publication" optional hint="Ajoute un bouton « Voir la publication » (Instagram, magazine…)." error={errors.href}>
            <Input {...field("href")} type="url" inputMode="url" defaultValue={project?.href} placeholder="https://instagram.com/…" />
          </FormField>
        )}
        <FormField
          name="coverAlt"
          label="Ce que montre la couverture"
          optional
          hint="Aide Google et les personnes malvoyantes. Si c'est vide, le titre est utilisé."
        >
          <Input {...field("coverAlt")} defaultValue={project?.cover.alt} placeholder="Mannequin en manteau dans une lumière de fenêtre" maxLength={200} />
        </FormField>
      </FormSection>

      <FormSection title="Client" text="Pour qui le projet a été réalisé.">
        <Choice
          name="kind"
          label="Type de projet"
          options={[
            { value: "client", label: "Pour un client" },
            { value: "personal", label: "Personnel" },
          ]}
          value={kind}
          onChange={setKind}
        />
        {kind === "client" && (
          <FormField name="clientName" label="Nom du client" optional hint="Si c'est vide, la page affiche « Projet client »." error={errors.clientName}>
            <Input {...field("clientName")} defaultValue={project?.client.name} placeholder="Maison Lune" maxLength={80} />
          </FormField>
        )}
        {/* Kept as they are: the current design shows neither the duration, the client's logo nor the "verified" badge. */}
        {film && <input type="hidden" name="duration" value={project?.duration ?? ""} />}
        <input type="hidden" name="avatarUrl" value={project?.client.avatar?.url ?? ""} />
        <input type="hidden" name="avatarFileId" value={project?.client.avatar?.fileId ?? ""} />
        <input type="hidden" name="clientVerified" value={(project?.client.verified ?? true) ? "on" : ""} />
      </FormSection>

      <FormSection title="Publication" text="Un brouillon reste ici, invisible pour les visiteurs.">
        <Switch name="published" checked={published} onChange={(event) => setPublished(event.target.checked)} label={published ? "En ligne" : "Brouillon"} />
      </FormSection>

      <SaveBar
        {...bar}
        back={{ href: "/admin/projects", label: "Annuler" }}
        label={!published ? "Enregistrer le brouillon" : project?.published ? "Enregistrer" : "Publier"}
      />
    </form>
  );
}
