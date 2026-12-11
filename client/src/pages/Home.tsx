import { Link } from "wouter";
import Layout from "@/components/Layout";
import { TypePill, authorLine, fmtDate } from "@/components/ArticleCard";
import AlertsSignup from "@/components/AlertsSignup";
import { Button } from "@/components/ui/button";
import { ARTICLES, SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";
import ImagingLab from "@/components/ImagingLab";
import VolumeCover from "@/components/art/VolumeCover";
import Count from "@/components/motion/Count";
import CopyEndpoint from "@/components/motion/CopyEndpoint";
import { ArrowRight } from "lucide-react";

/*
 * Home, set as one printed object on a six-column grid (docs/TOUCHUP-PLAN.md, Round 2): masthead and cover,
 * the facts strip, then five numbered movements. Each movement keeps its folio and label in column 1 and its
 * content in columns 2-6, so the left column is the page's vertical axis. Hairlines, not boxes (DESIGN.md).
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
  { term: "Language", value: JOURNAL.language === "en" ? "English" : JOURNAL.language },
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

/** A numbered movement: folio and label in column 1, content in columns 2-6 */
function Movement({ folio, label, id, children }: { folio: string; label: string; id: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="pt-20 lg:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:grid lg:grid-cols-6 gap-x-6">
        <div className="flex items-baseline gap-3 mb-6 lg:mb-0 lg:block">
          <p className="pm-mono text-meta text-muted-foreground">{folio}</p>
          <p className="text-meta text-muted-foreground lg:mt-1">{label}</p>
        </div>
        <div className="lg:col-span-5 min-w-0">{children}</div>
      </div>
    </section>
  );
}

// Facts strip dividers per layout: phones 2x3, sm-lg 3x2, lg one row. Left rules and padding only where a cell is not first in its row.
function factCell(i: number) {
  const c = ["py-5 pr-4 lg:pr-3 xl:pr-6"];
  if (i % 2 === 1) c.push("max-sm:border-l max-sm:pl-5");
  if (i % 3 !== 0) c.push("sm:max-lg:border-l sm:max-lg:pl-6");
  if (i > 0) c.push("lg:border-l lg:pl-4 xl:pl-6");
  if (i >= 2) c.push("max-sm:border-t");
  if (i >= 3) c.push("sm:max-lg:border-t");
  return c.join(" ");
}

export default function Home() {
  // Editor's picks lead the contents list (marked as such); the rest follow newest first
  const latest = [...ARTICLES.filter((a) => a.featured), ...ARTICLES.filter((a) => !a.featured)].slice(0, 6);
  const currentVolume = ARTICLES.length ? Math.max(...ARTICLES.map((a) => a.volume)) : 1;
  const volumeCount = ARTICLES.filter((a) => a.volume === currentVolume).length;
  const year = JOURNAL.firstYear + currentVolume - 1;

  return (
    <Layout>
      {/* Masthead and cover */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 lg:pt-20 pb-12 lg:pb-16 grid md:grid-cols-6 md:grid-rows-[1fr_auto_auto_1fr] gap-x-6 gap-y-8 md:gap-y-0">
          <h1 className="pm-display text-[2.75rem] sm:text-6xl md:text-[3.25rem] lg:text-[4.5rem] md:col-span-4 md:row-start-2" data-testid="text-hero-title">
            Clinical evidence from every bedside, open to the world
          </h1>

          <div className="w-[60%] max-w-[400px] sm:w-[40%] md:w-full md:max-w-none md:col-start-5 md:col-span-2 md:row-start-1 md:row-span-4 md:self-center">
            <Link href="/articles" className="block">
              <span className="sr-only">Volume {currentVolume}, {year}: browse its articles</span>
              <VolumeCover decorative volume={currentVolume} year={year} />
            </Link>
            <p className="mt-5 text-meta text-muted-foreground">
              Volume {currentVolume} is published continuously: each article goes online as soon as it is ready.
              {ARTICLES.length > 0 && <> {volumeCount} {volumeCount === 1 ? "article" : "articles"} so far.</>}
            </p>
          </div>

          <div className="md:col-span-4 md:row-start-3 md:mt-8">
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              {JOURNAL.title} publishes peer-reviewed research, case reports and reviews across medicine and surgery,
              with a global health lens. Every article is free to read, cite and reuse.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button asChild size="lg" variant="submit" className="h-12 px-6 text-ui" data-testid="button-submit-hero">
                <Link href="/submit">Submit a manuscript</Link>
              </Button>
              <Link href="/guidelines" className="pm-link inline-flex items-center py-2 text-ui">Author guidelines</Link>
            </div>
          </div>
        </div>

        {/* The journal at a glance: six cells on the grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="sr-only">The journal at a glance</h2>
          <dl data-stats className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-y">
            {FACTS.map((f, i) => (
              <div key={f.term} className={factCell(i)}>
                <dt className="text-meta text-muted-foreground">{f.term}</dt>
                {f.amount !== undefined ? (
                  <dd className="font-serif text-[2rem] leading-10 h-10 mt-1.5 tabular-nums"><Count value={f.amount} prefix="US$" /></dd>
                ) : (
                  <dd className="text-ui font-medium h-10 mt-1.5 flex items-end pb-1">{f.value}</dd>
                )}
              </div>
            ))}
          </dl>
          <p className="mt-4 text-meta text-muted-foreground">
            The publication fee is charged only after acceptance; waivers follow the World Bank income classification.{" "}
            <Link href="/fees" className="pm-link">Fees and waivers</Link>
          </p>
        </div>
      </section>

      {/* 01 Contents */}
      <Movement folio="01" label="Contents" id="contents">
        <h2 id="contents-title" className="pm-h2 max-w-3xl mb-10">
          {ARTICLES.length > 0 ? "New articles" : "Volume 1 is open for submissions"}
        </h2>
        {ARTICLES.length > 0 ? (
          <>
            <ol className="border-y pm-ruled">
              {latest.map((a) => (
                <li key={a.slug} data-reveal>
                  <Link href={`/articles/${a.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2 py-7 sm:grid-cols-[minmax(0,1fr)_200px]" data-testid={`card-article-${a.slug}`}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-meta text-muted-foreground">
                        {a.featured && <><span className="text-foreground">Editor's pick</span><span aria-hidden="true">·</span></>}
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
            <Link href="/articles" className="pm-link group mt-6 inline-flex items-center gap-1.5 py-1.5 text-ui">
              All articles <ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </>
        ) : (
          <div className="border-t pt-8 grid lg:grid-cols-5 gap-x-6 gap-y-8">
            <p className="lg:col-span-3 text-muted-foreground text-lg leading-relaxed">
              Submissions are open across all medical and surgical specialties. Authors of the inaugural articles
              become the founding contributors of the journal's permanent record.
            </p>
            <div className="lg:col-span-2 lg:justify-self-end">
              <Button asChild><Link href="/submit">Submit to Volume 1</Link></Button>
            </div>
          </div>
        )}
      </Movement>

      {/* 02 Scope */}
      <Movement folio="02" label="Scope" id="scope">
        <h2 id="scope-title" className="pm-h2 max-w-3xl">Specialties</h2>
        <p className="mt-4 mb-10 text-muted-foreground text-lg leading-relaxed max-w-2xl">
          From primary care to super-specialty surgery. Browse by field or submit work from any discipline not listed here.
        </p>
        {/* Deliberate exception to the 5-column field: the names are too long for 185px columns, so three columns on the 24px gutter */}
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 border-t">
          {SPECIALTIES.map((s) => {
            const n = ARTICLES.length >= 5 ? ARTICLES.filter((a) => a.specialty === s.name).length : 0;
            return (
              <li key={s.name} className="border-b">
                <Link href={`/articles?specialty=${encodeURIComponent(s.name)}`} className="group flex items-baseline gap-3 py-3.5 text-ui !no-underline">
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
      </Movement>

      {/* 03 In the browser: the one dark instrument */}
      <Movement folio="03" label="In the browser" id="imaging">
        <h2 id="imaging-title" className="pm-h2 max-w-3xl">Imaging</h2>
        <p className="mt-4 mb-10 text-muted-foreground text-lg leading-relaxed max-w-2xl">
          A real MRI volume you can rotate and slice in the browser. The data is a population average, not patient data.
        </p>
        <div data-reveal><ImagingLab /></div>
        <p className="mt-5 text-meta text-muted-foreground leading-relaxed max-w-3xl">
          Volume: MNI ICBM152 2009 template, an average of 152 healthy adult brains (© 1993–2009 Louis Collins,
          McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University). Viewer: NiiVue, BSD-2-Clause.
        </p>
      </Movement>

      {/* 04 For authors */}
      <Movement folio="04" label="For authors" id="authors">
        <h2 id="authors-title" className="pm-h2 max-w-3xl mb-10">From submission to publication</h2>
        <div data-draw className="relative">
          {/* The connector: one ink line drawn left to right (transform: scaleX); steps settle onto it in order */}
          <span aria-hidden="true" className="pm-connector hidden lg:block absolute left-0 right-0 top-[5px] h-px bg-foreground/35" />
          <span aria-hidden="true" className="pm-connector-v sm:hidden absolute left-[5px] top-2 bottom-10 w-px bg-foreground/35" />
          <ol className="relative grid sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-x-6 lg:gap-y-0">
            {PIPELINE.map((p) => (
              <li key={p.step} className="flex gap-5 sm:block lg:pr-4">
                <span className="pm-node relative z-10 mt-0.5 sm:mt-0 block h-[11px] w-[11px] shrink-0 rounded-full bg-foreground ring-4 ring-background" aria-hidden="true" />
                <div className="pm-step min-w-0 sm:mt-6">
                  <div className="pm-mono text-xs text-muted-foreground">{p.step}</div>
                  <div className="font-serif text-xl leading-snug mt-1.5">{p.label}</div>
                  <p className="text-meta text-muted-foreground mt-1.5 max-w-[16rem]">{p.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <h3 className="pm-h3 mt-16 mb-4">We publish</h3>
        <ul className="grid grid-cols-2 lg:grid-cols-5 gap-x-6 border-t">
          {Object.entries(ARTICLE_TYPES).map(([key, t]) => (
            <li key={key} className="border-b">
              <Link href={`/articles?type=${key}`} className="block py-3.5 text-ui !no-underline hover:!underline underline-offset-4 decoration-1">{t}</Link>
            </li>
          ))}
        </ul>

        <h3 className="pm-h3 mt-16 mb-2">Editors and reviewers</h3>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl">
          We are recruiting section editors and peer reviewers in every specialty and region. Experienced
          clinicians and researchers with an indexed publication record are invited to apply.
        </p>
        <Link href="/editorial-board" className="pm-link mt-4 inline-flex items-center py-1.5 text-ui">Apply to the editorial board</Link>
      </Movement>

      {/* 05 Transparency */}
      <Movement folio="05" label="Transparency" id="transparency">
        <h2 id="transparency-title" className="pm-h2 max-w-3xl">Discovery and indexing</h2>
        <p className="mt-4 mb-10 text-muted-foreground text-lg leading-relaxed max-w-2xl">
          Each article ships with the machine-readable metadata that search engines,
          citation databases and indexers rely on.
        </p>
        <div className="grid lg:grid-cols-5 gap-x-6 border-t">
          {DISCOVERY.map((d, i) => (
            <div key={d.title} className={`border-b py-5 ${i % 2 === 0 ? "lg:col-span-3" : "lg:col-span-2"}`} data-reveal>
              <h3 className="pm-h3 mb-1.5">{d.title}</h3>
              <p className="text-meta text-muted-foreground leading-relaxed">{d.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid lg:grid-cols-5 gap-x-6 gap-y-12">
          <div className="lg:col-span-3 min-w-0">
            <h3 className="pm-h3 mb-1">Indexing roadmap</h3>
            <p className="text-meta text-muted-foreground mb-4 max-w-xl">
              We list exactly where the journal stands with each database. Statuses change here only when an index
              has actually accepted the journal.
            </p>
            <div data-wipe className="border-y pm-ruled">
              {ROADMAP.map((r) => {
                const s = STATUS[r.status];
                return (
                  <div key={r.name} data-wipe-item className="flex items-baseline gap-4 py-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-ui">{r.name}</div>
                      <div className="text-meta text-muted-foreground mt-0.5">{r.when}</div>
                    </div>
                    <span className={`pm-wipe items-center gap-2 text-meta ${s.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" /> {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="lg:col-span-2 min-w-0" data-reveal>
            <h3 className="pm-h3 mb-1">Machine access</h3>
            <p className="text-meta text-muted-foreground mb-4">Open endpoints that indexers and reference managers can read directly.</p>
            <ul className="border-y pm-ruled text-sm">
              {MACHINE.map((m) => <CopyEndpoint key={m.href} {...m} />)}
            </ul>
          </div>
        </div>
      </Movement>

      {/* Alerts */}
      <section className="pt-20 lg:pt-32 pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6"><AlertsSignup /></div>
      </section>
    </Layout>
  );
}
