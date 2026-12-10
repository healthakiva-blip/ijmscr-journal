/*
 * A fixed 120px (--seam) gradient between two sections whose backgrounds differ, so the page never
 * hard-cuts from dark ink to paper or back. Static, decorative, hidden from assistive technology.
 */
const COLORS = {
  inkBottom: "hsl(222 42% 11%)",
  inkTop: "hsl(222 42% 14%)",
  page: "hsl(var(--background))",
} as const;

export default function Seam({ from, to }: { from: keyof typeof COLORS; to: keyof typeof COLORS }) {
  return (
    <div className="pm-seam" aria-hidden="true"
      style={{ ["--seam-from" as string]: COLORS[from], ["--seam-to" as string]: COLORS[to] }} />
  );
}
