/**
 * Article model and pure helpers shared by the browser and the build scripts.
 * No Node or DOM APIs here, so both sides can import it.
 *
 * One published article = one folder in /content/articles/<slug>/ containing
 *   article.json  (metadata in the Article shape below)
 *   article.pdf   (final typeset PDF; copied to /articles/<slug>/<slug>.pdf)
 */
import { JOURNAL, ARTICLE_TYPES } from "./journal";

export interface ArticleAuthor {
  givenName: string;
  familyName: string;
  degrees?: string;
  /** CRediT roles, e.g. ["Conceptualization", "Writing – original draft"] */
  roles?: string[];
  /** Indexes into Article.affiliations (1-based, as printed) */
  affiliations: number[];
  email?: string;
  /** Bare ORCID iD, e.g. 0000-0002-1825-0097 */
  orcid?: string;
  corresponding?: boolean;
}

export interface Article {
  /** URL slug and article ID, e.g. "pm-2027-001" */
  slug: string;
  /** Internal manuscript ID from the submission system */
  manuscriptId?: string;
  status: "published" | "retracted";
  title: string;
  articleType: keyof typeof ARTICLE_TYPES | string;
  specialty: string;
  /** Paragraphs separated by blank lines; "Background: ..." style headings are detected */
  abstract: string;
  keywords: string[];
  authors: ArticleAuthor[];
  /** Printed affiliations, numbered from 1. A string, or { name, ror } to add a ROR ID (https://ror.org). */
  affiliations: Array<string | Affiliation>;
  volume: number;
  issue?: number;
  /** Article number used instead of page numbers in continuous publication, e.g. "e001" */
  elocator: string;
  /** Leave empty until the DOI has actually been registered with Crossref */
  doi?: string;
  dates: { received: string; accepted: string; published: string };
  references?: string[];
  funding?: string;
  /** Structured funders for Crossref (name + Crossref Funder Registry ID if known) */
  funders?: Array<{ name: string; fundrefId?: string; awardIds?: string[] }>;
  conflictsOfInterest?: string;
  ethicsStatement?: string;
  dataAvailability?: string;
  trialRegistration?: string;
  /**
   * Summary box above the article. Either JAMA-style Key Points (question / findings / meaning,
   * one or two sentences each) or BMJ-style lists (known / adds / implications), or both.
   */
  keyPoints?: {
    question?: string; findings?: string; meaning?: string;
    known?: string[]; adds?: string[]; implications?: string[];
  };
  /** Lancet-style "Research in context" panel */
  researchInContext?: { before?: string; addedValue?: string; implications?: string };
  /** 100 to 150 words for patients and the public, written by the authors */
  plainLanguageSummary?: string;
  /**
   * Abstract translations. "method" must say honestly how it was made;
   * machine translations are labelled as such on the page.
   */
  translations?: AbstractTranslation[];
  /** Study design in plain words, shown on the visual abstract, e.g. "Cross-sectional study" */
  studyDesign?: string;
  /**
   * Inputs for the visual abstract built at publication. Every word comes from the authors' accepted
   * manuscript; nothing is generated. Without results the Key Points findings sentence is used.
   */
  visualAbstract?: { population?: string; setting?: string; results?: Array<{ label: string; value: string }> };
  /** Authorship equity (reflexivity) statement for research done across countries */
  equityStatement?: string;
  /** Files in the article folder's supplementary/ subfolder */
  supplementary?: Array<{ file: string; title: string }>;
  /** Image file in the article folder shown on cards and social shares, e.g. "graphical-abstract.png" */
  graphicalAbstract?: string;
  /** Editor's pick on the homepage */
  featured?: boolean;
  /** Post-publication notices, newest last */
  notices?: Array<{ date: string; type: "correction" | "expression_of_concern" | "retraction" | "update"; text: string; doi?: string }>;
  /** Set to false only if there is genuinely no PDF yet */
  hasPdf?: boolean;
  retractionNote?: string;
}

