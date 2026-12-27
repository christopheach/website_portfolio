import Link from "next/link";

import type { ShowcaseProject } from "@/lib/showcase";
import { cn } from "@/lib/utils";
import { Cover } from "@/components/site/cover";
import { Meta } from "@/components/site/type";

/** A project picture whose title stays in sight while it scrolls past, in the opposite colour of the photo. */
export function WorkCard({ project, sizes, className }: { project: ShowcaseProject; sizes: string; className?: string }) {
  return (
    <Link
      href={`/projets/${project.slug}`}
      className={cn("group relative isolate block h-100 bg-panel focus-visible:-outline-offset-4!", className)}
    >
      <Cover asset={{ ...project.cover, alt: "" }} video={project.video} sizes={sizes} className="size-full" />
      <span className="absolute inset-0 block px-4 pt-16 pb-4 tab:px-6 tab:pb-6">
        <span className="sticky top-[23rem] flex flex-col gap-2 text-paper mix-blend-difference tab:flex-row tab:items-center tab:justify-between tab:gap-6">
          <span className="display block text-[2.5rem] leading-[0.9]! tab:text-5xl desk:text-[4rem]">{project.title}</span>
          <Meta
            parts={[project.year, project.category]}
            className="shrink-0 transition-opacity duration-500 ease-swift group-focus-visible:opacity-100 tab:opacity-0 tab:group-hover:opacity-100"
          />
        </span>
      </span>
    </Link>
  );
}
