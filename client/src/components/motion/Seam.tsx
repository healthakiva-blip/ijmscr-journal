/*
 * A fixed 120px (--seam) gradient between two sections whose backgrounds differ, so the page never
 * hard-cuts from one paper tone to another. Static, decorative, hidden from assistive technology.
 */
const COLORS = {
  page: "hsl(var(--background))",
  colophon: "hsl(var(--muted))",
} as const;

export default function Seam({ from, to }: { from: keyof typeof COLORS; to: keyof typeof COLORS }) {
  return (
    <div className="pm-seam" aria-hidden="true"
      style={{ ["--seam-from" as string]: COLORS[from], ["--seam-to" as string]: COLORS[to] }} />
  );
}
