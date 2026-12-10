import { useRef } from "react";
import { seeded, useCanvasLoop } from "./useCanvasLoop";

interface Cell { x: number; y: number; r: number; vx: number; vy: number; hue: number; phase: number }

/** Full-bleed background: slow-drifting cells, like a live-cell microscopy field, linked by faint threads. */
export default function CellField({ className = "", density = 1 }: { className?: string; density?: number }) {
  const cells = useRef<Cell[]>([]);
  const ref = useCanvasLoop(
    (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      const list = cells.current;
      for (const c of list) {
        c.x += c.vx;
        c.y += c.vy;
        if (c.x < -40) c.x = w + 40; else if (c.x > w + 40) c.x = -40;
        if (c.y < -40) c.y = h + 40; else if (c.y > h + 40) c.y = -40;
      }
      ctx.lineWidth = 0.6;
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i], b = list[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 140) {
            ctx.strokeStyle = `hsla(195, 90%, 70%, ${0.12 * (1 - d / 140)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const c of list) {
        const pulse = 1 + 0.06 * Math.sin(t * 0.8 + c.phase);
        const r = c.r * pulse;
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        g.addColorStop(0, `hsla(${c.hue}, 90%, 72%, 0.20)`);
        g.addColorStop(0.55, `hsla(${c.hue}, 85%, 60%, 0.08)`);
        g.addColorStop(1, `hsla(${c.hue}, 85%, 60%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `hsla(${c.hue}, 90%, 78%, 0.22)`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(c.x, c.y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `hsla(${c.hue}, 95%, 82%, 0.35)`;
        ctx.beginPath(); ctx.arc(c.x + r * 0.12, c.y - r * 0.08, r * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    },
    (w, h) => {
      const rnd = seeded(11);
      const n = Math.round(Math.min(46, (w * h) / 26000) * density);
      cells.current = Array.from({ length: n }, () => ({
        x: rnd() * w, y: rnd() * h, r: 10 + rnd() * 26,
        vx: (rnd() - 0.5) * 0.18, vy: (rnd() - 0.5) * 0.14,
        hue: rnd() < 0.8 ? 190 + rnd() * 25 : 330 + rnd() * 20, phase: rnd() * 6.28,
      }));
    },
  );
  return <canvas ref={ref} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
}
