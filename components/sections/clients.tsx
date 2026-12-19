import type { ClientsContent } from "@/types/content";
import { Marquee, MarqueeItem } from "@/components/ui/marquee";
import { MediaImage } from "@/components/ui/media-image";

export function Clients({ content }: { content: ClientsContent }) {
  return (
    <section aria-label={content.label} className="pb-14 md:pb-20">
      <div className="container-page flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
        <Marquee duration={36} className="w-full min-w-0 max-w-md">
          {content.items.map((client) => (
            <MarqueeItem key={client.name}>
              <MediaImage
                asset={client.logo}
                radius="md"
                className="size-11 border opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
                sizes="44px"
              />
            </MarqueeItem>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
