import { videoFromUrl } from "@/config/media";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { About } from "@/components/sections/about";
import { Booking } from "@/components/sections/booking";
import { Clients } from "@/components/sections/clients";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { Services } from "@/components/sections/services";
import { GlassFrame } from "@/components/sections/glass-frame";
import { Work } from "@/components/sections/work";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedWorkItems } from "@/lib/projects";
import { getContent } from "@/lib/site-content";

// Texts and projects are edited in the backoffice (/admin). Saving there refreshes this page immediately; this is a safety net (e.g. if the build ran without the database).
export const revalidate = 300;

export default async function HomePage() {
  // Projects added from the backoffice replace the sample projects once at least one is published.
  const [t, workItems] = await Promise.all([getContent(), getPublishedWorkItems()]);

  return (
    <>
      <SiteHeader navigation={t.navigation} site={t.site} ui={t.ui} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero content={t.hero} ui={t.ui} />
        {t.featured.items.map((item, index) => (
          <GlassFrame
            key={`${index}-${item.videoSrc}`}
            video={videoFromUrl(item.videoSrc)}
            eyebrow={item.eyebrow || undefined}
            title={item.title || undefined}
            description={item.description || undefined}
            cta={item.cta.label && item.cta.href ? item.cta : undefined}
          />
        ))}
        <Services content={t.services} ui={t.ui} />
        <Work content={workItems ? { ...t.work, items: workItems } : t.work} />
        <About content={t.about} socials={t.site.socials} />
        <Clients content={t.clients} />
        <Booking content={t.booking} site={t.site} ui={t.ui} />
        <Faq content={t.faq} />
      </main>
      <SiteFooter footer={t.footer} site={t.site} ui={t.ui} />
      <JsonLd dictionary={t} />
    </>
  );
}
