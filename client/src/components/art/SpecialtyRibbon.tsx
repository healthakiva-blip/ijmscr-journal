/*
 * A slow typographic ribbon of the journal's specialties (outlined italic serif, obangsaek dots).
 * Decorative only: the specialties are listed as real links further down, so the moving text is aria-hidden.
 * It pauses on hover, while anything inside has keyboard focus, and with its Pause button (WCAG 2.2.2).
 * Constant speed (linear) is the one documented exception to the ease-out-only rule. Still for reduced motion.
 */
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { SPECIALTIES } from "@/lib/content";
import { OBANGSAEK } from "./Bojagi";

const DOTS = [OBANGSAEK.blue, OBANGSAEK.red, OBANGSAEK.yellow, OBANGSAEK.black];

export default function SpecialtyRibbon({ className = "" }: { className?: string }) {
  const [paused, setPaused] = useState(false);
  const row = (
    <span className="pm-ribbon-row">
      {SPECIALTIES.map((s, i) => (
        <span key={s.name} className="inline-flex items-center">
          <span className="pm-ribbon-word">{s.name}</span>
          <span className="pm-ribbon-dot" style={{ background: DOTS[i % DOTS.length] }} />
        </span>
      ))}
    </span>
  );
  return (
    <div className={`pm-ribbon-wrap relative ${className}`} data-paused={paused || undefined}>
      <div className="pm-ribbon" aria-hidden="true">
        <div className="pm-ribbon-track">{row}{row}</div>
      </div>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused}
        className="pm-ribbon-toggle absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border bg-background/90 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
        {paused ? "Play" : "Pause"}<span className="sr-only"> the moving list of specialties</span>
      </button>
    </div>
  );
}
