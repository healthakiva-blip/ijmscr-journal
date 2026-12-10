/**
 * Builds a DOAJ article-metadata XML file (DOAJ native XML format) for bulk upload
 * after the journal is accepted into DOAJ.
 *
 *   npm run doaj                  all articles
 *   npm run doaj -- pm-2027-001   selected articles
 *
 * Output: dist/doaj/doaj-<timestamp>.xml → DOAJ dashboard → "Upload article XML".
 */
import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { JOURNAL } from "../shared/journal";
import { type Article, escapeHtml as x, articleUrl, pdfUrl, affName } from "../shared/articles";
import { loadArticles } from "./content";

if (!JOURNAL.eissn) {
  console.error("\n✗ JOURNAL.eissn is not set in shared/journal.ts. DOAJ article uploads need the ISSN.\n");
  process.exit(1);
}

const wanted = process.argv.slice(2);
const { articles } = loadArticles();
const list = articles.filter((a) => !wanted.length || wanted.includes(a.slug));

const record = (a: Article) => `  <record>
    <language>eng</language>
    <publisher>${x(JOURNAL.publisher)}</publisher>
    <journalTitle>${x(JOURNAL.title)}</journalTitle>
    <eissn>${JOURNAL.eissn}</eissn>
    <publicationDate>${a.dates.published}</publicationDate>
    <volume>${a.volume}</volume>${a.issue ? `\n    <issue>${a.issue}</issue>` : ""}
    <startPage>${x(a.elocator)}</startPage>${a.doi ? `\n    <doi>${x(a.doi)}</doi>` : ""}
    <publisherRecordId>${a.slug}</publisherRecordId>
    <documentType>article</documentType>
    <title language="eng">${x(a.title)}</title>
    <authors>
${a.authors.map((au) => `      <author>
        <name>${x(`${au.givenName} ${au.familyName}`)}</name>${au.corresponding && au.email ? `\n        <email>${x(au.email)}</email>` : ""}
        <affiliationId>${au.affiliations[0]}</affiliationId>${au.orcid ? `\n        <orcid_id>https://orcid.org/${au.orcid}</orcid_id>` : ""}
      </author>`).join("\n")}
    </authors>
    <affiliationsList>
${a.affiliations.map((aff, i) => `      <affiliationName affiliationId="${i + 1}">${x(affName(aff))}</affiliationName>`).join("\n")}
    </affiliationsList>
    <abstract language="eng">${x(a.abstract.replace(/\s+/g, " "))}</abstract>
    <fullTextUrl format="${a.hasPdf !== false ? "pdf" : "html"}">${a.hasPdf !== false ? pdfUrl(a) : articleUrl(a)}</fullTextUrl>
    <keywords language="eng">
${a.keywords.map((k) => `      <keyword>${x(k)}</keyword>`).join("\n")}
    </keywords>
  </record>`;

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<records xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="https://doaj.org/static/doaj/doajArticles.xsd">
${list.map(record).join("\n")}
</records>
`;
const out = path.resolve("dist/doaj");
mkdirSync(out, { recursive: true });
const file = path.join(out, `doaj-${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}.xml`);
writeFileSync(file, xml);
console.log(`✓ Wrote ${file} (${list.length} article(s))`);
