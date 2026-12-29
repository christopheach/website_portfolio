import Link from "next/link";
import { Add01Icon, ArrowRight02Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";

/** Opens outside links in a new tab; everything else is a normal in-site link. */
export function SmartLink({ href, ...props }: Omit<React.ComponentProps<"a">, "href"> & { href: string }) {
  if (/^https?:/.test(href)) return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
  if (/^(mailto|tel):/.test(href)) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}

const rollMove =
  "transition-transform duration-500 ease-swift group-hover:-translate-y-(--roll) group-focus-visible:-translate-y-(--roll)";

/**
 * Text that rolls up and is replaced by its own copy when the surrounding `group` is hovered.
 * `--roll` is the distance: the height of the box that hides the copy.
 */
export function Roll({ children }: { children: React.ReactNode }) {
  return (
    <span className={cn("relative block", rollMove)}>
      {children}
      <span aria-hidden className="absolute top-(--roll) left-0 whitespace-nowrap">
        {children}
      </span>
    </span>
  );
}

/** A cell of the header and footer bars. */
export function BarLink({
  href,
  current,
  children,
  className,
}: {
  href: string;
  /** Marks the link of the page being read. */
  current?: "page";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <SmartLink
      href={href}
      aria-current={current}
      className={cn(
        "group caps flex h-16 items-center overflow-hidden px-6 whitespace-nowrap [--roll:4rem] focus-visible:-outline-offset-4!",
        className,
      )}
    >
      <Roll>{children}</Roll>
    </SmartLink>
  );
}

/** Diagonal arrow that leaves through the top right corner while a new one comes in. */
function ArrowSwap({ className, size }: { className?: string; size: number }) {
  const move = "absolute transition-transform duration-500 ease-swift";
  return (
    <span aria-hidden className={cn("relative grid shrink-0 place-items-center overflow-hidden", className)}>
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        size={size}
        strokeWidth={1.5}
        className={cn(move, "group-hover:translate-x-[200%] group-hover:-translate-y-[200%] group-focus-visible:translate-x-[200%] group-focus-visible:-translate-y-[200%]")}
      />
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        size={size}
        strokeWidth={1.5}
        className={cn(move, "-translate-x-[200%] translate-y-[200%] group-hover:translate-0 group-focus-visible:translate-0")}
      />
    </span>
  );
}

/** Outlined button with an arrow. It takes the text colour of its surroundings. */
export function ArrowButton({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <SmartLink
      href={href}
      className={cn(
        "group caps inline-flex min-h-10 w-fit items-center gap-2 border border-current/25 py-2 pr-2 pl-4 transition-colors duration-500 hover:border-current/60",
        className,
      )}
    >
      {children}
      <ArrowSwap size={16} className="size-6" />
    </SmartLink>
  );
}

/** Round arrow at the end of a row or band; fills with the text colour on hover. */
export function Disc({ icon = "out", className }: { icon?: "out" | "next"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-current/60",
        className,
      )}
    >
      {icon === "out" ? (
        <ArrowSwap size={20} className="size-full" />
      ) : (
        <span className="absolute inset-0 overflow-hidden rounded-full [--roll:3rem]">
          <span className={cn("relative block", rollMove)}>
            <span className="grid h-12 place-items-center">
              <HugeiconsIcon icon={ArrowRight02Icon} size={20} strokeWidth={1.5} />
            </span>
            <span className="absolute top-12 left-0 grid size-full place-items-center">
              <HugeiconsIcon icon={ArrowRight02Icon} size={20} strokeWidth={1.5} />
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

/** Plus sign that turns into a cross when the surrounding button is expanded. */
export function PlusDisc({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-full border border-current/60 transition-[background-color,color,rotate] duration-500 ease-swift",
        "group-aria-expanded:rotate-45 group-aria-expanded:bg-paper group-aria-expanded:text-ink",
        className,
      )}
    >
      <HugeiconsIcon icon={Add01Icon} size={20} strokeWidth={1.5} />
    </span>
  );
}

/** Small text link with a line drawn under it on hover. */
export function LineLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <SmartLink href={href} className={cn("group caps relative inline-block pb-0.5", className)}>
      {children}
      <span aria-hidden className="draw-line absolute inset-x-0 bottom-0 h-px" />
    </SmartLink>
  );
}
