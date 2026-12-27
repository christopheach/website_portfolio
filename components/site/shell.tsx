import { Hanken_Grotesk, Martian_Mono, Sofia_Sans_Extra_Condensed } from "next/font/google";

import { interpolate } from "@/lib/utils";
import { getShowcase } from "@/lib/showcase";
import { getContent } from "@/lib/site-content";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageTransitions } from "@/components/site/page-transitions";

const sofia = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], variable: "--font-sofia" });
const martian = Martian_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-martian" });
const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-hanken" });

/** What surrounds every public page: fonts, header, footer, smooth scrolling and page transitions. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [t, [latest]] = await Promise.all([getContent(), getShowcase()]);

  return (
    <div className={`site ${sofia.variable} ${martian.variable} ${hanken.variable} bg-ink font-text text-paper`}>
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
      <PageTransitions />
    </div>
  );
}
