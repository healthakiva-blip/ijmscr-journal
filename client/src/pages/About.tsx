import Seam from "@/components/motion/Seam";
import { Link } from "wouter";
import Ecg from "@/components/vfx/Ecg";
import Layout from "@/components/Layout";
import { SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";
import { Target, Eye, CircleDashed } from "lucide-react";

const INDEXING = [
  ["Google Scholar", "From the first published article"],
  ["Crossref (DOI registration)", "Membership application in preparation"],
  ["ISSN (online)", "Application after the first articles are online"],
  ["OpenAlex, Dimensions, BASE", "Automatic once DOIs and OAI-PMH are live"],
  ["DOAJ", "Eligible after 10 published research articles"],
  ["PubMed Central", "Target: 2-year publishing record and 25+ articles"],
  ["Scopus, Embase", "After a sustained publishing record"],
];

export default function About() {
  const facts: Array<[string, string]> = [
    ["Full title", JOURNAL.title],
    ["Abbreviation", `${JOURNAL.abbreviation} (provisional)`],
    ["Publisher", `${JOURNAL.publisher}, ${JOURNAL.publisherLocation}`],
    ["Editor-in-Chief", JOURNAL.editorInChief],
    ["eISSN", JOURNAL.eissn ?? "Application in progress"],
    ["Publication model", JOURNAL.publicationModel],
    ["Peer review", "Double-blind, minimum two reviewers"],
    ["Access & licence", `Immediate open access, ${JOURNAL.license.name}`],
    ["Language", "English"],
    ["Format", "Online (HTML + PDF)"],
  ];

  return (
    <Layout>
      <section className="pm-ink pm-grain text-white overflow-hidden isolate">
        <div className="pm-mesh" aria-hidden="true" />
        <Ecg className="absolute bottom-0 left-0 w-full h-8 opacity-60 pointer-events-none" beats={12} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="pm-eyebrow text-sky-200 mb-3">About</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-3">{JOURNAL.title}</h1>
          <p className="text-white/70 max-w-3xl">{JOURNAL.scope}</p>
        </div>
      </section>
      <Seam from="inkBottom" to="page" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="font-serif text-2xl font-semibold mb-3">About the journal</h2>
            <div className="space-y-3 text-muted-foreground">
              <p>
                {JOURNAL.shortName} is a peer-reviewed, open-access journal published by {JOURNAL.publisher}. It accepts
                original research, case reports and case series, systematic reviews and meta-analyses, narrative reviews,
                short communications and letters across every medical and surgical specialty.
              </p>
              <p>
                The journal takes a global health perspective: we welcome work from any country and any care setting,
                from rural primary care to tertiary surgical centres, and we particularly value research from settings
                that are under-represented in the medical literature.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold mb-4">Scope</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SPECIALTIES.map((s) => (
                <div key={s.name} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                  <s.icon className="h-4 w-4 text-primary shrink-0" /> {s.name}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-3">Submissions from specialties not listed here are equally welcome.</p>
          </section>

          <section className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border p-5">
              <Target className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Mission</h3>
              <p className="text-sm text-muted-foreground">
                Publish sound clinical and surgical evidence quickly and openly, with rigorous peer review and the
                metadata that makes every article discoverable worldwide.
              </p>
            </div>
            <div className="rounded-xl border p-5">
              <Eye className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Vision</h3>
              <p className="text-sm text-muted-foreground">
                Become a trusted, indexed home for practice-changing research from every region, including
                PubMed Central inclusion once the journal meets its eligibility requirements.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold mb-4">Article types</h2>
            <div className="flex flex-wrap gap-2">
              {Object.values(ARTICLE_TYPES).map((t) => <span key={t} className="rounded-full border px-3 py-1 text-sm">{t}</span>)}
            </div>
            <p className="text-sm text-muted-foreground mt-3">
              Word limits and structure for each type are in the <Link href="/guidelines" className="text-primary hover:underline">author guidelines</Link>.
            </p>
          </section>

          <section id="indexing">
            <h2 className="font-serif text-2xl font-semibold mb-2">Indexing status</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {JOURNAL.shortName} is a new journal and is not yet indexed in any database. This list shows our
              roadmap honestly; an entry changes only when that database has accepted the journal.
            </p>
            <div className="rounded-xl border divide-y">
              {INDEXING.map(([name, when]) => (
                <div key={name} className="flex items-center gap-3 px-4 py-3">
                  <CircleDashed className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium flex-1">{name}</span>
                  <span className="text-xs text-muted-foreground text-right">{when}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border p-5 text-sm">
            <h2 className="pm-eyebrow text-muted-foreground mb-3">Journal information</h2>
            <dl className="space-y-3">
            {facts.map(([k, v]) => (
              <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
            </dl>
          </div>
          <div className="rounded-xl border p-5 text-sm space-y-2">
            <div className="pm-eyebrow text-muted-foreground">Contact</div>
            <p>Editorial office: <a className="text-primary" href={`mailto:${JOURNAL.editorialEmail}`}>{JOURNAL.editorialEmail}</a></p>
            <p>WhatsApp: {JOURNAL.whatsapp}</p>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
