import { useState } from "react";
import { Button } from "@/components/ui/button";
import { subscribeAlerts } from "@/lib/api";
import { Check, Loader2 } from "lucide-react";

/** Email alerts for new articles (stored in the Apps Script "Subscribers" sheet) */
export default function AlertsSignup() {
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  return (
    <div className="rounded-2xl border bg-card p-6 sm:p-8 grid lg:grid-cols-2 gap-6 items-center">
      <div>
        <h2 className="font-serif text-2xl font-normal mb-1">New-article alerts</h2>
        <p className="text-sm text-muted-foreground">One email when new articles are published. No spam; unsubscribe from any email.</p>
      </div>
      {state === "done" ? (
        <p className="flex items-center gap-2 text-sm"><Check className="h-4 w-4" aria-hidden="true" /> Subscribed. Check your inbox for a confirmation.</p>
      ) : (
        <form
          className="flex flex-col sm:flex-row gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            setState("busy");
            try { await subscribeAlerts(email, "all", hp); setState("done"); }
            catch (err) { setState("error"); setMsg((err as Error).message); }
          }}
        >
          <label htmlFor="alert-email" className="sr-only">Email address</label>
          <input id="alert-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@institution.org"
            autoComplete="email" className="w-full sm:flex-1 h-10 min-w-0 rounded-md border bg-background px-3 text-sm placeholder:text-muted-foreground transition-colors duration-fast focus-visible:border-primary" />
          <input aria-hidden="true" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: "absolute", left: "-10000px" }} />
          <Button type="submit" disabled={state === "busy"} className="gap-2 bg-foreground text-background border-foreground hover:bg-foreground/90">{state === "busy" && <Loader2 className="h-4 w-4 animate-spin" />} Subscribe</Button>
          {state === "error" && <p className="text-xs text-destructive sm:basis-full">{msg}</p>}
        </form>
      )}
    </div>
  );
}
