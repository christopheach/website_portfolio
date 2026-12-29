import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon, CheckIcon, ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { LineLink } from "@/components/site/links";
import { Button } from "@/components/ui/button";

/** Top of every backoffice page: way back, big title, one sentence, main action. */
export function PageHead({
  title,
  text,
  back,
  children,
}: {
  title: string;
  text?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="gutter border-b border-line pt-6 pb-8 tab:pt-8 tab:pb-10">
      {back && (
        <Link href={back.href} className="caps mb-6 inline-flex min-h-8 items-center gap-2 text-mute transition-colors hover:text-paper">
          <ArrowLeftIcon aria-hidden className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0 space-y-3">
          <h1 className="display text-6xl text-balance break-words tab:text-8xl">{title}</h1>
          {text && <p className="copy max-w-150 text-mute">{text}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </div>
  );
}

/** Opens a page of the site in a new tab. */
export function SiteButton({ href }: { href: string }) {
  return (
    <Button asChild variant="outline" size="lg">
      <a href={href} target="_blank" rel="noreferrer">
        Voir sur le site
        <ArrowUpRightIcon aria-hidden />
      </a>
    </Button>
  );
}

/** A part of a form: what it is about on the left, the fields on the right. */
export function FormSection({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="gutter grid gap-6 border-b border-line py-8 tab:grid-cols-[1fr_2fr] tab:gap-10 tab:py-12">
      <div className="space-y-2">
        <h2 className="display text-[2rem] tab:text-[2.5rem]">{title}</h2>
        {text && <p className="copy max-w-80 text-mute">{text}</p>}
      </div>
      <div className="min-w-0 max-w-180 space-y-6">{children}</div>
    </section>
  );
}

/** Small preview picture. Goes through next/image: the originals can weigh 20 MB. */
export function Thumb({ src, className, contain }: { src?: string; className?: string; contain?: boolean }) {
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-panel text-mute", className)}>
      {src ? (
        <Image src={src} alt="" fill sizes="240px" className={contain ? "object-contain p-3" : "object-cover"} />
      ) : (
        <ImageIcon aria-hidden className="size-5" />
      )}
    </span>
  );
}

/** Confirmation shown at the top of a list after saving. */
export function SavedNotice({ title, published, href }: { title: string; published: boolean; href?: string }) {
  return (
    <div role="status" className="gutter flex flex-wrap items-center gap-x-6 gap-y-2 bg-paper py-4 text-ink">
      <p className="copy flex items-center gap-3">
        <CheckIcon aria-hidden className="size-5 shrink-0" />
        <span>
          <strong className="font-semibold">{title}</strong>{" "}
          {published ? "est enregistré et visible sur le site." : "est enregistré en brouillon. Les visiteurs ne le voient pas."}
        </span>
      </p>
      {published && href && (
        <a href={href} target="_blank" rel="noreferrer" className="caps underline underline-offset-4">
          Voir la page
        </a>
      )}
    </div>
  );
}

export function Notice({ children, link }: { children: React.ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="gutter flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line bg-panel py-4">
      <p className="copy">{children}</p>
      {link && <LineLink href={link.href}>{link.label}</LineLink>}
    </div>
  );
}
