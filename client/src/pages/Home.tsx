import { useState } from "react";
import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ArticleCard, { authorLine, fmtDate, TypePill } from "@/components/ArticleCard";
import AlertsSignup from "@/components/AlertsSignup";
import { Button } from "@/components/ui/button";
import { ARTICLES, SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";
import GlobeScene from "@/components/vfx/GlobeScene";
import ImagingLab from "@/components/ImagingLab";
import VolumeCover from "@/components/art/VolumeCover";
import Count from "@/components/motion/Count";
import CopyEndpoint from "@/components/motion/CopyEndpoint";
import { Search, ArrowRight } from "lucide-react";

/*
 * Home, set like the opening pages of a bound journal: masthead and cover, the facts in a ruled table,
 * a contents list, an index of specialties. Two moments carry colour: the Volume cover and the MRI
 * instrument. Everything else is ink, paper and hairlines (DESIGN.md).
 */

const PIPELINE = [
  { step: "01", label: "Submission", note: "Online form; a manuscript ID is issued at once" },
  { step: "02", label: "Editorial screening", note: "Scope, ethics, similarity check" },
  { step: "03", label: "Double-blind peer review", note: "Minimum two independent reviewers" },
  { step: "04", label: "Decision", note: "Accept · revise · reject, with reports" },
  { step: "05", label: "Publication", note: "Full text and PDF, free to read from day one" },
];

const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;
const FACTS: Array<{ term: string; value: string; amount?: number }> = [
  { term: "To submit", value: usd(JOURNAL.fees.submissionFee), amount: JOURNAL.fees.submissionFee },
  { term: "Publication fee", value: usd(JOURNAL.fees.standard), amount: JOURNAL.fees.standard },
  { term: "Partner institutions", value: usd(JOURNAL.fees.partnerInstitution), amount: JOURNAL.fees.partnerInstitution },
  { term: "Peer review", value: "Double-blind" },
  { term: "Licence", value: JOURNAL.license.name },
];

const REACH = [
  { term: "Open to authors worldwide", body: "Submissions are accepted from every country and every specialty." },
  { term: "Fair fees", body: "Waivers follow the World Bank income classification.", link: { href: "/fees", label: "See fees" } },
  { term: "Publisher", body: `${JOURNAL.publisher}, ${JOURNAL.publisherLocation}, the one point marked in red on the globe.` },
];

const DISCOVERY = [
  { title: "Scholar-ready pages", body: "Every article has its own permanent URL, pre-rendered HTML and Highwire citation tags that Google Scholar reads directly." },
  { title: "Persistent identifiers", body: "Crossref DOIs for every article once registration is live, and ORCID iDs linked for every author who has one." },
  { title: "Open harvesting", body: "An OAI-PMH endpoint, sitemap, RSS feed and schema.org JSON-LD let BASE, OpenAlex and other aggregators pick up new work automatically." },
  { title: "Full text, two formats", body: "Readable HTML abstracts plus a typeset PDF for each article, freely downloadable with no login or paywall." },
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

const STATUS = {
  live: { label: "Live", dot: "bg-foreground", text: "text-foreground" },
  next: { label: "Next", dot: "bg-foreground", text: "text-foreground" },
  planned: { label: "Planned", dot: "border border-muted-foreground", text: "text-muted-foreground" },
};

/** Section opening: a muted label with a hairline to the margin, then the heading */
function Opening({ label, title, id, children }: { label: string; title: string; id?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10">
      <p className="pm-eyebrow pm-rule-label mb-5">{label}</p>
      <h2 id={id} className="font-serif text-[2rem] sm:text-[2.5rem] leading-[1.1] tracking-[-0.018em] max-w-3xl">{title}</h2>
      {children && <div className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-2xl">{children}</div>}
    </div>
  );
}

export default function Home() {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const featured = ARTICLES.filter((a) => a.featured).slice(0, 3);
  const latest = (ARTICLES.length > 3 ? ARTICLES.filter((a) => !featured.includes(a)) : ARTICLES).slice(0, 6);
  const currentVolume = ARTICLES.length ? Math.max(...ARTICLES.map((a) => a.volume)) : 1;
  const volumeCount = ARTICLES.filter((a) => a.volume === currentVolume).length;

  return (
    <Layout>
      {/* ── Masthead and cover ───────────────────────────────── */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 lg:pt-24 pb-14 grid lg:grid-cols-12 gap-x-12 gap-y-14 items-center">
          <div className="lg:col-span-7">
            <p className="pm-mono text-xs text-muted-foreground mb-8">
              Volume {currentVolume} · {JOURNAL.firstYear + currentVolume - 1} · Open access · Double-blind peer review
            </p>
            <h1 className="pm-display text-[2.75rem] sm:text-6xl lg:text-[4.5rem]" data-testid="text-hero-title">
              Clinical evidence from every bedside, open to the world
            </h1>
            <p className="mt-8 text-lg text-muted-foreground max-w-xl leading-relaxed">
              {JOURNAL.title} publishes peer-reviewed research, case reports and reviews across medicine and surgery,
              with a global health lens. Every article is free to read, cite and reuse.
            </p>

            <form
              role="search"
              className="mt-10 flex items-center gap-2 rounded-[10px] border bg-card p-1.5 max-w-xl transition-colors duration-fast focus-within:border-foreground/40"
              onSubmit={(e) => { e.preventDefault(); navigate(`/articles${q ? `?q=${encodeURIComponent(q)}` : ""}`); }}
            >
              <Search className="h-4 w-4 text-muted-foreground ml-3" aria-hidden="true" />
              <label htmlFor="hero-search" className="sr-only">Search articles</label>
              <input
                id="hero-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles, authors, keywords"
                className="flex-1 min-w-0 bg-transparent text-[15px] outline-none py-2 placeholder:text-muted-foreground"
                data-testid="input-hero-search"
              />
              <Button type="submit" size="sm" variant="secondary">Search</Button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button asChild size="lg" className="h-12 px-6 text-[15px]" data-testid="button-submit-hero">
                <Link href="/submit">Submit a manuscript</Link>
              </Button>
              <Link href="/guidelines" className="group inline-flex items-center gap-2 py-2 text-[15px] text-foreground underline-offset-4 hover:underline">
                Author guidelines <ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end w-full max-w-[400px] mx-auto lg:mx-0">
            <Link href="/articles" className="block" aria-label={`Volume ${currentVolume}: browse its articles`}>
              <VolumeCover volume={currentVolume} year={JOURNAL.firstYear + currentVolume - 1} />
            </Link>
            <p className="mt-5 text-sm text-muted-foreground">
              Volume {currentVolume} is published continuously: each article goes online as soon as it is ready.
              {ARTICLES.length > 0 && <> {volumeCount} {volumeCount === 1 ? "article" : "articles"} so far.</>}
            </p>
          </div>
        </div>

        {/* The journal at a glance, set as a ruled table */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <h2 className="sr-only">The journal at a glance</h2>
          <dl data-stats className="grid grid-cols-2 md:grid-cols-5 border-y md:divide-x">
            {FACTS.map((f, i) => (
              <div key={f.term} className={`py-5 md:px-6 md:first:pl-0 ${i % 2 === 1 ? "max-md:pl-5 max-md:border-l" : ""} ${i < FACTS.length - 1 ? "max-md:border-b" : ""} ${i === FACTS.length - 1 && FACTS.length % 2 === 1 ? "max-md:col-span-2" : ""}`}>
                <dt className="text-[13px] text-muted-foreground">{f.term}</dt>
                <dd className="font-serif text-[1.75rem] leading-tight mt-1.5 tabular-nums">
                  {f.amount !== undefined ? <Count value={f.amount} prefix="US$" /> : f.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            The publication fee is charged only after acceptance; waivers follow the World Bank income classification.{" "}
            <Link href="/fees" className="text-foreground underline underline-offset-4 hover:text-primary">Fees and waivers</Link>
          </p>
        </div>
      </section>

      {/* ── How publication works ───────────────────────────── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="pm-eyebrow pm-rule-label mb-10">From submission to publication</h2>
          <div data-draw className="relative">
            {/* The connector: one ink line drawn left to right (transform: scaleX); steps settle onto it in order */}
            <span aria-hidden="true" className="pm-connector hidden lg:block absolute left-0 right-0 top-[5px] h-px bg-foreground/35" />
            <span aria-hidden="true" className="pm-connector-v sm:hidden absolute left-[5px] top-2 bottom-10 w-px bg-foreground/35" />
            <ol className="relative grid sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-0">
              {PIPELINE.map((p, i) => (
                <li key={p.step} className={`flex gap-5 sm:block lg:pr-8 ${i === 0 ? "" : ""}`}>
                  <span className="pm-node relative z-10 mt-0.5 sm:mt-0 block h-[11px] w-[11px] shrink-0 rounded-full bg-foreground ring-4 ring-background" aria-hidden="true" />
                  <div className="pm-step min-w-0 sm:mt-6">
                    <div className="pm-mono text-xs text-muted-foreground">{p.step}</div>
                    <div className="font-serif text-xl leading-snug mt-1.5">{p.label}</div>
                    <p className="text-sm text-muted-foreground mt-1.5 max-w-[16rem]">{p.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Editor's picks ──────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <Opening label="Editor's picks" title="Highlighted research" />
            <div className="grid md:grid-cols-3 gap-6">{featured.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
          </div>
        </section>
      )}

      {/* ── Contents: latest articles ───────────────────────── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-6 [&>div:first-child]:flex-1">
            <Opening label="Latest" title={ARTICLES.length > 0 ? "New articles" : "The first articles are in peer review now"} />
            {ARTICLES.length > 0 && (
              <Link href="/articles" className="group mb-10 shrink-0 text-sm flex items-center gap-1.5 py-1.5 hover:underline underline-offset-4">
                All articles <ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {ARTICLES.length > 0 ? (
            <ol className="border-y pm-ruled">
              {latest.map((a) => (
                <li key={a.slug} data-reveal>
                  <Link href={`/articles/${a.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2 py-7 sm:grid-cols-[minmax(0,1fr)_200px]" data-testid={`card-article-${a.slug}`}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
                        <TypePill type={a.articleType} /><span aria-hidden="true">·</span><span>{a.specialty}</span><span aria-hidden="true">·</span><span>{fmtDate(a.published)}</span>
                      </div>
                      <h3 className="font-serif text-[1.5rem] leading-snug mt-2 max-w-3xl decoration-1 underline-offset-[5px] group-hover:underline">{a.title}</h3>
                      <p className="text-sm text-muted-foreground mt-2">{authorLine(a)}</p>
                      <p className="pm-mono text-xs text-muted-foreground mt-3">{JOURNAL.abbreviation}. {a.volume}:{a.elocator}</p>
                    </div>
                    {a.thumb && (
                      <img src={import.meta.env.VITE_PREVIEW === "1" ? a.thumb.replace(/^\//, "") : a.thumb} alt="" width={1200} height={630} loading="lazy" decoding="async"
                        className="hidden sm:block w-[200px] aspect-[1200/630] object-cover border bg-muted self-start" />
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="border-t pt-8 grid md:grid-cols-12 gap-8">
              <p className="md:col-span-7 text-muted-foreground text-lg leading-relaxed">
                Submissions are open across all medical and surgical specialties. Authors of the inaugural articles
                become the founding contributors of the journal's permanent record.
              </p>
              <div className="md:col-span-5 md:justify-self-end">
                <Button asChild><Link href="/submit">Submit to Volume 1</Link></Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Index of specialties ────────────────────────────── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Opening label="Scope" title="Every specialty, one journal">
            From primary care to super-specialty surgery. Browse by field or submit work from any discipline not listed here.
          </Opening>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-10 border-t">
            {SPECIALTIES.map((s) => {
              const n = ARTICLES.filter((a) => a.specialty === s.name).length;
              return (
                <li key={s.name} className="border-b">
                  <Link href={`/articles?specialty=${encodeURIComponent(s.name)}`}
                    className="group flex items-baseline gap-3 py-3.5 text-[15px] !no-underline">
                    <span className="underline-offset-4 decoration-1 group-hover:underline">{s.name}</span>
                    {n > 0 && <>
                      <span className="pm-leader" aria-hidden="true" />
                      <span className="pm-mono text-xs text-muted-foreground tabular-nums">{n}<span className="sr-only"> {n === 1 ? "article" : "articles"}</span></span>
                    </>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Global reach: the globe drawn in ink ────────────── */}
      <section className="pb-24" aria-labelledby="global-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Opening label="Global health" title="Written anywhere, read everywhere" id="global-title">
              Clinicians in any country can submit, and every published article is free to read, download and reuse
              under {JOURNAL.license.name}, with no login and no paywall.
            </Opening>
            <dl className="border-t pm-ruled max-w-xl">
              {REACH.map((r) => (
                <div key={r.term} className="py-4 grid sm:grid-cols-[12rem_minmax(0,1fr)] gap-x-6 gap-y-1" data-reveal>
                  <dt className="text-sm font-medium">{r.term}</dt>
                  <dd className="text-sm text-muted-foreground">
                    {r.body}{r.link && <> <Link href={r.link.href} className="text-foreground underline underline-offset-4 hover:text-primary">{r.link.label}</Link></>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="mx-auto w-full max-w-[520px]">
            <GlobeScene className="w-full" />
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">Drag to turn the globe</figcaption>
          </figure>
        </div>
      </section>

      {/* ── Imaging: the one dark instrument ────────────────── */}
      <section className="pb-24" aria-labelledby="imaging-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <Opening label="Imaging, in the browser" title="Figures you can turn over in your hands" id="imaging-title">
              Imaging deserves more than a flat thumbnail. This viewer renders a real MRI volume on your graphics card:
              spin it, slice through it and change the colour map.
            </Opening>
            <p className="text-xs text-muted-foreground leading-relaxed -mt-4">
              Volume: MNI ICBM152 2009 template, an average of 152 healthy adult brains (© 1993–2009 Louis Collins,
              McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University). Viewer: NiiVue, BSD-2-Clause.
            </p>
          </div>
          <div className="lg:col-span-8" data-reveal>
            <ImagingLab />
          </div>
        </div>
      </section>

      {/* ── Infrastructure ──────────────────────────────────── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <Opening label="Infrastructure" title="Built so your work gets found">
              Publishing is only half the job. Each article ships with the machine-readable metadata that search engines,
              citation databases and indexers rely on.
            </Opening>
            <div className="grid sm:grid-cols-2 gap-x-10">
              {DISCOVERY.map((d) => (
                <div key={d.title} className="border-t py-5" data-reveal>
                  <h3 className="text-[15px] font-medium mb-1.5">{d.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 lg:pt-[6.5rem]" data-reveal>
            <div className="rounded-xl border bg-card p-6">
              <h3 className="font-serif text-xl mb-1">Machine access</h3>
              <p className="text-sm text-muted-foreground mb-4">Open endpoints that indexers and reference managers can read directly.</p>
              <ul className="divide-y text-sm">
                {MACHINE.map((m) => <CopyEndpoint key={m.href} {...m} />)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Indexing roadmap ────────────────────────────────── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <Opening label="Transparency" title="Indexing roadmap">
              We list exactly where the journal stands with each database. Statuses change here only when an index
              has actually accepted the journal.
            </Opening>
          </div>
          <div data-wipe className="lg:col-span-7 lg:pt-[6.5rem] border-y pm-ruled">
            {ROADMAP.map((r) => {
              const s = STATUS[r.status];
              return (
                <div key={r.name} data-wipe-item className="flex items-baseline gap-4 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px]">{r.name}</div>
                    <div className="text-sm text-muted-foreground mt-0.5">{r.when}</div>
                  </div>
                  <span className={`pm-wipe items-center gap-2 text-sm ${s.text}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" /> {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Article types ───────────────────────────────────── */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="pm-eyebrow pm-rule-label mb-6">We publish</h2>
          <ul className="flex flex-wrap gap-x-2 gap-y-2 font-serif text-xl sm:text-2xl leading-relaxed max-w-5xl">
            {Object.entries(ARTICLE_TYPES).map(([key, t], i, all) => (
              <li key={key} className="inline-flex items-baseline gap-2">
                <Link href={`/articles?type=${key}`} className="underline-offset-[5px] decoration-1 no-underline hover:underline">{t}</Link>
                {i < all.length - 1 && <span className="text-muted-foreground/60" aria-hidden="true">·</span>}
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
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border bg-card p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-[2rem] sm:text-[2.5rem] leading-[1.1] tracking-[-0.018em] mb-4">Help build a journal the world can rely on</h2>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl">
                We are recruiting section editors and peer reviewers in every specialty and region. Experienced
                clinicians and researchers with an indexed publication record are invited to apply.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-stretch">
              <Button asChild size="lg" className="h-12 bg-foreground text-background border-foreground hover:bg-foreground/90"><Link href="/editorial-board">Join as editor or reviewer</Link></Button>
              <Button asChild size="lg" variant="outline" className="h-12"><Link href="/submit">Submit a manuscript</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
