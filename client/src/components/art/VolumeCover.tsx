/*
 * A volume "cover" in the Milanese poster tradition (Olivetti, Vignelli, Pirelli):
 * a strict grid, one giant numeral, a few primary forms, and type set like a masthead.
 * The forms take their colours from Korean obangsaek and sit on hanji-toned paper,
 * with a bojagi seam along the foot. Every word on it is true: the volume number,
 * the year, the licence and that submissions are open.
 */
import Bojagi, { OBANGSAEK } from "./Bojagi";
import { JOURNAL } from "@shared/journal";

export default function VolumeCover({ volume = 1, year = JOURNAL.firstYear, className = "" }: { volume?: number; year?: number; className?: string }) {
  const W = 480, H = 600;
  const cols = Array.from({ length: 7 }, (_, i) => 32 + i * ((W - 64) / 6));
  return (
    <figure className={`pm-cover group relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto rounded-[6px] shadow-[0_30px_60px_-25px_rgb(20_25_40/.45),0_2px_0_rgb(0_0_0/.04)]"
        role="img" aria-label={`Cover of ${JOURNAL.shortName}, Volume ${volume}, ${year}`}>
        <defs>
          <filter id="pm-hanji" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves="2" seed="4" result="f" />
            <feColorMatrix in="f" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.32  0 0 0 0.09 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <clipPath id="pm-cover-clip"><rect width={W} height={H} rx="6" /></clipPath>
        </defs>
        <g clipPath="url(#pm-cover-clip)">
          <rect width={W} height={H} fill="#f4efe4" />
          <rect width={W} height={H} filter="url(#pm-hanji)" />
          {/* Vignelli grid */}
          {cols.map((x) => <line key={x} x1={x} x2={x} y1="0" y2={H} stroke={OBANGSAEK.black} strokeOpacity="0.07" />)}
          <line x1="32" x2={W - 32} y1="66" y2="66" stroke={OBANGSAEK.black} strokeWidth="1.2" />
          {/* Primary forms */}
          <g className="pm-cover-forms">
            <circle cx={W - 118} cy="190" r="92" fill={OBANGSAEK.red} />
            <path d={`M ${W - 32} 300 A 150 150 0 0 0 ${W - 182} 450 L ${W - 32} 450 Z`} fill={OBANGSAEK.blue} />
            <rect x={W - 210} y="118" width="42" height="42" fill={OBANGSAEK.yellow} />
            <rect x="32" y="452" width={W - 64} height="3" fill={OBANGSAEK.black} />
          </g>
          {/* Giant numeral */}
          <text x="22" y="452" fontWeight="600" fontSize="400" letterSpacing="-20" fill={OBANGSAEK.black}
            style={{ fontFamily: "var(--font-serif)", fontVariationSettings: "'opsz' 60" }}>{volume}</text>
          {/* Masthead */}
          <text x="32" y="50" style={{ fontFamily: "var(--font-sans)" }} fontSize="13" fontWeight="700" letterSpacing="3.2" fill={OBANGSAEK.black}>PROJECT MEDICINE</text>
          <text x={W - 32} y="50" textAnchor="end" style={{ fontFamily: "var(--font-sans)" }} fontSize="11" fontWeight="500" letterSpacing="2" fill={OBANGSAEK.black} fillOpacity="0.7">GLOBAL HEALTH &amp; SURGERY</text>
          {/* Colophon */}
          <text x="32" y="492" style={{ fontFamily: "var(--font-serif)" }} fontSize="26" fontWeight="600" fill={OBANGSAEK.black}>Volume {volume} · {year}</text>
          <text x="32" y="520" style={{ fontFamily: "var(--font-sans)" }} fontSize="13" fill={OBANGSAEK.black} fillOpacity="0.75">Open for submissions · all specialties</text>
          <text x={W - 32} y="520" textAnchor="end" style={{ fontFamily: "var(--font-mono)" }} fontSize="11" fill={OBANGSAEK.black} fillOpacity="0.6">{JOURNAL.license.name}</text>
        </g>
      </svg>
      <div className="absolute left-0 right-0 bottom-0 h-[34px] overflow-hidden rounded-b-[6px]" aria-hidden="true">
        <Bojagi width={480} height={34} seed={volume * 31 + 3} minSize={22} className="w-full h-full" />
      </div>
    </figure>
  );
}
