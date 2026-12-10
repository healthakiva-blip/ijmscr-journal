import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Eye,
  Send,
  ClipboardCheck,
  UserPlus,
  MessageSquare,
  CheckCircle2,
  RefreshCcw,
  Award,
  ShieldCheck,
  Clock,
  Users,
  ArrowRight,
  Scale,
  AlertCircle,
} from "lucide-react";

const timelineSteps = [
  {
    icon: Send,
    label: "Submission",
    duration: "Day 0",
    color: "bg-blue-500",
    lightColor: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800",
    description: "Manuscript submitted via online submission system. Authors receive automated acknowledgement with a unique manuscript ID.",
  },
  {
    icon: ClipboardCheck,
    label: "Initial Screening",
    duration: "1–3 days",
    color: "bg-indigo-500",
    lightColor: "bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800",
    description: "Editorial office checks for completeness, scope fit, formatting compliance, and plagiarism (iThenticate/Turnitin). Manuscripts failing screening are returned without review.",
  },
  {
    icon: UserPlus,
    label: "Reviewer Assignment",
    duration: "~1 week",
    color: "bg-violet-500",
    lightColor: "bg-violet-50 dark:bg-violet-950/20 border-violet-200 dark:border-violet-800",
    description: "Editor identifies and invites at least two independent expert reviewers with relevant expertise. Reviewers with conflicts of interest are excluded.",
  },
  {
    icon: Eye,
    label: "Peer Review",
    duration: "3–4 weeks",
    color: "bg-purple-500",
    lightColor: "bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800",
    description: "Double-blind review: reviewers assess scientific validity, methodology, novelty, clarity, and ethical compliance. Structured review forms guide the evaluation.",
  },
  {
    icon: Scale,
    label: "Editorial Decision",
    duration: "~1 week",
    color: "bg-orange-500",
    lightColor: "bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800",
    description: "Editor evaluates reviewer comments and makes one of four decisions: Accept, Minor Revision, Major Revision, or Reject. Decision communicated to authors with full reviewer comments.",
  },
  {
    icon: RefreshCcw,
    label: "Revision",
    duration: "2–4 weeks",
    color: "bg-amber-500",
    lightColor: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800",
    description: "Authors address reviewer comments and submit a revised manuscript along with a point-by-point response letter. Major revisions may be re-reviewed by the original reviewers.",
  },
  {
    icon: CheckCircle2,
    label: "Final Decision",
    duration: "1–2 weeks",
    color: "bg-emerald-500",
    lightColor: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800",
    description: "Editor makes final accept/reject decision after evaluating the revised manuscript. Accepted manuscripts proceed to production (copyediting, typesetting, proofing, and publication).",
  },
];

const decisions = [
  {
    label: "Accept",
    color: "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700",
    desc: "Manuscript is accepted as submitted with no or only minor editorial corrections required.",
  },
  {
    label: "Minor Revision",
    color: "bg-blue-100 dark:bg-blue-950/30 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700",
    desc: "Small changes needed — typically clarifications, additional references, or minor textual edits. Usually not re-reviewed.",
  },
  {
    label: "Major Revision",
    color: "bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700",
    desc: "Substantial changes required — additional data, restructuring, or expanded discussion. Revised manuscript sent back to reviewers.",
  },
  {
    label: "Reject",
    color: "bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700",
    desc: "Manuscript does not meet the journal's standards of scientific quality, scope, or originality. Authors may be invited to resubmit if fundamental issues can be addressed.",
  },
];

