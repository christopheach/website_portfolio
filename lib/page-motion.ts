import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  CustomEase.create("rise", "0.12,0.23,0.27,1");
}

/**
 * Scroll and entrance animations of the public pages. Markup opts in with data attributes:
 *
 *   data-rise             fades in and moves up when it enters the screen; neighbours follow one another
 *   data-parallax="y|x"   moves slower than the page (see ParallaxCover)
 *   data-marquee          line of text pushed sideways by the scroll
 *   data-lit              its [data-letter] children light up one by one
 *   data-wedge            dark plate that tilts over the section above
 *
 * Everything is undone when the page unmounts, and nothing runs with "reduce motion" turned on.
 */
export function animatePage(root: HTMLElement) {
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

  gsap.matchMedia(root).add("(prefers-reduced-motion: no-preference)", () => {
    const rising = all("[data-rise]");
    if (rising.length > 0) {
      gsap.set(rising, { opacity: 0, y: 24 });
      ScrollTrigger.batch(rising, {
        start: "top bottom",
        once: true,
        onEnter: (elements) => {
          // After a jump down the page, what was skipped appears at once instead of delaying what is on screen.
          const visible = elements.filter((element) => element.getBoundingClientRect().bottom > 0);
          const skipped = elements.filter((element) => !visible.includes(element));
          if (skipped.length > 0) gsap.set(skipped, { opacity: 1, clearProps: "transform" });
          if (visible.length > 0) {
            gsap.to(visible, { opacity: 1, y: 0, duration: 0.6, ease: "rise", stagger: 0.1, clearProps: "transform" });
          }
        },
      });
    }

    for (const element of all("[data-parallax]")) {
      // The travel matches the overscan set in ParallaxCover.
      const [property, travel] = element.dataset.parallax === "x" ? ["xPercent", (7.2 / 114.4) * 100] : ["yPercent", 10];
      gsap.fromTo(
        element,
        { [property]: -travel },
        {
          [property]: travel,
          ease: "none",
          scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }

    for (const element of all("[data-marquee]")) {
      gsap.to(element, {
        x: () => -(window.innerHeight + element.offsetHeight),
        ease: "none",
        scrollTrigger: {
          trigger: element,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }

    for (const element of all("[data-lit]")) {
      gsap.fromTo(
        element.querySelectorAll("[data-letter]"),
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          duration: 0.1,
          stagger: { amount: 0.9 },
          scrollTrigger: { trigger: element, start: "top 82%", end: "top 28%", scrub: 0.25 },
        },
      );
    }

    for (const element of all("[data-wedge]")) {
      const section = element.parentElement!;
      gsap.fromTo(
        element,
        { skewY: 0, y: 0 },
        {
          skewY: 7,
          y: -160,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: () => `+=${section.offsetHeight}`, scrub: true },
        },
      );
    }
  });
}

export { gsap, ScrollTrigger };
