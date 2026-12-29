import { SiteShell } from "@/components/site/shell";

// Texts, projects and articles are edited in the backoffice (/admin). Pages are rendered on every visit so an
// edit shows at once everywhere: a page cache is private to each server process, and browsers and proxies may keep their
// own copy, which made old content come back after a save. Images and videos are still cached (their URL changes).
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
