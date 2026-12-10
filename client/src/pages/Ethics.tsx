import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Shield,
  Users,
  UserCheck,
  Eye,
  BookOpen,
  AlertTriangle,
  RefreshCcw,
  Database,
  Bot,
  MessageSquare,
  Scale,
  CheckCircle2,
  FileWarning,
} from "lucide-react";

const sections = [
  {
    id: "cope-compliance",
    icon: Shield,
    title: "COPE Compliance Statement",
    content: (
      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
        <p>
          Project Medicine: Global Health & Surgery is committed to
          upholding the highest standards of publication ethics and quality. Project Medicine adheres to the
          principles and guidelines established by the{" "}
          <a
            href="https://publicationethics.org/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Committee on Publication Ethics (COPE)
          </a>
          , the{" "}
          <a
            href="https://www.icmje.org/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            International Committee of Medical Journal Editors (ICMJE)
          </a>
          , the{" "}
          <a
            href="https://wame.org/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            World Association of Medical Editors (WAME)
          </a>
          , and the{" "}
          <a
            href="https://www.doaj.org/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Directory of Open Access Journals (DOAJ)
          </a>{" "}
          criteria.
        </p>
        <p>
          All parties involved in the publishing process — authors, peer reviewers, editors, and the
          publisher — are expected to comply with these ethical standards. The integrity of the
          academic record, the avoidance of business needs compromising intellectual and ethical
          standards, and the willingness to publish corrections, clarifications, retractions, and
          apologies when needed are fundamental to these standards.
        </p>
        <p>
          Project Medicine follows the COPE Core Practices and uses the{" "}
          <a
            href="https://publicationethics.org/guidance/Flowcharts"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            COPE flowcharts
          </a>{" "}
          for handling cases of suspected misconduct, including but not limited to plagiarism, data
          fabrication, duplicate submission, authorship disputes, and undisclosed conflicts of
          interest.
        </p>
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-2">
          <p className="font-medium text-foreground text-sm mb-1">COPE Core Practices</p>
          <p>
            Project Medicine follows COPE's Core Practices for editors and publishers (COPE membership
            will be applied for once the journal is eligible). Any suspected
            violations of these guidelines — before or after publication — will be investigated in
            accordance with the relevant COPE guidelines.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "duties-editors",
    icon: Scale,
    title: "Duties of Editors",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <div>
          <h4 className="font-semibold text-foreground mb-2">Fair Play & Non-Discrimination</h4>
          <p>
            The Editor-in-Chief and Associate Editors evaluate submitted manuscripts exclusively on
            their intellectual merit, scientific validity, methodological rigour, and relevance to
            the journal's scope. Manuscripts are evaluated without regard to the authors' race,
            gender, sexual orientation, religious belief, ethnic origin, citizenship, or political
            philosophy. Decisions are never based on commercial considerations or the identity of
            the institution of the submitting author.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Confidentiality</h4>
          <p>
            Editors must not disclose any information about a submitted manuscript to anyone other
            than the corresponding author, reviewers, potential reviewers, other editorial advisers,
            and the publisher, as appropriate. The existence of a submitted manuscript is treated as
            confidential information. Editors must not use unpublished material disclosed in a
            submitted manuscript for their own research without the explicit written consent of the
            author(s).
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Disclosure & Conflicts of Interest</h4>
          <p>
            Editors must recuse themselves from considering manuscripts in which they have a
            conflict of interest arising from competitive, collaborative, or other relationships or
            connections with any of the authors, companies, or institutions connected to the
            submitted manuscript. In such cases, the manuscript is assigned to another editor who
            has no conflict. Editors declare their conflicts of interest in a register maintained by
            the editorial office.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Publication Decisions</h4>
          <p>
            The Editor-in-Chief is responsible for deciding which submitted manuscripts will be
            published, guided by the journal's editorial policies and constrained by legal
            requirements regarding defamation, copyright infringement, and plagiarism. The
            Editor-in-Chief may confer with other editors or reviewers in making this decision. The
            final publication decision is based on the manuscript's scientific merit, originality,
            and importance to the journal's readership.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Vigilance Over the Published Record</h4>
          <p>
            Editors will take prompt and decisive action when ethical concerns are raised about a
            published manuscript. This includes publishing corrections or retractions as necessary,
            and conducting investigations following COPE guidelines. Editors will pursue potential
            cases of research and publication misconduct to their conclusion, even if a manuscript
            has been rejected.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "duties-reviewers",
    icon: Eye,
    title: "Duties of Reviewers",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <div>
          <h4 className="font-semibold text-foreground mb-2">Contribution to Editorial Decisions</h4>
          <p>
            Peer review assists editors in making editorial decisions and, through editorial
            communication with authors, may also assist authors in improving their manuscripts.
            Reviewers who accept an invitation to review a manuscript agree to do so within the
            agreed timeframe. If a reviewer is unable to complete the review in time, they must
            notify the editorial office promptly so that alternative reviewers can be assigned.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Promptness & Standards of Objectivity</h4>
          <p>
            Reviews must be conducted objectively. Personal criticism of the author is inappropriate.
            Reviewers should express their views clearly and with supporting arguments. Review
            comments must be constructive, specific, and aimed at helping authors improve the
            quality of their manuscript, regardless of whether the reviewer recommends acceptance or
            rejection.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Confidentiality</h4>
          <p>
            Manuscripts received for review are confidential documents and must be treated as such.
            Reviewers must not share, show, or discuss the manuscript with anyone not authorised by
            the editor. The existence of a manuscript under review must not be disclosed. Reviewers
            must not use, store, or share any information from a manuscript before publication.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Acknowledgement of Sources</h4>
          <p>
            Reviewers should identify relevant published work that has not been cited by the authors.
            Any statement that an observation, derivation, or argument had been previously reported
            should be accompanied by the relevant citation. Reviewers should call the editor's
            attention to any substantial similarity or overlap between the manuscript under
            consideration and any other published paper of which they are aware.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Disclosure & Conflicts of Interest</h4>
          <p>
            Reviewers must not accept manuscripts for review when they have conflicts of interest
            resulting from competitive, collaborative, or other relationships or connections with
            the authors, companies, or institutions connected to the manuscript. Any reviewer who
            identifies such a conflict must decline the review invitation and notify the editorial
            office. Privileged information or ideas obtained through peer review must be kept
            confidential and not used for personal advantage.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "duties-authors",
    icon: UserCheck,
    title: "Duties of Authors",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <div>
          <h4 className="font-semibold text-foreground mb-2">Reporting Standards</h4>
          <p>
            Authors of original research must present an accurate account of the work performed and
            an objective discussion of its significance. Underlying data must be represented
            accurately in the manuscript. A manuscript should contain sufficient detail and
            references to permit others to replicate the work. Fraudulent or knowingly inaccurate
            statements constitute unethical behaviour and are unacceptable. Clinical trials must be
            reported in accordance with{" "}
            <a
              href="http://www.consort-statement.org/"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              CONSORT guidelines
            </a>
            , and systematic reviews and meta-analyses in accordance with{" "}
            <a
              href="http://www.prisma-statement.org/"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              PRISMA guidelines
            </a>
            .
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Originality & Acknowledgement of Sources</h4>
          <p>
            Authors must ensure that the submitted work is entirely original. If the authors have
            used the work or words of others, these must be appropriately cited or quoted. Proper
            acknowledgment of the work of others must always be given. Authors should cite
            publications that have been influential in determining the nature of the reported work
            and avoid excessive self-citation or citation manipulation.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Multiple, Redundant, or Concurrent Submission</h4>
          <p>
            Manuscripts that have been published or are under consideration by another journal or
            publisher must not be submitted to Project Medicine. Submitting the same manuscript to more than
            one journal concurrently constitutes unethical publishing behaviour and is unacceptable.
            Authors must also disclose whether any closely related work is under consideration or
            has been published elsewhere. Redundant publication — submitting substantially the same
            data or conclusions in two different publications — is not permitted.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Authorship of a Manuscript</h4>
          <p>
            Authorship must be limited to those who have made a significant contribution to the
            conception, design, execution, or interpretation of the reported study. All those who
            have made significant contributions must be listed as co-authors. Those who have
            participated in certain substantive aspects of the research project should be
            acknowledged or listed as contributors. The corresponding author must ensure that all
            co-authors have seen and approved the final version of the manuscript and have agreed
            to its submission for publication. Ghost authorship and gift authorship are unacceptable.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Disclosure of Financial Support & Conflicts of Interest</h4>
          <p>
            All authors must disclose any financial or personal relationships with other people or
            organisations that could inappropriately influence their work. A conflict of interest
            exists when an author (or the author's institution), reviewer, or editor has financial
            or personal relationships that inappropriately influence their actions. All sources of
            financial support for the research must be disclosed in the manuscript, including grant
            numbers where available. If no funding was received, this must be stated explicitly.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Fundamental Errors in Published Work</h4>
          <p>
            When an author discovers a significant error or inaccuracy in their own published work,
            it is their obligation to promptly notify the journal's editor and cooperate with the
            editor to retract or correct the paper. If the editor or publisher learns from a third
            party that a published work contains a significant error, the author has the obligation
            to retract or correct the manuscript promptly or provide evidence to the editor of the
            correctness of the original manuscript.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Ethics Approval & Informed Consent</h4>
          <p>
            Research involving human participants must have received ethics approval from the
            relevant institutional review board or ethics committee. Authors must state the name of
            the approving body and the approval number in the Methods section. Studies involving
            human participants must confirm that informed consent was obtained from all participants.
            Animal studies must comply with institutional, national, and international guidelines
            for the care and use of laboratory animals.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "plagiarism",
    icon: FileWarning,
    title: "Plagiarism Policy",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          Project Medicine has a strict zero-tolerance policy toward plagiarism in all its forms, including
          text plagiarism, idea plagiarism, image plagiarism, and self-plagiarism. All submitted
          manuscripts are screened for originality before being sent for peer review.
        </p>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Detection Software</h4>
          <p>
            All manuscripts submitted to Project Medicine are checked using industry-standard plagiarism
            detection tools including{" "}
            <a
              href="https://www.ithenticate.com/"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              iThenticate
            </a>{" "}
            and/or Turnitin. These tools compare the submitted manuscript against a vast database
            of published literature, internet content, and previously submitted manuscripts.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Acceptable Similarity Threshold</h4>
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <p className="font-semibold text-foreground mb-1">Maximum Similarity Index: 15%</p>
            <p>
              The maximum acceptable overall similarity index is <strong>15%</strong> (excluding
              the reference list, quoted text clearly delineated with quotation marks, standard
              methodology phrases, and boilerplate language). Individual source matches must not
              exceed 5%. Manuscripts exceeding this threshold are returned to authors for revision
              before peer review can commence.
            </p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Types of Plagiarism</h4>
          <ul className="space-y-2 list-none">
            {[
              { type: "Copy & Paste Plagiarism", desc: "Verbatim copying of text from another source without proper attribution." },
              { type: "Paraphrasing Plagiarism", desc: "Rewording another's ideas or arguments without acknowledging the source." },
              { type: "Self-Plagiarism", desc: "Reusing significant portions of one's own previously published work without disclosure." },
              { type: "Mosaic Plagiarism", desc: "Combining copied phrases and paraphrased content from multiple sources." },
              { type: "Image Plagiarism", desc: "Using figures, images, or data tables from other publications without permission and attribution." },
            ].map((item) => (
              <li key={item.type} className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span><strong className="text-foreground">{item.type}:</strong> {item.desc}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Consequences of Plagiarism</h4>
          <p className="mb-3">
            Depending on the extent and nature of the plagiarism detected, the following actions
            may be taken:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { stage: "Pre-submission", action: "Manuscript returned without review; author notified" },
              { stage: "Under review", action: "Review suspended; manuscript rejected; authors' institution may be notified" },
              { stage: "Post-acceptance", action: "Acceptance withdrawn; manuscript removed from queue" },
              { stage: "Post-publication", action: "Article retracted with a public retraction notice; indexing agencies notified" },
            ].map((item) => (
              <div key={item.stage} className="bg-muted/40 rounded-lg p-3">
                <p className="font-semibold text-foreground text-xs mb-1">{item.stage}</p>
                <p className="text-xs">{item.action}</p>
              </div>
            ))}
          </div>
        </div>
        <p>
          In all confirmed cases of plagiarism, the authors' institutions and funding agencies may
          be notified, and the matter may be reported to COPE for further guidance. Authors have
          the right to respond before any formal action is taken.
        </p>
      </div>
    ),
  },
  {
    id: "retraction",
    icon: RefreshCcw,
    title: "Retraction & Correction Policy",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          Project Medicine follows the{" "}
          <a
            href="https://publicationethics.org/retraction-guidelines"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            COPE Retraction Guidelines
          </a>{" "}
          for handling post-publication corrections, retractions, and expressions of concern. The
          journal is committed to maintaining the integrity of the scientific record.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Erratum",
              color: "border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20",
              badge: "Publisher Error",
              desc: "An erratum is issued to correct an error introduced by the publisher that affects the accuracy of the published content (e.g., typographical errors in figures, tables, or text introduced during production). The original article remains accessible and is linked to the erratum notice.",
            },
            {
              title: "Corrigendum",
              color: "border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20",
              badge: "Author Error",
              desc: "A corrigendum is issued at the request of the author(s) to correct a significant error originating from the authors — such as errors in data, calculations, or interpretation — that do not invalidate the paper's conclusions. The correction is linked bidirectionally to the original article.",
            },
            {
              title: "Retraction",
              color: "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20",
              badge: "Article Invalidated",
              desc: "An article is retracted when there is clear evidence of fabricated or falsified data, plagiarism, duplicate publication, undisclosed major conflicts of interest, or fundamental errors that invalidate the conclusions. A retraction notice is published identifying the reason(s) for retraction, remains linked to the original article, and is indexed by all abstracting services.",
            },
            {
              title: "Expression of Concern",
              color: "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20",
              badge: "Under Investigation",
              desc: "An expression of concern is issued when there is inconclusive evidence of research or publication misconduct, when an investigation is ongoing and inconclusive, or when there are unresolved concerns about author conduct that may affect the reliability of published data. It alerts readers to the concern while investigation proceeds.",
            },
          ].map((item) => (
            <div key={item.title} className={`rounded-lg border p-4 ${item.color}`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                <Badge variant="outline" className="text-xs">{item.badge}</Badge>
              </div>
              <p className="text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Process for Post-Publication Corrections</h4>
          <ol className="space-y-2 list-decimal list-inside">
            <li>Concerns may be raised by any party (authors, readers, reviewers, or editors) by contacting the editorial office.</li>
            <li>The editorial team acknowledges receipt within 5 working days and initiates a formal review.</li>
            <li>The authors of the affected article are given an opportunity to respond to the concerns raised.</li>
            <li>The Editor-in-Chief makes a decision following the relevant COPE guidelines.</li>
            <li>The appropriate notice (erratum, corrigendum, retraction, or expression of concern) is published and linked to the original article.</li>
            <li>All relevant indexing services and abstracting databases are notified.</li>
          </ol>
        </div>
      </div>
    ),
  },
  {
    id: "data-sharing",
    icon: Database,
    title: "Data Sharing & Reproducibility",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          Project Medicine strongly encourages open science practices and supports the principles of research
          transparency, reproducibility, and data sharing. Authors are encouraged to make underlying
          research data, analysis scripts, and supplementary materials openly available wherever
          ethically and legally permissible.
        </p>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Data Availability Statement</h4>
          <p>
            All manuscripts must include a Data Availability Statement at the end of the manuscript
            (before the References section), clearly indicating whether the data supporting the
            findings of the study are available, and if so, where and under what conditions they
            can be accessed. Acceptable statements include:
          </p>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Data are available from the corresponding author upon reasonable request.</li>
            <li>All data generated or analysed during this study are included in this published article and its supplementary materials.</li>
            <li>The datasets used and/or analysed are available in a named public repository (with DOI or URL).</li>
            <li>The data used are subject to ethical restrictions and cannot be publicly shared; access may be granted upon request to the ethics committee.</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Recommended Data Repositories</h4>
          <p className="mb-2">
            Authors are encouraged to deposit their data in publicly accessible, discipline-appropriate repositories before submission, and to provide the accession number or DOI in the manuscript. Recommended repositories include:
          </p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Figshare, Zenodo, or Dryad (general purpose)</li>
            <li>NCBI databases (GenBank, GEO, dbSNP) for genomics/molecular data</li>
            <li>ClinicalTrials.gov for clinical trial data</li>
            <li>Open Science Framework (OSF) for study protocols and preregistrations</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Reproducibility</h4>
          <p>
            Authors should provide sufficient methodological detail for the results to be
            independently reproduced. For computational analyses, sharing analysis code (e.g., via
            GitHub or OSF) is strongly encouraged. For clinical trials, authors must provide the
            trial registration number (ClinicalTrials.gov or equivalent) obtained before patient
            enrolment. For systematic reviews, prospective registration with PROSPERO is encouraged.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "ai-policy",
    icon: Bot,
    title: "AI & Large Language Model (LLM) Policy",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          In line with the emerging recommendations of DOAJ, Scopus, and leading publishers (2024–2025),
          Project Medicine has adopted a clear policy on the use of artificial intelligence (AI) tools and
          large language models (LLMs) in the preparation of manuscripts.
        </p>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Authorship of AI Tools</h4>
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p>
              <strong className="text-foreground">AI tools and LLMs (e.g., ChatGPT, Claude, Gemini, Copilot, or similar) cannot be listed as authors.</strong>{" "}
              Authorship requires accountability for the integrity of the work, which AI tools
              cannot provide. Any researcher who includes an AI system as an author will have their
              manuscript rejected.
            </p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Permitted Uses of AI</h4>
          <p className="mb-2">Authors may use AI tools in a supporting capacity for tasks such as:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Language editing, grammar correction, and improving readability</li>
            <li>Summarising or paraphrasing literature (authors retain responsibility for accuracy)</li>
            <li>Generating code for statistical analyses (code must be validated by the authors)</li>
            <li>Assisting with figure creation (source must be acknowledged)</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Mandatory Disclosure</h4>
          <p>
            Authors must disclose any significant use of AI or LLM tools in the preparation of
            their manuscript. This disclosure must appear in the <em>Methods</em> section (for
            AI-assisted research processes) and/or in the <em>Acknowledgements</em> section. The
            disclosure must specify the tool(s) used, the version, and the nature of their use.
            For example:
          </p>
          <div className="bg-muted/50 border rounded p-3 mt-2 font-mono text-xs">
            "The authors used ChatGPT-4o (OpenAI, version May 2024) to assist with language editing
            of the Discussion section. The authors reviewed and take full responsibility for the
            final content."
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Author Responsibility</h4>
          <p>
            Authors are fully responsible for the accuracy, integrity, and originality of all
            AI-assisted content in their manuscripts. AI tools must not be used to generate
            fabricated references, clinical data, statistical outputs, or patient information. The
            use of AI to produce entire sections of a manuscript without significant intellectual
            input from the authors may constitute a violation of the journal's authorship and
            originality policies and may result in rejection or retraction.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "complaints",
    icon: MessageSquare,
    title: "Complaints & Appeals Procedure",
    content: (
      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          Project Medicine is committed to providing a fair and transparent process for handling complaints
          and appeals from authors, reviewers, readers, and other stakeholders, in accordance with
          COPE guidelines.
        </p>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Appeal Against Editorial Decision</h4>
          <p>
            Authors who believe their manuscript has been unfairly rejected may submit a formal
            appeal to the Editor-in-Chief within <strong>30 days</strong> of receiving the decision.
            The appeal must:
          </p>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Be submitted in writing to <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">support@akivahealth.com</a> with the subject line "Appeal: [Manuscript ID]"</li>
            <li>Provide a detailed, point-by-point rebuttal of the reasons for rejection</li>
            <li>Provide evidence that the decision was based on a significant error of judgement or factual mistake</li>
            <li>Not include new data or substantially revised content (such revisions should be submitted as a new manuscript)</li>
          </ul>
          <p className="mt-2">
            Appeals are reviewed by the Editor-in-Chief (or a designated Senior Editor who was not
            involved in the original decision). A response is provided within <strong>30 days</strong>
            of receipt of the appeal. The decision on appeal is final.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Complaints About Editorial Conduct</h4>
          <p>
            Complaints about editorial conduct (e.g., bias, misconduct, breach of confidentiality,
            or conflicts of interest) should be directed to the Editor-in-Chief at{" "}
            <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">
              support@akivahealth.com
            </a>
            . If the complaint involves the Editor-in-Chief, it should be directed to the publisher,
            Triyugnarayan Group. All complaints will be acknowledged within 5 working days and
            investigated thoroughly.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Reporting Suspected Research Misconduct</h4>
          <p>
            If you have concerns about the integrity of a manuscript under review or a published
            article — including suspected plagiarism, data fabrication, data falsification, or
            inappropriate authorship — please contact the editorial office at{" "}
            <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">
              support@akivahealth.com
            </a>
            . All reports are treated confidentially. Where appropriate, investigations are
            conducted following the relevant{" "}
            <a
              href="https://publicationethics.org/guidance/Flowcharts"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              COPE flowcharts
            </a>
            .
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground mb-2">Escalation</h4>
          <p>
            If a complainant is not satisfied with the journal's response, they may escalate the
            matter to COPE. COPE will handle allegations of misconduct against editors or journals
            that are COPE members. Authors may also contact their national or institutional
            research integrity officer.
          </p>
        </div>
      </div>
    ),
  },
];

export default function Ethics() {
  return (
    <Layout>
      {/* Hero */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-start gap-4">
            <Shield className="h-10 w-10 text-white/80 shrink-0 mt-1" />
            <div>
              <Badge className="bg-white/20 text-white border-white/30 mb-3 hover:bg-white/25">
                COPE Compliant
              </Badge>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3 text-white">
                Publication Ethics & Malpractice Statement
              </h1>
              <p className="text-white/80 text-sm sm:text-base max-w-2xl leading-relaxed">
                Project Medicine's comprehensive ethical framework governing the responsibilities of editors,
                reviewers, and authors — aligned with COPE, ICMJE, WAME, and DOAJ standards.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {["COPE", "ICMJE", "WAME", "DOAJ", "CONSORT"].map((org) => (
                  <Badge key={org} className="bg-white/15 text-white border-white/25 text-xs hover:bg-white/20">
                    {org}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro card */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-5">
            <div className="flex gap-3">
              <BookOpen className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  This statement describes the ethical standards adopted by Project Medicine and applies to
                  all parties involved in the publication process. It is based on{" "}
                  <a
                    href="https://publicationethics.org/core-practices"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    COPE's Core Practices
                  </a>{" "}
                  and the{" "}
                  <a
                    href="https://www.icmje.org/recommendations/"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ICMJE Recommendations for the Conduct, Reporting, Editing, and Publication of
                    Scholarly Work in Medical Journals
                  </a>
                  . Failure to adhere to these standards may result in rejection, retraction, or
                  notification of the author's institution.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Accordion sections */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Accordion type="multiple" defaultValue={["cope-compliance"]} className="space-y-3" data-testid="ethics-accordion">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <AccordionItem
                key={section.id}
                value={section.id}
                className="border rounded-lg bg-card shadow-sm px-1"
                data-testid={`accordion-item-${section.id}`}
              >
                <AccordionTrigger
                  className="px-4 py-4 hover:no-underline [&[data-state=open]>div>svg.chevron]:rotate-180"
                  data-testid={`accordion-trigger-${section.id}`}
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-1.5 rounded-md bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-semibold text-sm sm:text-base">{section.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 pt-1">
                  {section.content}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>

        {/* Footer attribution */}
        <Card className="mt-8 bg-muted/30">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Users className="h-6 w-6 text-primary shrink-0" />
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  Project Medicine adheres to the principles of the{" "}
                  <a
                    href="https://publicationethics.org/"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Committee on Publication Ethics (COPE)
                  </a>
                  ,{" "}
                  <a
                    href="https://www.icmje.org/"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ICMJE
                  </a>
                  ,{" "}
                  <a
                    href="https://wame.org/"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WAME
                  </a>
                  , and{" "}
                  <a
                    href="https://www.doaj.org/apply/guide/"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    DOAJ criteria
                  </a>
                  . Questions or concerns about publication ethics should be directed to the
                  editorial office at{" "}
                  <a
                    href="mailto:support@akivahealth.com"
                    className="text-primary hover:underline"
                  >
                    support@akivahealth.com
                  </a>
                  .
                </p>
                <p className="mt-2 text-xs">
                  Last updated: April 2025. This statement is reviewed annually and updated as
                  necessary to reflect changes in publication ethics standards.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
