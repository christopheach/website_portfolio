"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { animatePage, gsap, ScrollTrigger } from "@/lib/page-motion";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

/** <main> of every public page: starts its animations and removes them when the visitor leaves. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current!;
      animatePage(root);

      // Opening a row or loading a font changes the height of the page: the scroll positions must follow.
      let height = root.offsetHeight;
      const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
      const observer = new ResizeObserver(() => {
        if (root.offsetHeight === height) return;
        height = root.offsetHeight;
        refresh.restart(true);
      });
      observer.observe(root);
      return () => observer.disconnect();
    },
    { scope: ref },
  );

  return (
    <main ref={ref} id="main" tabIndex={-1} className={cn("relative outline-none!", className)}>
      {children}
    </main>
  );
}
