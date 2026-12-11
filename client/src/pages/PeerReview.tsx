import Layout from "@/components/Layout";
import { PageHero } from "@/components/PageShell";
import { Facts, RuledList } from "@/components/Ruled";
import { JOURNAL } from "@shared/journal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const timelineSteps = [
  {
    label: "Submission",
    duration: "Day 0",
    description: "Manuscript submitted via online submission system. Authors receive automated acknowledgement with a unique manuscript ID.",
  },
  {
    label: "Initial screening",
    duration: "1–3 days",
    description: "Editorial office checks for completeness, scope fit, formatting compliance, and plagiarism (iThenticate/Turnitin). Manuscripts failing screening are returned without review.",
  },
  {
    label: "Reviewer assignment",
    duration: "~1 week",
    description: "Editor identifies and invites at least two independent expert reviewers with relevant expertise. Reviewers with conflicts of interest are excluded.",
  },
  {
    label: "Peer review",
    duration: "3–4 weeks",
    description: "Double-blind review: reviewers assess scientific validity, methodology, novelty, clarity, and ethical compliance. Structured review forms guide the evaluation.",
  },
  {
    label: "Editorial decision",
    duration: "~1 week",
    description: "Editor evaluates reviewer comments and makes one of four decisions: Accept, Minor Revision, Major Revision, or Reject. Decision communicated to authors with full reviewer comments.",
  },
  {
    label: "Revision",
    duration: "2–4 weeks",
    description: "Authors address reviewer comments and submit a revised manuscript along with a point-by-point response letter. Major revisions may be re-reviewed by the original reviewers.",
  },
  {
    label: "Final decision",
    duration: "1–2 weeks",
    description: "Editor makes final accept/reject decision after evaluating the revised manuscript. Accepted manuscripts proceed to production (copyediting, typesetting, proofing, and publication).",
  },
];

const decisions: Array<[string, string]> = [
  ["Accept", "Manuscript is accepted as submitted with no or only minor editorial corrections required."],
  ["Minor Revision", "Small changes needed — typically clarifications, additional references, or minor textual edits. Usually not re-reviewed."],
  ["Major Revision", "Substantial changes required — additional data, restructuring, or expanded discussion. Revised manuscript sent back to reviewers."],
  ["Reject", "Manuscript does not meet the journal's standards of scientific quality, scope, or originality. Authors may be invited to resubmit if fundamental issues can be addressed."],
];

