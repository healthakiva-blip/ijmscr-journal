import Seam from "@/components/motion/Seam";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ArticleCard from "@/components/ArticleCard";
import AlertsSignup from "@/components/AlertsSignup";
import { Button } from "@/components/ui/button";
import { ARTICLES, SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";
import CellField from "@/components/vfx/CellField";
import ImagingViewport from "@/components/vfx/ImagingViewport";
import Ecg from "@/components/vfx/Ecg";
import MediGlyph, { SPECIALTY_HUES } from "@/components/MediGlyph";
import GlobeScene from "@/components/vfx/GlobeScene";
import ImagingLab from "@/components/ImagingLab";
import SpecialtyRibbon from "@/components/art/SpecialtyRibbon";
import VolumeCover from "@/components/art/VolumeCover";
import Bojagi from "@/components/art/Bojagi";
import Count from "@/components/motion/Count";
import CopyEndpoint from "@/components/motion/CopyEndpoint";
import {
  Search, Send, ArrowRight, ScanSearch, Scale, BookOpenCheck, FileCode2, Fingerprint,
  Network, FileText, Globe2, CircleDashed, CheckCircle2, Users, MapPin, BadgePercent,
} from "lucide-react";

const PIPELINE = [
  { step: "01", label: "Submission", note: "Online form; a manuscript ID is issued at once", icon: Send, hue: 205 },
  { step: "02", label: "Editorial screening", note: "Scope, ethics, similarity check", icon: ScanSearch, hue: 175 },
  { step: "03", label: "Double-blind peer review", note: "Minimum two independent reviewers", icon: Users, hue: 265 },
  { step: "04", label: "Decision", note: "Accept · revise · reject, with reports", icon: Scale, hue: 35 },
  { step: "05", label: "Publication", note: "Full text and PDF, free to read from day one", icon: BookOpenCheck, hue: 150 },
];

const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;
const FACTS: Array<{ term: string; value: string; amount?: number; note?: string }> = [
  { term: "To submit", value: usd(JOURNAL.fees.submissionFee), amount: JOURNAL.fees.submissionFee },
  { term: "Publication fee", value: usd(JOURNAL.fees.standard), amount: JOURNAL.fees.standard, note: "Charged only after acceptance. Waivers by World Bank income group." },
  { term: "Partner institutions", value: usd(JOURNAL.fees.partnerInstitution), amount: JOURNAL.fees.partnerInstitution, note: "Flat fee for authors from partnered medical colleges." },
  { term: "Peer review", value: "Double-blind" },
  { term: "Licence", value: JOURNAL.license.name },
];

const DISCOVERY = [
  { icon: FileCode2, hue: 205, title: "Scholar-ready pages", body: "Every article has its own permanent URL, pre-rendered HTML and Highwire citation tags that Google Scholar reads directly." },
  { icon: Fingerprint, hue: 265, title: "Persistent identifiers", body: "Crossref DOIs for every article once registration is live, and ORCID iDs linked for every author who has one." },
  { icon: Network, hue: 160, title: "Open harvesting", body: "An OAI-PMH endpoint, sitemap, RSS feed and schema.org JSON-LD let BASE, OpenAlex and other aggregators pick up new work automatically." },
  { icon: FileText, hue: 30, title: "Full text, two formats", body: "Readable HTML abstracts plus a typeset PDF for each article, freely downloadable with no login or paywall." },
];

const MACHINE = [
  { label: "/oai", href: "/oai?verb=Identify", note: "OAI-PMH 2.0 (Dublin Core)" },
  { label: "/sitemap.xml", href: "/sitemap.xml", note: "Every article and page" },
  { label: "/feed.xml", href: "/feed.xml", note: "RSS feed of new articles" },
];

const ROADMAP: Array<{ name: string; status: "live" | "next" | "planned"; when: string }> = [
  { name: "Google Scholar", status: "next", when: "From the first published article" },
  { name: "Crossref DOIs", status: "next", when: "Membership application in preparation" },
  { name: "ISSN (online)", status: "next", when: "After the first articles are online" },
  { name: "OpenAlex · Dimensions · BASE", status: "planned", when: "Automatic once DOIs and OAI-PMH are live" },
  { name: "DOAJ", status: "planned", when: "After 10 published research articles" },
  { name: "PubMed Central", status: "planned", when: "Target: 2-year record and 25+ articles" },
  { name: "Scopus · Embase", status: "planned", when: "After a sustained publishing record" },
];

const STATUS_STYLE = {
  live: { label: "Live", cls: "text-emerald-600 dark:text-emerald-400", Icon: CheckCircle2 },
  next: { label: "Next", cls: "text-primary", Icon: CircleDashed },
  planned: { label: "Planned", cls: "text-muted-foreground", Icon: CircleDashed },
};

export default function Home() {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const featured = ARTICLES.filter((a) => a.featured).slice(0, 3);
  const latest = (ARTICLES.length > 3 ? ARTICLES.filter((a) => !featured.includes(a)) : ARTICLES).slice(0, 6);
  const currentVolume = ARTICLES.length ? Math.max(...ARTICLES.map((a) => a.volume)) : 1;
  const volumeCount = ARTICLES.filter((a) => a.volume === currentVolume).length;

  return (
    <Layout>
      {/* ── Hero: cinematic imaging scene ─────────────────── */}
      <section className="relative overflow-hidden pm-ink pm-grain text-white isolate">
        <CellField className="opacity-80 -z-10" />
        <div className="absolute inset-0 -z-10 pm-hero-glow" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10 lg:pt-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="pm-eyebrow text-sky-200 mb-5 inline-flex items-center gap-2 max-w-[18rem] sm:max-w-none [text-wrap:balance]">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_2px_hsl(195_90%_70%/.7)]" aria-hidden="true" />
              Open access · Double-blind peer review · All specialties
            </p>
            <h1 className="font-serif text-[2.6rem] sm:text-5xl lg:text-[3.9rem] font-semibold leading-[1.04] text-white" data-testid="text-hero-title">
              Clinical evidence from every bedside, <em className="pm-hero-em not-italic">open to the world.</em>
            </h1>
            <p className="mt-6 text-lg text-white/75 max-w-2xl leading-relaxed">
              {JOURNAL.title} publishes peer-reviewed research, case reports and reviews across medicine and surgery,
              with a global health lens. Every article is free to read, cite and reuse.
            </p>

            <form
              role="search"
              className="mt-8 flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] backdrop-blur-md p-1.5 max-w-xl shadow-[0_10px_40px_-20px_rgb(0_0_0/.6)] focus-within:ring-2 focus-within:ring-sky-300/60"
              onSubmit={(e) => { e.preventDefault(); navigate(`/articles${q ? `?q=${encodeURIComponent(q)}` : ""}`); }}
            >
              <Search className="h-4 w-4 text-white/60 ml-3" aria-hidden="true" />
              <label htmlFor="hero-search" className="sr-only">Search articles</label>
              <input
                id="hero-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles, authors, keywords"
                className="flex-1 bg-transparent text-[15px] text-white outline-none py-2 placeholder:text-white/60"
                data-testid="input-hero-search"
              />
              <Button type="submit" size="sm" className="bg-white text-[hsl(222_42%_12%)] hover:bg-white/90">Search</Button>
            </form>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2 bg-white text-[hsl(222_42%_12%)] hover:bg-white/90 pm-shine focus-visible:ring-sky-300 focus-visible:ring-offset-[hsl(222_42%_11%)]" data-testid="button-submit-hero">
                <Link href="/submit"><Send className="h-4 w-4" aria-hidden="true" /> Submit a manuscript</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="group gap-2 bg-transparent [border-color:hsl(0_0%_100%/.32)] text-white hover:bg-white/10 hover:text-white focus-visible:ring-sky-300 focus-visible:ring-offset-[hsl(222_42%_11%)]">
                <Link href="/guidelines">Author guidelines <ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" aria-hidden="true" /></Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 hidden sm:block">
            <ImagingViewport className="aspect-[5/4] w-full" />
          </div>
        </div>

        {/* Journal at a glance */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <h2 className="sr-only">The journal at a glance</h2>
          <dl data-stats className="grid grid-cols-2 md:grid-cols-5 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-md md:divide-x divide-white/10 overflow-hidden">
            {FACTS.map((f, i) => (
              <div key={f.term} className={`p-4 sm:p-5 border-white/10 max-md:[&:nth-child(even)]:border-l ${i < FACTS.length - 1 ? "max-md:border-b" : ""} ${i === FACTS.length - 1 && FACTS.length % 2 === 1 ? "max-md:col-span-2" : ""}`}>
                <dt className="text-xs text-white/60">{f.term}</dt>
                <dd className="font-serif text-xl sm:text-2xl font-semibold mt-1 text-white">
                  {f.amount !== undefined ? <Count value={f.amount} prefix="US$" /> : f.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-white/60">
            The publication fee is charged only after acceptance; waivers follow the World Bank income classification.{" "}
            <Link href="/fees" className="text-sky-200 underline underline-offset-4">Fees and waivers</Link>
          </p>
        </div>
        <Ecg className="absolute bottom-0 left-0 w-full h-10 opacity-70 pointer-events-none" beats={14} />
      </section>

      <Seam from="inkBottom" to="page" />

      {/* ── Specialty ribbon (kinetic type) ─────────────────── */}
      <SpecialtyRibbon className="py-5" />

      {/* ── How publication works ───────────────────────────── */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-12 pm-indexed" data-index="01">
          <h2 className="pm-eyebrow text-muted-foreground mb-6 pm-rule-label">From submission to publication</h2>
          <div data-draw className="relative">
            {/* The connector: one SVG line drawn left to right (transform: scaleX), nodes settle onto it in order */}
            <svg className="pm-connector hidden lg:block absolute left-0 right-0 top-[15px] h-[2px] w-full" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="pm-pipe" gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">
                  <stop offset="0" style={{ stopColor: "hsl(205 80% 55%)" }} /><stop offset="0.5" style={{ stopColor: "hsl(var(--primary))" }} /><stop offset="1" style={{ stopColor: "hsl(150 55% 45%)" }} />
                </linearGradient>
              </defs>
              <line x1="0" y1="1" x2="100" y2="1" stroke="url(#pm-pipe)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            <span aria-hidden="true" className="pm-connector-v sm:hidden absolute left-[15px] top-4 bottom-8 w-[2px] rounded-full bg-gradient-to-b from-[hsl(205_80%_55%)] via-primary to-[hsl(150_55%_45%)]" />
            <ol className="relative grid sm:grid-cols-2 lg:grid-cols-5 gap-7 sm:gap-6 lg:gap-0">
              {PIPELINE.map((p, i) => (
                <li key={p.step} className={`flex gap-4 sm:block lg:px-6 ${i === 0 ? "lg:pl-0" : ""}`}>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="pm-node relative z-10 rounded-[10px] ring-4 ring-background"><MediGlyph icon={p.icon} hue={p.hue} size="sm" /></span>
                    <span className="hidden sm:inline pm-mono text-xs text-primary bg-background pr-2">{p.step}</span>
                  </div>
                  <div className="pm-step min-w-0">
                    <div className="font-serif text-lg font-semibold leading-snug sm:mt-3"><span className="sm:hidden pm-mono text-xs font-normal text-primary mr-2 align-[2px]">{p.step}</span>{p.label}</div>
                    <p className="text-sm text-muted-foreground mt-1">{p.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Editor's picks ──────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="pm-eyebrow text-primary mb-2">Editor's picks</div>
            <h2 className="font-serif text-3xl font-semibold mb-8">Highlighted research</h2>
            <div className="grid md:grid-cols-3 gap-5">{featured.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
          </div>
        </section>
      )}

      {/* ── Latest articles ─────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <div className="pm-eyebrow text-primary mb-2">Latest</div>
              <h2 className="font-serif text-3xl font-semibold">New articles</h2>
            </div>
            {ARTICLES.length > 0 && (
              <Link href="/articles" className="group text-sm text-primary flex items-center gap-1 py-1.5">
                See all <span className="sr-only">articles</span><ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {ARTICLES.length > 0 ? (
            <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 items-start">
              <div className="lg:sticky lg:top-24">
                <VolumeCover volume={currentVolume} year={JOURNAL.firstYear + currentVolume - 1} className="max-w-[340px] w-full" />
                <p className="mt-4 text-sm text-muted-foreground max-w-[340px]">
                  Volume {currentVolume} is published continuously: each article goes online as soon as it is ready.{" "}
                  {volumeCount} {volumeCount === 1 ? "article" : "articles"} so far.
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {latest.map((a) => <ArticleCard key={a.slug} article={a} />)}
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-center">
              <VolumeCover className="max-w-[420px] w-full mx-auto md:mx-0" />
              <div>
                <div className="pm-eyebrow text-primary mb-3">Volume 1 · {JOURNAL.firstYear}</div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight mb-4">The first articles are in peer review now</h3>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mb-6">
                  Submissions are open across all medical and surgical specialties. Authors of the inaugural articles
                  become the founding contributors of the journal's permanent record.
                </p>
                <Button asChild className="gap-2"><Link href="/submit"><Send className="h-4 w-4" aria-hidden="true" /> Submit to Volume 1</Link></Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Specialties ─────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pm-indexed" data-index="02">
          <div className="pm-eyebrow text-primary mb-2">Scope</div>
          <h2 className="font-serif text-3xl font-semibold mb-2">Every specialty, one journal</h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">From primary care to super-specialty surgery. Browse by field or submit work from any discipline not listed here.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {SPECIALTIES.map((s) => {
              const n = ARTICLES.filter((a) => a.specialty === s.name).length;
              return (
                <Link key={s.name} href={`/articles?specialty=${encodeURIComponent(s.name)}`} data-reveal
                  className="group pm-lift flex items-center gap-3 rounded-xl border bg-background px-4 py-3.5">
                  <MediGlyph icon={s.icon} hue={SPECIALTY_HUES[s.name] ?? 205} />
                  <span className="text-sm font-medium leading-tight flex-1">{s.name}</span>
                  {n > 0 && <span className="pm-mono text-[11px] leading-none rounded-full bg-muted px-1.5 py-1 text-muted-foreground">{n}<span className="sr-only"> {n === 1 ? "article" : "articles"}</span></span>}
                </Link>
              );
            })}
          </div>
        </div>
      </section>


      {/* ── Global reach: dotted WebGL globe that unrolls into a map ── */}
      <Seam from="page" to="inkTop" />
      <section className="relative pm-ink pm-grain text-white overflow-hidden isolate" aria-labelledby="global-title">
        <div className="pm-mesh" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="pm-eyebrow text-sky-200 mb-3">Global health</div>
            <h2 id="global-title" className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-5 leading-tight">
              Written anywhere. Read everywhere.
            </h2>
            <p className="text-white/70 max-w-xl mb-8 leading-relaxed">
              Clinicians in any country can submit, and every published article is free to read, download and reuse
              under {JOURNAL.license.name}, with no login and no paywall.
            </p>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3" data-reveal>
                <MediGlyph icon={Globe2} hue={200} size="sm" />
                <span className="text-white/80"><strong className="text-white font-semibold">Open to authors worldwide.</strong> Submissions are accepted from every country and every specialty.</span>
              </li>
              <li className="flex gap-3" data-reveal>
                <MediGlyph icon={BadgePercent} hue={150} size="sm" />
                <span className="text-white/80"><strong className="text-white font-semibold">Fair fees.</strong> Waivers follow the World Bank income classification. <Link href="/fees" className="text-sky-200 underline underline-offset-4">See fees</Link></span>
              </li>
              <li className="flex gap-3" data-reveal>
                <MediGlyph icon={MapPin} hue={265} size="sm" />
                <span className="text-white/80"><strong className="text-white font-semibold">Publisher.</strong> {JOURNAL.publisher}, {JOURNAL.publisherLocation}, the one point marked on the globe.</span>
              </li>
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="pm-orbit" aria-hidden="true" />
            <GlobeScene className="w-full" />
            <p className="mt-2 text-center text-xs text-white/55">Drag to turn the globe.</p>
          </div>
        </div>
      </section>

      {/* ── Imaging lab: a real MRI volume, loaded on request ───── */}
      <section className="relative pm-ink pm-grain text-white overflow-hidden isolate" aria-labelledby="imaging-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4">
            <div className="pm-eyebrow text-sky-200 mb-3">Imaging, in the browser</div>
            <h2 id="imaging-title" className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-5 leading-tight">
              Figures you can turn over in your hands.
            </h2>
            <p className="text-white/70 leading-relaxed mb-4">
              Imaging deserves more than a flat thumbnail. This viewer renders a real MRI volume on your graphics card:
              spin it, slice through it and change the colour map.
            </p>
            <p className="text-xs text-white/55 leading-relaxed">
              Volume: MNI ICBM152 2009 template, an average of 152 healthy adult brains (© 1993–2009 Louis Collins,
              McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University). Viewer: NiiVue, BSD-2-Clause.
            </p>
          </div>
          <div className="lg:col-span-8" data-reveal>
            <ImagingLab />
          </div>
        </div>
      </section>
      <Seam from="inkBottom" to="page" />

      {/* ── Discoverability stack ───────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center pm-indexed" data-index="03">
          <div>
            <div className="pm-eyebrow text-primary mb-2">Infrastructure</div>
            <h2 className="font-serif text-3xl font-semibold mb-4">Built so your work gets found</h2>
            <p className="text-muted-foreground mb-8">
              Publishing is only half the job. Each article ships with the machine-readable metadata that search engines,
              citation databases and indexers rely on.
            </p>
            <div className="grid sm:grid-cols-2 gap-5">
              {DISCOVERY.map((d) => (
                <div key={d.title} data-reveal>
                  <MediGlyph icon={d.icon} hue={d.hue} size="sm" className="mb-3" />
                  <div className="font-semibold text-sm mb-1">{d.title}</div>
                  <p className="text-sm text-muted-foreground">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border bg-card p-6" data-reveal>
            <h3 className="font-serif text-xl font-semibold mb-1">Machine access</h3>
            <p className="text-sm text-muted-foreground mb-5">Open endpoints that indexers and reference managers can read directly.</p>
            <ul className="divide-y text-sm">
              {MACHINE.map((m) => <CopyEndpoint key={m.href} {...m} />)}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Indexing roadmap ────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-3 gap-10">
          <div className="pm-indexed" data-index="04" data-index-pos="foot">
            <div className="pm-eyebrow text-primary mb-2">Transparency</div>
            <h2 className="font-serif text-3xl font-semibold mb-4">Indexing roadmap</h2>
            <p className="text-muted-foreground">
              We list exactly where the journal stands with each database. Statuses change here only when an index
              has actually accepted the journal.
            </p>
          </div>
          <div data-wipe className="lg:col-span-2 rounded-lg border bg-background divide-y">
            {ROADMAP.map((r) => {
              const s = STATUS_STYLE[r.status];
              return (
                <div key={r.name} data-wipe-item className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.when}</div>
                  </div>
                  <span className={`pm-wipe items-center gap-1.5 text-xs font-semibold ${s.cls}`}>
                    <s.Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Article types ───────────────────────────────────── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="pm-eyebrow text-primary mb-4 text-center">We publish</h2>
          <ul className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
            {Object.entries(ARTICLE_TYPES).map(([key, t]) => (
              <li key={key}>
                <Link href={`/articles?type=${key}`}
                  className="inline-block rounded-full border px-4 py-1.5 text-sm bg-card !no-underline transition-colors duration-fast hover:border-primary/50 hover:text-primary">{t}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Alerts ──────────────────────────────────────────── */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6"><AlertsSignup /></div>
      </section>

      {/* ── Join ────────────────────────────────────────────── */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="pm-ink pm-grain relative rounded-2xl text-white p-8 sm:p-12 pt-12 sm:pt-16 grid lg:grid-cols-3 gap-8 items-center overflow-hidden isolate">
            <div className="pm-mesh" aria-hidden="true" />
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12 }} aria-hidden="true">
              <Bojagi className="block w-full h-full" width={1200} height={12} seed={21} minSize={14} stitches={false} />
            </div>
            <div className="lg:col-span-2">
              <Globe2 className="h-6 w-6 text-sky-200 mb-4" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-semibold text-white mb-3">Help build a journal the world can rely on</h2>
              <p className="text-white/65 max-w-2xl">
                We are recruiting section editors and peer reviewers in every specialty and region. Experienced
                clinicians and researchers with an indexed publication record are invited to apply.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <Button asChild size="lg" className="gap-2 bg-white text-[hsl(222_42%_12%)] hover:bg-white/90 border-white focus-visible:ring-sky-300 focus-visible:ring-offset-[hsl(222_42%_11%)]"><Link href="/submit"><Send className="h-4 w-4" aria-hidden="true" /> Submit a manuscript</Link></Button>
              <Button asChild size="lg" variant="ghost" className="gap-2 text-white ring-1 ring-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-sky-300 focus-visible:ring-offset-[hsl(222_42%_11%)]">
                <Link href="/editorial-board"><Users className="h-4 w-4" aria-hidden="true" /> Join as editor or reviewer</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
