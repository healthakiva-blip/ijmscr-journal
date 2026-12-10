/*
 * The article page's summary layer, modelled on what the leading journals do:
 * - Key Points: question / findings / meaning (JAMA) and known / adds / implications (BMJ)
 * - Research in context (The Lancet)
 * - Plain-language summary for patients and the public
 * - Abstract in several languages, each labelled with how it was translated (Lancet / WAME)
 * - Visual abstract card (JAMA, NEJM), built from the same author-written fields
 * - Read aloud in the chosen language with the browser's own speech engine
 * Every word shown here comes from the article record. Nothing is generated.
 */
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "wouter";
import {
  HelpCircle, Microscope, Stethoscope, Lightbulb, ChevronDown, HeartHandshake, Languages, Volume2, Square,
  Download, Share2, Check, Users2, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import MediGlyph from "@/components/MediGlyph";
import {
  type ArticlePage, type AbstractTranslation, languageName, TRANSLATION_METHOD_LABEL, hasVisualAbstract,
  articleTypeLabel, publishedYear,
} from "@shared/articles";
import { JOURNAL } from "@shared/journal";

// ── Key Points ──────────────────────────────────────────────────────────────
export function KeyPointsBox({ article }: { article: ArticlePage }) {
  const kp = article.keyPoints;
  if (!kp) return null;
  const qfm = [
    { k: "Question", v: kp.question, icon: HelpCircle, hue: 205 },
    { k: "Findings", v: kp.findings, icon: Microscope, hue: 160 },
    { k: "Meaning", v: kp.meaning, icon: Stethoscope, hue: 265 },
  ].filter((x) => x.v);
  const lists = ([["What is already known", kp.known], ["What this study adds", kp.adds], ["Implications for practice", kp.implications]] as const)
    .filter(([, v]) => v?.length);
  if (!qfm.length && !lists.length) return null;
  return (
    <section aria-labelledby="kp-title" className="pm-spot rounded-2xl border bg-gradient-to-br from-primary/[0.06] to-transparent p-6 sm:p-7">
      <h2 id="kp-title" className="pm-eyebrow text-primary mb-5 flex items-center gap-2"><Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Key points</h2>
      {qfm.length > 0 && (
        <dl className="grid gap-5 sm:grid-cols-3">
          {qfm.map((x) => (
            <div key={x.k} className="flex flex-col gap-2">
              <dt className="flex items-center gap-2.5 font-semibold text-sm"><MediGlyph icon={x.icon} hue={x.hue} size="sm" /> {x.k}</dt>
              <dd className="text-[15px] leading-relaxed text-foreground/90">{x.v}</dd>
            </div>
          ))}
        </dl>
      )}
      {lists.length > 0 && (
        <div className={`grid sm:grid-cols-2 gap-6 ${qfm.length ? "mt-6 pt-6 border-t" : ""}`}>
          {lists.map(([h, v]) => (
            <div key={h}>
              <h3 className="text-sm font-semibold mb-2">{h}</h3>
              <ul className="space-y-1.5 text-sm list-disc pl-5">{v!.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ── Research in context ────────────────────────────────────────────────────
export function ResearchInContext({ article }: { article: ArticlePage }) {
  const r = article.researchInContext;
  if (!r || !(r.before || r.addedValue || r.implications)) return null;
  const parts = [["Evidence before this study", r.before], ["Added value of this study", r.addedValue], ["Implications of all the available evidence", r.implications]] as const;
  return (
    <details className="group rounded-2xl border bg-card open:shadow-sm" id="research-in-context">
      <summary className="cursor-pointer list-none flex items-center gap-3 p-5 sm:px-6 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <MediGlyph icon={Search} hue={35} size="sm" />
        <span className="flex-1">
          <span className="block font-semibold">Research in context</span>
          <span className="block text-sm text-muted-foreground">What was known, what this study adds, and what it means</span>
        </span>
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 sm:px-6 pb-6 grid gap-5 md:grid-cols-3">
        {parts.filter(([, v]) => v).map(([h, v]) => (
          <div key={h} className="border-l-2 border-primary/40 pl-4">
            <h3 className="text-sm font-semibold mb-1.5">{h}</h3>
            <p className="text-sm leading-relaxed text-foreground/85">{v}</p>
          </div>
        ))}
      </div>
    </details>
  );
}

// ── Read aloud (Web Speech API; nothing leaves the reader's device) ─────────
function useSpeech() {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  useEffect(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return;
    setSupported(true);
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener?.("voiceschanged", load);
    return () => { synth.removeEventListener?.("voiceschanged", load); synth.cancel(); };
  }, []);
  const voiceFor = (lang: string) => {
    const base = lang.split("-")[0].toLowerCase();
    return voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ?? voices.find((v) => v.lang.toLowerCase().startsWith(base));
  };
  const speak = (key: string, text: string, lang: string) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speakingKey === key) { setSpeakingKey(null); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = voiceFor(lang);
    if (v) u.voice = v;
    u.rate = 0.98;
    u.onend = u.onerror = () => setSpeakingKey((k) => (k === key ? null : k));
    setSpeakingKey(key);
    synth.speak(u);
  };
  return { supported, hasVoice: (lang: string) => (voices.length ? !!voiceFor(lang) : lang.startsWith("en")), speak, speakingKey };
}

function ListenButton({ id, text, lang, speech, label = "Listen" }: {
  id: string; text: string; lang: string; speech: ReturnType<typeof useSpeech>; label?: string;
}) {
  if (!speech.supported) return null;
  const on = speech.speakingKey === id;
  const ok = speech.hasVoice(lang);
  return (
    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs" disabled={!ok} aria-pressed={on}
      title={ok ? undefined : `This device has no ${languageName(lang).english} voice`}
      onClick={() => speech.speak(id, text, lang)}>
      {on ? <Square className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {on ? "Stop" : label}
      {on && <span className="pm-eq" aria-hidden="true"><i /><i /><i /></span>}
    </Button>
  );
}

// ── Plain-language summary ─────────────────────────────────────────────────
export function PlainSummary({ article }: { article: ArticlePage }) {
  const speech = useSpeech();
  if (!article.plainLanguageSummary) return null;
  return (
    <section aria-labelledby="pls-title" className="rounded-2xl border bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/60 p-6">
      <div className="flex items-center gap-3 mb-3">
        <MediGlyph icon={HeartHandshake} hue={150} size="sm" />
        <h2 id="pls-title" className="font-semibold flex-1">In plain words</h2>
        <ListenButton id="pls" text={article.plainLanguageSummary} lang="en" speech={speech} />
      </div>
      <p className="text-[15px] leading-relaxed text-foreground/90 max-w-[68ch]">{article.plainLanguageSummary}</p>
      <p className="mt-3 text-xs text-muted-foreground">Written by the authors for patients and the public. It is not medical advice.</p>
    </section>
  );
}

// ── Abstract with translations ─────────────────────────────────────────────
const HEADING = /^([\p{Lu}\p{Lo}][\p{L}\p{M} &/]{1,40})[:：]\s*([\s\S]*)$/u;
const splitAny = (text: string) =>
  text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((block) => {
    const m = block.match(HEADING);
    return m ? { heading: m[1], body: m[2] } : { heading: null as string | null, body: block };
  });

export function AbstractSection({ article }: { article: ArticlePage }) {
  const speech = useSpeech();
  const versions: Array<{ lang: string; title?: string; abstract: string; t?: AbstractTranslation }> = [
    { lang: "en", abstract: article.abstract },
    ...(article.translations ?? []).map((t) => ({ lang: t.lang, title: t.title, abstract: t.abstract, t })),
  ];
  const [active, setActive] = useState(0);
  const tabsId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: React.KeyboardEvent) => {
    const n = versions.length;
    const next = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };
  const v = versions[active];

  return (
    <section id="abstract" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <h2 className="font-serif text-[1.625rem] font-semibold">Abstract</h2>
        <ListenButton id={`abs-${v.lang}`} text={`${v.title ? `${v.title}. ` : ""}${v.abstract}`} lang={v.lang} speech={speech}
          label={v.lang === "en" ? "Listen" : `Listen in ${languageName(v.lang).english}`} />
      </div>
      {versions.length > 1 && (
        <div className="mb-4 flex items-center gap-2 flex-wrap">
          <Languages className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <div role="tablist" aria-label="Abstract language" className="inline-flex flex-wrap gap-1 rounded-full border bg-muted/40 p-1" onKeyDown={onKey}>
            {versions.map((x, i) => {
              const name = languageName(x.lang);
              return (
                <button key={x.lang} ref={(el) => { tabRefs.current[i] = el; }} type="button" role="tab" id={`${tabsId}-tab-${i}`}
                  aria-selected={i === active} aria-controls={`${tabsId}-panel-${i}`} tabIndex={i === active ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="rounded-full px-3 py-1 text-xs font-medium text-muted-foreground transition-colors aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <span lang={x.lang}>{name.native}</span>{name.native !== name.english && <span className="sr-only"> ({name.english})</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {versions.map((x, i) => {
        const name = languageName(x.lang);
        return (
          <div key={x.lang} role={versions.length > 1 ? "tabpanel" : undefined} id={`${tabsId}-panel-${i}`}
            aria-labelledby={versions.length > 1 ? `${tabsId}-tab-${i}` : undefined} hidden={i !== active}
            lang={x.lang} dir={name.dir ?? "auto"}>
            {x.title && <p className="font-serif text-lg font-semibold mb-3">{x.title}</p>}
            <div className="space-y-4 font-serif text-[1.0625rem] leading-[1.7] text-foreground/90 max-w-[68ch] rounded-lg bg-card border p-6" data-testid={i === 0 ? "abstract-body" : undefined}>
              {splitAny(x.abstract).map((s, j) => (
                <p key={j}>{s.heading && <span className="font-semibold text-foreground">{s.heading}: </span>}{s.body}</p>
              ))}
            </div>
            {x.t && (
              <p className="mt-2 text-xs text-muted-foreground" lang="en" dir="ltr">
                {TRANSLATION_METHOD_LABEL[x.t.method]}{x.t.translator ? ` · ${x.t.translator}` : ""}. The English abstract is the version of record.
              </p>
            )}
          </div>
        );
      })}
      <div className="mt-6 flex flex-wrap gap-2">
        {article.keywords.map((k) => (
          <Link key={k} href={`/articles?q=${encodeURIComponent(k)}`} className="text-xs rounded-full border px-3 py-1 hover:border-primary hover:text-primary">{k}</Link>
        ))}
      </div>
    </section>
  );
}

// ── Visual abstract ────────────────────────────────────────────────────────
export function VisualAbstract({ article }: { article: ArticlePage }) {
  const [shared, setShared] = useState(false);
  if (!hasVisualAbstract(article) || article.graphicalAbstract) return null;
  const kp = article.keyPoints!;
  const va = article.visualAbstract ?? {};
  const base = import.meta.env.VITE_PREVIEW === "1" ? "" : "/";
  const png = `${base}articles/${article.slug}/visual-abstract.png`;
  const who = ([["Design", article.studyDesign], ["Population", va.population], ["Setting", va.setting]] as const).filter(([, x]) => x);
  const share = async () => {
    const url = `${JOURNAL.siteUrl}/articles/${article.slug}/`;
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    try {
      if (nav.share) await nav.share({ title: article.title, text: kp.meaning, url });
      else { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 1800); }
    } catch { /* cancelled */ }
  };
  return (
    <figure aria-labelledby="va-title" className="pm-ink pm-grain relative overflow-hidden isolate rounded-2xl text-white p-6 sm:p-7 shadow-[0_30px_60px_-30px_rgb(0_0_0/.6)]">
      <div className="pm-mesh" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 id="va-title" className="pm-eyebrow text-sky-200">Visual abstract</h2>
        <span className="text-xs rounded-full border border-white/25 px-3 py-1 text-white/80">{articleTypeLabel(article.articleType)} · {article.specialty}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4" data-reveal>
          <div className="pm-eyebrow text-sky-200 mb-2">Question</div>
          <p className="text-[15px] leading-relaxed text-white/90">{kp.question}</p>
        </div>
        {who.length > 0 && (
          <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4" data-reveal>
            <div className="pm-eyebrow text-sky-200 mb-2 flex items-center gap-1.5"><Users2 className="h-3.5 w-3.5" aria-hidden="true" /> Who and how</div>
            <dl className="space-y-2">
              {who.map(([k, x]) => <div key={k}><dt className="text-xs text-white/60">{k}</dt><dd className="text-sm text-white/90">{x}</dd></div>)}
            </dl>
          </div>
        )}
        <div className={`rounded-xl border border-white/15 bg-white/[0.06] p-4 ${who.length ? "" : "md:col-span-2"}`} data-reveal>
          <div className="pm-eyebrow text-sky-200 mb-2">Findings</div>
          {va.results?.length ? (
            <ul className="space-y-3">
              {va.results.slice(0, 3).map((r) => (
                <li key={r.label}><span className="block font-serif text-2xl font-semibold text-sky-200 leading-tight">{r.value}</span><span className="block text-sm text-white/80">{r.label}</span></li>
              ))}
            </ul>
          ) : <p className="text-[15px] leading-relaxed text-white/90">{kp.findings}</p>}
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-sky-300/30 bg-gradient-to-r from-sky-400/25 to-[hsl(212_72%_32%/.5)] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
        <span className="pm-eyebrow text-sky-200 shrink-0">Meaning</span>
        <p className="font-semibold text-[15px]">{kp.meaning}</p>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/65">
        <span>{JOURNAL.abbreviation}. {publishedYear(article)};{article.volume}:{article.elocator} · Built from the authors' Key Points</span>
        <span className="flex gap-2">
          <a href={png} download={`${article.slug}-visual-abstract.png`}
            className="inline-flex items-center gap-1.5 rounded-md bg-white text-[hsl(222_42%_12%)] px-3 py-1.5 font-medium hover:bg-white/90 pm-shine">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download image
          </a>
          <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-md border border-white/30 px-3 py-1.5 hover:bg-white/10">
            {shared ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Share2 className="h-3.5 w-3.5" aria-hidden="true" />} {shared ? "Link copied" : "Share"}
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
