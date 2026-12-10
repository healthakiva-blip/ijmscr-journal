import Seam from "@/components/motion/Seam";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { encodeFiles, submitManuscript } from "@/lib/api";
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle, ClipboardList, FileSignature, Loader2, Paperclip, PenLine, RotateCcw, Send, ShieldCheck, UserCheck, Users } from "lucide-react";
import MediGlyph from "@/components/MediGlyph";
import Ecg from "@/components/vfx/Ecg";

const STEP_GLYPHS = [
  { icon: ClipboardList, hue: 205 }, { icon: PenLine, hue: 175 }, { icon: Users, hue: 265 }, { icon: ShieldCheck, hue: 150 },
  { icon: FileSignature, hue: 30 }, { icon: Paperclip, hue: 225 }, { icon: UserCheck, hue: 320 }, { icon: Send, hue: 195 },
];
import { INITIAL_DRAFT, STEPS, fileSlots, stepErrors, toSubmission, type Draft, type Files } from "./submit/model";
import { STEP_COMPONENTS } from "./submit/steps";

const DRAFT_KEY = "pm-submission-draft-v2";

function loadDraft(): { draft: Draft; step: number } | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return { draft: { ...INITIAL_DRAFT, ...saved.draft }, step: Number(saved.step) || 0 };
  } catch {
    return null;
  }
}

