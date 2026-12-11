import { Link } from "wouter";
import { JOURNAL } from "@shared/journal";
import { PageHero } from "@/components/PageShell";
import { Facts } from "@/components/Ruled";
import { prefersReducedMotion } from "@/lib/motion";
import Layout from "@/components/Layout";
import { Separator } from "@/components/ui/separator";

/* ──────────────────────────────────────────────
   Hub definitions — links to separate pages
──────────────────────────────────────────────── */
const hubCards = [
  {
    title: "Publication Ethics",
    href: "/ethics",
    badge: "Follows COPE guidance",
    desc: "Comprehensive ethical framework covering duties of editors, reviewers, and authors; plagiarism policy; retraction guidelines; AI policy; and complaint procedures.",
  },
  {
    title: "Peer Review Process",
    href: "/peer-review",
    badge: "Double-Blind",
    desc: "Step-by-step overview of Project Medicine's double-blind peer review workflow, reviewer selection criteria, reviewer guidelines, and the appeal process.",
  },
];

/* ──────────────────────────────────────────────
   Full policy section definitions (on this page)
──────────────────────────────────────────────── */
function OpenAccessPolicy() {
  return (
    <section id="open-access" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Open Access Policy</h2>
        <p className="text-meta text-muted-foreground mt-1">BOAI-compliant open access</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <div className="border-y py-4">
            <p className="text-foreground leading-relaxed">
              This is an open access journal which means that all content is freely available
              without charge to the user or his/her institution. Users are allowed to read,
              download, copy, distribute, print, search, or link to the full texts of the
              articles, or use them for any other lawful purpose, without asking prior permission
              from the publisher or the author. This is in accordance with the{" "}
              <a
                href="https://www.budapestopenaccessinitiative.org/read/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                BOAI definition of open access
              </a>
              .
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Article Processing Charges (APCs)</h3>
            <p>
              Project Medicine does not charge readers or their institutions for access to the journal's
              content. To cover the costs of peer review management, editorial workflow, and
              digital publication, a modest Article Processing Charge (APC) is levied upon
              acceptance of a manuscript. Detailed APC information is available on the{" "}
              <Link href="/guidelines" className="pm-link">Author Guidelines</Link>{" "}
              page.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">No Embargo Period</h3>
            <p>
              All articles are made freely available immediately upon publication. There is no
              embargo period. Published articles are permanently accessible without restriction.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Indexing & Discoverability</h3>
            <p>
              Project Medicine is a new journal and is not yet indexed in any bibliographic database. Every
              article is published with Google Scholar citation metadata, schema.org data, an OAI-PMH feed and a
              sitemap so that search engines and harvesters can find it. Applications to Crossref, DOAJ and other
              indexes will be made as the journal meets each one's eligibility criteria; current status is listed
              on the About page.
            </p>
          </div>
      </div>
    </section>
  );
}

