import type { PagesContent } from "@/types/content";
import { ArrowButton } from "@/components/site/links";
import { FitTitle } from "@/components/site/type";

/** End of the homepage: a dark plate that tilts over the section above it. */
export function Closing({ content, place }: { content: PagesContent["closing"]; place: string }) {
  return (
    <section className="gutter relative z-1 flex flex-col items-center gap-10 pt-64 pb-20 tab:pt-40 tab:pb-28">
      <div aria-hidden data-wedge className="absolute inset-0 bg-ink" />
      <FitTitle text={content.title} className="relative" />
      <div className="relative">
        <ArrowButton href={content.cta.href}>{content.cta.label}</ArrowButton>
      </div>
      <p className="caps relative text-mute">{place}</p>
    </section>
  );
}
