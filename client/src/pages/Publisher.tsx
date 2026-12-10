import PageShell, { Section } from "@/components/PageShell";
import { JOURNAL } from "@shared/journal";

export default function Publisher() {
  const L = JOURNAL.publisherLegal;
  return (
    <PageShell
      eyebrow="About"
      title="Publisher & ownership"
      lead="Who owns and runs the journal, how editorial independence is protected, and how to raise a concern. Published in line with the Principles of Transparency and Best Practice in Scholarly Publishing (COPE, DOAJ, OASPA, WAME)."
      sections={[["publisher", "Publisher"], ["governance", "Ownership & management"], ["independence", "Editorial independence"], ["author-services", "Author services firewall"], ["revenue", "Revenue & advertising"], ["complaints", "Complaints & appeals"]]}
      updated="December 2026"
    >
      <Section id="publisher" title="Publisher">
        <dl className="grid sm:grid-cols-2 gap-4 rounded-xl border p-5 text-sm">
          {[
            ["Journal", JOURNAL.title],
            ["Published by", `${JOURNAL.publisher}, a unit of ${L.name}`],
            ["Legal entity", `${L.name} (${L.registration})`],
            ["Registered office", L.address],
            ["Managing partner", L.managingPartner],
            ["Editorial office", JOURNAL.editorialEmail],
            ["Telephone / WhatsApp", JOURNAL.whatsapp],
            ["Website", L.url],
          ].map(([k, v]) => (
            <div key={k}><dt className="pm-eyebrow text-muted-foreground">{k}</dt><dd className="font-medium mt-0.5 break-words">{v}</dd></div>
          ))}
        </dl>
      </Section>

      <Section id="governance" title="Ownership & management">
        <p>
          The journal is owned by {L.name}, which publishes it under the {JOURNAL.publisher} name. The publisher is responsible for
          the journal's business operations, infrastructure, finances and legal compliance. Editorial decisions are the sole
          responsibility of the Editor-in-Chief and the editorial board.
        </p>
        <p>
          The Editor-in-Chief, {JOURNAL.editorInChief}, is also the publisher's managing partner. To manage this dual role,
          any manuscript on which the Editor-in-Chief is an author, or has a personal or professional conflict, is handled
          entirely by another editor, and the Editor-in-Chief takes no part in its review or decision. Manuscripts from
          editorial board members follow the same rule and are limited in number each year.
        </p>
      </Section>

      <Section id="independence" title="Editorial independence">
        <p>
          Editors decide on manuscripts solely on scientific merit, ethics and relevance to the journal's scope. The publisher
          does not influence individual editorial decisions, and editors are free to publish work that is critical of the
          publisher, its partners or its commercial activities. Partner institutions receive a fee rate only; they receive no
          priority, faster review or influence over decisions.
        </p>
      </Section>

      <Section id="author-services" title="Author services firewall">
        <p>
          {JOURNAL.publisher} also offers paid author services such as language editing and manuscript preparation. These services
          are kept strictly separate from the journal:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Using them has no effect on whether a manuscript is accepted, and authors are never told otherwise.</li>
          <li>People who provide these services to an author take no part in the peer review or editorial decisions on that author's manuscripts.</li>
          <li>Authors must declare in the cover letter if they received any publisher author service for the submitted manuscript.</li>
          <li>Editors never recommend or require the publisher's paid services; authors may use any editing provider or none.</li>
        </ul>
      </Section>

      <Section id="revenue" title="Revenue & advertising">
        <p>
          The journal's revenue comes from article processing charges (see Fees & waivers). The journal currently carries no
          advertising. If advertising or sponsorship is introduced, it will be clearly labelled, kept separate from editorial
          content, never linked to specific articles, and unable to influence editorial decisions. Sponsored supplements, if
          any, will be peer reviewed in the same way as all other content and will name the sponsor.
        </p>
      </Section>

      <Section id="complaints" title="Complaints & appeals">
        <p>
          Authors may appeal a rejection within 30 days by emailing the editorial office with the manuscript ID and a
          point-by-point response. Appeals are assessed by an editor who was not involved in the original decision; the outcome
          is final.
        </p>
        <p>
          Complaints about the journal's processes, staff, editors or published content, including concerns about research
          misconduct, can be sent to <a className="text-primary underline" href={`mailto:${JOURNAL.editorialEmail}`}>{JOURNAL.editorialEmail}</a>.
          We acknowledge complaints within 5 working days and aim to resolve them within 30 days, following the flowcharts of the
          Committee on Publication Ethics (COPE). Complaints about the Editor-in-Chief are reviewed by a senior board member independent
          of the publisher.
        </p>
      </Section>
    </PageShell>
  );
}
