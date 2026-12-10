import { useRef } from "react";
import { flushSync } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/*
 * Motion rules (DESIGN.md):
 * - Server-rendered HTML is always fully visible; elements are hidden only after mount,
 *   and only when they start below the fold, so nothing on screen ever flashes.
 * - prefers-reduced-motion: reduce turns every reveal off.
 */

let registered = false;
function register() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  registered = true;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Fade-and-rise every [data-reveal] element inside the returned ref as it scrolls into view. */
export function useScrollReveal<T extends HTMLElement>(key: string) {
  const scope = useRef<T>(null);

  useGSAP(
    () => {
      register();
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const fold = window.innerHeight * 0.92;
        const targets = gsap.utils
          .toArray<HTMLElement>("[data-reveal]", root)
          .filter((el) => el.getBoundingClientRect().top > fold);
        if (!targets.length) return;
        gsap.set(targets, { autoAlpha: 0, y: 22, scale: 0.985 });
        ScrollTrigger.batch(targets, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out", stagger: 0.07, overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: [key], revertOnUpdate: true },
  );

  return scope;
}

/** Wrap a router navigate function so in-app page changes cross-fade with the View Transitions API. */
export function withViewTransition<A extends unknown[]>(navigate: (...args: A) => void) {
  return (...args: A) => {
    const doc = typeof document !== "undefined" ? (document as Document & { startViewTransition?: (cb: () => void) => unknown }) : null;
    if (!doc?.startViewTransition || prefersReducedMotion()) return navigate(...args);
    doc.startViewTransition(() => flushSync(() => navigate(...args)));
  };
}
