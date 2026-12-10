import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDown, ArrowUp, CheckCircle2, Circle, Download, Loader2, Plus, Trash2 } from "lucide-react";
import { JOURNAL } from "@shared/journal";
import {
  ANIMAL_ETHICS_BODIES, ARTICLE_TYPE_OPTIONS, CREDIT_ROLES, NO_ABSTRACT_TYPES, SPECIALTY_OPTIONS, STEPS, STRUCTURED_ABSTRACT_TYPES,
  STUDY_DESIGNS, TRIAL_REGISTRIES, abstractWords, emptyAuthor, fileSlots, guidelineFor, isResearch, keywordList,
  needsHumanEthics, needsPatientConsent, newId, type Draft, type Files, type Reviewer,
  TRANSLATION_LANGUAGES, TRANSLATION_METHODS, authorCountries, needsEquityStatement, words as countWords,
} from "./model";
import { Choice, Field, FileInput, Note, YES_NO } from "./fields";

export interface StepProps {
  d: Draft;
  set: (patch: Partial<Draft>) => void;
  files: Files;
  setFiles: (f: Files) => void;
  goTo: (step: number) => void;
}

const TYPE_HINTS: Record<string, string> = {
  original_research: "Primary study; up to 4,000 words, structured abstract",
  case_report: "One patient; up to 2,000 words, patient consent required",
  case_series: "Two or more patients; ethics approval and consent required",
  review_article: "Narrative review; up to 5,000 words",
  systematic_review: "PRISMA 2020; PROSPERO registration encouraged",
  meta_analysis: "PRISMA 2020 with quantitative synthesis",
  short_communication: "Brief primary study; up to 2,000 words",
  letter_to_editor: "Up to 800 words, no abstract",
  editorial: "By invitation of the editors",
};

