import type { LucideIcon } from "lucide-react";

/**
 * A small glossy tile with a white glyph: the site's "emoji", drawn as SVG so it is
 * consistent on every device and readable for screen readers (decorative, hidden).
 */
export default function MediGlyph({ icon: Icon, hue = 205, size = "md", className = "" }: { icon: LucideIcon; hue?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "lg" ? "h-12 w-12 rounded-[14px]" : size === "sm" ? "h-8 w-8 rounded-[10px]" : "h-10 w-10 rounded-[12px]";
  const icon = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <span
      aria-hidden="true"
      className={`pm-glyph relative inline-grid place-items-center shrink-0 ${box} ${className}`}
      style={{
        background: `linear-gradient(145deg, hsl(${hue} 85% 62%), hsl(${(hue + 28) % 360} 78% 44%))`,
        boxShadow: `inset 0 1px 0 hsl(0 0% 100% / .45), inset 0 -2px 4px hsl(${hue} 80% 25% / .35), 0 6px 14px -6px hsl(${hue} 85% 40% / .6)`,
      }}
    >
      <Icon className={`${icon} text-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]`} strokeWidth={2.2} />
    </span>
  );
}

/** Hue per specialty, chosen to be distinct and pleasant together */
export const SPECIALTY_HUES: Record<string, number> = {
  "Internal Medicine": 205, "General Surgery": 190, "Global & Public Health": 160, "Community Medicine": 140,
  "Cardiology": 350, "Neurology & Neurosurgery": 265, "Orthopaedics": 30, "Obstetrics & Gynaecology": 320,
  "Paediatrics": 45, "Ophthalmology": 175, "ENT": 225, "Anaesthesiology & Critical Care": 245,
  "Radiology & Oncology": 285, "Pharmacology": 15, "Pathology & Microbiology": 120, "Dentistry & Oral Surgery": 200,
};
