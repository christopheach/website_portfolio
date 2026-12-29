"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import type { MediaAsset } from "@/config/media";
import { cn } from "@/lib/utils";
import { Disc } from "@/components/site/links";

/** Time each picture stays on screen while the band is hovered, in ms. */
const FLASH = 90;

/** Link to every project. On hover, their pictures flash by behind it. */
export function AllProjectsBand({ href, label, images }: { href: string; label: string; images: MediaAsset[] }) {
  const [active, setActive] = useState(false);
  // The pictures are only fetched once the pointer comes near.
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!active || images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setIndex((current) => (current + 1 + Math.floor(Math.random() * (images.length - 1))) % images.length),
      FLASH,
    );
    return () => clearInterval(timer);
  }, [active, images.length]);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setLoaded(true));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      href={href}
      onPointerEnter={(event) => event.pointerType === "mouse" && setActive(true)}
      onPointerLeave={() => setActive(false)}
      className="group relative flex h-24 items-center justify-between overflow-hidden bg-paper px-4 text-ink focus-visible:-outline-offset-4! tab:h-32 tab:justify-center tab:bg-panel tab:text-paper"
    >
      <span
        aria-hidden
        className={cn("absolute inset-0 transition-opacity duration-250 ease-[cubic-bezier(0.2,0,0,1)]", active ? "opacity-100" : "opacity-0")}
      >
        {loaded &&
          images.map((image, i) => (
            <Image
              key={image.src}
              src={image.src}
              alt=""
              fill
              sizes="50vw"
              className={cn("object-cover object-[50%_22%]", i !== index && "invisible")}
            />
          ))}
        <span className="absolute inset-0 bg-ink/35" />
      </span>
      <span className="display relative text-[2.25rem] tab:text-[4rem]">{label}</span>
      <Disc className="relative tab:hidden" />
    </Link>
  );
}
