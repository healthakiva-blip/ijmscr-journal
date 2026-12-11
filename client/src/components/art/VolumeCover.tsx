/*
 * The volume cover: the one printed object on the site, in the Italian paperback tradition
 * (Einaudi, Olivetti, Vignelli). A strict six-column grid, one giant numeral, two forms in ink and
 * red, the masthead set like a book jacket. Every word on it is true: the volume number, the year,
 * the licence and that submissions are open.
 */
import { JOURNAL } from "@shared/journal";

const INK = "#1f1b16";
const RED = "#b3261e";
const PAPER = "#fbf8f2";

export default function VolumeCover({ volume = 1, year = JOURNAL.firstYear, className = "", decorative = false }: { volume?: number; year?: number; className?: string; decorative?: boolean }) {
  const W = 480, H = 600, M = 32;
  const cols = Array.from({ length: 7 }, (_, i) => M + i * ((W - 2 * M) / 6));
  return (
    <figure className={`pm-cover group relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto dark:brightness-[.92] dark:ring-1 dark:ring-white/10 shadow-[0_28px_48px_-28px_rgb(31_27_22/.45),0_1px_0_rgb(31_27_22/.06)]"
        {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": `Cover of ${JOURNAL.shortName}, Volume ${volume}, ${year}` })}>
        <rect width={W} height={H} fill={PAPER} />
        {/* The grid the cover is built on, left faintly visible as on a proof */}
        {cols.map((x) => <line key={x} x1={x} x2={x} y1="0" y2={H} stroke={INK} strokeOpacity="0.05" />)}
        {/* Masthead */}
        <text x={M} y="58" style={{ fontFamily: "var(--font-serif)" }} fontSize="30" fontWeight="500" letterSpacing="-0.4" fill={INK}>Project Medicine</text>
        <text x={M} y="82" style={{ fontFamily: "var(--font-sans)" }} fontSize="14" fill={INK} fillOpacity="0.72">Global Health &amp; Surgery</text>
        <line x1={M} x2={W - M} y1="102" y2="102" stroke={INK} strokeWidth="1" />
        {/* Forms */}
        <g className="pm-cover-forms">
          {/* r = 104: three grid columns wide, its left edge on the fourth column line (x = cols[3]) */}
          <circle cx={cols[3] + 104} cy="222" r="104" fill={RED} />
          <path d={`M ${W - M} 318 A 152 152 0 0 0 ${W - M - 152} 470 L ${W - M} 470 Z`} fill={INK} />
        </g>
        {/* The volume numeral */}
        <text x={M - 10} y="470" fontWeight="400" fontSize="380" letterSpacing="-18" fill={INK}
          style={{ fontFamily: "var(--font-serif)", fontVariationSettings: "'opsz' 60" }}>{volume}</text>
        <line x1={M} x2={W - M} y1="486" y2="486" stroke={INK} strokeWidth="1" />
        {/* Colophon */}
        <text x={M} y="522" style={{ fontFamily: "var(--font-serif)" }} fontSize="24" fill={INK}>Volume {volume}, {year}</text>
        <text x={M} y="548" style={{ fontFamily: "var(--font-sans)" }} fontSize="14" fill={INK} fillOpacity="0.72">Open for submissions in every specialty</text>
        <text x={W - M} y="548" textAnchor="end" style={{ fontFamily: "var(--font-mono)" }} fontSize="14" fill={INK} fillOpacity="0.72">{JOURNAL.license.name}</text>
      </svg>
    </figure>
  );
}
