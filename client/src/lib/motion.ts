import { useRef } from "react";
import { flushSync } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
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
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  registered = true;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Inside the returned ref:
 * - [data-reveal] elements fade and rise as they scroll into view;
 * - [data-split] headings reveal line by line from behind a mask (GSAP SplitText);
 * - [data-magnetic] buttons lean slightly toward a fine pointer.
 */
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
        const below = (el: HTMLElement) => el.getBoundingClientRect().top > fold;

        const headings = gsap.utils.toArray<HTMLElement>("[data-split]", root).filter(below);
        headings.forEach((heading) => {
          SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                rotate: 1.5,
                duration: 0.95,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: heading, start: "top 88%", once: true },
              }),
          });
        });

        const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]", root).filter(below);
        if (targets.length) {
          gsap.set(targets, { autoAlpha: 0, y: 22, scale: 0.985 });
          ScrollTrigger.batch(targets, {
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out", stagger: 0.07, overwrite: true }),
          });
        }
      });

      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cleanups = gsap.utils.toArray<HTMLElement>("[data-magnetic]", root).map((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
          const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - (r.left + r.width / 2)) * 0.18);
            y((e.clientY - (r.top + r.height / 2)) * 0.28);
          };
          const leave = () => { x(0); y(0); };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          return () => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          };
        });
        return () => cleanups.forEach((c) => c());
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
    const t = doc.startViewTransition(() => flushSync(() => navigate(...args))) as
      | { ready?: Promise<unknown>; finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> }
      | undefined;
    // A newer navigation may cut this one short; that is expected, not an error.
    [t?.ready, t?.finished, t?.updateCallbackDone].forEach((pr) => pr?.catch(() => undefined));
  };
}
