import { useEffect, useRef } from "react";
import type createGlobeFn from "cobe";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * A dotted WebGL globe (cobe, MIT, github.com/shuding/cobe, ~5 kB).
 * - Drifts slowly; drag (mouse, pen or touch) to spin it, with momentum.
 * - As the section scrolls past, the globe unrolls into a flat world map.
 * - One marker only: the publisher, Triyugnarayan Group, in Hyderabad. No invented reach data.
 * - Paused off screen and in hidden tabs; a still frame for reduced motion;
 *   nothing runs during the server render.
 */

const HYDERABAD: [number, number] = [17.385, 78.4867];
// phi that brings a longitude to the front of the globe
const facing = (lon: number) => Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2);

export default function GlobeScene({ className = "", flattenOnScroll = true }: { className?: string; flattenOnScroll?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    import("cobe").then(({ default: createGlobe }) => {
      if (!cancelled) dispose = mount(createGlobe);
    });
    return () => { cancelled = true; dispose?.(); };
  }, [flattenOnScroll]);

  function mount(createGlobe: typeof createGlobeFn): (() => void) | undefined {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const dark = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let size = canvas.offsetWidth || 480;

    const state = { phi: facing(HYDERABAD[1]) - 0.6, theta: 0.28, velocity: 0, flatten: 0, dragging: false, lastX: 0 };
    let globe: ReturnType<typeof createGlobe>;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size * dpr,
        height: size * dpr,
        phi: state.phi,
        theta: state.theta,
        dark: dark ? 1 : 0,
        diffuse: 1.25,
        mapSamples: 18000,
        mapBrightness: 5.2,
        mapBaseBrightness: 0.02,
        baseColor: [0.16, 0.22, 0.34],
        markerColor: [0.45, 0.88, 1],
        glowColor: [0.2, 0.42, 0.7],
        markers: [{ location: HYDERABAD, size: 0.07, id: "hyd" }],
        markerElevation: 0.02,
        opacity: 0.92,
      });
    } catch {
      return; // no WebGL: the caption still says everything the globe shows
    }

    let raf = 0, visible = true;
    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!state.dragging) {
        state.phi += 0.0016 + state.velocity;
        state.velocity *= 0.94;
      }
      globe.update({ phi: state.phi, theta: state.theta * (1 - state.flatten), flatten: state.flatten });
      raf = requestAnimationFrame(frame);
    };
    const play = () => { if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    const drawOnce = () => globe.update({ phi: state.phi, theta: state.theta * (1 - state.flatten), flatten: state.flatten });

    // Fade in once the first frame is on screen
    requestAnimationFrame(() => { canvas.style.opacity = "1"; });

    const onDown = (e: PointerEvent) => {
      state.dragging = true;
      state.lastX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      state.lastX = e.clientX;
      state.phi += dx / 160;
      state.velocity = dx / 1600;
      if (still) drawOnce();
    };
    const onUp = (e: PointerEvent) => {
      state.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      size = canvas.offsetWidth || size;
      globe.update({ width: size * dpr, height: size * dpr });
      if (still) drawOnce();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); });
    io.observe(canvas);
    const onVis = () => play();
    document.addEventListener("visibilitychange", onVis);

    let trigger: ScrollTrigger | undefined;
    if (flattenOnScroll && !still) {
      gsap.registerPlugin(ScrollTrigger);
      trigger = ScrollTrigger.create({
        trigger: wrap,
        start: "top 30%",
        end: "bottom top",
        scrub: 0.6,
        onUpdate: (self) => { state.flatten = gsap.parseEase("power2.inOut")(self.progress); },
      });
    }

    if (still) drawOnce();
    else play();

    return () => {
      cancelAnimationFrame(raf);
      trigger?.kill();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      globe.destroy();
    };
  }

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full aspect-square cursor-grab touch-pan-y opacity-0 transition-opacity duration-1000"
        aria-hidden="true"
      />
    </div>
  );
}
