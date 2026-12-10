import PageShell, { Section } from "@/components/PageShell";
import { JOURNAL } from "@shared/journal";

export default function Terms() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms of use"
      sections={[["content", "Articles and licensing"], ["site", "Website content"], ["medical", "Not medical advice"], ["submissions", "Submissions"], ["liability", "Liability"], ["law", "Governing law"]]}
      updated="December 2026"
    >
      <Section id="content" title="Articles and licensing">
        <p>
          Articles are published open access under the <a className="text-primary underline" href={JOURNAL.license.url}>{JOURNAL.license.name}</a> licence.
          Authors keep copyright. Anyone may read, download, copy, distribute, adapt and reuse them for any purpose, including
          commercially, provided the original article is properly cited.
        </p>
      </Section>
      <Section id="site" title="Website content">
        <p>
          The journal name, logo, website design and policy text are owned by {JOURNAL.publisherLegal.name} and may not be reused in a way that
          suggests endorsement or affiliation. Journal metadata (titles, abstracts, author names, references) is free to harvest through
          the sitemap, RSS and OAI-PMH interfaces.
        </p>
      </Section>
      <Section id="medical" title="Not medical advice">
        <p>
          Published content is for healthcare professionals and researchers. It is not a substitute for professional medical
          advice, diagnosis or treatment. Opinions in articles are the authors' own and are not necessarily shared by the
          editors or the publisher.
        </p>
      </Section>
      <Section id="submissions" title="Submissions">
        <p>
          By submitting a manuscript, authors confirm that the work is original, not under consideration elsewhere, that all
          authors approved the submission, and that they accept the journal's editorial, ethics and fee policies.
        </p>
      </Section>
      <Section id="liability" title="Liability">
        <p>
          The website is provided as is. While we work to keep it accurate and available, the publisher is not liable for losses
          arising from use of the site or reliance on published content, to the extent permitted by law.
        </p>
      </Section>
      <Section id="law" title="Governing law">
        <p>These terms are governed by the laws of India. Courts at Hyderabad, Telangana have jurisdiction.</p>
      </Section>
    </PageShell>
  );
}