export default function PeerReview() {
  return (
    <Layout>
      {/* Hero */}
      <PageHero eyebrow="Double-blind review" title="Peer review process" lead="Project Medicine employs a rigorous double-blind peer review process to ensure the scientific integrity, validity, and significance of all published research.">
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li>~6–8 weeks total</li>
            <li>≥2 independent reviewers</li>
            <li>Double-blind</li>
          </ul>
      </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">

        <div className="max-w-3xl space-y-12">
        {/* Overview */}
        <section>
          <h2 className="pm-h2 mb-4">Overview</h2>
          <div className="text-muted-foreground leading-relaxed space-y-3">
            <p>
              All manuscripts submitted to Project Medicine are subject to double-blind peer review, in
              which neither the authors nor the reviewers know each other's identities throughout
              the review process. This approach minimises bias and ensures that manuscripts are
              evaluated solely on their scientific merit.
            </p>
            <p>
              The review process adheres to the principles set out by the{" "}
              <a
                href="https://www.icmje.org/recommendations/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                International Committee of Medical Journal Editors (ICMJE)
              </a>{" "}
              and the{" "}
              <a
                href="https://publicationethics.org/"
                className="pm-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Committee on Publication Ethics (COPE)
              </a>
              . Every manuscript is assigned to a handling editor who is a subject-matter expert
              and is responsible for coordinating the review and making the editorial decision.
            </p>
            <p>
              Project Medicine aims to provide authors with a first decision within <strong>6–8 weeks</strong>{" "}
              of submission. We are committed to providing constructive, thorough, and timely
              reviews that help authors improve their manuscripts regardless of the final decision.
            </p>
          </div>
        </section>

        {/* Timeline */}
        <section data-testid="peer-review-timeline">
          <h2 className="pm-h2 mb-4">Review timeline</h2>
          <RuledList
            numbered
            items={timelineSteps.map((step, i) => ({
              id: `timeline-step-${i}`,
              title: step.label,
              body: step.description,
              meta: step.duration,
            }))}
          />
        </section>

        {/* Possible Decisions */}
        <section>
          <h2 className="pm-h2 mb-4">Possible editorial decisions</h2>
          <Facts
            rows={decisions.map(([label, desc]): [string, React.ReactNode] => [
              label,
              <span key={label} className="text-sm text-muted-foreground" data-testid={`decision-card-${label.toLowerCase().replace(/\s/g, '-')}`}>{desc}</span>,
            ])}
          />
        </section>
        </div>

        {/* Accordion: detailed sections */}
        <section className="max-w-3xl mt-12">
          <h2 className="pm-h2 mb-4">Detailed guidelines</h2>
          <Accordion type="multiple" defaultValue={["selection", "guidelines"]} className="border-t" data-testid="peer-review-accordion">

            <AccordionItem value="selection" className="border-b rounded-none px-0" data-testid="accordion-reviewer-selection">
              <AccordionTrigger className="py-4 hover:no-underline">
                <span className="pm-h3">Reviewer selection criteria</span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The handling editor selects reviewers based on their expertise, publication record, and
                    availability. Project Medicine uses a combination of the editorial team's network, suggestions
                    from authors (who may suggest up to 4 reviewers and up to 2 reviewers to exclude), and
                    editorial databases.
                  </p>
                  <div>
                    <h4 className="pm-h3 text-foreground mb-2">Eligibility requirements</h4>
                    <ul className="space-y-2">
                      {[
                        "Hold a doctoral degree (PhD, MD, or equivalent) or have equivalent research experience",
                        "Have published peer-reviewed research in the relevant subject area within the past 5 years",
                        "Have no conflict of interest with the manuscript's authors, their institutions, or funders",
                        "Be willing to provide a thorough, constructive review within the agreed timeframe",
                        "Have no direct connection to the submitted work (e.g., collaborator on the reported study)",
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-muted-foreground shrink-0" aria-hidden="true">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="pm-h3 text-foreground mb-2">Exclusion criteria</h4>
                    <ul className="space-y-2">
                      {[
                        "Co-authors of the submitted manuscript or any closely related work",
                        "Colleagues at the same institution as any of the authors",
                        "Individuals with financial interests in the manuscript's outcomes",
                        "Anyone who has reviewed the manuscript for another journal",
                        "Individuals suggested for exclusion by the authors (with valid justification)",
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-muted-foreground shrink-0" aria-hidden="true">–</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="guidelines" className="border-b rounded-none px-0" data-testid="accordion-reviewer-guidelines">
              <AccordionTrigger className="py-4 hover:no-underline">
                <span className="pm-h3">Reviewer guidelines</span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-1">
                <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Reviewers play a critical role in maintaining the quality and integrity of
                    published research. Project Medicine asks reviewers to evaluate manuscripts using the
                    structured review form provided, covering the following dimensions:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-x-8 border-t pm-ruled">
                    {[
                      { title: "Scientific soundness", desc: "Is the research question valid? Are the methods appropriate and rigorous? Are the statistical analyses correct?" },
                      { title: "Originality & novelty", desc: "Does the manuscript make a significant contribution to the field? Does it advance current knowledge?" },
                      { title: "Clarity & presentation", desc: "Is the manuscript clearly written and logically structured? Are figures and tables appropriate and well-labelled?" },
                      { title: "Ethical compliance", desc: "Is there evidence of ethics approval and informed consent where required? Are data availability and conflicts of interest addressed?" },
                      { title: "Reference accuracy", desc: "Are claims supported by appropriate citations? Is important relevant literature cited?" },
                      { title: "Scope fit", desc: "Is the content appropriate for Project Medicine's scope and readership?" },
                    ].map((item) => (
                      <div key={item.title} className="border-b py-3">
                        <p className="pm-h3 text-foreground mb-1">{item.title}</p>
                        <p className="text-meta">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="pm-h3 text-foreground mb-2">Review report requirements</h4>
                    <p className="mb-2">Each review report must include:</p>
                    <ul className="space-y-1.5 list-disc list-inside">
                      <li>A <strong>summary</strong> of the manuscript's main claims and contributions</li>
                      <li><strong>Major concerns</strong> that must be addressed before publication</li>
                      <li><strong>Minor concerns</strong> and suggestions for improvement</li>
                      <li>A clear <strong>recommendation</strong> (Accept / Minor Revision / Major Revision / Reject)</li>
                      <li>Any concerns about <strong>ethical issues</strong> or data integrity</li>
                    </ul>
                  </div>
                  <div className="border-t pt-4">
                    <p className="pm-h3 text-foreground mb-1">Confidentiality reminder</p>
                    <p>
                      The contents of a manuscript under review are strictly confidential. Reviewers
                      must not share, discuss, or use the manuscript for any purpose prior to
                      publication. Violation of confidentiality is a serious ethical breach and will
                      be reported following COPE guidelines.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="editor-role" className="border-b rounded-none px-0" data-testid="accordion-editor-role">
              <AccordionTrigger className="py-4 hover:no-underline">
                <span className="pm-h3">The Editor's Role</span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The handling editor oversees the entire review process for an assigned manuscript
                    and is responsible for reaching a final decision. Editors are not bound to follow
                    reviewer recommendations if they have sound reasons to deviate, but they must
                    explain the basis of their decision to the authors.
                  </p>
                  <div>
                    <h4 className="pm-h3 text-foreground mb-2">Editor responsibilities</h4>
                    <ul className="space-y-2">
                      {[
                        "Conduct an initial check for scope, completeness, and quality before assigning reviewers",
                        "Select qualified, conflict-free reviewers and monitor their progress",
                        "Evaluate reviewer comments for quality and appropriateness before sharing with authors",
                        "Make a fair, evidence-based publication decision",
                        "Communicate the decision clearly with actionable feedback",
                        "Manage revision tracking and correspondence with authors",
                        "Escalate ethical concerns to the Editor-in-Chief",
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-muted-foreground shrink-0" aria-hidden="true">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p>
                    Editors must recuse themselves from manuscripts where they have a conflict of
                    interest. They may not use unpublished information from submitted manuscripts
                    in their own research without explicit written consent from the authors.
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="appeal" className="border-b rounded-none px-0" data-testid="accordion-appeal">
              <AccordionTrigger className="py-4 hover:no-underline">
                <span className="pm-h3">Appeal process</span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Authors who believe their manuscript was rejected due to a misunderstanding or
                    significant factual error in the review may submit a formal appeal. Appeals based
                    solely on disagreement with the reviewers' scientific judgement are generally not
                    accepted.
                  </p>
                  <div>
                    <h4 className="pm-h3 text-foreground mb-2">How to appeal</h4>
                    <ol className="space-y-3 list-none">
                      {[
                        { num: "1", text: `Submit a written appeal to ${JOURNAL.editorialEmail} within 30 days of the rejection decision.` },
                        { num: "2", text: "Use the subject line: \"Appeal: [Manuscript ID] — [Short Title]\"" },
                        { num: "3", text: "Provide a point-by-point rebuttal of the specific concerns cited in the rejection letter." },
                        { num: "4", text: "Clearly identify any factual errors made by the reviewers or editor, with evidence." },
                        { num: "5", text: "Do not include new data or significant revisions in the appeal — these should form a new submission." },
                      ].map((item) => (
                        <li key={item.num} className="flex gap-3">
                          <span className="pm-mono text-meta text-muted-foreground w-6 shrink-0 pt-0.5">
                            {item.num}
                          </span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="pm-h3 text-foreground mb-2">Appeal outcomes</h4>
                    <ul className="space-y-1.5 list-disc list-inside text-meta">
                      <li><strong>Upheld:</strong> Manuscript is sent for additional review or reconsidered by a different editor.</li>
                      <li><strong>Partially upheld:</strong> Authors may be invited to resubmit addressing specific concerns.</li>
                      <li><strong>Dismissed:</strong> Original rejection decision is maintained. The decision is final and no further appeal is possible.</li>
                    </ul>
                    <p className="text-meta mt-2">
                      Appeals are reviewed within <strong>30 days</strong> of receipt. The decision on appeal is final.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

          </Accordion>
        </section>

        {/* CTA */}
        <section className="max-w-3xl mt-12 border-t pt-6">
          <h2 className="pm-h2 mb-3">Become a reviewer</h2>
          <p className="text-muted-foreground">
            Experienced researchers are invited to join the Project Medicine reviewer panel. If you are
            interested in contributing to our peer review process, please contact us at{" "}
            <a href={`mailto:${JOURNAL.editorialEmail}`} className="pm-link">{JOURNAL.editorialEmail}</a>{" "}
            with your CV and areas of expertise.
          </p>
        </section>

      </div>
    </Layout>
  );
}
