/*
 * Bojagi (보자기): the Korean patchwork wrapping cloth, sewn from translucent ramie offcuts.
 * Drawn as a seeded, deterministic patchwork so the server render and the browser match exactly.
 * Colours follow obangsaek (오방색), the five traditional directions/colours, tuned to the journal's ink blue.
 * Purely decorative: hidden from assistive technology.
 */
import { useMemo } from "react";

export const OBANGSAEK = {
  blue: "#2f5ea8", // 청 east
  red: "#c4493f", // 적 south
  yellow: "#dca63a", // 황 centre
  white: "#efe8da", // 백 west (hanji)
  black: "#1c2333", // 흑 north
} as const;
const PALETTE = [OBANGSAEK.blue, OBANGSAEK.red, OBANGSAEK.yellow, OBANGSAEK.white, OBANGSAEK.black, "#5d8fc9", "#e3c27a", "#8fa6bf"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rect = { x: number; y: number; w: number; h: number };

/** Split a rectangle into irregular panes, like cloth offcuts. */
function patchwork(w: number, h: number, seed: number, minSize: number): Array<Rect & { c: string; o: number }> {
  const r = rng(seed);
  const out: Array<Rect & { c: string; o: number }> = [];
  const split = (rect: Rect, depth: number) => {
    const canV = rect.w > minSize * 2, canH = rect.h > minSize * 2;
    if ((!canV && !canH) || (depth > 2 && r() < 0.28)) {
      out.push({ ...rect, c: PALETTE[Math.floor(r() * PALETTE.length)], o: 0.55 + r() * 0.4 });
      return;
    }
    const vertical = canV && (!canH || rect.w / rect.h > 0.9 + r() * 0.6);
    const f = 0.3 + r() * 0.4;
    if (vertical) {
      const a = Math.round(rect.w * f);
      split({ ...rect, w: a }, depth + 1);
      split({ x: rect.x + a, y: rect.y, w: rect.w - a, h: rect.h }, depth + 1);
    } else {
      const a = Math.round(rect.h * f);
      split({ ...rect, h: a }, depth + 1);
      split({ x: rect.x, y: rect.y + a, w: rect.w, h: rect.h - a }, depth + 1);
    }
  };
  split({ x: 0, y: 0, w, h }, 0);
  return out;
}

/** A band of patchwork. `width`/`height` set the drawing's proportions; it scales to its container. */
export default function Bojagi({ width = 1200, height = 36, seed = 7, minSize = 26, className = "", stitches = true }: {
  width?: number; height?: number; seed?: number; minSize?: number; className?: string; stitches?: boolean;
}) {
  const panes = useMemo(() => patchwork(width, height, seed, minSize), [width, height, seed, minSize]);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      {panes.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill={p.c} fillOpacity={p.o} />
      ))}
      {stitches && panes.map((p, i) => (
        <rect key={`s${i}`} x={p.x + 0.5} y={p.y + 0.5} width={Math.max(0, p.w - 1)} height={Math.max(0, p.h - 1)}
          fill="none" stroke="#fffaf0" strokeOpacity="0.55" strokeWidth="0.8" strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
