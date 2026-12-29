import { interpolate } from "@/lib/utils";
import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageTransitions } from "@/components/site/page-transitions";
import { Scrollbar } from "@/components/site/scrollbar";

/** What surrounds every public page: header, footer, smooth scrolling and page transitions. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [t, [latest]] = await Promise.all([getContent(), getShowcase()]);

  return (
    <div className="site bg-ink font-text text-paper">
      <Header
        siteName={t.site.name}
        homeLabel={t.site.name}
        links={t.navigation.links}
        latest={
          latest && {
            label: t.pages.latest,
            title: latest.title,
            href: `/projets/${latest.slug}`,
            image: latest.cover.src,
          }
        }
        menu={{ ...t.pages.menu, open: t.ui.openMenu, close: t.ui.closeMenu }}
        email={t.site.email}
        socials={t.site.socials}
        place={t.pages.place}
      />
      {children}
      <Footer
        copyright={interpolate(t.footer.copyright, { year: String(new Date().getFullYear()) })}
        email={t.site.email}
        socials={t.site.socials}
      />
      <Scrollbar />
      <PageTransitions />
    </div>
  );
}
