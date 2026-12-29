import type { MediaAsset, VideoAsset } from "@/config/media";
import { ParallaxCover } from "@/components/site/cover";

/** Full-screen picture with words spread over it; they stay at the same height of the screen while it passes. */
export function WordBand({ asset, video, words }: { asset: MediaAsset; video?: VideoAsset; words: string[] }) {
  return (
    <section className="relative h-svh overflow-clip">
      <ParallaxCover asset={asset} video={video} className="absolute! inset-0" />
      <div aria-hidden className="absolute inset-0 bg-ink/15" />
      <div className="gutter absolute inset-x-0 -top-[20%] h-[140%] pt-16 pb-6">
        <p className="display sticky top-[23rem] flex justify-between gap-4 text-[2.5rem] tab:text-[4rem]">
          {words.map((word, index) => (
            <span key={index}>{word}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
