import { useEffect, useRef } from "react";
import type createGlobeFn from "cobe";
import { afterPaint, prefersReducedMotion } from "@/lib/motion";

/*
 * Dotted WebGL globe (cobe, MIT, github.com/shuding/cobe).
 * Demoted spectacle (MOTION.md):
 * - Its code loads only after first paint, when the browser is idle and the globe is near the viewport.
 * - It turns slowly on its own only until the reader first touches it; after that it moves only when dragged.
 * - Static single frame for prefers-reduced-motion (dragging still turns it, without momentum).
 * - One marker: the publisher in Hyderabad. No invented reach data.
 */

/* Ink on paper: dark dots on the page colour, no glow; the publisher is the one red point (the site's signature).
   In dark mode the same drawing is inverted: light ink on the dark page. */
const isDark = () => document.documentElement.classList.contains("dark");
const inkFor = (dark: boolean) => dark
  ? { dark: 1, diffuse: 1.1, baseColor: [0.16, 0.15, 0.14] as [number, number, number], glowColor: [0.086, 0.082, 0.075] as [number, number, number], markerColor: [0.91, 0.44, 0.37] as [number, number, number], mapBrightness: 3.2, opacity: 0.9 }
  : { dark: 0, baseColor: [0.92, 0.9, 0.86] as [number, number, number], glowColor: [0.969, 0.957, 0.933] as [number, number, number], markerColor: [0.70, 0.15, 0.12] as [number, number, number], mapBrightness: 10, opacity: 0.95, diffuse: 0.3 };

const HYDERABAD: [number, number] = [17.385, 78.4867];
const facing = (lon: number) => Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2);

export default function GlobeScene({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let cancelIdle = () => {};
    // Load only when the globe comes within one screen of the viewport, and only after paint
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      cancelIdle = afterPaint(() => {
        import("cobe").then(({ default: createGlobe }) => { if (!cancelled) dispose = mount(canvas, createGlobe); });
      });
    }, { rootMargin: "100% 0px" });
    near.observe(canvas);
    return () => { cancelled = true; near.disconnect(); cancelIdle(); dispose?.(); };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <canvas ref={canvasRef} className="w-full aspect-square cursor-grab touch-pan-y opacity-0 transition-opacity duration-slow" aria-hidden="true" />
    </div>
  );
}

function mount(canvas: HTMLCanvasElement, createGlobe: typeof createGlobeFn): (() => void) | undefined {
  const still = prefersReducedMotion();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let size = canvas.offsetWidth || 480;
  const state = { phi: facing(HYDERABAD[1]) - 0.6, theta: 0.28, velocity: 0, dragging: false, lastX: 0, touched: false };
  let globe: ReturnType<typeof createGlobeFn>;
  try {
    globe = createGlobe(canvas, {
      devicePixelRatio: dpr, width: size * dpr, height: size * dpr, phi: state.phi, theta: state.theta,
      mapSamples: 14000, mapBaseBrightness: 0, markers: [{ location: HYDERABAD, size: 0.06, id: "hyd" }],
      markerElevation: 0.01, ...inkFor(isDark()),
    });
  } catch {
    return; // no WebGL: the caption carries the same information
  }
  const draw = () => globe.update({ phi: state.phi, theta: state.theta });
  requestAnimationFrame(() => { canvas.style.opacity = "1"; });

  let raf = 0, visible = true;
  const frame = () => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (!state.dragging) {
      if (!state.touched) state.phi += 0.0015; // idle turn, only until the first touch
      state.phi += state.velocity;
      state.velocity *= 0.92;
    }
    draw();
    const moving = !state.touched || state.dragging || Math.abs(state.velocity) > 1e-4;
    if (moving) raf = requestAnimationFrame(frame);
  };
  const play = () => { if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  const onDown = (e: PointerEvent) => {
    state.touched = true; state.dragging = true; state.lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; play();
  };
  const onMove = (e: PointerEvent) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    state.lastX = e.clientX;
    state.phi += dx / 160;
    state.velocity = still ? 0 : dx / 1600;
    if (still) draw();
  };
  const onUp = (e: PointerEvent) => {
    state.dragging = false; canvas.releasePointerCapture?.(e.pointerId); canvas.style.cursor = "grab"; play();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  const ro = new ResizeObserver(() => { size = canvas.offsetWidth || size; globe.update({ width: size * dpr, height: size * dpr }); if (!raf) draw(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); });
  io.observe(canvas);
  const onVis = () => play();
  document.addEventListener("visibilitychange", onVis);
  const themeWatch = new MutationObserver(() => { globe.update(inkFor(isDark())); if (!raf) draw(); });
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  draw();
  play();
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); themeWatch.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
    globe.destroy();
  };
}
