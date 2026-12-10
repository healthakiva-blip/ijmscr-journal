/** An ECG trace drawn in SVG; CSS animates the travelling pulse (off under reduced motion). */
const BEAT = "l18 0 l4 -6 l4 6 l8 0 l3 4 l5 -34 l5 44 l4 -14 l10 0 l6 -8 l8 8 l25 0";

export default function Ecg({ className = "", beats = 8, tone = "light" }: { className?: string; beats?: number; tone?: "light" | "dark" }) {
  const path = `M0 30 ${Array.from({ length: beats }, () => BEAT).join(" ")}`;
  const width = beats * 100;
  const stroke = tone === "light" ? "hsl(195 90% 72%)" : "hsl(var(--primary))";
  return (
    <svg className={`pm-ecg ${className}`} viewBox={`0 0 ${width} 50`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke={stroke} strokeOpacity="0.22" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <path d={path} fill="none" stroke={stroke} strokeWidth="1.6" vectorEffect="non-scaling-stroke" className="pm-ecg-pulse" pathLength={1000} />
    </svg>
  );
}
