"use client";

import { useEffect, useRef } from "react";

import { settleScroll } from "@/lib/smooth-scroll";

/** Shortest thumb, in pixels: long pages must stay easy to grab. */
const MIN_THUMB = 40;

/**
 * Thin line that replaces the browser's scrollbar for mouse users (globals.css, "Scrollbar"). Its colour is the
 * opposite of what is behind it. Hidden from screen readers: the page itself still scrolls natively.
 */
export function Scrollbar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = track.current!;
    const handle = thumb.current!;
    const page = document.documentElement;
    /** Where the thumb was grabbed, from its top; null when it is not held. */
    let grab: number | null = null;

    const measure = () => {
      const limit = page.scrollHeight - window.innerHeight;
      const size = Math.max(MIN_THUMB, (bar.clientHeight * window.innerHeight) / page.scrollHeight);
      return { limit, size, travel: bar.clientHeight - size };
    };
    const draw = () => {
      const { limit, size, travel } = measure();
      bar.style.visibility = limit > 1 ? "" : "hidden";
      if (limit <= 1) return;
      handle.style.height = `${size}px`;
      handle.style.transform = `translateY(${Math.min(1, Math.max(0, window.scrollY / limit)) * travel}px)`;
    };

    const drag = (event: PointerEvent) => {
      if (grab === null) return;
      const { limit, travel } = measure();
      const top = event.clientY - bar.getBoundingClientRect().top - grab;
      if (travel > 0) window.scrollTo({ top: (top / travel) * limit, behavior: "instant" });
    };
    const press = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      settleScroll();
      const box = handle.getBoundingClientRect();
      const onThumb = event.clientY >= box.top && event.clientY <= box.bottom;
      grab = onThumb ? event.clientY - box.top : box.height / 2;
      bar.setPointerCapture(event.pointerId);
      bar.dataset.held = "";
      drag(event);
    };
    const release = () => {
      grab = null;
      delete bar.dataset.held;
    };

    const observer = new ResizeObserver(draw);
    observer.observe(page);
    observer.observe(bar);
    window.addEventListener("scroll", draw, { passive: true });
    bar.addEventListener("pointerdown", press);
    bar.addEventListener("pointermove", drag);
    bar.addEventListener("lostpointercapture", release);
    draw();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", draw);
      bar.removeEventListener("pointerdown", press);
      bar.removeEventListener("pointermove", drag);
      bar.removeEventListener("lostpointercapture", release);
    };
  }, []);

  return (
    <div
      ref={track}
      aria-hidden
      data-scrollbar
      className="group fixed top-16 right-0 bottom-0 z-40 hidden w-3 touch-none mix-blend-difference"
    >
      <div ref={thumb} className="flex justify-end">
        <span className="h-full w-0.5 bg-paper/60 transition-[width,background-color] duration-300 ease-swift group-hover:w-1.5 group-hover:bg-paper group-data-held:w-1.5 group-data-held:bg-paper" />
      </div>
    </div>
  );
}
