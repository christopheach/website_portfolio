import type { Article } from "@/types/post";

export type ArticleBlock = { type: "heading" | "quote" | "paragraph"; text: string };

/** Splits an article into sections, a new one starting at each "## " subtitle. */
export function articleSections(body: string): ArticleBlock[][] {
  const sections: ArticleBlock[][] = [[]];
  for (const part of body.replace(/\r/g, "").split(/\n\s*\n|\n(?=## |> )|(?<=^## .*)\n/m)) {
    const text = part.trim();
    if (!text) continue;
    if (text.startsWith("## ")) {
      if (sections.at(-1)!.length > 0) sections.push([]);
      sections.at(-1)!.push({ type: "heading", text: text.slice(3) });
    } else if (text.startsWith("> ")) {
      sections.at(-1)!.push({ type: "quote", text: text.slice(2) });
    } else {
      sections.at(-1)!.push({ type: "paragraph", text });
    }
  }
  return sections.filter((section) => section.length > 0);
}

export function readingMinutes({ excerpt, body }: Pick<Article, "excerpt" | "body">) {
  return Math.max(1, Math.round(`${excerpt} ${body}`.split(/\s+/).length / 200));
}

/** "2026-12-18" -> "18 déc." (short) or "18 décembre 2026" (long) */
export function formatDay(date: string, style: "short" | "long" = "short") {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: style === "short" ? "short" : "long",
    year: style === "short" ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
