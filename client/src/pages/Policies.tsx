import { Link } from "wouter";
import { prefersReducedMotion } from "@/lib/motion";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Eye,
  Unlock,
  Copyright,
  FileWarning,
  AlertTriangle,
  Database,
  HardDrive,
  Bot,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  BookOpen,
} from "lucide-react";

/* ──────────────────────────────────────────────
   Hub card definitions — links to separate pages
──────────────────────────────────────────────── */
const hubCards = [
  {
    icon: Shield,
    title: "Publication Ethics",
    href: "/ethics",
    badge: "COPE Compliant",
    desc: "Comprehensive ethical framework covering duties of editors, reviewers, and authors; plagiarism policy; retraction guidelines; AI policy; and complaint procedures.",
    color: "border-blue-200 dark:border-blue-800",
    iconColor: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950/20",
  },
  {
    icon: Eye,
    title: "Peer Review Process",
    href: "/peer-review",
    badge: "Double-Blind",
    desc: "Step-by-step overview of Project Medicine's double-blind peer review workflow, reviewer selection criteria, reviewer guidelines, and the appeal process.",
    color: "border-violet-200 dark:border-violet-800",
    iconColor: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-50 dark:bg-violet-950/20",
  },
];

/* ──────────────────────────────────────────────
   Full policy section definitions (on this page)
──────────────────────────────────────────────── */
function OpenAccessPolicy() {
  return (
    <section id="open-access" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
          <Unlock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Open Access Policy</h2>
          <p className="text-xs text-muted-foreground">BOAI-compliant open access</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
            <p className="text-foreground leading-relaxed">
              This is an open access journal which means that all content is freely available
              without charge to the user or his/her institution. Users are allowed to read,
              download, copy, distribute, print, search, or link to the full texts of the
              articles, or use them for any other lawful purpose, without asking prior permission
              from the publisher or the author. This is in accordance with the{" "}
              <a
                href="https://www.budapestopenaccessinitiative.org/read/"
                className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                BOAI definition of open access
              </a>
              .
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Article Processing Charges (APCs)</h3>
            <p>
              Project Medicine does not charge readers or their institutions for access to the journal's
              content. To cover the costs of peer review management, editorial workflow, and
              digital publication, a modest Article Processing Charge (APC) is levied upon
              acceptance of a manuscript. Detailed APC information is available on the{" "}
              <Link href="/guidelines">
                <span className="text-primary hover:underline cursor-pointer">Author Guidelines</span>
              </Link>{" "}
              page.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">No Embargo Period</h3>
            <p>
              All articles are made freely available immediately upon publication. There is no
              embargo period. Published articles are permanently accessible without restriction.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Indexing & Discoverability</h3>
            <p>
              Project Medicine is a new journal and is not yet indexed in any bibliographic database. Every
              article is published with Google Scholar citation metadata, schema.org data, an OAI-PMH feed and a
              sitemap so that search engines and harvesters can find it. Applications to Crossref, DOAJ and other
              indexes will be made as the journal meets each one's eligibility criteria; current status is listed
              on the About page.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function CopyrightPolicy() {
  return (
    <section id="copyright" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20">
          <Copyright className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Copyright & Licensing</h2>
          <p className="text-xs text-muted-foreground">CC BY 4.0 — Authors retain copyright</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <div>
            <h3 className="font-semibold text-foreground mb-2">Author Copyright Retention</h3>
            <p>
              Authors publishing in Project Medicine retain the copyright to their work. By submitting to
              Project Medicine, authors grant the journal a licence to first publish the work. Authors are
              free to share, reuse, and distribute their work for any purpose, provided they
              acknowledge the original publication in Project Medicine.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Creative Commons Attribution 4.0 International (CC BY 4.0)</h3>
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="mb-3">
                All articles published in Project Medicine are licensed under the{" "}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/legalcode"
                  className="text-primary hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Creative Commons Attribution 4.0 International (CC BY 4.0) licence
                </a>
                . Under this licence, anyone may:
              </p>
              <ul className="space-y-2">
                {[
                  { right: "Share", desc: "Copy and redistribute the material in any medium or format." },
                  { right: "Adapt", desc: "Remix, transform, and build upon the material for any purpose, even commercially." },
                ].map((item) => (
                  <li key={item.right} className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">{item.right}:</strong> {item.desc}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs">
                <strong className="text-foreground">Attribution requirement:</strong> Reusers must give appropriate
                credit, provide a link to the licence, and indicate if changes were made. They may
                do so in any reasonable manner, but not in any way that suggests the licensor
                endorses the reuse.
              </p>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Self-Archiving & Preprints</h3>
            <p>
              Authors may post their manuscript to a preprint server (e.g.,{" "}
              <a href="https://www.medrxiv.org/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">medRxiv</a>,{" "}
              <a href="https://www.biorxiv.org/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">bioRxiv</a>)
              at any time — before, during, or after submission to Project Medicine — provided that the
              submission to Project Medicine is disclosed during submission and the preprint is updated with
              a link to the published article upon acceptance. Authors may self-archive the
              accepted or published version of their article in their institutional repository or
              personal website at any time.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function PlagiarismPolicySummary() {
  return (
    <section id="plagiarism" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950/20">
          <FileWarning className="h-5 w-5 text-red-600 dark:text-red-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Plagiarism Policy</h2>
          <p className="text-xs text-muted-foreground">Maximum 15% similarity threshold</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            Project Medicine maintains a zero-tolerance policy toward all forms of plagiarism. All submitted
            manuscripts are screened using{" "}
            <a
              href="https://www.ithenticate.com/"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              iThenticate
            </a>{" "}
            and/or Turnitin before peer review.
          </p>
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <p className="font-semibold text-foreground text-sm">Maximum Similarity: 15%</p>
            </div>
            <p className="text-xs">
              The overall similarity index must not exceed <strong>15%</strong> (excluding
              references, standard methodology phrases, and properly quoted text). Individual source
              matches must not exceed 5%.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Consequences</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                { stage: "Pre-review", action: "Returned without review" },
                { stage: "Under review", action: "Rejected; institution notified" },
                { stage: "Post-acceptance", action: "Acceptance withdrawn" },
                { stage: "Post-publication", action: "Retracted; indexers notified" },
              ].map((item) => (
                <div key={item.stage} className="bg-muted/40 rounded-lg p-3">
                  <p className="font-semibold text-foreground text-xs">{item.stage}</p>
                  <p className="text-xs">{item.action}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs">
            For the full plagiarism policy including definitions of plagiarism types, see the{" "}
            <Link href="/ethics">
              <span className="text-primary hover:underline cursor-pointer">Publication Ethics page</span>
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    </section>
  );
}

function ConflictOfInterestPolicy() {
  return (
    <section id="conflict-of-interest" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20">
          <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Conflict of Interest Policy</h2>
          <p className="text-xs text-muted-foreground">Disclosure required at submission</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            A conflict of interest exists when a professional judgement concerning a primary
            interest (such as the validity of research) may be influenced by a secondary interest
            (such as financial gain or personal relationships). Project Medicine requires all parties — authors,
            reviewers, and editors — to declare conflicts of interest at the time of submission or
            invitation.
          </p>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Author Disclosure Requirements</h3>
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
            <h3 className="font-semibold text-foreground mb-2">Reviewer & Editor Conflicts</h3>
            <p>
              Reviewers and editors who identify a conflict of interest with an assigned manuscript
              must declare it and recuse themselves immediately. Reviewers must not accept manuscripts
              in which they have a direct conflict. Editors who are co-authors on a submission must
              hand the manuscript to another editor and play no role in the review process.
            </p>
          </div>
          <div className="bg-muted/40 rounded-lg p-4">
            <p className="text-xs">
              Project Medicine follows the{" "}
              <a
                href="https://www.icmje.org/conflicts-of-interest/"
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                ICMJE's recommendations on conflicts of interest
              </a>{" "}
              and uses the ICMJE Disclosure Form as the standard for author declarations.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function DataSharingPolicy() {
  return (
    <section id="data-sharing" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-950/20">
          <Database className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Data Sharing Policy</h2>
          <p className="text-xs text-muted-foreground">Transparency & reproducibility</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            Project Medicine endorses open science and encourages authors to share the data underlying their
            published articles in publicly accessible repositories wherever ethically and legally
            permissible.
          </p>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Data Availability Statement</h3>
            <p>
              All manuscripts must include a Data Availability Statement immediately before the
              References section. This statement must clearly indicate whether and how the data
              supporting the study's findings can be accessed.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Recommended Repositories</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                { name: "Figshare / Zenodo", use: "General purpose data sharing" },
                { name: "Dryad", use: "Life sciences and medicine" },
                { name: "NCBI (GenBank, GEO)", use: "Genomics & molecular data" },
                { name: "ClinicalTrials.gov", use: "Clinical trial protocols & data" },
                { name: "Open Science Framework", use: "Protocols, preregistrations, code" },
                { name: "GitHub", use: "Analysis code and software" },
              ].map((r) => (
                <div key={r.name} className="bg-muted/40 rounded p-2.5">
                  <p className="font-semibold text-foreground text-xs">{r.name}</p>
                  <p className="text-xs">{r.use}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Clinical Trial Registration</h3>
            <p>
              All clinical trials must be registered in a WHO-approved primary clinical trials
              registry (e.g.,{" "}
              <a href="https://clinicaltrials.gov" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                ClinicalTrials.gov
              </a>
              ,{" "}
              <a href="https://ctri.nic.in" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                CTRI
              </a>
              ) before patient enrolment begins. The trial registration number must be included in
              the manuscript Abstract.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function DigitalPreservationPolicy() {
  return (
    <section id="digital-preservation" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/40">
          <HardDrive className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Digital Preservation</h2>
          <p className="text-xs text-muted-foreground">Long-term archival planning</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            Project Medicine is committed to the long-term preservation and accessibility of all published
            articles. Ensuring permanent access to the scientific record is a fundamental
            responsibility of scholarly publishing.
          </p>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Current Measures</h3>
            <ul className="space-y-2">
              {[
                "Every article has a permanent URL on the journal website; Crossref DOIs will be assigned to all articles once Crossref membership is active.",
                "Full-text articles are maintained on the Project Medicine website with redundant server backups.",
                "Article metadata is openly available for harvesting through OAI-PMH (Dublin Core), RSS and a public sitemap.",
              ].map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <p className="font-semibold text-foreground text-sm mb-2">Planned: Third-Party Archival</p>
            <p className="text-xs leading-relaxed">
              Project Medicine plans to register with recognised digital preservation networks including{" "}
              <a
                href="https://www.lockss.org/"
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                LOCKSS (Lots of Copies Keep Stuff Safe)
              </a>
              ,{" "}
              <a
                href="https://www.clockss.org/"
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                CLOCKSS (Controlled LOCKSS)
              </a>
              , and/or{" "}
              <a
                href="https://www.portico.org/"
                className="text-primary hover:underline"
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
        </CardContent>
      </Card>
    </section>
  );
}

function GenerativeAIPolicy() {
  return (
    <section id="generative-ai" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/20">
          <Bot className="h-5 w-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-semibold">Generative AI Policy</h2>
          <p className="text-xs text-muted-foreground">DOAJ/Scopus 2025 compliant</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5 space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            In line with the recommendations of DOAJ, Scopus, COPE, and the major indexing
            organisations (2024–2025), Project Medicine has adopted a clear policy on the use of generative
            artificial intelligence (AI) tools in the preparation and review of manuscripts.
          </p>
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="font-semibold text-foreground text-sm mb-2">AI Cannot Be Listed as an Author</p>
            <p className="text-xs">
              AI tools (including but not limited to ChatGPT, Claude, Gemini, Copilot, and similar
              LLMs) do not meet the ICMJE criteria for authorship and cannot be listed as authors
              of any manuscript submitted to or published in Project Medicine. Any attempt to list an AI
              system as an author will result in immediate rejection.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Permitted Uses</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Language editing, grammar correction, and improving readability of author-written text</li>
              <li>Literature summarisation (authors are responsible for verifying accuracy)</li>
              <li>Generating or debugging analysis code (authors must validate all outputs)</li>
              <li>Creating figures or graphics (tool and version must be disclosed)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Prohibited Uses</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Generating fabricated references, citations, or clinical data</li>
              <li>Producing entire manuscript sections without substantial author intellectual input</li>
              <li>Creating or manipulating patient data, study results, or statistical outputs</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Mandatory Disclosure</h3>
            <p>
              Any significant use of AI tools must be disclosed in the <em>Methods</em> section
              (for AI-assisted research) and/or in the <em>Acknowledgements</em> section. The
              disclosure must name the specific tool, version, and describe how it was used.
              Authors take full responsibility for the accuracy, integrity, and originality of
              all AI-assisted content.
            </p>
          </div>
          <p className="text-xs">
            For the full AI policy, including sample disclosure language, see the{" "}
            <Link href="/ethics">
              <span className="text-primary hover:underline cursor-pointer">Publication Ethics page</span>
            </Link>
            .
          </p>
        </CardContent>
      </Card>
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
      {/* Hero */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-start gap-4">
            <BookOpen className="h-10 w-10 text-white/80 shrink-0 mt-1" />
            <div>
              <Badge className="bg-white/20 text-white border-white/30 mb-3 hover:bg-white/25">
                Journal Policies
              </Badge>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3 text-white">
                Policies & Guidelines
              </h1>
              <p className="text-white/80 text-sm sm:text-base max-w-2xl leading-relaxed">
                Project Medicine's complete policy framework — covering publication ethics, peer review,
                open access, copyright, plagiarism, data sharing, and digital preservation —
                meeting COPE, DOAJ, Scopus, PMC, and ISSN requirements.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {["COPE", "DOAJ", "Scopus", "PMC", "ISSN", "ICMJE"].map((org) => (
                  <Badge key={org} className="bg-white/15 text-white border-white/25 text-xs hover:bg-white/20">
                    {org}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">

        {/* Quick navigation */}
        <nav aria-label="Policy sections" data-testid="policies-quicknav">
          <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">
            Quick Navigation
          </p>
          <div className="flex flex-wrap gap-2">
            {quickNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors text-muted-foreground"
                data-testid={`quicknav-${item.id}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <Separator />

        {/* Hub cards — link to dedicated pages */}
        <section>
          <h2 className="font-serif text-xl font-semibold mb-5">Core Policy Documents</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {hubCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.href} href={card.href}>
                  <Card
                    className={`border ${card.color} hover:shadow-md transition-shadow cursor-pointer h-full`}
                    data-testid={`policy-card-${card.title.toLowerCase().replace(/\s/g, '-')}`}
                  >
                    <CardContent className="p-5">
                      <div className={`p-2 rounded-lg ${card.bgColor} inline-flex mb-3`}>
                        <Icon className={`h-5 w-5 ${card.iconColor}`} />
                      </div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-sm">{card.title}</h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <Badge variant="outline" className="text-xs">{card.badge}</Badge>
                          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
                      <div className="flex items-center gap-1 mt-3 text-primary text-xs font-medium">
                        View full policy <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <Separator />

        {/* Full policy sections on this page */}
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

        {/* Footer note */}
        <Card className="bg-muted/30 mt-4">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground leading-relaxed">
              All policies are reviewed annually and updated as necessary to reflect changes in
              publication ethics standards, indexing requirements, and best practices. For questions
              about any of these policies, please contact the editorial office at{" "}
              <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">
                support@akivahealth.com
              </a>
              . Policy last updated: April 2025.
            </p>
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
}