export interface AbstractTranslation {
  /** BCP 47 language tag, e.g. "hi", "es", "fr", "pt-BR", "ar" */
  lang: string;
  title?: string;
  abstract: string;
  method: "human" | "machine-reviewed" | "machine";
  /** Who translated or reviewed it */
  translator?: string;
}

/** Display names for the languages we expect most; others fall back to Intl.DisplayNames */
export const LANGUAGE_NAMES: Record<string, { english: string; native: string; dir?: "rtl" }> = {
  en: { english: "English", native: "English" },
  hi: { english: "Hindi", native: "हिन्दी" },
  te: { english: "Telugu", native: "తెలుగు" },
  ta: { english: "Tamil", native: "தமிழ்" },
  bn: { english: "Bengali", native: "বাংলা" },
  mr: { english: "Marathi", native: "मराठी" },
  ur: { english: "Urdu", native: "اردو", dir: "rtl" },
  ar: { english: "Arabic", native: "العربية", dir: "rtl" },
  es: { english: "Spanish", native: "Español" },
  fr: { english: "French", native: "Français" },
  pt: { english: "Portuguese", native: "Português" },
  "pt-BR": { english: "Portuguese (Brazil)", native: "Português (Brasil)" },
  sw: { english: "Swahili", native: "Kiswahili" },
  zh: { english: "Chinese", native: "中文" },
  id: { english: "Indonesian", native: "Bahasa Indonesia" },
  ne: { english: "Nepali", native: "नेपाली" },
};
export const languageName = (lang: string) => LANGUAGE_NAMES[lang] ?? { english: lang, native: lang };
export const TRANSLATION_METHOD_LABEL: Record<AbstractTranslation["method"], string> = {
  human: "Translated by a person",
  "machine-reviewed": "Machine translation, checked by a fluent reader",
  machine: "Machine translation, not checked by a person",
};

/** Does this article have enough author-supplied content for a visual abstract? */
export const hasVisualAbstract = (a: Pick<Article, "keyPoints" | "visualAbstract">) =>
  !!(a.keyPoints?.question && a.keyPoints?.meaning && (a.keyPoints?.findings || a.visualAbstract?.results?.length));

export interface Affiliation {
  name: string;
  ror?: string;
}

/** Light record used for lists and search (full text is loaded on demand) */
export interface ArticleSummary {
  slug: string;
  status: Article["status"];
  title: string;
  articleType: string;
  specialty: string;
  authors: string[];
  published: string;
  volume: number;
  elocator: string;
  doi?: string;
  keywords: string[];
  abstract: string;
  featured?: boolean;
  thumb?: string;
}

/** Full article as served to the page: metadata + processed full text */
export interface ArticlePage extends Article {
  bodyHtml?: string;
  sections: Array<{ id: string; title: string }>;
  figureCount: number;
  tableCount: number;
}

export const affName = (a: string | Affiliation | undefined) => (typeof a === "string" ? a : a?.name ?? "");

export function summarize(a: Article): ArticleSummary {
  return {
    slug: a.slug,
    status: a.status,
    title: a.title,
    articleType: a.articleType,
    specialty: a.specialty,
    authors: a.authors.map(fullName),
    published: a.dates.published,
    volume: a.volume,
    elocator: a.elocator,
    doi: a.doi || undefined,
    keywords: a.keywords,
    abstract: a.abstract.replace(/\s+/g, " ").slice(0, 600),
    featured: a.featured,
    thumb: a.graphicalAbstract
      ? `/articles/${a.slug}/${a.graphicalAbstract}`
      : hasVisualAbstract(a) ? `/articles/${a.slug}/visual-abstract.png` : undefined,
  };
}

// ─── Small utilities ────────────────────────────────────────────────────────

export const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const articleTypeLabel = (t: string) => ARTICLE_TYPES[t] ?? t;

export const fullName = (a: ArticleAuthor) => `${a.givenName} ${a.familyName}`.trim();

/** Vancouver/NLM author form: "Reddy AK" */
export const vancouverName = (a: ArticleAuthor) =>
  `${a.familyName} ${a.givenName
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((p) => p[0]!.toUpperCase())
    .join("")}`.trim();

