import { useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { JOURNAL } from "@shared/journal";

/* A machine-access endpoint: the link, plus a copy button whose icon morphs into a tick. */
export default function CopyEndpoint({ label, href, note }: { label: string; href: string; note: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  const url = `${JOURNAL.siteUrl}${href}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { return; }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <li className="pm-copy-row py-2.5 flex items-center gap-3" data-copied={copied || undefined}>
      <a href={href} className="pm-copy-url pm-mono inline-block py-1 text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground transition-colors duration-fast">{label}</a>
      <span className="text-muted-foreground text-right ml-auto text-sm">{note}</span>
      <button type="button" onClick={copy} className="pm-copy shrink-0 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        data-copied={copied || undefined} aria-label={`Copy the ${label} address`}>
        <Copy className="pm-copy-idle h-4 w-4" aria-hidden="true" />
        <Check className="pm-copy-done h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      </button>
      <span className="sr-only" role="status" aria-live="polite">{copied ? `${label} address copied` : ""}</span>
    </li>
  );
}
