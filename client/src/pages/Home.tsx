import { useState } from "react";
import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ArticleCard from "@/components/ArticleCard";
import AlertsSignup from "@/components/AlertsSignup";
import { Button } from "@/components/ui/button";
import { ARTICLES, SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";
import {
  Search, Send, ArrowRight, ShieldCheck, Unlock, Timer, Radio, FileCode2, Fingerprint,
  Network, FileText, Globe2, CircleDashed, CheckCircle2, Users,
} from "lucide-react";

const PIPELINE = [
  { step: "01", label: "Submitted", note: "Online form, ID issued instantly" },
  { step: "02", label: "Editorial screening", note: "Scope, ethics, similarity check" },
  { step: "03", label: "Double-blind peer review", note: "Minimum two independent reviewers" },
  { step: "04", label: "Decision", note: "Accept · revise · reject, with reports" },
  { step: "05", label: "Published", note: "HTML + PDF, DOI, indexer metadata" },
];

const COMMITMENTS = [
  { icon: ShieldCheck, value: "Double-blind", label: "Peer review on every research article" },
  { icon: Unlock, value: JOURNAL.license.name, label: "Immediate open access, authors keep copyright" },
  { icon: Timer, value: "US$0", label: "To submit; APC only after acceptance" },
  { icon: Radio, value: "Continuous", label: "Articles go live as soon as they are ready" },
];

const DISCOVERY = [
  { icon: FileCode2, title: "Scholar-ready pages", body: "Every article has its own permanent URL, pre-rendered HTML and Highwire citation tags that Google Scholar reads directly." },
  { icon: Fingerprint, title: "Persistent identifiers", body: "Crossref DOIs for every article once registration is live, and ORCID iDs linked for every author who has one." },
  { icon: Network, title: "Open harvesting", body: "An OAI-PMH endpoint, sitemap, RSS feed and schema.org JSON-LD let BASE, OpenAlex and other aggregators pick up new work automatically." },
  { icon: FileText, title: "Full text, two formats", body: "Readable HTML abstracts plus a typeset PDF for each article, freely downloadable with no login or paywall." },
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
  const latest = ARTICLES.filter((a) => !featured.includes(a)).slice(0, 6);

  return (
    <Layout>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="pm-ink text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="pm-eyebrow text-cyan-300/90 mb-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Open access · Peer reviewed · All specialties
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] text-white" data-testid="text-hero-title">
              Clinical evidence from every bedside, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">open to the world.</span>
            </h1>
            <p className="mt-6 text-lg text-white/70 max-w-2xl">
              {JOURNAL.title} publishes peer-reviewed research, case reports and reviews across medicine and surgery,
              with a global health lens and a publishing stack built for discoverability.
            </p>

            <form
              className="mt-8 flex items-center gap-2 rounded-xl bg-white/[0.06] ring-1 ring-white/15 p-1.5 max-w-xl focus-within:ring-cyan-300/60"
              onSubmit={(e) => { e.preventDefault(); navigate(`/articles${q ? `?q=${encodeURIComponent(q)}` : ""}`); }}
            >
              <Search className="h-4 w-4 text-white/50 ml-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles, authors, keywords…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none py-2"
                data-testid="input-hero-search"
              />
              <Button type="submit" size="sm" className="rounded-lg">Search</Button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {SPECIALTIES.slice(0, 6).map((s) => (
                <Link key={s.name} href={`/articles?specialty=${encodeURIComponent(s.name)}`}
                  className="text-xs rounded-full px-3 py-1 bg-white/5 ring-1 ring-white/10 text-white/70 hover:text-white hover:ring-white/30">
                  {s.name}
                </Link>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <Button size="lg" className="gap-2 pm-glow" onClick={() => navigate("/submit")} data-testid="button-submit-hero">
                <Send className="h-4 w-4" /> Submit a manuscript
              </Button>
              <Button size="lg" variant="ghost" className="gap-2 text-white ring-1 ring-white/20 hover:bg-white/10 hover:text-white" onClick={() => navigate("/guidelines")}>
                Author guidelines <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Pipeline console */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-black/40 ring-1 ring-white/10 backdrop-blur shadow-2xl overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="pm-mono text-[11px] text-white/40 ml-3">manuscript.lifecycle</span>
              </div>
              <ol className="p-5 space-y-4">
                {PIPELINE.map((p, i) => (
                  <li key={p.step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className={`pm-mono text-[11px] h-7 w-7 rounded-md grid place-items-center ring-1 ${i === PIPELINE.length - 1 ? "bg-emerald-400/15 ring-emerald-300/40 text-emerald-300" : "bg-cyan-400/10 ring-cyan-300/30 text-cyan-200"}`}>{p.step}</span>
                      {i < PIPELINE.length - 1 && <span className="w-px flex-1 bg-white/10 mt-1" />}
                    </div>
                    <div className="pb-1">
                      <div className="text-sm font-medium text-white">{p.label}</div>
                      <div className="pm-mono text-[11.5px] text-white/45">{p.note}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ── Commitments ─────────────────────────────────────── */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4">
          {COMMITMENTS.map((c, i) => (
            <div key={c.label} className={`py-8 px-4 sm:px-6 ${i > 0 ? "lg:border-l" : ""} ${i % 2 === 1 ? "border-l lg:border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""}`}>
              <c.icon className="h-5 w-5 text-primary mb-3" />
              <div className="font-serif text-2xl font-bold">{c.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Editor's picks ──────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="pm-eyebrow text-primary mb-2">Editor's picks</div>
            <h2 className="font-serif text-3xl font-bold mb-8">Highlighted research</h2>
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
              <h2 className="font-serif text-3xl font-bold">New articles</h2>
            </div>
            {ARTICLES.length > 0 && (
              <Link href="/articles" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all">
                See all <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {ARTICLES.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {latest.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-10 sm:p-14 text-center pm-grid-light">
              <div className="pm-eyebrow text-primary mb-3">Volume 1 · {JOURNAL.firstYear}</div>
              <h3 className="font-serif text-2xl font-bold mb-3">The first articles are in peer review now</h3>
              <p className="text-muted-foreground max-w-xl mx-auto mb-6">
                Submissions are open across all medical and surgical specialties. Authors of the inaugural articles
                become the founding contributors of the journal's permanent record.
              </p>
              <Button onClick={() => navigate("/submit")} className="gap-2"><Send className="h-4 w-4" /> Submit to Volume 1</Button>
            </div>
          )}
        </div>
      </section>

      {/* ── Specialties ─────────────────────────────────────── */}
      <section className="py-20 bg-muted/40 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="pm-eyebrow text-primary mb-2">Scope</div>
          <h2 className="font-serif text-3xl font-bold mb-2">Every specialty, one journal</h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">From primary care to super-specialty surgery. Browse by field or submit work from any discipline not listed here.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {SPECIALTIES.map((s) => {
              const n = ARTICLES.filter((a) => a.specialty === s.name).length;
              return (
                <Link key={s.name} href={`/articles?specialty=${encodeURIComponent(s.name)}`}
                  className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 hover:border-primary/40 hover:shadow-md transition-all">
                  <span className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <s.icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-sm font-medium leading-tight flex-1">{s.name}</span>
                  {n > 0 && <span className="pm-mono text-[11px] text-muted-foreground">{n}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Discoverability stack ───────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="pm-eyebrow text-primary mb-2">Infrastructure</div>
            <h2 className="font-serif text-3xl font-bold mb-4">Built so your work gets found</h2>
            <p className="text-muted-foreground mb-8">
              Publishing is only half the job. Each article ships with the machine-readable metadata that search engines,
              citation databases and indexers rely on.
            </p>
            <div className="grid sm:grid-cols-2 gap-5">
              {DISCOVERY.map((d) => (
                <div key={d.title}>
                  <d.icon className="h-5 w-5 text-primary mb-2" />
                  <div className="font-semibold text-sm mb-1">{d.title}</div>
                  <p className="text-sm text-muted-foreground">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl pm-ink ring-1 ring-black/5 shadow-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 pm-mono text-[11px] text-white/40">articles/pm-{JOURNAL.firstYear}-001/index.html</div>
            <pre className="pm-mono text-[12px] leading-relaxed p-5 text-white/80 overflow-x-auto">
{`<meta name="citation_title" content="…">
<meta name="citation_author" content="Family, Given">
<meta name="citation_journal_title"
      content="${JOURNAL.title}">
<meta name="citation_publication_date" content="${JOURNAL.firstYear}/…">
<meta name="citation_doi" content="10.xxxxx/pm-${JOURNAL.firstYear}-001">
<meta name="citation_pdf_url" content="…/pm-${JOURNAL.firstYear}-001.pdf">
<script type="application/ld+json">
  { "@type": "ScholarlyArticle", … }
</script>`}
            </pre>
          </div>
        </div>
      </section>

      {/* ── Indexing roadmap ────────────────────────────────── */}
      <section className="py-20 bg-muted/40 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-3 gap-10">
          <div>
            <div className="pm-eyebrow text-primary mb-2">Transparency</div>
            <h2 className="font-serif text-3xl font-bold mb-4">Indexing roadmap</h2>
            <p className="text-muted-foreground">
              We list exactly where the journal stands with each database. Statuses change here only when an index
              has actually accepted the journal.
            </p>
          </div>
          <div className="lg:col-span-2 rounded-2xl border bg-card divide-y">
            {ROADMAP.map((r) => {
              const s = STATUS_STYLE[r.status];
              return (
                <div key={r.name} className="flex items-center gap-4 px-5 py-4">
                  <s.Icon className={`h-4 w-4 shrink-0 ${s.cls}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.when}</div>
                  </div>
                  <span className={`pm-mono text-[11px] uppercase ${s.cls}`}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Article types ───────────────────────────────────── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="pm-eyebrow text-primary mb-4 text-center">We publish</div>
          <div className="flex flex-wrap justify-center gap-2">
            {Object.values(ARTICLE_TYPES).map((t) => (
              <span key={t} className="rounded-full border px-4 py-1.5 text-sm bg-card">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Alerts ──────────────────────────────────────────── */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6"><AlertsSignup /></div>
      </section>

      {/* ── Join ────────────────────────────────────────────── */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="pm-ink rounded-3xl text-white p-8 sm:p-12 grid lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2">
              <Globe2 className="h-6 w-6 text-cyan-300 mb-4" />
              <h2 className="font-serif text-3xl font-bold text-white mb-3">Help build a journal the world can rely on</h2>
              <p className="text-white/65 max-w-2xl">
                We are recruiting section editors and peer reviewers in every specialty and region. Experienced
                clinicians and researchers with an indexed publication record are invited to apply.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <Button size="lg" className="gap-2" onClick={() => navigate("/submit")}><Send className="h-4 w-4" /> Submit a manuscript</Button>
              <Button size="lg" variant="ghost" className="gap-2 text-white ring-1 ring-white/20 hover:bg-white/10 hover:text-white" onClick={() => navigate("/editorial-board")}>
                <Users className="h-4 w-4" /> Join as editor or reviewer
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