export default function Submit() {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [files, setFiles] = useState<Files>({});
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [restored, setRestored] = useState(false);
  const [manuscriptId, setManuscriptId] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);
  const stepListRef = useRef<HTMLOListElement>(null);

  // Restore a saved draft after mount (never during the server render)
  useEffect(() => {
    const saved = loadDraft();
    if (saved && saved.draft.title) {
      setDraft(saved.draft);
      setStep(saved.step);
      setVisited(saved.step);
      setRestored(true);
    }
  }, []);

  useEffect(() => {
    if (manuscriptId) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ draft, step })); } catch { /* storage unavailable */ }
  }, [draft, step, manuscriptId]);

  const set = (patch: Partial<Draft>) => { setDraft((d) => ({ ...d, ...patch })); setErrors([]); };

  const goTo = (n: number) => {
    setErrors([]);
    setStep(n);
    setVisited((v) => Math.max(v, n));
    // Bring the top of the form (not the page hero) into view, then move focus to the step heading
    const top = formTopRef.current;
    if (top && top.getBoundingClientRect().top < 0) {
      top.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 50);
  };

  // On phones the step list scrolls sideways: keep the current step in view
  useEffect(() => {
    const list = stepListRef.current;
    const cur = list?.querySelector<HTMLElement>('[aria-current="step"]')?.parentElement;
    if (!list || !cur || list.scrollWidth <= list.clientWidth) return;
    const left = cur.offsetLeft - list.offsetLeft - 16;
    list.scrollTo({ left: Math.max(0, left), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [step]);

  const next = () => {
    const e = stepErrors(step, draft, files);
    if (e.length) {
      setErrors(e);
      setTimeout(() => errorRef.current?.focus(), 30);
      return;
    }
    goTo(step + 1);
  };

  const submit = useMutation({
    mutationFn: async () => {
      const encoded = await encodeFiles(
        fileSlots(draft).flatMap((slot) => (files[slot.role] ?? []).map((file) => ({ role: slot.role, file }))),
      );
      return submitManuscript({ submission: JSON.stringify(toSubmission(draft)), files: JSON.stringify(encoded), website: honeypot });
    },
    onSuccess: (r) => {
      if (!r.manuscriptId) {
        toast({ title: "Submission failed", description: "No manuscript ID was returned. Please try again or email the editorial office.", variant: "destructive" });
        return;
      }
      setManuscriptId(r.manuscriptId);
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      window.scrollTo({ top: 0 });
    },
    onError: (err: Error) => toast({ title: "Submission failed", description: err.message, variant: "destructive" }),
  });

  const finish = () => {
    for (let i = 0; i < STEPS.length; i++) {
      const e = stepErrors(i, draft, files);
      if (e.length) {
        if (i !== step) goTo(i);
        setErrors(e);
        setTimeout(() => errorRef.current?.focus(), 60);
        return;
      }
    }
    submit.mutate();
  };

  const startOver = () => {
    setDraft(INITIAL_DRAFT);
    setFiles({});
    setRestored(false);
    setVisited(0);
    goTo(0);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };

  if (manuscriptId) {
    const corr = draft.authors.find((a) => a.corresponding);
    return (
      <Layout>
        <section className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
          <CheckCircle className="h-12 w-12 text-emerald-700 dark:text-emerald-400 mx-auto mb-5" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold">Manuscript submitted</h1>
          <p className="mt-4 text-muted-foreground">Your manuscript ID is</p>
          <p className="pm-mono text-2xl font-medium mt-1" data-testid="text-manuscript-id">{manuscriptId}</p>
          <p className="mt-5 text-muted-foreground">
            A confirmation has been emailed to {corr?.email}, with every co-author copied. The editorial office checks scope,
            ethics documents and formatting, usually within 7 days, before double-blind peer review.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Button asChild><Link href="/track">Track this manuscript</Link></Button>
            <Button variant="outline" onClick={() => { setManuscriptId(""); startOver(); }}>Submit another</Button>
          </div>
        </section>
      </Layout>
    );
  }

  const StepView = STEP_COMPONENTS[step];
  const last = step === STEPS.length - 1;

  return (
    <Layout>
      <section className="pm-ink pm-grain text-white overflow-hidden isolate">
        <div className="pm-mesh" aria-hidden="true" />
        <Ecg className="absolute bottom-0 left-0 w-full h-8 opacity-60 pointer-events-none" beats={12} />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <p className="pm-eyebrow text-sky-200 mb-2">Free to submit · Double-blind review</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">Submit a manuscript</h1>
          <p className="mt-3 text-white/75 max-w-2xl">
            Eight short steps. Your answers are saved in this browser as you go. Read the <Link href="/guidelines" className="text-sky-200 underline">author guidelines</Link> first.
          </p>
        </div>
      </section>
      <Seam from="inkBottom" to="page" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10" ref={formTopRef}>
        <nav aria-label="Submission steps" className="min-w-0 lg:sticky lg:top-24 self-start">
          <ol ref={stepListRef} className="pm-toc flex lg:flex-col gap-1 overflow-x-auto overscroll-x-contain snap-x pb-2 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:thin]">
            {STEPS.map((s, i) => {
              const done = i < step;
              const reachable = i <= visited;
              return (
                <li key={s.key} className="shrink-0 snap-start">
                  <button type="button" disabled={!reachable} onClick={() => goTo(i)} aria-current={i === step ? "step" : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-left transition-colors ${i === step ? "bg-primary/10 text-foreground font-medium" : reachable ? "text-muted-foreground hover:bg-muted" : "text-muted-foreground/60 cursor-not-allowed"}`}>
                    <span className={`grid place-items-center h-6 w-6 rounded-full border text-xs shrink-0 ${i === step ? "border-primary text-primary" : done ? "bg-primary border-primary text-primary-foreground" : ""}`} aria-hidden="true">
                      {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <span className="whitespace-nowrap">{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {restored && (
            <button type="button" onClick={startOver} className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Discard saved draft
            </button>
          )}
        </nav>

        <div className="min-w-0">
          {restored && step > 0 && (
            <p className="mb-5 text-sm rounded-lg bg-muted/60 px-4 py-2.5">Your saved draft was restored. Files are not saved, so attach them again in the Files step.</p>
          )}
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>Step {step + 1} of {STEPS.length}</span>
            <span className="h-1 flex-1 max-w-48 rounded-full bg-muted overflow-hidden" aria-hidden="true">
              <span className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-400 via-primary to-violet-500 transition-transform duration-slow" style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
            </span>
            <span aria-hidden="true" className="pm-mono text-xs tabular-nums">
              {Math.round(((step + 1) / STEPS.length) * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1 mb-6">
            <MediGlyph icon={STEP_GLYPHS[step].icon} hue={STEP_GLYPHS[step].hue} />
            <h2 ref={headingRef} tabIndex={-1} className="font-serif text-2xl font-semibold outline-none">{STEPS[step].label}</h2>
          </div>

          {errors.length > 0 && (
            <div ref={errorRef} tabIndex={-1} role="alert" className="mb-6 rounded-lg border border-destructive/50 bg-destructive/5 p-4 outline-none">
              <p className="font-medium text-sm flex items-center gap-2 text-destructive"><AlertCircle className="h-4 w-4" aria-hidden="true" /> Please fix the following before continuing</p>
              <ul className="mt-2 text-sm list-disc pl-6 space-y-0.5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}

          <StepView d={draft} set={set} files={files} setFiles={setFiles} goTo={goTo} />

          {/* Honeypot: hidden from people, tempting to bots */}
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
          </div>

          <div className="mt-10 pt-6 border-t flex items-center justify-between gap-3">
            <Button type="button" variant="outline" onClick={() => goTo(step - 1)} disabled={step === 0} className="gap-2">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
            </Button>
            {last ? (
              <Button type="button" onClick={finish} disabled={submit.isPending} className="gap-2" data-testid="button-submit-manuscript">
                {submit.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {submit.isPending ? "Uploading…" : "Submit manuscript"}
              </Button>
            ) : (
              <Button type="button" onClick={next} className="gap-2" data-testid="button-next">
                Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
