import { useState } from "react";
import Layout from "@/components/Layout";
import { PageHero } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkManuscriptStatus } from "@/lib/api";
import { Loader2, Search, CheckCircle2, CircleDashed } from "lucide-react";

const STAGES = ["Submitted", "Editorial screening", "Under review", "Revision requested", "Decision", "In production", "Published"];

export default function Track() {
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; status?: string; title?: string; updated?: string; message?: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      setResult(await checkManuscriptStatus(id.trim().toUpperCase(), email.trim()));
    } catch (err) {
      setResult({ ok: false, message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const stageIndex = result?.status ? STAGES.findIndex((s) => result.status!.toLowerCase().startsWith(s.toLowerCase().split(" ")[0])) : -1;

  return (
    <Layout>
      <PageHero eyebrow="For authors" title="Track your manuscript" lead="Enter your manuscript ID and the corresponding author's email address to see where your submission is." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12"><div className="max-w-3xl">
        <form onSubmit={submit} className="rounded-2xl border p-6 grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <div>
            <Label htmlFor="msid">Manuscript ID</Label>
            <Input id="msid" required placeholder="PM-YYYY-NNN" aria-describedby="msid-hint" autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={id} onChange={(e) => setId(e.target.value)} className="mt-1 pm-mono" />
            <p id="msid-hint" className="text-meta text-muted-foreground mt-1">In your confirmation email</p>
          </div>
          <div>
            <Label htmlFor="msemail">Corresponding author email</Label>
            <Input id="msemail" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
          </div>
          <Button type="submit" disabled={busy} className="gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Check
          </Button>
        </form>

        {result && (
          <div className="mt-8 rounded-2xl border p-6" {...(result.ok ? { role: "status", "aria-live": "polite" as const } : {})}>
            {result.ok ? (
              <>
                <div className="pm-eyebrow text-muted-foreground">{id.toUpperCase()}</div>
                <h2 className="font-serif text-xl font-semibold mt-1 mb-1">{result.title}</h2>
                <p className="text-sm text-muted-foreground mb-6">Current status: <strong className="text-foreground">{result.status}</strong>{result.updated && <> · updated {result.updated}</>}</p>
                <ol className="space-y-3">
                  {STAGES.map((s, i) => (
                    <li key={s} className="flex items-center gap-3 text-sm">
                      {i <= stageIndex ? <CheckCircle2 className="h-4 w-4 text-foreground" aria-hidden="true" /> : <CircleDashed className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                      <span className={i === stageIndex ? "font-semibold" : i < stageIndex ? "text-foreground" : "text-muted-foreground"} aria-current={i === stageIndex ? "step" : undefined}>{s}<span className="sr-only">{i < stageIndex ? " (done)" : i === stageIndex ? " (current)" : " (pending)"}</span></span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p role="alert" className="text-ui text-destructive">{result.message ?? "No manuscript matches that ID and email."}</p>
            )}
          </div>
        )}
        <p className="text-sm text-muted-foreground mt-8">
          Statuses are updated by the editorial office. For anything else, contact the editorial office quoting your manuscript ID.
        </p>
      </div></div>
    </Layout>
  );
}
