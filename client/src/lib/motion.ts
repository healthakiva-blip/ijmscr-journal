import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";

/*
 * The site's whole motion runtime: no animation library, about 2 kB gzipped.
 * Rules (MOTION.md):
 * - Tokens only: durations and the single ease-out curve live in index.css; this file reads them.
 * - transform and opacity only, so no animation can move layout (CLS stays at zero).
 * - Server-rendered HTML is complete and readable. Reveals hide only elements that start below the
 *   fold, after mount. Counters, the pipeline connector and roadmap wipes use starting states that the
 *   inline head script enables before first paint (html.pm-motion) and drops if the app never starts.
 * - prefers-reduced-motion: reduce turns all of it off.
 */

declare global { interface Window { __pmMotion?: boolean } }

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const motionOn = () => typeof document !== "undefined" && document.documentElement.classList.contains("pm-motion") && !prefersReducedMotion();

/** cubic-bezier(0.16, 1, 0.3, 1): the same --ease-out curve the CSS uses, for JS-driven counters */
export function easeOut(t: number): number {
  const x1 = 0.16, y1 = 1, x2 = 0.3, y2 = 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const d = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(d) < 1e-6) break;
    u -= (sx(u) - t) / d;
  }
  u = Math.min(1, Math.max(0, u));
  return ((ay * u + by) * u + cy) * u;
}

const token = (name: string, fallback: number) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Count a .pm-count element up to its data-value over --dur-count, frame-rate independent. */
function runCounter(el: HTMLElement) {
  const live = el.querySelector<HTMLElement>(".pm-count-live");
  const target = Number(el.dataset.value);
  if (!live || !Number.isFinite(target) || target === 0) { el.classList.add("pm-done"); return; }
  const prefix = el.dataset.prefix ?? "", suffix = el.dataset.suffix ?? "";
  const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString("en-US")}${suffix}`;
  const dur = token("--dur-count", 800);
  const delay = Number(el.dataset.delay ?? 0);
  let start = 0;
  const step = (now: number) => {
    if (!start) start = now + delay;
    const t = Math.min(1, Math.max(0, (now - start) / dur));
    live.textContent = fmt(target * easeOut(t));
    if (t < 1) requestAnimationFrame(step);
    else el.classList.add("pm-done");
  };
  requestAnimationFrame(step);
}

/** Give siblings an index for the CSS stagger, capped so a group never takes more than 600ms to settle. */
function indexChildren(group: Element, selector?: string) {
  const kids = selector ? group.querySelectorAll<HTMLElement>(selector) : (group.children as HTMLCollectionOf<HTMLElement>);
  Array.from(kids).forEach((k, i) => k.style.setProperty("--i", String(Math.min(i, 5))));
}

/**
 * Wires every motion hook inside the returned ref; re-runs when `key` (the route) changes.
 * [data-reveal] rise-in · [data-stats] staggered cards with .pm-count counters · [data-draw] pipeline
 * connector · [data-wipe] roadmap status wipes.
 */
export function useScrollReveal<T extends HTMLElement>(key?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.__pmMotion = true;
    const root = ref.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    const enter = motionOn();

    // Without motion: show final states at once
    if (reduced || !("IntersectionObserver" in window)) {
      root.querySelectorAll(".pm-count").forEach((c) => c.classList.add("pm-done"));
      root.querySelectorAll("[data-stats],[data-draw],[data-wipe]").forEach((g) => g.classList.add("pm-in"));
      return;
    }

    const fold = window.innerHeight * 0.92;
    const reveals = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => el.getBoundingClientRect().top > fold);
    const byParent = new Map<Element, HTMLElement[]>();
    reveals.forEach((el) => {
      const p = el.parentElement!;
      byParent.set(p, [...(byParent.get(p) ?? []), el]);
    });
    byParent.forEach((els) => els.forEach((el, i) => el.style.setProperty("--i", String(Math.min(i, 5)))));
    reveals.forEach((el) => el.classList.add("pm-pending"));

    const groups = Array.from(root.querySelectorAll<HTMLElement>("[data-stats],[data-draw],[data-wipe]"));
    groups.forEach((g) => {
      if (g.hasAttribute("data-stats")) indexChildren(g);
      if (g.hasAttribute("data-draw")) { indexChildren(g, ".pm-node"); indexChildren(g, ".pm-step"); }
      if (g.hasAttribute("data-wipe")) indexChildren(g, "[data-wipe-item]");
    });

    const onEnter = (el: HTMLElement) => {
      el.classList.add("pm-in");
      if (el.hasAttribute("data-stats")) {
        const stagger = token("--stagger", 120);
        el.querySelectorAll<HTMLElement>(".pm-count").forEach((c) => {
          const card = c.closest<HTMLElement>("[data-stats] > *");
          const i = card ? Number(card.style.getPropertyValue("--i") || 0) : 0;
          c.dataset.delay = String(i * stagger);
          if (enter) runCounter(c); else c.classList.add("pm-done");
        });
      }
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        onEnter(e.target as HTMLElement);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
    [...reveals, ...groups].forEach((el) => io.observe(el));
    // Counters outside a stats group finish at once
    root.querySelectorAll<HTMLElement>(".pm-count").forEach((c) => { if (!c.closest("[data-stats]")) c.classList.add("pm-done"); });

    return () => {
      io.disconnect();
      reveals.forEach((el) => el.classList.remove("pm-pending", "pm-in"));
    };
  }, [key]);
  return ref;
}

/** True after the reader's first pointer, key or wheel input anywhere on the page. */
let interacted = false;
const listeners = new Set<() => void>();
export function onFirstInteraction(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (interacted) { cb(); return () => {}; }
  listeners.add(cb);
  if (listeners.size === 1) {
    const fire = () => {
      interacted = true;
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => window.removeEventListener(t, fire, true));
      listeners.forEach((l) => l());
      listeners.clear();
    };
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => window.addEventListener(t, fire, { capture: true, passive: true, once: true }));
  }
  return () => listeners.delete(cb);
}

/** Run `cb` after first paint, when the browser is idle. */
export function afterPaint(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  let idle = 0;
  const raf = requestAnimationFrame(() => {
    idle = w.requestIdleCallback ? w.requestIdleCallback(cb, { timeout: 2000 }) : window.setTimeout(cb, 200);
  });
  return () => { cancelAnimationFrame(raf); if (w.cancelIdleCallback && idle) w.cancelIdleCallback(idle); else clearTimeout(idle); };
}

/** Wrap navigation in a View Transition (a token-timed cross-fade) where supported. */
export function withViewTransition<A extends unknown[]>(navigate: (...args: A) => void) {
  return (...args: A) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || prefersReducedMotion()) return navigate(...args);
    const t = doc.startViewTransition(() => flushSync(() => navigate(...args))) as
      | { ready?: Promise<unknown>; finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> }
      | undefined;
    [t?.ready, t?.finished, t?.updateCallbackDone].forEach((pr) => pr?.catch(() => undefined));
  };
}

/** Helper for components: run an effect only when motion is allowed. */
export function useMotionEffect(effect: () => void | (() => void), deps: unknown[]) {
  useEffect(() => (prefersReducedMotion() ? undefined : effect()), deps); // eslint-disable-line react-hooks/exhaustive-deps
}
