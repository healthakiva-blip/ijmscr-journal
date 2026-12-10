import { useState } from "react";
import Layout from "@/components/Layout";
import { PageHero } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { applyToBoard } from "@/lib/api";
import { SPECIALTIES } from "@/lib/content";
import editors from "../../../content/editors.json";
import { Mail, UserRound, Loader2, CheckCircle2, ShieldCheck } from "lucide-react";

interface Editor {
  name: string; degrees?: string; role: string; section?: string; institution: string;
  city?: string; country: string; email?: string; orcid?: string; photo?: string;
}

const ROLE_ORDER = ["Editor-in-Chief", "Deputy Editor", "Associate Editor", "Section Editor", "Statistical Editor", "Editorial Board Member", "Advisory Board"];

function EditorCard({ e }: { e: Editor }) {
  return (
    <div className="rounded-xl border p-5 flex gap-4">
      {e.photo ? (
        <img src={e.photo} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-16 w-16 rounded-full object-cover border" />
      ) : (
        <div className="h-16 w-16 rounded-full bg-muted grid place-items-center shrink-0"><UserRound className="h-7 w-7 text-muted-foreground" /></div>
      )}
      <div className="min-w-0">
        <div className="pm-eyebrow text-primary">{e.role}{e.section && e.section !== "All sections" ? ` · ${e.section}` : ""}</div>
        <h3 className="font-serif text-lg font-semibold">{e.name}</h3>
        {e.degrees && <p className="text-sm text-muted-foreground">{e.degrees}</p>}
        <p className="text-sm text-muted-foreground">{[e.institution, e.city, e.country].filter(Boolean).join(", ")}</p>
        <div className="flex gap-3 mt-1.5 text-xs">
          {e.orcid && <a className="text-primary hover:underline" href={`https://orcid.org/${e.orcid}`} target="_blank" rel="noopener noreferrer">ORCID {e.orcid}</a>}
          {e.email && <a className="text-primary hover:underline inline-flex items-center gap-1 py-1" href={`mailto:${e.email}`}><Mail className="h-3 w-3" aria-hidden="true" />{e.email}</a>}
        </div>
      </div>
    </div>
  );
}

function ApplyForm() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const onSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setBusy(true);
    try {
      await applyToBoard(Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>);
      setDone(true);
    } catch (err) {
      toast({ title: "Could not send application", description: (err as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  if (done) {
    return <div className="rounded-2xl border p-8 text-center"><CheckCircle2 className="h-8 w-8 text-muted-foreground mx-auto mb-3" /><h3 className="font-serif text-xl font-semibold">Application received</h3><p className="text-sm text-muted-foreground mt-1">The editorial office will verify your details and reply by email.</p></div>;
  }
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border p-6 grid sm:grid-cols-2 gap-4">
      <div><Label htmlFor="ap-name">Full name *</Label><Input id="ap-name" name="name" required className="mt-1" /></div>
      <div><Label htmlFor="ap-email">Institutional email *</Label><Input id="ap-email" name="email" type="email" required className="mt-1" /></div>
      <div><Label htmlFor="ap-deg">Highest degree(s) *</Label><Input id="ap-deg" name="degrees" required placeholder="MD, MS, DNB, PhD…" className="mt-1" /></div>
      <div><Label htmlFor="ap-orcid">ORCID iD *</Label><Input id="ap-orcid" name="orcid" required pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]" placeholder="0000-0002-1825-0097" className="mt-1 pm-mono" /></div>
      <div><Label htmlFor="ap-inst">Institution *</Label><Input id="ap-inst" name="institution" required className="mt-1" /></div>
      <div><Label htmlFor="ap-country">Country *</Label><Input id="ap-country" name="country" required className="mt-1" /></div>
      <div>
        <Label htmlFor="ap-role">Applying as *</Label>
        <select id="ap-role" name="role" required className="mt-1 w-full h-10 rounded-md border bg-background px-3 text-sm">
          <option value="Reviewer">Peer reviewer</option>
          <option value="Section Editor">Section editor</option>
          <option value="Statistical Editor">Statistical editor</option>
          <option value="Editorial Board Member">Editorial board member</option>
        </select>
      </div>
      <div>
        <Label htmlFor="ap-spec">Specialty *</Label>
        <select id="ap-spec" name="specialty" required className="mt-1 w-full h-10 rounded-md border bg-background px-3 text-sm">
          {SPECIALTIES.map((s) => <option key={s.name}>{s.name}</option>)}
          <option>Other</option>
        </select>
      </div>
      <div className="sm:col-span-2"><Label htmlFor="ap-pubs">Indexed publications (PubMed/Scopus) — number and 2–3 links *</Label><Textarea id="ap-pubs" name="publications" required rows={3} className="mt-1" /></div>
      <div className="sm:col-span-2"><Label htmlFor="ap-msg">Review experience and areas of expertise</Label><Textarea id="ap-msg" name="message" rows={3} className="mt-1" /></div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="sm:col-span-2 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> We verify identity and publication record before inviting anyone to review.</p>
        <Button type="submit" disabled={busy} className="gap-2">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit application</Button>
      </div>
    </form>
  );
}

export default function EditorialBoard() {
  const list = (editors as Editor[]).slice().sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
  const roles = Array.from(new Set(list.map((e) => e.role)));
  return (
    <Layout>
      <PageHero eyebrow="About" title="Editorial board" lead="Editors are responsible for every decision the journal makes. Each is listed with their institution and ORCID iD." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {roles.map((r) => (
          <section key={r}>
            <h2 className="font-serif text-2xl font-semibold mb-5">{r}{list.filter((e) => e.role === r).length > 1 ? "s" : ""}</h2>
            <div className="grid md:grid-cols-2 gap-4">{list.filter((e) => e.role === r).map((e) => <EditorCard key={e.name} e={e} />)}</div>
          </section>
        ))}

        <section className="rounded-2xl border border-dashed p-8 pm-grid-light">
          <div className="pm-eyebrow text-primary mb-2">Founding board</div>
          <h2 className="font-serif text-2xl font-semibold mb-2">Section editors are being appointed</h2>
          <p className="text-muted-foreground max-w-3xl">
            We are building an international board with section editors for internal medicine, surgery and its subspecialties,
            obstetrics and gynaecology, paediatrics, global and public health, and statistics. New members are listed here once
            appointed.
          </p>
        </section>

        <section id="apply">
          <h2 className="font-serif text-2xl font-semibold mb-2">Join as an editor or reviewer</h2>
          <p className="text-muted-foreground mb-6 max-w-3xl">
            Requirements: a postgraduate qualification (MD, MS, DNB, PhD or equivalent), an ORCID iD, and at least two
            publications in PubMed- or Scopus-indexed journals. Reviewers receive a certificate and recognition on the annual reviewer list.
          </p>
          <ApplyForm />
        </section>
      </div>
    </Layout>
  );
}
