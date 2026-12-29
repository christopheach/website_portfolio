"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";
import { PlusDisc } from "@/components/site/links";

export type Row = {
  title: string;
  /** Short line beside the title. */
  meta?: string;
  text: string;
  points?: string[];
};

/** Numbered lines that open on click. On hover, light slides down behind the line. */
export function Rows({ rows, size = "lg" }: { rows: Row[]; size?: "lg" | "md" }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <ul className="border-t border-line">
      {rows.map((row, index) => {
        const expanded = open === index;
        return (
          <li key={index} data-rise className="border-b border-line">
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${id}-${index}`}
                onClick={() => setOpen(expanded ? null : index)}
                className={cn(
                  "group relative flex w-full cursor-pointer items-center gap-4 overflow-hidden py-5 text-left transition-[color,padding] duration-600 ease-swift focus-visible:-outline-offset-4! tab:gap-10 tab:pr-6",
                  !expanded && "tab:hover:pl-6 tab:hover:text-ink",
                )}
              >
                {!expanded && (
                  <span
                    aria-hidden
                    className="absolute inset-0 hidden -translate-y-[102%] bg-paper transition-transform duration-600 ease-swift group-hover:translate-y-0 tab:block"
                  />
                )}
                <span aria-hidden className="mono relative hidden w-12 shrink-0 text-mute tab:block">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "display relative min-w-0 flex-1 text-[2rem]",
                    size === "lg" ? "text-balance tab:text-5xl tab:leading-[0.9]! desk:text-[4rem]" : "tab:text-5xl tab:leading-[0.9]!",
                  )}
                >
                  {row.title}
                </span>
                {row.meta && <span className="mono relative hidden shrink-0 text-mute tab:block">{row.meta}</span>}
                <PlusDisc className="relative" />
              </button>
            </h3>
            <div
              id={`${id}-${index}`}
              inert={!expanded}
              className={cn(
                "grid transition-[grid-template-rows] duration-600 ease-swift",
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-8 pt-2 pb-10 tab:flex-row tab:justify-between tab:gap-16 tab:pr-6 tab:pl-22">
                  <p className="copy max-w-110">{row.text}</p>
                  {row.points && row.points.length > 0 && <SquareList items={row.points} className="tab:w-90" />}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Short capitals, each after a small square. */
export function SquareList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("caps space-y-1.5", className)}>
      {items.map((item, index) => (
        <li key={index} className="flex gap-2.5">
          <span aria-hidden className="mt-[0.35rem] size-[7px] shrink-0 bg-current" />
          {item}
        </li>
      ))}
    </ul>
  );
}
