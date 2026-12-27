import type { MediaAsset } from "@/config/media";
import { cn } from "@/lib/utils";
import { Cover } from "@/components/site/cover";

/** Splits the photos into full-width pictures, pairs and groups of three (two stacked beside one that stays in view). */
function arrange(photos: MediaAsset[]): MediaAsset[][] {
  if (photos.length === 0) return [];
  if (photos.length <= 3) return [photos];
  return [photos.slice(0, 1), photos.slice(1, 4), ...arrange(photos.slice(4))];
}

const HALF = "(min-width: 810px) 48vw, 92vw";

export function Gallery({ photos }: { photos: MediaAsset[] }) {
  return arrange(photos).map((group, index) => {
    const [first, second, third] = group;
    if (group.length === 1) {
      // A project with a single portrait shows it whole, beside the text column.
      return photos.length === 1 ? (
        <Cover key={index} asset={first} sizes={HALF} className="aspect-4/5 tab:ml-auto tab:w-[calc(50%-0.125rem)]" />
      ) : (
        <Cover key={index} asset={first} sizes="97vw" className="aspect-4/5 tab:aspect-auto tab:h-[50.625rem]" />
      );
    }
    const trio = group.length === 3;
    const height = "aspect-4/5 tab:aspect-auto tab:h-135";
    return (
      <div key={index} className="grid gap-1 tab:grid-cols-2">
        <div className="grid gap-1">
          <Cover asset={first} sizes={HALF} className={trio ? height : "aspect-4/5"} />
          {trio && <Cover asset={second} sizes={HALF} className={height} />}
        </div>
        <Cover
          asset={trio ? third : second}
          sizes={HALF}
          className={cn(trio ? height : "aspect-4/5", trio && "tab:sticky! tab:top-16 tab:self-start")}
        />
      </div>
    );
  });
}
