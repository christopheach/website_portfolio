import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { getContent } from "@/lib/site-content";

export const alt = "Studio Cabines, photographe et vidéaste à Paris";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

const sofia = await readFile(join(process.cwd(), "assets/fonts/SofiaSansExtraCondensed-Black.ttf"));

export default async function OpengraphImage() {
  const { site, hero } = await getContent();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0e0e0e",
          color: "#edeae3",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#8a8a85" }}>{site.name}</div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Sofia", fontSize: 148, lineHeight: 0.9 }}>
          {hero.titleLines.map((line) => (
            <span key={line}>{line.toUpperCase()}</span>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#8a8a85" }}>
          {site.jobTitle}, {site.location.city}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Sofia", data: sofia, weight: 900 }] },
  );
}
