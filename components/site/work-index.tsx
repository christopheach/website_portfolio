"use client";

import { useState } from "react";
import Link from "next/link";

import type { ShowcaseProject } from "@/lib/showcase";
import { cn } from "@/lib/utils";
import { Cover } from "@/components/site/cover";
import { Meta } from "@/components/site/type";

/** Full-screen list of the projects (large screens): pointing at a title shows its picture behind the list. */
export function WorkIndex({ label, projects }: { label: string; projects: ShowcaseProject[] }) {
  const [active, setActive] = useState(0);
  const project = projects[active];
  if (!project) return null;

  return (
    <section className="gutter relative isolate grid min-h-svh grid-cols-[1fr_1.3fr] gap-6 overflow-clip pt-24 pb-10 max-desk:hidden">
      <div aria-hidden className="absolute inset-0 -z-1">
        {projects.map((item, index) => (
          <div
            key={item.slug}
            className={cn(
              "absolute inset-0 transition-[opacity,scale] duration-900 ease-swift",
              index === active ? "opacity-100" : "scale-106 opacity-0",
            )}
          >
            <Cover
              asset={{ ...item.cover, alt: "" }}
              video={index === active ? item.video : undefined}
              preload={index === 0}
              className="size-full"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(14_14_14/0.85)_0%,rgb(14_14_14/0.25)_40%,rgb(14_14_14/0.1)_100%)]" />
      </div>

      <div className="flex flex-col justify-between gap-10">
        <p data-rise className="mono">
          [ {label} ]
        </p>
        {/* The key restarts the entrance for each project. */}
        <div key={project.slug} aria-hidden className="motion-safe:animate-in motion-safe:duration-600 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3">
          <p className="display text-[8rem] leading-[0.8]">{String(active + 1).padStart(2, "0")}</p>
          <Meta parts={[project.year, project.category, project.client]} className="mt-6" />
          <p className="copy mt-4 line-clamp-3 min-h-[4.5rem] max-w-120">{project.story[0]}</p>
        </div>
      </div>

      <ol
        data-rise
        className="self-center text-[min(6rem,calc((100svh-9rem)/var(--count)*1.08-0.5rem),6.4vw)]"
        style={{ "--count": projects.length } as React.CSSProperties}
      >
        {projects.map((item, index) => (
          <li key={item.slug}>
            <Link
              href={`/projets/${item.slug}`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className={cn(
                "flex items-center justify-between gap-6 py-0.5 transition-opacity duration-500 ease-swift",
                index === active ? "opacity-100" : "opacity-36",
              )}
            >
              <span className="display min-w-0 leading-[0.9]">{item.title}</span>
              <span className="mono shrink-0">{item.year}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
