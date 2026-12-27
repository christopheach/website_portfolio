import { SiteShell } from "@/components/site/shell";

// Texts, projects and articles are edited in the backoffice (/admin). Saving there refreshes the pages immediately;
// this is a safety net (e.g. if the build ran without the database).
export const revalidate = 300;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
