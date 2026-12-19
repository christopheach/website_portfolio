import { ProjectPage, projectMetadata, type Project } from "@/components/layout/project-page";

// Page content: edit the texts below.
const project: Project = {
  path: "/les-secrets-de-loly",
  title: "Les secrets de Loly",
  /** One string per paragraph, shown like an article. */
  paragraphs: [
    "Les Secrets de Loly prend soin des cheveux bouclés, frisés et crépus depuis des années, avec une communauté très présente sur les réseaux.",
    "J'ai accompagné la marque sur plusieurs formats : des vidéos courtes pour Instagram et TikTok, des campagnes, et le film de Noël 2026.",
  ],
};

export const metadata = projectMetadata(project);

export default function LesSecretsDeLolyPage() {
  return <ProjectPage project={project} />;
}