export const publishedYear = (a: Article) => Number(a.dates.published.slice(0, 4));

export const articlePath = (a: Article) => `/articles/${a.slug}/`;
export const articleUrl = (a: Article) => `${JOURNAL.siteUrl}${articlePath(a)}`;
export const pdfPath = (a: Article) => `/articles/${a.slug}/${a.slug}.pdf`;
export const pdfUrl = (a: Article) => `${JOURNAL.siteUrl}${pdfPath(a)}`;
export const dataPath = (slug: string) => `/articles/${slug}/data.json`;
export const doiUrl = (a: Article) => (a.doi ? `https://doi.org/${a.doi}` : "");

export function sortArticles<T extends Article>(list: T[]): T[] {
  return [...list].sort(
    (x, y) =>
      y.dates.published.localeCompare(x.dates.published) || y.elocator.localeCompare(x.elocator),
  );
}

/** Link targets for a free-text reference: DOI if present, otherwise PubMed and Google Scholar searches */
export function referenceLinks(ref: string): { doi?: string; pubmed: string; scholar: string } {
  const m = ref.match(/\b(10\.\d{4,9}\/[^\s"<>]+?)(?=[.,;]?(\s|$))/i);
  const q = encodeURIComponent(ref.replace(/doi:\s*\S+/i, "").slice(0, 250));
  return {
    doi: m ? m[1] : undefined,
    pubmed: `https://pubmed.ncbi.nlm.nih.gov/?term=${q}`,
    scholar: `https://scholar.google.com/scholar?q=${q}`,
  };
}

export function splitAbstract(abstract: string): { heading: string | null; body: string }[] {
  return abstract
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      const m = block.match(/^([A-Z][A-Za-z &/]{1,30}):\s*([\s\S]*)$/);
      return m ? { heading: m[1], body: m[2] } : { heading: null, body: block };
    });
}

// ─── Citations ──────────────────────────────────────────────────────────────

export function citeVancouver(a: Article): string {
  const names = a.authors.map(vancouverName);
  const authorStr = names.length > 6 ? `${names.slice(0, 6).join(", ")}, et al` : names.join(", ");
  const issue = a.issue ? `(${a.issue})` : "";
  const doi = a.doi ? ` doi:${a.doi}` : ` Available from: ${articleUrl(a)}`;
  return `${authorStr}. ${a.title}. ${JOURNAL.abbreviation}. ${publishedYear(a)};${a.volume}${issue}:${a.elocator}.${doi}`;
}

export function citeAPA(a: Article): string {
  const names = a.authors.map((au) => {
    const initials = au.givenName
      .split(/[\s-]+/)
      .filter(Boolean)
      .map((p) => `${p[0]!.toUpperCase()}.`)
      .join(" ");
    return `${au.familyName}, ${initials}`;
  });
  const authorStr =
    names.length === 1
      ? names[0]
      : names.length <= 20
        ? `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`
        : `${names.slice(0, 19).join(", ")}, ... ${names[names.length - 1]}`;
  const issue = a.issue ? `(${a.issue})` : "";
  const link = a.doi ? doiUrl(a) : articleUrl(a);
  return `${authorStr} (${publishedYear(a)}). ${a.title}. ${JOURNAL.title}, ${a.volume}${issue}, ${a.elocator}. ${link}`;
}

export function citeBibtex(a: Article): string {
  const key = `${a.authors[0]?.familyName.replace(/[^A-Za-z]/g, "") ?? "Article"}${publishedYear(a)}${a.elocator}`;
  const lines = [
    `@article{${key},`,
    `  title   = {${a.title}},`,
    `  author  = {${a.authors.map((au) => `${au.familyName}, ${au.givenName}`).join(" and ")}},`,
    `  journal = {${JOURNAL.title.replace(/&/g, "\\&")}},`,
    `  year    = {${publishedYear(a)}},`,
    `  volume  = {${a.volume}},`,
  ];
  if (a.issue) lines.push(`  number  = {${a.issue}},`);
  lines.push(`  pages   = {${a.elocator}},`);
  if (a.doi) lines.push(`  doi     = {${a.doi}},`);
  lines.push(`  url     = {${articleUrl(a)}}`, `}`);
  return lines.join("\n");
}

export function citeRIS(a: Article): string {
  const lines = ["TY  - JOUR", `TI  - ${a.title}`];
  a.authors.forEach((au) => lines.push(`AU  - ${au.familyName}, ${au.givenName}`));
  lines.push(
    `JO  - ${JOURNAL.title}`,
    `JA  - ${JOURNAL.abbreviation}`,
    `PY  - ${publishedYear(a)}`,
    `DA  - ${a.dates.published.replace(/-/g, "/")}`,
    `VL  - ${a.volume}`,
  );
  if (a.issue) lines.push(`IS  - ${a.issue}`);
  lines.push(`SP  - ${a.elocator}`);
  if (JOURNAL.eissn) lines.push(`SN  - ${JOURNAL.eissn}`);
  if (a.doi) lines.push(`DO  - ${a.doi}`);
  lines.push(`UR  - ${articleUrl(a)}`, `AB  - ${a.abstract.replace(/\s*\n\s*/g, " ")}`);
  a.keywords.forEach((k) => lines.push(`KW  - ${k}`));
  lines.push(`PB  - ${JOURNAL.publisher}`, "ER  - ");
  return lines.join("\r\n");
}

// ─── Indexer metadata (Google Scholar Highwire tags, Dublin Core, JSON-LD) ──

export function scholarMetaTags(a: Article): Array<[string, string]> {
  const t: Array<[string, string]> = [["citation_title", a.title]];
  a.authors.forEach((au) => {
    t.push(["citation_author", `${au.familyName}, ${au.givenName}`]);
    au.affiliations.forEach((i) => {
      const aff = affName(a.affiliations[i - 1]);
      if (aff) t.push(["citation_author_institution", aff]);
    });
    if (au.email && au.corresponding) t.push(["citation_author_email", au.email]);
    if (au.orcid) t.push(["citation_author_orcid", `https://orcid.org/${au.orcid}`]);
  });
  t.push(
    ["citation_publication_date", a.dates.published.replace(/-/g, "/")],
    ["citation_online_date", a.dates.published.replace(/-/g, "/")],
    ["citation_journal_title", JOURNAL.title],
    ["citation_journal_abbrev", JOURNAL.abbreviation],
    ["citation_publisher", JOURNAL.publisher],
    ["citation_volume", String(a.volume)],
  );
  if (a.issue) t.push(["citation_issue", String(a.issue)]);
  t.push(["citation_firstpage", a.elocator]);
  if (JOURNAL.eissn) t.push(["citation_issn", JOURNAL.eissn]);
  if (a.doi) t.push(["citation_doi", a.doi]);
  t.push(["citation_abstract_html_url", articleUrl(a)]);
  t.push(["citation_fulltext_html_url", articleUrl(a)]);
  if (a.hasPdf !== false) t.push(["citation_pdf_url", pdfUrl(a)]);
  t.push(["citation_language", JOURNAL.language], ["citation_article_type", articleTypeLabel(a.articleType)]);
  a.keywords.forEach((k) => t.push(["citation_keywords", k]));
  (a.references ?? []).forEach((r) => t.push(["citation_reference", r]));

  // Dublin Core (used by BASE, CORE and other harvesters)
  t.push(["DC.title", a.title]);
  a.authors.forEach((au) => t.push(["DC.creator", `${au.familyName}, ${au.givenName}`]));
  t.push(
    ["DC.date", a.dates.published],
    ["DC.publisher", JOURNAL.publisher],
    ["DC.type", "Text.Serial.Journal"],
    ["DC.format", "text/html"],
    ["DC.language", JOURNAL.language],
    ["DC.rights", JOURNAL.license.url],
    ["DC.identifier", a.doi ? `doi:${a.doi}` : articleUrl(a)],
    ["DC.source", JOURNAL.title],
  );
  return t;
}

export function jsonLd(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: a.title.slice(0, 110),
    name: a.title,
    abstract: a.abstract.replace(/\s*\n\s*/g, " "),
    keywords: a.keywords.join(", "),
    datePublished: a.dates.published,
    url: articleUrl(a),
    ...(a.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: a.doi } } : {}),
    license: JOURNAL.license.url,
    isAccessibleForFree: true,
    author: a.authors.map((au) => ({
      "@type": "Person",
      name: fullName(au),
      givenName: au.givenName,
      familyName: au.familyName,
      ...(au.orcid ? { sameAs: `https://orcid.org/${au.orcid}` } : {}),
      affiliation: au.affiliations.map((i) => {
        const aff = a.affiliations[i - 1];
        const ror = typeof aff === "object" && aff.ror ? { sameAs: aff.ror } : {};
        return { "@type": "Organization", name: affName(aff), ...ror };
      }),
    })),
    isPartOf: {
      "@type": "PublicationVolume",
      volumeNumber: String(a.volume),
      isPartOf: {
        "@type": "Periodical",
        name: JOURNAL.title,
        ...(JOURNAL.eissn ? { issn: JOURNAL.eissn } : {}),
        publisher: { "@type": "Organization", name: JOURNAL.publisher },
      },
    },
  };
}

