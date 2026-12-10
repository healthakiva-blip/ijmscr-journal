import type Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Smooth, weighted wheel scrolling (Lenis, MIT, github.com/darkroomengineering/lenis).
 * - Runs on the browser's native scroll, so the scrollbar, keyboard, find-in-page,
 *   anchor links and position: sticky keep working.
 * - Touch scrolling stays native. Off entirely for prefers-reduced-motion.
 * - Driven from GSAP's ticker so ScrollTrigger and Lenis share one frame loop.
 */

let lenis: Lenis | null = null;

export function startSmoothScroll(): () => void {
  if (typeof window === "undefined" || lenis) return () => {};
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  let stop: (() => void) | null = null;
  let cancelled = false;
  // Loaded after first paint so it never competes with the page's own content
  import("lenis").then(({ default: LenisCtor }) => {
    if (cancelled || lenis) return;
    stop = boot(LenisCtor);
  });
  return () => { cancelled = true; stop?.(); };
}

function boot(LenisCtor: typeof Lenis): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const instance = new LenisCtor({
    lerp: 0.11,
    wheelMultiplier: 0.95,
    anchors: { offset: -80 },
    // Let dialogs, menus and any nested scroll area scroll on their own.
    prevent: (node) => !!node.closest?.("[role=dialog], [role=listbox], [role=menu], [data-lenis-prevent], [cmdk-list]"),
  });
  lenis = instance;
  instance.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    instance.destroy();
    lenis = null;
  };
}

/** Jump to the top on route change without an animated scroll. */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else if (typeof window !== "undefined") window.scrollTo(0, 0);
}

/** Pause wheel smoothing while a modal is open. */
export function setSmoothScrollPaused(paused: boolean) {
  if (!lenis) return;
  if (paused) lenis.stop();
  else lenis.start();
}
