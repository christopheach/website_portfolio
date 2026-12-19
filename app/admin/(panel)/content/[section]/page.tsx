import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { resetSiteContent } from "@/app/admin/actions";
import {
  getContent,
  getDefaultSection,
  getEditableSection,
  listEditedSections,
  sanitizeSection,
} from "@/lib/site-content";
import { ContentEditor } from "@/components/admin/content-editor";
import { ResetSectionButton } from "@/components/admin/reset-section-button";

type Params = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const section = getEditableSection((await params).section);
  return { title: section ? `Contenu : ${section.label}` : "Contenu" };
}

export default async function EditContentPage({ params }: Params) {
  const section = getEditableSection((await params).section);
  if (!section) notFound();

  const [content, edited] = await Promise.all([getContent(), listEditedSections()]);
  const updatedAt = edited.get(section.key);
  // Passing the default through sanitizeSection fills optional fields (e.g. a badge only one plan has) with "".
  const current = sanitizeSection(section.key, content[section.key]);
  const template = getDefaultSection(section.key);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium tracking-tight">{section.label}</h1>
          <p className="text-sm text-muted-foreground">{section.description}</p>
        </div>
        {updatedAt && <ResetSectionButton action={resetSiteContent.bind(null, section.key)} label={section.label} />}
      </div>
      <ContentEditor
        key={updatedAt?.toISOString() ?? "default"}
        sectionKey={section.key}
        initialValue={current as never}
        template={template as never}
        hiddenKeys={"hiddenKeys" in section ? section.hiddenKeys : undefined}
      />
    </div>
  );
}
