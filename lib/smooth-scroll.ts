import type Lenis from "lenis";

let lenis: Lenis | undefined;

export const setSmoothScroll = (instance: Lenis | undefined) => {
  lenis = instance;
};

/** Ends the current glide, so the browser or Next.js can place the page where it wants. */
export function settleScroll() {
  lenis?.scrollTo(lenis.actualScroll, { immediate: true, force: true });
}

export function scrollToTop() {
  settleScroll();
  window.scrollTo(0, 0);
}

/** Holds the page still while a full-screen menu is open. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "clip" : "";
}
