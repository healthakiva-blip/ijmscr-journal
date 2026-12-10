import PageShell, { Section } from "@/components/PageShell";
import { JOURNAL } from "@shared/journal";

export default function Privacy() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy policy"
      lead="How the journal collects, uses and protects personal data. Written to meet India's Digital Personal Data Protection Act, 2023 and the EU GDPR for authors and readers outside India."
      sections={[["controller", "Who is responsible"], ["collect", "What we collect"], ["use", "How we use it"], ["share", "Who we share it with"], ["retention", "How long we keep it"], ["rights", "Your rights"], ["cookies", "Cookies & analytics"], ["contact", "Contact & grievances"]]}
      updated="December 2026"
    >
      <Section id="controller" title="Who is responsible">
        <p>
          The data fiduciary (controller) is {JOURNAL.publisherLegal.name} ({JOURNAL.publisherLegal.registration}), publisher of {JOURNAL.title} under
          the {JOURNAL.publisher} name, {JOURNAL.publisherLegal.address}.
        </p>
      </Section>
      <Section id="collect" title="What we collect">
        <ul className="list-disc pl-6 space-y-1.5">
          <li><strong>Authors:</strong> names, degrees, affiliations, email addresses, ORCID iDs, manuscript files and declarations submitted through the submission form.</li>
          <li><strong>Reviewers and editors:</strong> name, contact details, institution, expertise and review reports.</li>
          <li><strong>Enquiries and newsletter:</strong> the details you send through the contact form, partnership form or alert sign-up.</li>
          <li><strong>Readers:</strong> anonymous counts of article views and PDF downloads. We do not record IP addresses or build reader profiles.</li>
        </ul>
      </Section>
      <Section id="use" title="How we use it">
        <p>
          We use personal data only to run the journal: to process and peer review manuscripts, publish accepted articles
          (author names, affiliations and correspondence emails become part of the public scholarly record), register metadata
          with indexing services, answer enquiries and send alerts you asked for. The legal bases are your consent and the
          performance of the publishing service you requested.
        </p>
      </Section>
      <Section id="share" title="Who we share it with">
        <p>
          Reviewers see manuscripts without author identities (double-blind review). Published metadata is shared with Crossref,
          indexing databases and harvesters. Our service providers are Google Workspace (submission records and files), Netlify
          (website hosting) and Google Fonts. Article pages with a DOI load Altmetric and Dimensions badges, which receive the article's DOI
          and your browser's standard request information. We never sell personal data.
        </p>
      </Section>
      <Section id="retention" title="How long we keep it">
        <p>
          Submission records and review files are kept for 10 years after a final decision to support research-integrity
          investigations. Rejected manuscript files are deleted after 3 years. Newsletter data is kept until you unsubscribe. Published
          articles and their metadata are permanent.
        </p>
      </Section>
      <Section id="rights" title="Your rights">
        <p>
          You may ask to access, correct or delete your personal data, withdraw consent, or nominate another person to exercise
          these rights. Deleting data cannot remove published articles from the scholarly record, but we can correct inaccurate
          details through a published correction. You may also complain to the Data Protection Board of India or, in the EU, your
          local supervisory authority.
        </p>
      </Section>
      <Section id="cookies" title="Cookies & analytics">
        <p>
          The site sets no advertising or tracking cookies. Your browser stores your light/dark theme choice and, for one session, whether you
          have already viewed an article (so views are not double-counted).
        </p>
      </Section>
      <Section id="contact" title="Contact & grievances">
        <p>
          Privacy requests and grievances: <a className="text-primary underline" href={`mailto:${JOURNAL.editorialEmail}`}>{JOURNAL.editorialEmail}</a> (Grievance
          Officer: {JOURNAL.publisherLegal.managingPartner}). We respond within 30 days.
        </p>
      </Section>
    </PageShell>
  );
}