function SelectField({ id, value, onChange, placeholder, options }: { id: string; value: string; onChange: (v: string) => void; placeholder: string; options: Array<{ value: string; label: string }> }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-label={placeholder}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// ── 1. Article type ─────────────────────────────────────────────────────────
export function StepStart({ d, set }: StepProps) {
  const guideline = guidelineFor(d.articleType, d.studyDesign);
  const required = d.articleType ? fileSlots(d).filter((s) => s.required) : [];
  return (
    <div className="space-y-6">
      <Choice name="articleType" legend="Article type" columns={3} value={d.articleType} onChange={(v) => set({ articleType: v, studyDesign: "" })}
        options={ARTICLE_TYPE_OPTIONS.map((t) => ({ ...t, hint: TYPE_HINTS[t.value] }))} />
      <Note tone="warn">The article type cannot be changed after you submit. Choose the type that matches the manuscript.</Note>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Specialty" required htmlFor="specialty">
          <SelectField id="specialty" value={d.specialty} onChange={(v) => set({ specialty: v })} placeholder="Choose a specialty" options={SPECIALTY_OPTIONS.map((s) => ({ value: s, label: s }))} />
        </Field>
        {(d.articleType === "original_research" || d.articleType === "short_communication") && (
          <Field label="Study design" required htmlFor="design" help={guideline ? `Report it using the ${guideline} guideline and upload the checklist.` : undefined}>
            <SelectField id="design" value={d.studyDesign} onChange={(v) => set({ studyDesign: v })} placeholder="Choose the design" options={STUDY_DESIGNS} />
          </Field>
        )}
      </div>
      {required.length > 0 && (
        <div className="rounded-lg border p-4">
          <h3 className="font-semibold text-sm mb-2">Have these ready before you continue</h3>
          <ul className="text-sm space-y-1 list-disc pl-5">
            {required.map((s) => <li key={s.role}>{s.label}</li>)}
            {d.articleType !== "letter_to_editor" && d.articleType !== "editorial" && <li>Names, affiliations, emails and ORCID iDs of every author</li>}
            {isResearch(d) && <li>Ethics approval details, if the study involved people or animals</li>}
          </ul>
          <p className="text-xs text-muted-foreground mt-3">Your answers are saved in this browser as you go, so you can leave and come back. Files must be attached again.</p>
        </div>
      )}
    </div>
  );
}

// ── 2. Title & abstract ─────────────────────────────────────────────────────
function Counted({ id, label, value, onChange, rows = 3, required = true }: { id: string; label: string; value: string; onChange: (v: string) => void; rows?: number; required?: boolean }) {
  const n = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <Field label={label} required={required} htmlFor={id} help={`${n} words`}>
      <Textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function StepManuscript({ d, set }: StepProps) {
  const structured = STRUCTURED_ABSTRACT_TYPES.includes(d.articleType);
  const limit = d.articleType === "case_report" ? 150 : 300;
  const words = abstractWords(d);
  return (
    <div className="space-y-5">
      <Field label="Full title" required htmlFor="title" help="Sentence case, no abbreviations. Include the study design for original research.">
        <Textarea id="title" rows={2} value={d.title} onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Running title" htmlFor="running" help={`${d.runningTitle.length}/60 characters`}>
          <Input id="running" value={d.runningTitle} maxLength={60} onChange={(e) => set({ runningTitle: e.target.value })} />
        </Field>
        <Field label="Keywords" required htmlFor="keywords" help={`3 to 8, separated by semicolons; MeSH terms preferred. ${keywordList(d).length} entered.`}>
          <Input id="keywords" value={d.keywords} onChange={(e) => set({ keywords: e.target.value })} placeholder="appendicitis; laparoscopy; children" />
        </Field>
      </div>
      {!NO_ABSTRACT_TYPES.includes(d.articleType) && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-semibold">Abstract{structured ? " (structured)" : ""}</h3>
            <span className={`text-sm ${words > limit ? "text-destructive font-medium" : "text-muted-foreground"}`}>{words} / {limit} words</span>
          </div>
          {structured ? (
            <>
              <Counted id="ab-bg" label="Background" value={d.abstractBackground} onChange={(v) => set({ abstractBackground: v })} />
              <Counted id="ab-m" label="Methods" value={d.abstractMethods} onChange={(v) => set({ abstractMethods: v })} />
              <Counted id="ab-r" label="Results" value={d.abstractResults} onChange={(v) => set({ abstractResults: v })} rows={4} />
              <Counted id="ab-c" label="Conclusion" value={d.abstractConclusion} onChange={(v) => set({ abstractConclusion: v })} />
            </>
          ) : (
            <Counted id="ab" label="Abstract" value={d.abstractText} onChange={(v) => set({ abstractText: v })} rows={6} />
          )}
        </div>
      )}
      {!NO_ABSTRACT_TYPES.includes(d.articleType) && (
        <section className="space-y-4 rounded-xl border p-4 sm:p-5 bg-primary/[0.03]" aria-labelledby="kp-h">
          <div>
            <h3 id="kp-h" className="font-semibold">Key Points{isResearch(d) ? "" : " (optional)"}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              One or two sentences each. They appear in a box above your article and on its visual abstract, which is built
              from these words only, so write them exactly as you want them read.
            </p>
          </div>
          <Counted id="kp-q" label="Question: what did the study ask?" value={d.kpQuestion} onChange={(v) => set({ kpQuestion: v })} rows={2} required={isResearch(d)} />
          <Counted id="kp-f" label="Findings: the main result, with its key number" value={d.kpFindings} onChange={(v) => set({ kpFindings: v })} rows={2} required={isResearch(d)} />
          <Counted id="kp-m" label="Meaning: what it means for patients or practice" value={d.kpMeaning} onChange={(v) => set({ kpMeaning: v })} rows={2} required={isResearch(d)} />
          <Field label="Plain-language summary" required={isResearch(d)} htmlFor="pls"
            help={`${countWords(d.plainSummary)} words (60 to 150). For patients and the public: everyday words, no abbreviations.`}>
            <Textarea id="pls" rows={4} value={d.plainSummary} onChange={(e) => set({ plainSummary: e.target.value })} />
          </Field>
        </section>
      )}
      {!NO_ABSTRACT_TYPES.includes(d.articleType) && (
        <details className="rounded-xl border p-4 sm:p-5 group" open={!!(d.translationLang || d.translationText)}>
          <summary className="cursor-pointer font-semibold">Abstract in another language (optional)</summary>
          <p className="text-sm text-muted-foreground mt-2 mb-4">
            Add your abstract in the language of the place where the research was done, or of your readers. It is published beside
            the English abstract with an honest label saying how it was translated.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Language" htmlFor="tr-lang">
              <SelectField id="tr-lang" value={d.translationLang} onChange={(v) => set({ translationLang: v })} placeholder="Choose a language" options={TRANSLATION_LANGUAGES} />
            </Field>
            <Field label="How it was translated" htmlFor="tr-method">
              <SelectField id="tr-method" value={d.translationMethod} onChange={(v) => set({ translationMethod: v as Draft["translationMethod"] })} placeholder="Choose one" options={TRANSLATION_METHODS as Array<{ value: string; label: string }>} />
            </Field>
          </div>
          <div className="mt-4 space-y-4">
            <Field label="Translator or reviewer (optional)" htmlFor="tr-who"><Input id="tr-who" value={d.translator} onChange={(e) => set({ translator: e.target.value })} /></Field>
            <Field label="Translated abstract" htmlFor="tr-text" help="Include the translated title on the first line if you have one.">
              <Textarea id="tr-text" rows={6} value={d.translationText} onChange={(e) => set({ translationText: e.target.value })}
                lang={d.translationLang || undefined} dir={["ar", "ur"].includes(d.translationLang) ? "rtl" : "auto"} />
            </Field>
          </div>
        </details>
      )}
      <div className="grid grid-cols-3 gap-4">
        <Field label="Main text words" htmlFor="wc"><Input id="wc" inputMode="numeric" value={d.mainTextWords} onChange={(e) => set({ mainTextWords: e.target.value.replace(/\D/g, "") })} /></Field>
        <Field label="Figures" htmlFor="figs"><Input id="figs" inputMode="numeric" value={d.figures} onChange={(e) => set({ figures: e.target.value.replace(/\D/g, "") })} /></Field>
        <Field label="Tables" htmlFor="tabs"><Input id="tabs" inputMode="numeric" value={d.tables} onChange={(e) => set({ tables: e.target.value.replace(/\D/g, "") })} /></Field>
      </div>
    </div>
  );
}

// ── 3. Authors ──────────────────────────────────────────────────────────────
export function StepAuthors({ d, set }: StepProps) {
  const update = (i: number, patch: Partial<Draft["authors"][number]>) =>
    set({ authors: d.authors.map((a, j) => (j === i ? { ...a, ...patch } : patch.corresponding ? { ...a, corresponding: false } : a)) });
  const move = (i: number, by: number) => {
    const list = [...d.authors];
    const [a] = list.splice(i, 1);
    list.splice(i + by, 0, a);
    set({ authors: list });
  };
  return (
    <div className="space-y-5">
      <Note tone="warn">List every author now, in the order they should appear. Authors cannot be added after submission, and every author listed receives a copy of the confirmation email.</Note>
      {d.authors.map((a, i) => (
        <fieldset key={a.id} className="rounded-lg border p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <legend className="font-semibold">Author {i + 1}{a.corresponding ? " · corresponding" : ""}</legend>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move author ${i + 1} up`}><ArrowUp className="h-4 w-4" /></Button>
              <Button type="button" variant="ghost" size="icon" disabled={i === d.authors.length - 1} onClick={() => move(i, 1)} aria-label={`Move author ${i + 1} down`}><ArrowDown className="h-4 w-4" /></Button>
              <Button type="button" variant="ghost" size="icon" disabled={d.authors.length === 1} onClick={() => set({ authors: d.authors.filter((_, j) => j !== i) })} aria-label={`Remove author ${i + 1}`}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full name" required htmlFor={`n-${a.id}`}><Input id={`n-${a.id}`} value={a.name} onChange={(e) => update(i, { name: e.target.value })} autoComplete="name" /></Field>
            <Field label="Degrees" htmlFor={`dg-${a.id}`}><Input id={`dg-${a.id}`} value={a.degrees} onChange={(e) => update(i, { degrees: e.target.value })} placeholder="MBBS, MD" /></Field>
            <Field label="Department" htmlFor={`dp-${a.id}`}><Input id={`dp-${a.id}`} value={a.department} onChange={(e) => update(i, { department: e.target.value })} /></Field>
            <Field label="Institution" required htmlFor={`in-${a.id}`}><Input id={`in-${a.id}`} value={a.institution} onChange={(e) => update(i, { institution: e.target.value })} /></Field>
            <Field label="City" htmlFor={`ct-${a.id}`}><Input id={`ct-${a.id}`} value={a.city} onChange={(e) => update(i, { city: e.target.value })} /></Field>
            <Field label="Country" required htmlFor={`co-${a.id}`}><Input id={`co-${a.id}`} value={a.country} onChange={(e) => update(i, { country: e.target.value })} autoComplete="country-name" /></Field>
            <Field label="Email" required htmlFor={`em-${a.id}`} help="Institutional email preferred."><Input id={`em-${a.id}`} type="email" value={a.email} onChange={(e) => update(i, { email: e.target.value.trim() })} /></Field>
            <Field label="ORCID iD" htmlFor={`or-${a.id}`} help={<>Free at <a className="text-primary underline" href="https://orcid.org/register" target="_blank" rel="noreferrer">orcid.org</a>.</>}>
              <Input id={`or-${a.id}`} value={a.orcid} onChange={(e) => update(i, { orcid: e.target.value.replace(/^https?:\/\/orcid\.org\//, "").trim() })} placeholder="0000-0002-1825-0097" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="corresponding" checked={a.corresponding} onChange={() => update(i, { corresponding: true })} className="accent-[hsl(var(--primary))]" />
            Corresponding author
          </label>
          {a.corresponding && (
            <Field label="Phone (with country code)" htmlFor="phone" help="Used only by the editorial office.">
              <Input id="phone" type="tel" value={d.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+91 98xxxxxxx" autoComplete="tel" />
            </Field>
          )}
          <fieldset>
            <legend className="text-sm font-medium mb-2">Contributions (CRediT)<span className="text-destructive" aria-hidden="true"> *</span></legend>
            <div className="flex flex-wrap gap-2">
              {CREDIT_ROLES.map((r) => {
                const on = a.credit.includes(r);
                return (
                  <label key={r} className={`text-xs rounded-full border px-3 py-1.5 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${on ? "border-primary bg-primary/10 text-foreground" : "text-muted-foreground"}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => update(i, { credit: on ? a.credit.filter((x) => x !== r) : [...a.credit, r] })} />
                    {r}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </fieldset>
      ))}
      <Button type="button" variant="outline" className="gap-2" onClick={() => set({ authors: [...d.authors, emptyAuthor(false)] })}><Plus className="h-4 w-4" /> Add author</Button>
      {needsEquityStatement(d) && (
        <section className="rounded-xl border border-violet-300/60 dark:border-violet-800/70 bg-violet-50/50 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3" aria-labelledby="eq-h">
          <h3 id="eq-h" className="font-semibold">Authorship equity statement</h3>
          <p className="text-sm text-muted-foreground">
            Your authors are based in {authorCountries(d).length} countries. Following the consensus on equitable authorship in
            global health research, tell readers how the partnership was fair. It is published with the article.
          </p>
          <ul className="text-sm list-disc pl-5 space-y-1 text-foreground/85">
            <li>Who led the study, and were researchers from the country where it was done involved from design onwards?</li>
            <li>Who holds the data, and who will benefit from the results locally?</li>
            <li>How were authorship positions (first, last, corresponding) decided?</li>
          </ul>
          <Field label="Statement" required htmlFor="equity" help={`${countWords(d.equityStatement)} words (at least 30).`}>
            <Textarea id="equity" rows={5} value={d.equityStatement} onChange={(e) => set({ equityStatement: e.target.value })} />
          </Field>
        </section>
      )}
    </div>
  );
}

// ── 4. Ethics & consent ─────────────────────────────────────────────────────
export function StepEthics({ d, set }: StepProps) {
  const body = ANIMAL_ETHICS_BODIES.find((b) => b.country === d.animalCountry);
  return (
    <div className="space-y-6">
      <Choice name="humans" legend="Does the work involve human participants, their identifiable data, samples or tissue?" value={d.humans} onChange={(v) => set({ humans: v })} options={YES_NO} />
      {needsHumanEthics(d) && (
        <div className="space-y-4 rounded-lg border p-4">
          <Note>Approval from an Institutional Ethics Committee (IEC) or Institutional Review Board (IRB) is mandatory for research on people, including retrospective record reviews. Upload the approval or formal exemption letter in the Files step. Studies in India must follow the ICMR National Ethical Guidelines (2017); all studies must follow the Declaration of Helsinki.</Note>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Ethics committee name" required htmlFor="iec"><Input id="iec" value={d.committee} onChange={(e) => set({ committee: e.target.value })} placeholder="Institutional Ethics Committee, …" /></Field>
            <Field label="Approval or exemption no." required htmlFor="iecno"><Input id="iecno" value={d.approvalNumber} onChange={(e) => set({ approvalNumber: e.target.value })} /></Field>
            <Field label="Date of approval" required htmlFor="iecdate"><Input id="iecdate" type="date" value={d.approvalDate} onChange={(e) => set({ approvalDate: e.target.value })} /></Field>
          </div>
          <Choice name="consent" legend="Informed consent" columns={1} value={d.consent} onChange={(v) => set({ consent: v })} options={[
            { value: "written", label: "Written informed consent was obtained from all participants (or guardians)" },
            { value: "waived", label: "The ethics committee waived consent", hint: "For example, anonymised retrospective records" },
            { value: "not_applicable", label: "Not applicable", hint: "For example, publicly available anonymised data" },
          ]} />
          {d.consent === "waived" && (
            <Field label="Reason the committee gave for the waiver" required htmlFor="waivernote"><Input id="waivernote" value={d.consentNote} onChange={(e) => set({ consentNote: e.target.value })} /></Field>
          )}
        </div>
      )}
      {needsPatientConsent(d) && (
        <Note>Case reports and case series need signed consent for publication from each patient (or a parent or guardian), uploaded in the Files step. It stays confidential. If consent is impossible, explain why in the cover letter; the editors decide case by case.</Note>
      )}
      <Choice name="animals" legend="Does the work involve live animals?" value={d.animals} onChange={(v) => set({ animals: v })} options={YES_NO} />
      {d.animals === "yes" && (
        <div className="space-y-4 rounded-lg border p-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Country where the animal work was done" required htmlFor="acountry">
              <SelectField id="acountry" value={d.animalCountry} onChange={(v) => set({ animalCountry: v })} placeholder="Choose the country" options={ANIMAL_ETHICS_BODIES.map((b) => ({ value: b.country, label: b.country }))} />
            </Field>
            <Field label="Animal ethics approval no." required htmlFor="aapp"><Input id="aapp" value={d.animalApproval} onChange={(e) => set({ animalApproval: e.target.value })} /></Field>
          </div>
          {body && <Note>Required clearance: <strong>{body.body}</strong>. Upload the clearance letter in the Files step and report the study using the ARRIVE 2.0 guidelines.</Note>}
        </div>
      )}
      {isResearch(d) && (
        <>
          <Choice name="trial" legend="Is this a clinical trial (participants prospectively assigned to an intervention)?" value={d.isTrial} onChange={(v) => set({ isTrial: v })} options={YES_NO} />
          {d.isTrial === "yes" && (
            <div className="space-y-3">
              <Note>Following ICMJE, trials must be registered in a public registry; trials in India must be registered with CTRI before the first participant is enrolled.</Note>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Registry" required htmlFor="reg">
                  <SelectField id="reg" value={d.trialRegistry} onChange={(v) => set({ trialRegistry: v })} placeholder="Choose the registry" options={TRIAL_REGISTRIES.map((r) => ({ value: r, label: r }))} />
                </Field>
                <Field label="Registration number" required htmlFor="regno"><Input id="regno" value={d.trialNumber} onChange={(e) => set({ trialNumber: e.target.value })} placeholder="CTRI/2026/01/012345" /></Field>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── 5. Declarations ─────────────────────────────────────────────────────────
export function StepDeclarations({ d, set }: StepProps) {
  return (
    <div className="space-y-5">
      <Field label="Funding" required htmlFor="funding" help='Funder names and grant numbers, or "None".'>
        <Textarea id="funding" rows={2} value={d.funding} onChange={(e) => set({ funding: e.target.value })} />
      </Field>
      <Field label="Competing interests" required htmlFor="coi" help='Financial and non-financial, for every author (ICMJE form), or "None declared".'>
        <Textarea id="coi" rows={2} value={d.competingInterests} onChange={(e) => set({ competingInterests: e.target.value })} />
      </Field>
      {isResearch(d) && (
        <Field label="Data availability" required htmlFor="data" help="Where the data can be found, or how readers can request them.">
          <Textarea id="data" rows={2} value={d.dataAvailability} onChange={(e) => set({ dataAvailability: e.target.value })} />
        </Field>
      )}
      <Choice name="ai" legend="Were AI tools (such as ChatGPT or Claude) used to write, edit or analyse?" value={d.aiUse} onChange={(v) => set({ aiUse: v })} options={YES_NO} />
      {d.aiUse === "yes" && (
        <Field label="Which tool, and what it did" required htmlFor="aidesc" help="AI tools cannot be authors. Authors remain responsible for all content.">
          <Textarea id="aidesc" rows={2} value={d.aiDescription} onChange={(e) => set({ aiDescription: e.target.value })} />
        </Field>
      )}
      <Field label="Preprint or prior presentation" htmlFor="preprint" help="Preprint DOI or conference name and date, if any.">
        <Input id="preprint" value={d.preprint} onChange={(e) => set({ preprint: e.target.value })} />
      </Field>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={d.authorServices} onCheckedChange={(v) => set({ authorServices: v === true })} className="mt-0.5" aria-label="Used publisher author services" />
        <span>We used writing or editing services offered by the publisher's group. (This is recorded for transparency and never affects the editorial decision.)</span>
      </label>
      <Field label="Cover letter to the editor" htmlFor="cover" help="Optional. Why the work matters and why it suits the journal.">
        <Textarea id="cover" rows={5} value={d.coverLetter} onChange={(e) => set({ coverLetter: e.target.value })} />
      </Field>
    </div>
  );
}

// ── 6. Files & declaration letter ───────────────────────────────────────────
export function StepFiles({ d, files, setFiles }: StepProps) {
  const [busy, setBusy] = useState(false);
  const ready = d.title.trim().length >= 15 && d.authors.every((a) => a.name.trim());
  const download = async () => {
    setBusy(true);
    try {
      const { buildDeclarationPdf } = await import("./letter");
      const blob = await buildDeclarationPdf(d);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Project-Medicine-authors-declaration.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-5">
      <div className="rounded-lg border bg-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-prose">
          <h3 className="font-semibold">Authors' declaration and request for consideration</h3>
          <p className="text-sm text-muted-foreground mt-1">
            A one-page letter pre-filled with your title and {d.authors.length === 1 ? "the author" : `all ${d.authors.length} authors`}, with a signature line for each.
            Print it, collect every author's signature, scan it and upload it below.
          </p>
        </div>
        <Button type="button" onClick={download} disabled={!ready || busy} className="gap-2">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />} Download letter (PDF)
        </Button>
        {!ready && <p className="text-xs text-muted-foreground w-full">Complete the title and every author's name first.</p>}
      </div>
      {fileSlots(d).map((slot) => (
        <FileInput key={slot.role} slot={slot} files={files[slot.role] ?? []} onChange={(f) => setFiles({ ...files, [slot.role]: f })} />
      ))}
      <p className="text-xs text-muted-foreground">Each file up to 10 MB; all files together up to 25 MB. Email larger supplementary files to {JOURNAL.editorialEmail} after submitting.</p>
    </div>
  );
}

// ── 7. Reviewers & fees ─────────────────────────────────────────────────────
function ReviewerList({ d, set, type, max }: { d: Draft; set: StepProps["set"]; type: Reviewer["type"]; max: number }) {
  const list = d.reviewers.filter((r) => r.type === type);
  const update = (id: string, patch: Partial<Reviewer>) => set({ reviewers: d.reviewers.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  return (
    <div className="space-y-3">
      {list.map((r, i) => (
        <div key={r.id} className="rounded-lg border p-4 grid sm:grid-cols-2 gap-3">
          <Field label={`${type} reviewer ${i + 1}: name`} required htmlFor={`rn-${r.id}`}><Input id={`rn-${r.id}`} value={r.name} onChange={(e) => update(r.id, { name: e.target.value })} /></Field>
          <Field label="Email" required htmlFor={`re-${r.id}`}><Input id={`re-${r.id}`} type="email" value={r.email} onChange={(e) => update(r.id, { email: e.target.value.trim() })} /></Field>
          <Field label="Institution" htmlFor={`ri-${r.id}`}><Input id={`ri-${r.id}`} value={r.institution} onChange={(e) => update(r.id, { institution: e.target.value })} /></Field>
          <Field label={type === "Opposed" ? "Reason" : "Expertise"} htmlFor={`rr-${r.id}`}><Input id={`rr-${r.id}`} value={r.reason} onChange={(e) => update(r.id, { reason: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={() => set({ reviewers: d.reviewers.filter((x) => x.id !== r.id) })}><Trash2 className="h-4 w-4" aria-hidden="true" /> Remove</Button>
          </div>
        </div>
      ))}
      {list.length < max && (
        <Button type="button" variant="outline" size="sm" className="gap-2"
          onClick={() => set({ reviewers: [...d.reviewers, { id: newId(), type, name: "", email: "", institution: "", country: "", reason: "" }] })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add {type.toLowerCase()} reviewer
        </Button>
      )}
    </div>
  );
}

export function StepReviewers({ d, set }: StepProps) {
  const f = JOURNAL.fees;
  return (
    <div className="space-y-7">
      <section className="space-y-3">
        <h3 className="font-semibold">Suggested reviewers (optional, up to 5)</h3>
        <p className="text-sm text-muted-foreground">Independent experts from other institutions who have not co-authored with you in the last three years. The editors may or may not invite them.</p>
        <ReviewerList d={d} set={set} type="Suggested" max={5} />
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold">Reviewers to exclude (optional, up to 3)</h3>
        <ReviewerList d={d} set={set} type="Opposed" max={3} />
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold">Publication fee</h3>
        <p className="text-sm text-muted-foreground">
          Submission and peer review are free. If the article is accepted, the fee is US${f.standard.toLocaleString("en-US")}, or a flat US${f.partnerInstitution} for authors from partner institutions.
          Waivers and reductions follow the World Bank income classification of the authors' countries. <Link href="/fees" className="text-primary underline">Fees and waivers</Link>
        </p>
        <label className="flex items-start gap-3 text-sm">
          <Checkbox checked={d.feeAccepted} onCheckedChange={(v) => set({ feeAccepted: v === true })} className="mt-0.5" aria-label="Accept fee terms" />
          <span>I agree to pay the publication fee if the article is accepted.</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <Checkbox checked={d.waiver} onCheckedChange={(v) => set({ waiver: v === true })} className="mt-0.5" aria-label="Request a waiver" />
          <span>I request a waiver or reduction. (Seen only by the publisher's office, never by the handling editor or reviewers.)</span>
        </label>
        {d.waiver && (
          <Field label="Reason for the waiver request" required htmlFor="wreason" help="Country income group, funding situation, or other circumstances.">
            <Textarea id="wreason" rows={2} value={d.waiverReason} onChange={(e) => set({ waiverReason: e.target.value })} />
          </Field>
        )}
        <Field label="Partner institution (if any)" htmlFor="partner"><Input id="partner" value={d.partnerInstitution} onChange={(e) => set({ partnerInstitution: e.target.value })} /></Field>
      </section>
    </div>
  );
}

// ── 8. Review & submit ──────────────────────────────────────────────────────
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{value || "—"}</dd>
    </div>
  );
}

export function StepReview({ d, set, files, goTo }: StepProps) {
  const type = ARTICLE_TYPE_OPTIONS.find((t) => t.value === d.articleType)?.label ?? "";
  const section = (title: string, step: number, rows: Array<[string, string]>) => (
    <section className="rounded-lg border p-4">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-semibold">{title}</h3>
        <Button type="button" variant="ghost" size="sm" onClick={() => goTo(step)} aria-label={`Edit ${title}`}>Edit</Button>
      </div>
      <dl>{rows.map(([l, v]) => <Row key={l} label={l} value={v} />)}</dl>
    </section>
  );
  const agree = (key: "agreeOriginal" | "agreeAuthors" | "agreePolicies" | "agreeLicence" | "privacy", text: ReactNode) => (
    <label className="flex items-start gap-3 text-sm">
      <Checkbox checked={d[key]} onCheckedChange={(v) => set({ [key]: v === true } as Partial<Draft>)} className="mt-0.5" aria-label={String(key)} />
      <span>{text}</span>
    </label>
  );
  return (
    <div className="space-y-4">
      {section("Article", 0, [["Type", type], ["Specialty", d.specialty], ["Design", STUDY_DESIGNS.find((s) => s.value === d.studyDesign)?.label ?? ""], ["Reporting guideline", guidelineFor(d.articleType, d.studyDesign)]])}
      {section("Title & abstract", 1, [["Title", d.title], ["Keywords", keywordList(d).join("; ")], ["Abstract", `${abstractWords(d)} words`],
        ["Key Points", [d.kpQuestion, d.kpFindings, d.kpMeaning].filter(Boolean).length ? "Question, findings, meaning" : ""],
        ["Plain-language summary", d.plainSummary.trim() ? `${countWords(d.plainSummary)} words` : ""],
        ["Translated abstract", d.translationText.trim() ? TRANSLATION_LANGUAGES.find((l) => l.value === d.translationLang)?.label ?? d.translationLang : "None"]])}
      {needsEquityStatement(d) && section("Authorship equity", 2, [["Statement", `${countWords(d.equityStatement)} words`]])}
      {section("Authors", 2, d.authors.map((a, i) => [`${i + 1}${a.corresponding ? " (corr.)" : ""}`, `${a.name}, ${a.institution}, ${a.country}`]))}
      {section("Ethics", 3, [["Human participants", d.humans], ["Ethics approval", needsHumanEthics(d) ? `${d.committee}, ${d.approvalNumber}, ${d.approvalDate}` : "Not required"], ["Animals", d.animals === "yes" ? `${d.animalCountry}, ${d.animalApproval}` : d.animals], ["Trial registration", d.isTrial === "yes" ? `${d.trialRegistry} ${d.trialNumber}` : "Not a trial"]])}
      {section("Declarations", 4, [["Funding", d.funding], ["Competing interests", d.competingInterests], ["AI use", d.aiUse === "yes" ? d.aiDescription : "No"]])}
      <section className="rounded-lg border p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold">Files</h3>
          <Button type="button" variant="ghost" size="sm" onClick={() => goTo(5)} aria-label="Edit files">Edit</Button>
        </div>
        <ul className="space-y-1 text-sm">
          {fileSlots(d).map((s) => {
            const n = files[s.role]?.length ?? 0;
            return (
              <li key={s.role} className="flex items-center gap-2">
                {n ? <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" /> : <Circle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                <span>{s.label}{n > 1 ? ` (${n})` : ""}{!n && s.required ? " — missing" : ""}</span>
              </li>
            );
          })}
        </ul>
      </section>
      {section("Reviewers & fees", 6, [["Suggested", d.reviewers.filter((r) => r.type === "Suggested").map((r) => r.name).join("; ")], ["Excluded", d.reviewers.filter((r) => r.type === "Opposed").map((r) => r.name).join("; ")], ["Fee", d.waiver ? "Waiver requested" : d.feeAccepted ? "Accepted" : ""]])}
      <section className="rounded-lg border p-4 space-y-3">
        <h3 className="font-semibold">Confirmations</h3>
        {agree("agreeOriginal", "The manuscript is original and not under consideration elsewhere.")}
        {agree("agreeAuthors", "All authors have approved the submission and signed the uploaded declaration.")}
        {agree("agreePolicies", <>We have followed the <Link href="/ethics" className="text-primary underline">publication ethics</Link> and <Link href="/guidelines" className="text-primary underline">author guidelines</Link>, including the plagiarism policy.</>)}
        {agree("agreeLicence", `If accepted, the article will be published open access under ${JOURNAL.license.name}.`)}
        {agree("privacy", <>I agree to the processing of the personal data in this form as described in the <Link href="/privacy" className="text-primary underline">privacy policy</Link>.</>)}
      </section>
    </div>
  );
}

export const STEP_COMPONENTS = [StepStart, StepManuscript, StepAuthors, StepEthics, StepDeclarations, StepFiles, StepReviewers, StepReview];
export { STEPS };
