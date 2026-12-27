import { cn } from "@/lib/utils";
import { Tag } from "@/components/site/type";

type SplitSectionProps = {
  id?: string;
  label: string;
  title: string;
  /** At the bottom of the light side. */
  children: React.ReactNode;
  /** The dark side, which scrolls past the light one. */
  aside: React.ReactNode;
  asideClassName?: string;
};

/** A light panel that stays in view beside dark content. */
export function SplitSection({ id, label, title, children, aside, asideClassName }: SplitSectionProps) {
  return (
    <section id={id} className="bg-paper text-ink desk:grid desk:grid-cols-[1.07fr_1fr]">
      <div className="gutter flex flex-col justify-between gap-12 pt-14 pb-10 desk:sticky desk:top-0 desk:h-svh desk:self-start desk:pt-24 desk:pb-8">
        <div className="space-y-6">
          <Tag className="text-ink-mute" rise>
            {label}
          </Tag>
          <h2 data-rise className="display max-w-140 text-5xl leading-[0.9]! tab:text-[6rem]">
            {title}
          </h2>
        </div>
        <div className="max-w-110 space-y-8">{children}</div>
      </div>
      <div className={cn("bg-ink text-paper", asideClassName)}>{aside}</div>
    </section>
  );
}
