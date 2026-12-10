/**
 * Builds a Crossref deposit file (schema 5.3.1) for articles that have a DOI set.
 *
 *   npm run crossref                 all published articles with a DOI
 *   npm run crossref -- pm-2027-001  only the named article(s)
 *
 * Output: dist/crossref/deposit-<timestamp>.xml
 * Upload it at https://doi.crossref.org/ (or test first at https://test.crossref.org/)
 * using your Crossref member login: Submissions → Upload → Metadata → choose file.
 */
import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { JOURNAL } from "../shared/journal";
import { type Article, articleUrl, pdfUrl, escapeHtml as x, splitAbstract, affName } from "../shared/articles";
import { loadArticles } from "./content";

const DEPOSITOR_NAME = process.env.CROSSREF_DEPOSITOR ?? JOURNAL.publisher;
const DEPOSITOR_EMAIL = process.env.CROSSREF_EMAIL ?? JOURNAL.editorialEmail;

function fail(msg: string): never {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

if (!JOURNAL.doiPrefix) {
  fail("JOURNAL.doiPrefix is not set in shared/journal.ts. Add your Crossref prefix (e.g. 10.12345) once membership is active.");
}

const wanted = process.argv.slice(2);
const { articles } = loadArticles();
const selected = articles.filter((a) => (wanted.length ? wanted.includes(a.slug) : true));
const missing = selected.filter((a) => !a.doi);
const wrong = selected.filter((a) => a.doi && !a.doi.startsWith(`${JOURNAL.doiPrefix}/`));
if (wanted.length && selected.length !== wanted.length) fail(`Unknown slug(s): ${wanted.filter((w) => !articles.some((a) => a.slug === w)).join(", ")}`);
if (wrong.length) fail(`These DOIs do not start with ${JOURNAL.doiPrefix}/: ${wrong.map((a) => a.doi).join(", ")}`);
const toDeposit = selected.filter((a) => a.doi);
if (!toDeposit.length) fail(`No articles with a DOI to deposit. Set "doi": "${JOURNAL.doiPrefix}/<slug>" in article.json first.`);
if (missing.length) console.warn(`Skipping ${missing.length} article(s) without a DOI: ${missing.map((a) => a.slug).join(", ")}`);

const date = (s: string, type = "online") => {
  const [yy, mm, dd] = s.split("-");
  return `<publication_date media_type="${type}"><month>${mm}</month><day>${dd}</day><year>${yy}</year></publication_date>`;
};

function contributors(a: Article) {
  return `<contributors>${a.authors
    .map((au, i) => `
          <person_name sequence="${i === 0 ? "first" : "additional"}" contributor_role="author">
            <given_name>${x(au.givenName)}</given_name>
            <surname>${x(au.familyName)}</surname>
            <affiliations>${au.affiliations.map((n) => {
              const aff = a.affiliations[n - 1];
              const ror = typeof aff === "object" && aff.ror ? `<institution_id type="ror">${x(aff.ror)}</institution_id>` : "";
              return `<institution><institution_name>${x(affName(aff))}</institution_name>${ror}</institution>`;
            }).join("")}</affiliations>${
              au.orcid ? `\n            <ORCID authenticated="false">https://orcid.org/${au.orcid}</ORCID>` : ""
            }
          </person_name>`)
    .join("")}
        </contributors>`;
}

function funding(a: Article) {
  if (!a.funders?.length) return "";
  return `        <fr:program name="fundref">${a.funders
    .map((f) => `<fr:assertion name="fundgroup"><fr:assertion name="funder_name">${x(f.name)}${f.fundrefId ? `<fr:assertion name="funder_identifier">https://doi.org/10.13039/${x(f.fundrefId)}</fr:assertion>` : ""}</fr:assertion>${(f.awardIds ?? []).map((id) => `<fr:assertion name="award_number">${x(id)}</fr:assertion>`).join("")}</fr:assertion>`)
    .join("")}</fr:program>`;
}

function abstract(a: Article) {
  return `<jats:abstract xml:lang="en">${splitAbstract(a.abstract)
    .map((s) => `<jats:p>${s.heading ? `<jats:bold>${x(s.heading)}:</jats:bold> ` : ""}${x(s.body)}</jats:p>`)
    .join("")}</jats:abstract>`;
}

function article(a: Article) {
  const refs = (a.references ?? [])
    .map((r, i) => `<citation key="ref${i + 1}"><unstructured_citation>${x(r)}</unstructured_citation></citation>`)
    .join("");
  return `
    <journal>
      <journal_metadata language="en">
        <full_title>${x(JOURNAL.title)}</full_title>
        <abbrev_title>${x(JOURNAL.abbreviation)}</abbrev_title>${JOURNAL.eissn ? `\n        <issn media_type="electronic">${JOURNAL.eissn}</issn>` : ""}
      </journal_metadata>
      <journal_issue>
        <publication_date media_type="online"><year>${a.dates.published.slice(0, 4)}</year></publication_date>
        <journal_volume><volume>${a.volume}</volume></journal_volume>${a.issue ? `\n        <issue>${a.issue}</issue>` : ""}
      </journal_issue>
      <journal_article publication_type="full_text" language="en">
        <titles><title>${x(a.title)}</title></titles>
        ${contributors(a)}
        ${abstract(a)}
        ${date(a.dates.published)}
        <publisher_item><item_number item_number_type="article_number">${x(a.elocator)}</item_number></publisher_item>
${funding(a)}
        <ai:program name="AccessIndicators">
          <ai:free_to_read/>
          <ai:license_ref applies_to="vor" start_date="${a.dates.published}">${JOURNAL.license.url}</ai:license_ref>
        </ai:program>
        <doi_data>
          <doi>${x(a.doi!)}</doi>
          <resource>${articleUrl(a)}</resource>${a.hasPdf !== false ? `
          <collection property="text-mining">
            <item><resource mime_type="application/pdf">${pdfUrl(a)}</resource></item>
          </collection>` : ""}
        </doi_data>${refs ? `\n        <citation_list>${refs}</citation_list>` : ""}
      </journal_article>
    </journal>`;
}

const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<doi_batch version="5.3.1" xmlns="http://www.crossref.org/schema/5.3.1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:jats="http://www.ncbi.nlm.nih.gov/JATS1"
  xmlns:ai="http://www.crossref.org/AccessIndicators.xsd"
  xmlns:fr="http://www.crossref.org/fundref.xsd"
  xsi:schemaLocation="http://www.crossref.org/schema/5.3.1 https://www.crossref.org/schemas/crossref5.3.1.xsd">
  <head>
    <doi_batch_id>pm-${stamp}</doi_batch_id>
    <timestamp>${stamp}</timestamp>
    <depositor>
      <depositor_name>${x(DEPOSITOR_NAME)}</depositor_name>
      <email_address>${x(DEPOSITOR_EMAIL)}</email_address>
    </depositor>
    <registrant>${x(JOURNAL.publisher)}</registrant>
  </head>
  <body>${toDeposit.map(article).join("")}
  </body>
</doi_batch>
`;

const out = path.resolve("dist/crossref");
mkdirSync(out, { recursive: true });
const file = path.join(out, `deposit-${stamp}.xml`);
writeFileSync(file, xml);
console.log(`✓ Wrote ${file}\n  ${toDeposit.length} article(s): ${toDeposit.map((a) => a.doi).join(", ")}`);