function CopyrightPolicy() {
  return (
    <section id="copyright" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Copyright & Licensing</h2>
        <p className="text-meta text-muted-foreground mt-1">CC BY 4.0 — Authors retain copyright</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Author Copyright Retention</h3>
            <p>
              Authors publishing in Project Medicine retain the copyright to their work. By submitting to
              Project Medicine, authors grant the journal a licence to first publish the work. Authors are
              free to share, reuse, and distribute their work for any purpose, provided they
              acknowledge the original publication in Project Medicine.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Creative Commons Attribution 4.0 International (CC BY 4.0)</h3>
            <div className="border-y py-4">
              <p className="mb-3">
                All articles published in Project Medicine are licensed under the{" "}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/legalcode"
                  className="pm-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Creative Commons Attribution 4.0 International (CC BY 4.0) licence
                </a>
                . Under this licence, anyone may:
              </p>
              <ul className="border-y pm-ruled">
                {[
                  { right: "Share", desc: "Copy and redistribute the material in any medium or format." },
                  { right: "Adapt", desc: "Remix, transform, and build upon the material for any purpose, even commercially." },
                ].map((item) => (
                  <li key={item.right} className="py-2">
                    <span><strong className="text-foreground">{item.right}:</strong> {item.desc}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3">
                <strong className="text-foreground">Attribution requirement:</strong> Reusers must give appropriate
                credit, provide a link to the licence, and indicate if changes were made. They may
                do so in any reasonable manner, but not in any way that suggests the licensor
                endorses the reuse.
              </p>
            </div>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Self-Archiving & Preprints</h3>
            <p>
              Authors may post their manuscript to a preprint server (e.g.,{" "}
              <a href="https://www.medrxiv.org/" className="pm-link" target="_blank" rel="noopener noreferrer">medRxiv</a>,{" "}
              <a href="https://www.biorxiv.org/" className="pm-link" target="_blank" rel="noopener noreferrer">bioRxiv</a>)
              at any time — before, during, or after submission to Project Medicine — provided that the
              submission to Project Medicine is disclosed during submission and the preprint is updated with
              a link to the published article upon acceptance. Authors may self-archive the
              accepted or published version of their article in their institutional repository or
              personal website at any time.
            </p>
          </div>
      </div>
    </section>
  );
}

function PlagiarismPolicySummary() {
  return (
    <section id="plagiarism" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Plagiarism Policy</h2>
        <p className="text-meta text-muted-foreground mt-1">Maximum 15% similarity threshold</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <p>
            Project Medicine maintains a zero-tolerance policy toward all forms of plagiarism. All submitted
            manuscripts are screened using{" "}
            <a
              href="https://www.ithenticate.com/"
              className="pm-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              iThenticate
            </a>{" "}
            and/or Turnitin before peer review.
          </p>
          <div className="border-y py-4">
            <p className="pm-h3 text-foreground mb-2">Maximum Similarity: 15%</p>
            <p>
              The overall similarity index must not exceed <strong>15%</strong> (excluding
              references, standard methodology phrases, and properly quoted text). Individual source
              matches must not exceed 5%.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Consequences</h3>
            <Facts
              rows={[
                ["Pre-review", "Returned without review"],
                ["Under review", "Rejected; institution notified"],
                ["Post-acceptance", "Acceptance withdrawn"],
                ["Post-publication", "Retracted; indexers notified"],
              ]}
            />
          </div>
          <p>
            For the full plagiarism policy including definitions of plagiarism types, see the{" "}
            <Link href="/ethics" className="pm-link">Publication Ethics page</Link>
            .
          </p>
      </div>
    </section>
  );
}

function ConflictOfInterestPolicy() {
  return (
    <section id="conflict-of-interest" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Conflict of Interest Policy</h2>
        <p className="text-meta text-muted-foreground mt-1">Disclosure required at submission</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <p>
            A conflict of interest exists when a professional judgement concerning a primary
            interest (such as the validity of research) may be influenced by a secondary interest
            (such as financial gain or personal relationships). Project Medicine requires all parties — authors,
            reviewers, and editors — to declare conflicts of interest at the time of submission or
            invitation.
          </p>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Author Disclosure Requirements</h3>
            <p className="mb-2">
              All authors must disclose in the manuscript any financial or personal conflicts of
              interest that could have influenced the work. Disclosures must include, but are not
              limited to:
            </p>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Employment or consultancy for organisations with a financial interest in the results</li>
              <li>Ownership of stock or shares in companies related to the research</li>
              <li>Honoraria, speaker fees, or advisory board memberships</li>
              <li>Patent ownership or pending applications related to the research</li>
              <li>Research grants or other funding received from commercial sources</li>
            </ul>
            <p className="mt-3">
              If no conflicts exist, authors must include the statement: <em>"The authors declare
              no conflicts of interest."</em>
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Reviewer & Editor Conflicts</h3>
            <p>
              Reviewers and editors who identify a conflict of interest with an assigned manuscript
              must declare it and recuse themselves immediately. Reviewers must not accept manuscripts
              in which they have a direct conflict. Editors who are co-authors on a submission must
              hand the manuscript to another editor and play no role in the review process.
            </p>
          </div>
          <div className="border-t pt-4">
            <p>
              Project Medicine follows the{" "}
              <a
                href="https://www.icmje.org/conflicts-of-interest/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                ICMJE's recommendations on conflicts of interest
              </a>{" "}
              and uses the ICMJE Disclosure Form as the standard for author declarations.
            </p>
          </div>
      </div>
    </section>
  );
}

function DataSharingPolicy() {
  return (
    <section id="data-sharing" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Data Sharing Policy</h2>
        <p className="text-meta text-muted-foreground mt-1">Transparency & reproducibility</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <p>
            Project Medicine endorses open science and encourages authors to share the data underlying their
            published articles in publicly accessible repositories wherever ethically and legally
            permissible.
          </p>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Data Availability Statement</h3>
            <p>
              All manuscripts must include a Data Availability Statement immediately before the
              References section. This statement must clearly indicate whether and how the data
              supporting the study's findings can be accessed.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Recommended Repositories</h3>
            <Facts
              rows={[
                ["Figshare / Zenodo", "General purpose data sharing"],
                ["Dryad", "Life sciences and medicine"],
                ["NCBI (GenBank, GEO)", "Genomics & molecular data"],
                ["ClinicalTrials.gov", "Clinical trial protocols & data"],
                ["Open Science Framework", "Protocols, preregistrations, code"],
                ["GitHub", "Analysis code and software"],
              ]}
            />
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Clinical Trial Registration</h3>
            <p>
              All clinical trials must be registered in a WHO-approved primary clinical trials
              registry (e.g.,{" "}
              <a href="https://clinicaltrials.gov" className="pm-link" target="_blank" rel="noopener noreferrer">
                ClinicalTrials.gov
              </a>
              ,{" "}
              <a href="https://ctri.nic.in" className="pm-link" target="_blank" rel="noopener noreferrer">
                CTRI
              </a>
              ) before patient enrolment begins. The trial registration number must be included in
              the manuscript Abstract.
            </p>
          </div>
      </div>
    </section>
  );
}

function DigitalPreservationPolicy() {
  return (
    <section id="digital-preservation" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Digital Preservation</h2>
        <p className="text-meta text-muted-foreground mt-1">Long-term archival planning</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <p>
            Project Medicine is committed to the long-term preservation and accessibility of all published
            articles. Ensuring permanent access to the scientific record is a fundamental
            responsibility of scholarly publishing.
          </p>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Current Measures</h3>
            <ul className="border-y pm-ruled">
              {[
                "Every article has a permanent URL on the journal website; Crossref DOIs will be assigned to all articles once Crossref membership is active.",
                "Full-text articles are maintained on the Project Medicine website with redundant server backups.",
                "Article metadata is openly available for harvesting through OAI-PMH (Dublin Core), RSS and a public sitemap.",
              ].map((item, i) => (
                <li key={i} className="py-2.5">
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-y py-4">
            <p className="pm-h3 text-foreground mb-2">Planned: Third-Party Archival</p>
            <p className="leading-relaxed">
              Project Medicine plans to register with recognised digital preservation networks including{" "}
              <a
                href="https://www.lockss.org/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                LOCKSS (Lots of Copies Keep Stuff Safe)
              </a>
              ,{" "}
              <a
                href="https://www.clockss.org/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                CLOCKSS (Controlled LOCKSS)
              </a>
              , and/or{" "}
              <a
                href="https://www.portico.org/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Portico
              </a>{" "}
              to ensure continued access to published content in the event the journal ceases
              publication. These archival services are considered best practice for open access
              journals seeking indexing in DOAJ, PubMed Central, and Scopus.
            </p>
          </div>
      </div>
    </section>
  );
}

function GenerativeAIPolicy() {
  return (
    <section id="generative-ai" className="scroll-mt-24">
      <header className="mb-5">
        <h2 className="pm-h2">Generative AI Policy</h2>
        <p className="text-meta text-muted-foreground mt-1">DOAJ/Scopus 2025 compliant</p>
      </header>
      <div className="space-y-4 text-ui text-foreground/85 leading-relaxed">
          <p>
            In line with the recommendations of DOAJ, Scopus, COPE, and the major indexing
            organisations (2024–2025), Project Medicine has adopted a clear policy on the use of generative
            artificial intelligence (AI) tools in the preparation and review of manuscripts.
          </p>
          <div className="border-y py-4">
            <p className="pm-h3 text-foreground mb-2">AI Cannot Be Listed as an Author</p>
            <p>
              AI tools (including but not limited to ChatGPT, Claude, Gemini, Copilot, and similar
              LLMs) do not meet the ICMJE criteria for authorship and cannot be listed as authors
              of any manuscript submitted to or published in Project Medicine. Any attempt to list an AI
              system as an author will result in immediate rejection.
            </p>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Permitted Uses</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Language editing, grammar correction, and improving readability of author-written text</li>
              <li>Literature summarisation (authors are responsible for verifying accuracy)</li>
              <li>Generating or debugging analysis code (authors must validate all outputs)</li>
              <li>Creating figures or graphics (tool and version must be disclosed)</li>
            </ul>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Prohibited Uses</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Generating fabricated references, citations, or clinical data</li>
              <li>Producing entire manuscript sections without substantial author intellectual input</li>
              <li>Creating or manipulating patient data, study results, or statistical outputs</li>
            </ul>
          </div>
          <div>
            <h3 className="pm-h3 text-foreground mb-2">Mandatory Disclosure</h3>
            <p>
              Any significant use of AI tools must be disclosed in the <em>Methods</em> section
              (for AI-assisted research) and/or in the <em>Acknowledgements</em> section. The
              disclosure must name the specific tool, version, and describe how it was used.
              Authors take full responsibility for the accuracy, integrity, and originality of
              all AI-assisted content.
            </p>
          </div>
          <p>
            For the full AI policy, including sample disclosure language, see the{" "}
            <Link href="/ethics" className="pm-link">Publication Ethics page</Link>
            .
          </p>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────
   Page quick-nav items
──────────────────────────────────────────────── */
const quickNavItems = [
  { label: "Open Access", id: "open-access" },
  { label: "Copyright & Licensing", id: "copyright" },
  { label: "Plagiarism", id: "plagiarism" },
  { label: "Conflict of Interest", id: "conflict-of-interest" },
  { label: "Data Sharing", id: "data-sharing" },
  { label: "Digital Preservation", id: "digital-preservation" },
  { label: "Generative AI", id: "generative-ai" },
];

export default function Policies() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <Layout>
      <PageHero eyebrow="Journal policies" title="Policies & Guidelines" lead="Project Medicine's complete policy framework — covering publication ethics, peer review, open access, copyright, plagiarism, data sharing, and digital preservation — is built to COPE, DOAJ and ICMJE guidance. Memberships and indexing applications are planned.">
          <p className="mt-6 pm-mono text-meta text-muted-foreground">{["COPE", "DOAJ", "ICMJE"].join(" · ")}</p>
      </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-3xl space-y-12">

        <nav aria-label="Policy sections" data-testid="policies-quicknav">
          <p className="text-meta text-muted-foreground mb-2">
            Quick navigation
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ui">
            {quickNavItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => { e.preventDefault(); scrollTo(item.id); }}
                  className="pm-link"
                  data-testid={`quicknav-${item.id}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section>
          <h2 className="pm-h2 mb-5">Core Policy Documents</h2>
          <ul className="border-y pm-ruled">
            {hubCards.map((card) => (
              <li
                key={card.href}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-4"
                data-testid={`policy-card-${card.title.toLowerCase().replace(/\s/g, '-')}`}
              >
                <div className="min-w-0">
                  <h3 className="pm-h3"><Link href={card.href} className="pm-link">{card.title}</Link></h3>
                  <p className="mt-1 text-ui text-muted-foreground leading-relaxed">{card.desc}</p>
                  <p className="mt-2 text-ui"><Link href={card.href} className="pm-link">View full policy</Link></p>
                </div>
                <span className="pm-mono text-meta text-muted-foreground whitespace-nowrap pt-0.5">{card.badge}</span>
              </li>
            ))}
          </ul>
        </section>

        <Separator />

        <OpenAccessPolicy />
        <Separator />
        <CopyrightPolicy />
        <Separator />
        <PlagiarismPolicySummary />
        <Separator />
        <ConflictOfInterestPolicy />
        <Separator />
        <DataSharingPolicy />
        <Separator />
        <DigitalPreservationPolicy />
        <Separator />
        <GenerativeAIPolicy />

        <p className="text-ui text-muted-foreground leading-relaxed border-t pt-6">
          All policies are reviewed annually and updated as necessary to reflect changes in
          publication ethics standards, indexing requirements, and best practices. For questions
          about any of these policies, please contact the editorial office at{" "}
          <a href={`mailto:${JOURNAL.editorialEmail}`} className="pm-link">
            {JOURNAL.editorialEmail}
          </a>
          . Policy last updated: April 2025.
        </p>

        </div>
      </div>
    </Layout>
  );
}
