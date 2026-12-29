import { Fragment } from "react";

import { displayWidth } from "@/lib/display-type";
import { cn } from "@/lib/utils";

const SIZE = 160;

type FitTitleProps = {
  text: string;
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  /** Reveal on scroll (see lib/page-motion.ts). */
  rise?: boolean;
};

/** A one-line title stretched to the full width of its container, at any screen size. */
export function FitTitle({ text, as: Tag = "h2", className, rise }: FitTitleProps) {
  const natural = displayWidth(text, SIZE) * 0.985;
  // Very short titles stay at a sensible height instead of filling the screen.
  const width = Math.max(natural, 420);

  return (
    <Tag className={cn("block w-full", className)} data-rise={rise ? "" : undefined}>
      <span className="sr-only">{text}</span>
      <svg aria-hidden viewBox={`0 0 ${width.toFixed(1)} ${SIZE}`} className="block w-full overflow-visible fill-current">
        <text
          x="0"
          y="128"
          textLength={natural.toFixed(1)}
          lengthAdjust="spacing"
          style={{ fontFamily: "var(--font-sofia)", fontWeight: 900, fontSize: SIZE }}
        >
          {text.toUpperCase()}
        </text>
      </svg>
    </Tag>
  );
}

/** "[ Intro ]" */
export function Tag({ children, className, rise }: { children: React.ReactNode; className?: string; rise?: boolean }) {
  return (
    <p className={cn("mono text-mute", className)} data-rise={rise ? "" : undefined}>
      [&nbsp;{children}&nbsp;]
    </p>
  );
}

/** "2026 ▪ Photo": skips what is missing. */
export function Meta({ parts, className }: { parts: (string | undefined)[]; className?: string }) {
  const shown = parts.filter(Boolean);
  if (shown.length === 0) return null;
  return (
    <span className={cn("caps flex flex-wrap gap-x-2", className)}>
      {shown.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <span aria-hidden>▪</span>}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
}

/** Text whose letters light up one after the other while scrolling. */
export function LitText({ text, as: Tag = "p", className }: { text: string; as?: "p" | "blockquote"; className?: string }) {
  return (
    <Tag className={className} data-lit>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/ +/).map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, i) => (
                <span key={i} data-letter>
                  {letter}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
