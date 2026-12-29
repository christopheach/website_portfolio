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
import { PageHead, SiteButton } from "@/components/admin/ui";

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ reset?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getEditableSection((await params).section);
  return { title: section ? `Contenu : ${section.label}` : "Contenu" };
}

export default async function EditContentPage({ params, searchParams }: Props) {
  const section = getEditableSection((await params).section);
  if (!section) notFound();

  const [{ reset }, content, edited] = await Promise.all([searchParams, getContent(), listEditedSections()]);
  // Passing the default through sanitizeSection fills optional fields (e.g. a badge only one plan has) with "".
  const current = sanitizeSection(section.key, content[section.key]);
  const template = getDefaultSection(section.key);

  return (
    <>
      <PageHead title={section.label} text={section.description} back={{ href: "/admin/content", label: "Contenu" }}>
        {edited.has(section.key) && <ResetSectionButton action={resetSiteContent.bind(null, section.key)} label={section.label} />}
        <SiteButton href={section.page} />
      </PageHead>
      <ContentEditor
        // Only a reset starts the editor again: after a save, open groups and the confirmation stay in place.
        key={reset}
        sectionKey={section.key}
        initialValue={current as never}
        template={template as never}
        hiddenKeys={"hiddenKeys" in section ? section.hiddenKeys : undefined}
      />
    </>
  );
}