export default function PeerReview() {
  return (
    <Layout>
      {/* Hero */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-start gap-4">
            <Eye className="h-10 w-10 text-white/80 shrink-0 mt-1" />
            <div>
              <Badge className="bg-white/20 text-white border-white/30 mb-3 hover:bg-white/25">
                Double-Blind Review
              </Badge>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3 text-white">
                Peer Review Process
              </h1>
              <p className="text-white/80 text-sm sm:text-base max-w-2xl leading-relaxed">
                Project Medicine employs a rigorous double-blind peer review process to ensure the scientific
                integrity, validity, and significance of all published research.
              </p>
              <div className="flex flex-wrap gap-3 mt-5">
                {[
                  { icon: Clock, text: "~6–8 weeks total" },
                  { icon: Users, text: "≥2 independent reviewers" },
                  { icon: ShieldCheck, text: "Double-blind" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1 text-xs text-white">
                    <item.icon className="h-3.5 w-3.5" />
                    {item.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">

        {/* Overview */}
        <section>
          <h2 className="font-serif text-xl font-semibold mb-4">Overview</h2>
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground leading-relaxed space-y-3">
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
                  className="text-primary hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  International Committee of Medical Journal Editors (ICMJE)
                </a>{" "}
                and the{" "}
                <a
                  href="https://publicationethics.org/"
                  className="text-primary hover:underline"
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
            </CardContent>
          </Card>
        </section>

        {/* Timeline */}
        <section data-testid="peer-review-timeline">
          <h2 className="font-serif text-xl font-semibold mb-6">Review Timeline</h2>

          {/* Desktop timeline */}
          <div className="hidden sm:block relative">
            {/* Connecting line */}
            <div className="absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 mx-[calc(100%/14)] z-0" />

            <div className="grid grid-cols-7 gap-2 relative z-10">
              {timelineSteps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-full ${step.color} flex items-center justify-center shadow-lg mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="font-semibold text-xs leading-tight mb-1">{step.label}</div>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 mb-2 whitespace-nowrap">
                      {step.duration}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile / detail timeline */}
          <div className="space-y-4 sm:mt-6">
            {timelineSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className={`flex gap-4 rounded-lg border p-4 ${step.lightColor}`} data-testid={`timeline-step-${i}`}>
                  <div className={`w-10 h-10 rounded-full ${step.color} flex items-center justify-center shrink-0`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm text-foreground">{step.label}</span>
                      <Badge variant="outline" className="text-xs">{step.duration}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                  {i < timelineSteps.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 hidden sm:block self-center" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Possible Decisions */}
        <section>
          <h2 className="font-serif text-xl font-semibold mb-4">Possible Editorial Decisions</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {decisions.map((d) => (
              <Card key={d.label} className={`border ${d.color}`} data-testid={`decision-card-${d.label.toLowerCase().replace(/\s/g, '-')}`}>
                <CardContent className="p-4">
                  <p className="font-semibold text-sm mb-2">{d.label}</p>
                  <p className="text-xs leading-relaxed">{d.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Accordion: detailed sections */}
        <section>
          <h2 className="font-serif text-xl font-semibold mb-4">Detailed Guidelines</h2>
          <Accordion type="multiple" defaultValue={["selection", "guidelines"]} className="space-y-3" data-testid="peer-review-accordion">

            <AccordionItem value="selection" className="border rounded-lg bg-card px-1" data-testid="accordion-reviewer-selection">
              <AccordionTrigger className="px-4 py-4 hover:no-underline">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Award className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-sm sm:text-base">Reviewer Selection Criteria</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The handling editor selects reviewers based on their expertise, publication record, and
                    availability. Project Medicine uses a combination of the editorial team's network, suggestions
                    from authors (who may suggest up to 4 reviewers and up to 2 reviewers to exclude), and
                    editorial databases.
                  </p>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Eligibility Requirements</h4>
                    <ul className="space-y-2">
                      {[
                        "Hold a doctoral degree (PhD, MD, or equivalent) or have equivalent research experience",
                        "Have published peer-reviewed research in the relevant subject area within the past 5 years",
                        "Have no conflict of interest with the manuscript's authors, their institutions, or funders",
                        "Be willing to provide a thorough, constructive review within the agreed timeframe",
                        "Have no direct connection to the submitted work (e.g., collaborator on the reported study)",
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Exclusion Criteria</h4>
                    <ul className="space-y-2">
                      {[
                        "Co-authors of the submitted manuscript or any closely related work",
                        "Colleagues at the same institution as any of the authors",
                        "Individuals with financial interests in the manuscript's outcomes",
                        "Anyone who has reviewed the manuscript for another journal",
                        "Individuals suggested for exclusion by the authors (with valid justification)",
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5">
                          <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="guidelines" className="border rounded-lg bg-card px-1" data-testid="accordion-reviewer-guidelines">
              <AccordionTrigger className="px-4 py-4 hover:no-underline">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <ClipboardCheck className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-sm sm:text-base">Reviewer Guidelines</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-1">
                <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Reviewers play a critical role in maintaining the quality and integrity of
                    published research. Project Medicine asks reviewers to evaluate manuscripts using the
                    structured review form provided, covering the following dimensions:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { title: "Scientific Soundness", desc: "Is the research question valid? Are the methods appropriate and rigorous? Are the statistical analyses correct?" },
                      { title: "Originality & Novelty", desc: "Does the manuscript make a significant contribution to the field? Does it advance current knowledge?" },
                      { title: "Clarity & Presentation", desc: "Is the manuscript clearly written and logically structured? Are figures and tables appropriate and well-labelled?" },
                      { title: "Ethical Compliance", desc: "Is there evidence of ethics approval and informed consent where required? Are data availability and conflicts of interest addressed?" },
                      { title: "Reference Accuracy", desc: "Are claims supported by appropriate citations? Is important relevant literature cited?" },
                      { title: "Scope Fit", desc: "Is the content appropriate for Project Medicine's scope and readership?" },
                    ].map((item) => (
                      <div key={item.title} className="bg-muted/40 rounded-lg p-3">
                        <p className="font-semibold text-foreground text-xs mb-1">{item.title}</p>
                        <p className="text-xs">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Review Report Requirements</h4>
                    <p className="mb-2">Each review report must include:</p>
                    <ul className="space-y-1.5 list-disc list-inside">
                      <li>A <strong>summary</strong> of the manuscript's main claims and contributions</li>
                      <li><strong>Major concerns</strong> that must be addressed before publication</li>
                      <li><strong>Minor concerns</strong> and suggestions for improvement</li>
                      <li>A clear <strong>recommendation</strong> (Accept / Minor Revision / Major Revision / Reject)</li>
                      <li>Any concerns about <strong>ethical issues</strong> or data integrity</li>
                    </ul>
                  </div>
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <p className="font-semibold text-foreground text-sm mb-1">Confidentiality Reminder</p>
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

            <AccordionItem value="editor-role" className="border rounded-lg bg-card px-1" data-testid="accordion-editor-role">
              <AccordionTrigger className="px-4 py-4 hover:no-underline">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Scale className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-sm sm:text-base">The Editor's Role</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The handling editor oversees the entire review process for an assigned manuscript
                    and is responsible for reaching a final decision. Editors are not bound to follow
                    reviewer recommendations if they have sound reasons to deviate, but they must
                    explain the basis of their decision to the authors.
                  </p>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Editor Responsibilities</h4>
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
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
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

            <AccordionItem value="appeal" className="border rounded-lg bg-card px-1" data-testid="accordion-appeal">
              <AccordionTrigger className="px-4 py-4 hover:no-underline">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <MessageSquare className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-sm sm:text-base">Appeal Process</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-1">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Authors who believe their manuscript was rejected due to a misunderstanding or
                    significant factual error in the review may submit a formal appeal. Appeals based
                    solely on disagreement with the reviewers' scientific judgement are generally not
                    accepted.
                  </p>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">How to Appeal</h4>
                    <ol className="space-y-3 list-none">
                      {[
                        { num: "1", text: "Submit a written appeal to support@akivahealth.com within 30 days of the rejection decision." },
                        { num: "2", text: "Use the subject line: \"Appeal: [Manuscript ID] — [Short Title]\"" },
                        { num: "3", text: "Provide a point-by-point rebuttal of the specific concerns cited in the rejection letter." },
                        { num: "4", text: "Clearly identify any factual errors made by the reviewers or editor, with evidence." },
                        { num: "5", text: "Do not include new data or significant revisions in the appeal — these should form a new submission." },
                      ].map((item) => (
                        <li key={item.num} className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                            {item.num}
                          </span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-4">
                    <p className="font-semibold text-foreground text-sm mb-2">Appeal Outcomes</p>
                    <ul className="space-y-1.5 list-disc list-inside text-xs">
                      <li><strong>Upheld:</strong> Manuscript is sent for additional review or reconsidered by a different editor.</li>
                      <li><strong>Partially upheld:</strong> Authors may be invited to resubmit addressing specific concerns.</li>
                      <li><strong>Dismissed:</strong> Original rejection decision is maintained. The decision is final and no further appeal is possible.</li>
                    </ul>
                    <p className="text-xs mt-2">
                      Appeals are reviewed within <strong>30 days</strong> of receipt. The decision on appeal is final.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

          </Accordion>
        </section>

        {/* CTA */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm mb-1">Become a Reviewer</h3>
                <p className="text-sm text-muted-foreground">
                  Experienced researchers are invited to join the Project Medicine reviewer panel. If you are
                  interested in contributing to our peer review process, please contact us at{" "}
                  <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">
                    support@akivahealth.com
                  </a>{" "}
                  with your CV and areas of expertise.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
}
