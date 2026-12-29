import "server-only";

const HOUR = 60 * 60 * 1000;
const covers = new Map<string, { src: string; until: number }>();

/** Cover picture of a YouTube video: the HD one when it exists (older videos only have the small one). */
export async function youtubeCover(id: string): Promise<string> {
  const known = covers.get(id);
  if (known && known.until > Date.now()) return known.src;

  const picture = (name: string) => `https://i.ytimg.com/vi/${id}/${name}.jpg`;
  const remember = (src: string, duration: number) => {
    covers.set(id, { src, until: Date.now() + duration });
    return src;
  };
  try {
    const response = await fetch(picture("maxresdefault"), { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(2000) });
    // A video just put online gets its HD picture a little later: look again after an hour.
    return response.ok ? remember(picture("maxresdefault"), 24 * HOUR) : remember(picture("hqdefault"), HOUR);
  } catch (error) {
    console.warn(`[youtube] Could not check the cover of ${id}.`, error);
    return remember(known?.src ?? picture("hqdefault"), HOUR / 60);
  }
}
