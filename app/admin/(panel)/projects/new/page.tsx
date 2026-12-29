import type { Metadata } from "next";

import { ProjectForm } from "@/components/admin/project-form";
import { PageHead } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Nouveau projet" };

export default function NewProjectPage() {
  return (
    <>
      <PageHead title="Nouveau projet" back={{ href: "/admin/projects", label: "Projets" }} />
      <ProjectForm />
    </>
  );
}
