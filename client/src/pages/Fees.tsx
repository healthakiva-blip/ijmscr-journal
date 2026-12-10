import Count from "@/components/motion/Count";
import { Link } from "wouter";
import PageShell, { Section } from "@/components/PageShell";
import { JOURNAL } from "@shared/journal";
import { Check } from "lucide-react";

const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;

export default function Fees() {
  const f = JOURNAL.fees;
  return (
    <PageShell
      eyebrow="For authors"
      title="Fees & waivers"
      lead="Project Medicine is fully open access: readers never pay. Publication costs are covered by an article processing charge (APC), payable only after a manuscript is accepted."
      sections={[["apc", "Article processing charge"], ["covers", "What the APC covers"], ["waivers", "Waivers and discounts"], ["independence", "Fees never affect decisions"], ["payment", "Invoicing and refunds"]]}
      updated="December 2026"
    >
      <Section id="apc" title="Article processing charge">
        <div data-stats className="grid sm:grid-cols-3 gap-4 not-prose">
          {([
            ["Submission & review", f.submissionFee, "No fee to submit or to be reviewed"],
            ["Standard APC", f.standard, "Charged only after acceptance"],
            ["Partner institutions", f.partnerInstitution, "Flat fee for partnered medical colleges"],
          ] as const).map(([k, v, d]) => (
            <div key={k} className="rounded-xl border p-5">
              <div className="pm-eyebrow text-muted-foreground">{k}</div>
              <div className="font-serif text-3xl font-semibold mt-1"><Count value={v} prefix="US$" /></div>
              <div className="text-sm text-muted-foreground mt-1">{d}</div>
            </div>
          ))}
        </div>
        <p>
          There are no submission, page, colour-figure or supplementary-file charges. The partner rate applies when the
          corresponding author is affiliated with a medical college that has a signed partnership agreement with the
          publisher; partner institutions are listed on the <Link href="/partners" className="text-primary underline">Partners</Link> page.
        </p>
      </Section>

      <Section id="covers" title="What the APC covers">
        <ul className="space-y-2">
          {[
            "Editorial screening, similarity checking and management of double-blind peer review",
            "Copyediting, typesetting into HTML and PDF, and proof correction",
            "DOI registration and metadata deposit (once Crossref membership is active)",
            "Permanent hosting, open-access licensing (CC BY 4.0) and long-term archiving",
            "Distribution of metadata to Google Scholar, OAI-PMH harvesters and indexing services",
          ].map((x) => <li key={x} className="flex gap-2"><Check className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />{x}</li>)}
        </ul>
      </Section>

      <Section id="waivers" title="Waivers and discounts">
        <p>
          Authors who cannot pay the APC may request a full or partial waiver. Requests are considered on a case-by-case basis,
          guided by the <a className="text-primary underline" href="https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups" target="_blank" rel="noopener noreferrer">World Bank country income classification</a> of
          the corresponding author's country and the authors' access to research funding.
        </p>
        <p>
          To request a waiver, tick the waiver option on the submission form or email{" "}
          <a className="text-primary underline" href={`mailto:${JOURNAL.editorialEmail}`}>{JOURNAL.editorialEmail}</a> with the manuscript ID
          before acceptance. The decision is communicated in writing before any invoice is issued.
        </p>
      </Section>

      <Section id="independence" title="Fees never affect editorial decisions">
        <p>
          Editors and reviewers are not told whether authors have requested a waiver or whether they qualify for a partner
          rate. Waiver requests are handled by the publisher's office, separately from peer review. Ability to pay plays no
          part in any editorial decision, and paying the APC does not guarantee or speed up acceptance.
        </p>
      </Section>

      <Section id="payment" title="Invoicing and refunds">
        <p>
          The corresponding author receives an invoice after acceptance. Articles are published once payment (or an approved
          waiver) is confirmed. Fees may change for future submissions with at least three months' notice on this page;
          the fee in force on the submission date always applies.
        </p>
        <p>
          The APC is not refundable once an article is published, except where publication fails because of an error by the
          publisher. If a manuscript is withdrawn by the authors after acceptance but before publication, no APC is charged.
        </p>
      </Section>
    </PageShell>
  );
}
