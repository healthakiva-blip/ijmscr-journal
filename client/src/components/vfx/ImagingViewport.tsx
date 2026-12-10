import { useRef } from "react";
import { seeded, useCanvasLoop } from "./useCanvasLoop";

/**
 * A stylised ultrasound viewport: a sector of speckle with soft tissue layers and a
 * sweeping scan line, framed like an imaging workstation. Purely decorative and
 * procedurally drawn, so it depicts no real patient.
 */
export default function ImagingViewport({ className = "" }: { className?: string }) {
  const texture = useRef<HTMLCanvasElement | null>(null);
  const geo = useRef({ cx: 0, cy: 0, r: 0, a: 0.68 });

  const ref = useCanvasLoop(
    (ctx, w, h, t) => {
      const { cx, cy, r, a } = geo.current;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, Math.PI / 2 - a, Math.PI / 2 + a);
      ctx.closePath();
      ctx.clip();
      // speckle texture with a faint breathing drift
      if (texture.current) {
        const dy = Math.sin(t * 0.9) * 2.2;
        ctx.globalAlpha = 0.95;
        ctx.drawImage(texture.current, 0, dy, w, h);
      }
      // sweeping beam
      const sweep = Math.sin(t * 0.55) * a;
      const ang = Math.PI / 2 + sweep;
      const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      grad.addColorStop(0, "hsla(190, 100%, 80%, 0.0)");
      grad.addColorStop(0.3, "hsla(190, 100%, 80%, 0.35)");
      grad.addColorStop(1, "hsla(190, 100%, 80%, 0.05)");
      for (let k = 0; k < 14; k++) {
        const ak = ang - Math.sign(Math.cos(t * 0.55)) * k * 0.012;
        ctx.strokeStyle = grad;
        ctx.globalAlpha = 0.5 * (1 - k / 14);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ak) * r, cy + Math.sin(ak) * r);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      // depth ticks along the right edge of the sector
      ctx.strokeStyle = "hsla(195, 60%, 80%, 0.5)";
      ctx.fillStyle = "hsla(195, 60%, 85%, 0.7)";
      ctx.lineWidth = 1;
      ctx.font = "10px 'IBM Plex Mono', ui-monospace, monospace";
      const ex = Math.cos(Math.PI / 2 - a), ey = Math.sin(Math.PI / 2 - a);
      for (let i = 1; i <= 10; i++) {
        const d = (r * i) / 10.5;
        const x = cx + ex * d, y = cy + ey * d;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (i % 5 === 0 ? 9 : 5), y); ctx.stroke();
        if (i % 5 === 0) ctx.fillText(String(i), x + 12, y + 3);
      }
      // outline
      ctx.strokeStyle = "hsla(195, 70%, 75%, 0.35)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, Math.PI / 2 - a, Math.PI / 2 + a);
      ctx.closePath();
      ctx.stroke();
    },
    (w, h) => {
      const g = geo.current;
      g.cx = w / 2; g.cy = h * 0.07; g.r = Math.min(h * 0.8, w * 0.7);
      // build the speckle texture once per size
      const tex = document.createElement("canvas");
      const scale = 0.5;
      tex.width = Math.max(1, Math.round(w * scale));
      tex.height = Math.max(1, Math.round(h * scale));
      const c = tex.getContext("2d")!;
      const rnd = seeded(23);
      const img = c.createImageData(tex.width, tex.height);
      const cx = g.cx * scale, cy = g.cy * scale, R = g.r * scale;
      // tissue model: a few soft elliptical structures with bright boundaries
      const blobs = [
        { x: cx - R * 0.12, y: cy + R * 0.55, rx: R * 0.22, ry: R * 0.14, dark: true },
        { x: cx + R * 0.2, y: cy + R * 0.72, rx: R * 0.16, ry: R * 0.1, dark: false },
        { x: cx - R * 0.05, y: cy + R * 0.32, rx: R * 0.5, ry: R * 0.05, dark: false },
      ];
      for (let y = 0; y < tex.height; y++) {
        for (let x = 0; x < tex.width; x++) {
          const dist = Math.hypot(x - cx, y - cy) / R;
          let v = 0.12 + 0.42 * Math.pow(rnd(), 3);
          v *= 1.15 - dist * 0.55;
          const band = Math.sin(dist * 34 + Math.sin(x * 0.05) * 1.6);
          v += band > 0.92 ? 0.25 : 0;
          for (const b of blobs) {
            const e = ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2;
            if (b.dark && e < 1) v *= 0.25;
            if (Math.abs(e - 1) < 0.08) v += 0.35;
            if (!b.dark && e < 1) v += 0.12;
          }
          const k = (y * tex.width + x) * 4;
          const lum = Math.max(0, Math.min(1, v)) * 255;
          img.data[k] = lum * 0.72;
          img.data[k + 1] = lum * 0.92;
          img.data[k + 2] = lum;
          img.data[k + 3] = 255;
        }
      }
      c.putImageData(img, 0, 0);
      texture.current = tex;
    },
  );

  return (
    <div className={`relative rounded-2xl overflow-hidden ring-1 ring-white/10 bg-[hsl(222_50%_6%)] shadow-[0_30px_80px_-30px_hsl(195_90%_40%/.45)] ${className}`} aria-hidden="true">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      {/* workstation frame */}
      <div className="absolute inset-0 pointer-events-none">
        {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "left-3 bottom-3 border-l border-b", "right-3 bottom-3 border-r border-b"].map((c) => (
          <span key={c} className={`absolute h-5 w-5 border-sky-200/50 ${c}`} />
        ))}
        <div className="absolute left-5 top-4 pm-mono text-[11px] tracking-wide text-sky-100/75">PROJECT MEDICINE · B-MODE</div>
        <div className="absolute left-5 bottom-4 pm-mono text-[11px] text-sky-100/70">Illustration, not patient data</div>
        <span className="absolute right-5 bottom-4 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_hsl(150_80%_55%/.6)] pm-blink" />
      </div>
    </div>
  );
}
