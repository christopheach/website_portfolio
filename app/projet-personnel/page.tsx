import { ProjectPage, projectMetadata, type Project } from "@/components/layout/project-page";

// Page content: edit the texts below.
const project: Project = {
  path: "/projet-personnel",
  title: "Projet personnel",
  /** One string per paragraph, shown like an article. Empty for now: add the text here. */
  paragraphs: [],
};

export const metadata = projectMetadata(project);

export default function ProjetPersonnelPage() {
  return <ProjectPage project={project} />;
}
