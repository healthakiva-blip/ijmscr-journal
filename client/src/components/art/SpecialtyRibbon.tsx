/*
 * A slow typographic ribbon of the journal's specialties: large italic serif, outlined, drifting sideways,
 * punctuated by obangsaek dots. Kinetic type of the kind Seoul studios use on brand sites, held to a calm pace.
 * Decorative only (the specialties are listed as real links further down the page), so it is aria-hidden.
 * Pauses on hover and stands still for reduced motion.
 */
import { SPECIALTIES } from "@/lib/content";
import { OBANGSAEK } from "./Bojagi";

const DOTS = [OBANGSAEK.blue, OBANGSAEK.red, OBANGSAEK.yellow, OBANGSAEK.black];

export default function SpecialtyRibbon({ className = "" }: { className?: string }) {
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
    <div className={`pm-ribbon ${className}`} aria-hidden="true">
      <div className="pm-ribbon-track">{row}{row}</div>
    </div>
  );
}
