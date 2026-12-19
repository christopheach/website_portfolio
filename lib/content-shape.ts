/**
 * Helpers that keep content edited in the backoffice in the same shape as the default content in /content.
 * Used on the server (to clean what is saved and what is read back) and in the editor (to build new list items).
 * The default content is the "schema": any key it doesn't have is dropped, any value of the wrong type falls back
 * to the default, so a bad save can never break a section of the site.
 */

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

export type ConformOptions = {
  /** Returns false for image URLs that next/image can't load (unknown host). */
  isAllowedImage?: (src: string) => boolean;
};

export function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A MediaAsset: { src, alt, blurDataURL? }. */
export function isMediaAsset(value: unknown): value is { src: string; alt: string; blurDataURL?: string } {
  return isObject(value) && typeof value.src === "string" && typeof value.alt === "string";
}

/** Keys that describe how something works rather than what it says: kept from the default, never edited. */
const FIXED_KEYS = new Set(["type", "aspect", "blurDataURL"]);

/** True for values the editor must not change (a media `type`, a filter `value` such as "photo"…). */
export function isFixed(key: string, value: unknown) {
  return FIXED_KEYS.has(key) || (key === "value" && typeof value === "string");
}

/**
 * Template used for item `index` of a list: the default item at that index (or the last one),
 * completed with any optional key the other items have (e.g. a "badge" that only one pricing plan uses).
 */
export function itemTemplate(defaults: Json[], index: number): Json | undefined {
  if (defaults.length === 0) return undefined;
  const base = defaults[Math.min(index, defaults.length - 1)];
  if (!isObject(base)) return base;
  const merged: JsonObject = { ...base };
  for (const other of defaults) {
    if (!isObject(other)) continue;
    for (const [key, value] of Object.entries(other)) {
      if (!(key in merged)) merged[key] = blank(value);
    }
  }
  return merged;
}

/** Empty version of a value, used for new list items. Keeps fixed keys (e.g. a media `type`). */
export function blank(value: Json): Json {
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return [];
  if (isMediaAsset(value)) return { src: "", alt: "" };
  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => {
        if (isFixed(key, child)) return [key, child];
        // List items need a unique id (React key / anchor).
        if (key === "id" && typeof child === "string")
          return [key, `${child.split("--")[0]}--${Date.now().toString(36)}`];
        return [key, blank(child)];
      }),
    );
  }
  return value;
}

/** Returns `value` reshaped like `template`; anything missing or invalid falls back to the template. */
export function conform(template: Json, value: unknown, options: ConformOptions = {}): Json {
  if (typeof template === "string") return typeof value === "string" ? value : template;
  if (typeof template === "number") return typeof value === "number" && Number.isFinite(value) ? value : template;
  if (typeof template === "boolean") return typeof value === "boolean" ? value : template;

  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return template;
    if (template.length === 0) {
      return value.filter((item): item is string | number => typeof item === "string" || typeof item === "number");
    }
    return value.slice(0, 200).map((item, index) => conform(itemTemplate(template, index)!, item, options));
  }

  if (isMediaAsset(template)) {
    if (!isMediaAsset(value)) return template;
    const src = value.src.trim();
    if (src !== template.src && src !== "" && options.isAllowedImage && !options.isAllowedImage(src)) return template;
    const media: JsonObject = { src, alt: value.alt };
    // The blur preview belongs to the original image only.
    if (template.blurDataURL && src === template.src) media.blurDataURL = template.blurDataURL;
    return media;
  }

  if (isObject(template)) {
    if (!isObject(value)) return template;
    return Object.fromEntries(
      Object.entries(template).map(([key, child]) => [
        key,
        isFixed(key, child) ? child : conform(child, value[key], options),
      ]),
    );
  }

  return template;
}
