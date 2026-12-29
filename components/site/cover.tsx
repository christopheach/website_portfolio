import Image from "next/image";

import type { MediaAsset, VideoAsset } from "@/config/media";
import { cn } from "@/lib/utils";
import { BackgroundVideo } from "@/components/ui/background-video";

type CoverProps = {
  asset: MediaAsset;
  /** Muted loop shown instead of the photo. */
  video?: VideoAsset;
  /** How wide the picture is on screen, like next/image. */
  sizes?: string;
  /** Load it first: the picture is visible as soon as the page opens. */
  preload?: boolean;
  className?: string;
  /** For the picture itself, e.g. its object-position. Portraits are framed on the face by default. */
  imageClassName?: string;
};

/** A photo or silent video that fills its frame. */
export function Cover({ asset, video, sizes = "100vw", preload, className, imageClassName }: CoverProps) {
  return (
    <div className={cn("relative overflow-hidden bg-panel", className)}>
      {video ? (
        // A <video> ignores a changed source: the key makes a replaced file start a new one.
        <BackgroundVideo key={video.src} video={video} label={asset.alt || undefined} sizes={sizes} className="size-full" />
      ) : asset.src ? (
        <Image
          src={asset.src}
          alt={asset.alt}
          fill
          sizes={sizes}
          preload={preload}
          className={cn("object-cover object-[50%_22%]", imageClassName)}
        />
      ) : null}
    </div>
  );
}

/**
 * Same, moving slower than the page while scrolling. The picture is larger than its frame by the distance
 * it travels, so no edge ever shows. `axis="x"` slides sideways instead.
 */
export function ParallaxCover({ axis = "y", className, ...props }: CoverProps & { axis?: "x" | "y" }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        data-parallax={axis}
        className={cn("absolute", axis === "y" ? "inset-x-0 -top-[12.5%] h-[125%]" : "inset-y-0 -left-[7.2%] w-[114.4%]")}
      >
        <Cover {...props} className="size-full" />
      </div>
    </div>
  );
}
