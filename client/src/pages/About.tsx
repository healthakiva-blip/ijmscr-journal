import { Link } from "wouter";
import { PageHero } from "@/components/PageShell";
import Layout from "@/components/Layout";
import { Facts, RuledList } from "@/components/Ruled";
import GlobeScene from "@/components/vfx/GlobeScene";
import { SPECIALTIES } from "@/lib/content";
import { JOURNAL, ARTICLE_TYPES } from "@shared/journal";

const INDEXING = [
  ["Google Scholar", "From the first published article"],
  ["Crossref (DOI registration)", "Membership application in preparation"],
  ["ISSN (online)", "Application after the first articles are online"],
  ["OpenAlex, Dimensions, BASE", "Automatic once DOIs and OAI-PMH are live"],
  ["DOAJ", "Eligible after 10 published research articles"],
  ["PubMed Central", "Target: 2-year publishing record and 25+ articles"],
  ["Scopus, Embase", "After a sustained publishing record"],
];

const REACH = [
  { term: "Open to authors worldwide", body: "Submissions are accepted from every country and every specialty." },
  { term: "Fees and waivers", body: "Waivers follow the World Bank income classification.", link: { href: "/fees", label: "See fees" } },
  { term: "Publisher", body: `${JOURNAL.publisher}, ${JOURNAL.publisherLocation}, the one point marked in red on the globe.` },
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
    ["Access and licence", `Immediate open access, ${JOURNAL.license.name}`],
    ["Language", "English"],
    ["Format", "Online (HTML + PDF)"],
  ];

  return (
    <Layout>
      <PageHero eyebrow="About" title={JOURNAL.title} lead={JOURNAL.scope} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="pm-h2 mb-4">Journal information</h2>
            <Facts rows={facts} />
          </section>

          <section className="max-w-3xl">
            <h2 className="pm-h2 mb-3">About the journal</h2>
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
            <h2 className="pm-h2 mb-4">Scope</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 border-t pm-ruled">
              {SPECIALTIES.map((s) => (
                <li key={s.name} className="border-b py-2.5 text-ui">{s.name}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3">Submissions from specialties not listed here are equally welcome.</p>
          </section>

          <section>
            <h2 className="pm-h2 mb-4">Mission and vision</h2>
            <RuledList
              items={[
                { title: "Mission", body: "Publish sound clinical and surgical evidence quickly and openly, with rigorous peer review and the metadata that makes every article discoverable worldwide." },
                { title: "Vision", body: "Become a trusted, indexed home for practice-changing research from every region, including PubMed Central inclusion once the journal meets its eligibility requirements." },
              ]}
            />
          </section>

          <section>
            <h2 className="pm-h2 mb-4">Article types</h2>
            <ul className="flex flex-wrap gap-x-2 gap-y-1 font-serif text-xl leading-relaxed">
              {Object.values(ARTICLE_TYPES).map((t, i, all) => (
                <li key={t} className="inline-flex items-baseline gap-2">
                  {t}{i < all.length - 1 && <span className="text-muted-foreground/60" aria-hidden="true">·</span>}
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3">
              Word limits and structure for each type are in the <Link href="/guidelines" className="pm-link">author guidelines</Link>.
            </p>
          </section>

          <section id="authors-readers" aria-labelledby="authors-readers-title">
            <h2 id="authors-readers-title" className="pm-h2 mb-3">Authors and readers</h2>
            <p className="text-muted-foreground max-w-2xl mb-6">
              Clinicians in any country can submit, and every published article is free to read, download and reuse
              under {JOURNAL.license.name}, with no login and no paywall.
            </p>
            <div className="grid xl:grid-cols-2 gap-10 items-center">
              <Facts
                rows={REACH.map((r): [string, React.ReactNode] => [
                  r.term,
                  <>{r.body}{r.link && <> <Link href={r.link.href} className="pm-link">{r.link.label}</Link></>}</>,
                ])}
              />
              <figure className="w-full max-w-[520px]">
                <GlobeScene className="w-full" />
                <figcaption className="mt-3 text-meta text-muted-foreground">Drag to turn the globe</figcaption>
              </figure>
            </div>
          </section>

          <section id="indexing">
            <h2 className="pm-h2 mb-3">Indexing status</h2>
            <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
              {JOURNAL.shortName} is a new journal and is not yet indexed in any database. This list shows our
              roadmap honestly; an entry changes only when that database has accepted the journal.
            </p>
            <Facts rows={INDEXING.map(([name, when]): [string, string] => [name, when])} />
          </section>
        </div>

        <aside>
          <h2 className="pm-h2 mb-4">Contact</h2>
          <Facts
            rows={[
              ["Editorial office", <a key="m" className="pm-link" href={`mailto:${JOURNAL.editorialEmail}`}>{JOURNAL.editorialEmail}</a>],
              ["WhatsApp", JOURNAL.whatsapp],
            ]}
          />
        </aside>
      </div>
    </Layout>
  );
}
