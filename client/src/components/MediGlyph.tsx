import type { LucideIcon } from "lucide-react";

/**
 * A plain line icon in the muted ink colour, in a fixed box so labels beside it line up.
 * (Formerly a glossy colour tile; `hue` is still accepted so callers need not change, and ignored.)
 */
export default function MediGlyph({ icon: Icon, size = "md", className = "" }: { icon: LucideIcon; hue?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-5 w-5" : "h-5 w-5";
  const icon = size === "lg" ? "h-6 w-6" : "h-[18px] w-[18px]";
  return (
    <span aria-hidden="true" className={`inline-grid place-items-center shrink-0 text-muted-foreground ${box} ${className}`}>
      <Icon className={icon} strokeWidth={1.5} />
    </span>
  );
}

/** Kept for callers that still pass a hue; colour no longer varies by specialty */
export const SPECIALTY_HUES: Record<string, number> = {};
