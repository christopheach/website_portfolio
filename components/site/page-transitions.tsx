"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";

import { gsap, ScrollTrigger } from "@/lib/page-motion";
import { setSmoothScroll, settleScroll, syncScroll } from "@/lib/smooth-scroll";

/** Longest time the old page stays frozen while waiting for the new one. */
const MAX_WAIT = 2500;

/** The in-site page a click leads to, or null when the browser should handle it. */
function targetPage(event: MouseEvent, currentPath: string) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }
  const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return null;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname === currentPath || url.pathname.startsWith("/admin")) return null;
  return url;
}

/** Smooth scrolling, and the diagonal wipe between pages (its look is in globals.css, "wipe"). */
export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrival = useRef<{ hash: string; done: () => void } | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    // Lenis moves the page, GSAP reads its position: both run on the same clock.
    const lenis = new Lenis({ duration: 4, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setSmoothScroll(lenis);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setSmoothScroll(undefined);
    };
  }, []);

  // The new page is in place: put it at the right height, then let the wipe start.
  useLayoutEffect(() => {
    const current = arrival.current;
    arrival.current = null;
    if (current?.hash) document.getElementById(current.hash.slice(1))?.scrollIntoView();
    else if (current) window.scrollTo(0, 0);
    syncScroll();
    current?.done();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const url = targetPage(event, location.pathname);
      if (!url) return;
      settleScroll();
      const canAnimate =
        "startViewTransition" in document && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!canAnimate) {
        arrival.current = { hash: url.hash, done: () => {} };
        return;
      }
      // Takes over from <Link>, which would navigate without the wipe.
      event.preventDefault();
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, MAX_WAIT);
            arrival.current = {
              hash: url.hash,
              done: () => {
                clearTimeout(timer);
                resolve();
              },
            };
            router.push(url.pathname + url.search + url.hash, { scroll: false });
          }),
      );
      // A second click can cancel the wipe; the navigation itself still happens.
      transition.ready.catch(() => {});
      transition.finished.catch(() => {});
    };
    const onHistory = () => settleScroll();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onHistory);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onHistory);
    };
  }, [router]);

  return null;
}
