import { useEffect, useRef, useState } from "react";
import { subscribeAlerts } from "@/lib/api";
import { Check, Loader2 } from "lucide-react";

/**
 * Email alerts for new articles (stored in the Apps Script "Subscribers" sheet).
 * One hairline row on the page's six-column grid: label (column 1), short text (columns 2-3),
 * the form (columns 4-6): an input with only a bottom border and a text Subscribe button.
 */
export default function AlertsSignup() {
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);
  // The form unmounts on success; keep keyboard focus on the confirmation instead of dropping it to <body>
  useEffect(() => { if (state === "done") statusRef.current?.focus(); }, [state]);
  return (
    <div className="border-y py-4 lg:grid lg:grid-cols-6 gap-x-6 items-center">
      <h2 className="pm-h3 py-1">New-article alerts</h2>
      <p className="text-meta text-muted-foreground py-1 lg:col-span-2">One email when new articles are published. Unsubscribe from any email.</p>
      <div className="lg:col-span-3 mt-2 lg:mt-0">
        {state !== "done" && (
          <form
            className="flex items-center gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setState("busy");
              try { await subscribeAlerts(email, "all", hp); setState("done"); }
              catch (err) { setState("error"); setMsg((err as Error).message); }
            }}
          >
            <label htmlFor="alert-email" className="sr-only">Email address</label>
            <input id="alert-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@institution.org"
              autoComplete="email"
              className="flex-1 min-w-0 h-10 rounded-none border-0 border-b border-foreground/40 bg-transparent px-0 text-ui placeholder:text-muted-foreground transition-colors duration-fast focus-visible:outline-none focus-visible:border-foreground focus-visible:shadow-[0_1px_0_0_hsl(var(--foreground))]" />
            <input aria-hidden="true" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: "absolute", left: "-10000px" }} />
            <button type="submit" disabled={state === "busy"}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm px-2 text-ui font-medium underline underline-offset-4 decoration-1 hover:decoration-2 disabled:opacity-60 disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Subscribe
            </button>
          </form>
        )}
        {/* Live region: always mounted so the result is announced */}
        <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className={"focus:outline-none " + (state === "error" ? "text-meta text-destructive mt-2" : state === "done" ? "flex items-center gap-2 text-ui py-2" : "sr-only")}>
          {state === "done" && <><Check className="h-4 w-4" aria-hidden="true" /> Subscribed. Check your inbox for a confirmation.</>}
          {state === "error" && msg}
        </p>
      </div>
    </div>
  );
}
