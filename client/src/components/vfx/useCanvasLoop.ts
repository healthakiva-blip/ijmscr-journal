import { useEffect, useRef } from "react";
import { afterPaint, onFirstInteraction, prefersReducedMotion } from "@/lib/motion";

/**
 * Runs an ambient canvas animation that is cheap and polite (MOTION.md, "spectacles"):
 * - starts only after first paint, when the browser is idle;
 * - idles only until the reader's first pointer, key or wheel input, then holds its last frame;
 * - sized for the device pixel ratio, paused off screen and in hidden tabs;
 * - a single static frame for prefers-reduced-motion.
 * Client-only: nothing here runs during the server render.
 */
export function useCanvasLoop(draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void, setup?: (w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let still = prefersReducedMotion();
    let w = 0, h = 0, raf = 0, visible = true, start = performance.now(), stopped = false;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setupRef.current?.(w, h);
      if (still) drawRef.current(ctx, w, h, 2.5);
    };
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || still) return;
      drawRef.current(ctx, w, h, (now - start) / 1000);
      raf = requestAnimationFrame(frame);
    };
    const play = () => { if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

    let ro: ResizeObserver | undefined, io: IntersectionObserver | undefined;
    const onVis = () => play();
    const stopIdle = onFirstInteraction(() => { still = true; });
    const cancelBoot = afterPaint(() => {
      if (stopped) return;
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();
      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); });
      io.observe(canvas);
      document.addEventListener("visibilitychange", onVis);
      start = performance.now();
      if (still) drawRef.current(ctx, w, h, 2.5);
      play();
    });
    return () => {
      stopped = true;
      cancelBoot();
      stopIdle();
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return ref;
}

/** Small deterministic random generator so every visit draws the same texture */
export function seeded(seed = 7) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
