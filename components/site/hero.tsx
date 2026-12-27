import type { MediaAsset, VideoAsset } from "@/config/media";
import { Cover, ParallaxCover } from "@/components/site/cover";

type HeroProps = {
  asset: MediaAsset;
  video?: VideoAsset;
  left: React.ReactNode;
  title: string;
  /** Short lines at the bottom right. */
  right: (string | undefined)[];
  parallax?: boolean;
};

/** Full-screen picture with one line of text at the bottom. */
export function ScreenHero({ asset, video, left, title, right, parallax }: HeroProps) {
  const Picture = parallax ? ParallaxCover : Cover;

  return (
    <header className="gutter relative flex h-svh min-h-120 flex-col justify-end overflow-hidden pb-8">
      <Picture asset={asset} video={video} preload className="absolute! inset-0" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(0deg,rgb(14_14_14/0.78)_0%,rgb(14_14_14/0.12)_45%,rgb(14_14_14/0.2)_100%)]"
      />
      <div className="mono relative grid gap-4 tab:grid-cols-[1fr_3fr_1fr] tab:items-end tab:gap-6">
        <p data-rise>{left}</p>
        <h1 data-rise className="display text-[2.5rem] tab:text-[4rem]">
          {title}
        </h1>
        <div data-rise className="flex flex-col gap-1 tab:text-right">
          {right.filter(Boolean).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </header>
  );
}
