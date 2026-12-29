import type Lenis from "lenis";

let lenis: Lenis | undefined;

export const setSmoothScroll = (instance: Lenis | undefined) => {
  lenis = instance;
};

/** Ends the current glide, so the browser or Next.js can place the page where it wants. */
export function settleScroll() {
  // Not scrollTo(..., { immediate: true }): it makes Lenis ignore the next scroll event, which may be ours.
  lenis?.reset();
}

/** To call when another page is in place: Lenis would keep the position and the height of the previous one. */
export function syncScroll() {
  lenis?.reset();
  lenis?.resize();
}

/** Holds the page still while a full-screen menu is open. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "clip" : "";
}