// ─── Static HTML body for crawlers (React replaces it on load) ─────────────

export function staticArticleHtml(a: Article): string {
  const e = escapeHtml;
  const authors = a.authors
    .map(
      (au) =>
        `<span class="pm-author">${e(fullName(au))}${au.degrees ? `, ${e(au.degrees)}` : ""}<sup>${au.affiliations.join(",")}</sup>${au.corresponding ? "*" : ""}</span>`,
    )
    .join(", ");
  const affs = a.affiliations.map((x, i) => `<li><sup>${i + 1}</sup> ${e(affName(x))}</li>`).join("");
  const abs = splitAbstract(a.abstract)
    .map((s) => `<p>${s.heading ? `<strong>${e(s.heading)}:</strong> ` : ""}${e(s.body)}</p>`)
    .join("");
  const refs = (a.references ?? []).map((r) => `<li>${e(r)}</li>`).join("");
  const issue = a.issue ? `, Issue ${a.issue}` : "";
  return `<main class="pm-static" style="max-width:52rem;margin:0 auto;padding:2rem 1rem;font-family:Georgia,serif;line-height:1.6">
<p><a href="/">${e(JOURNAL.title)}</a> &rsaquo; <a href="/archive/">Archive</a></p>
<p>${e(articleTypeLabel(a.articleType))} &middot; ${e(a.specialty)}</p>
<h1>${e(a.title)}</h1>
<p>${authors}</p>
<ol style="list-style:none;padding:0;font-size:.9em">${affs}</ol>
<p style="font-size:.9em">${e(JOURNAL.title)}. ${publishedYear(a)}; Volume ${a.volume}${issue}: ${e(a.elocator)}.${a.doi ? ` DOI: <a href="${e(doiUrl(a))}">${e(a.doi)}</a>` : ""}<br>
Received ${e(a.dates.received)} &middot; Accepted ${e(a.dates.accepted)} &middot; Published ${e(a.dates.published)}</p>
${a.status === "retracted" ? `<p><strong>This article has been retracted.</strong> ${e(a.retractionNote ?? "")}</p>` : ""}
${a.hasPdf !== false ? `<p><a href="${e(pdfPath(a))}">Download full text PDF</a></p>` : ""}
<h2>Abstract</h2>
${abs}
<p><strong>Keywords:</strong> ${a.keywords.map(e).join("; ")}</p>
${refs ? `<h2>References</h2><ol>${refs}</ol>` : ""}
<p style="font-size:.85em">&copy; ${publishedYear(a)} The Authors. Published by ${e(JOURNAL.publisher)} under the <a href="${JOURNAL.license.url}">${JOURNAL.license.name}</a> licence.</p>
</main>`;
}
