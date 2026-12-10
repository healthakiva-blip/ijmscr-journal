/**
 * Turns a row of the "Articles" tab in the Editorial Office Google Sheet into article.json.
 * Column formats are explained on the sheet's "Read me" tab.
 */
import type { Article, ArticleAuthor, AbstractTranslation } from "../shared/articles";

export type SheetRow = Record<string, string | number | boolean | null | undefined>;

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v)).trim();
const lines = (v: unknown) => str(v).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** "Given; Family; Degrees; 1,2; ORCID; email; Y" per line */
export function parseAuthors(text: unknown): ArticleAuthor[] {
  return lines(text).map((line) => {
    const [givenName = "", familyName = "", degrees = "", affs = "", orcid = "", email = "", corr = ""] = line.split(";").map((p) => p.trim());
    const author: ArticleAuthor = {
      givenName,
      familyName,
      affiliations: affs.split(/[,\s]+/).filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n > 0),
    };
    if (degrees) author.degrees = degrees;
    if (orcid) author.orcid = orcid.replace(/^https?:\/\/orcid\.org\//, "");
    if (email) author.email = email;
    if (/^(y|yes|true|corresponding)$/i.test(corr)) author.corresponding = true;
    if (!author.affiliations.length) author.affiliations = [1];
    return author;
  });
}

/**
 * "Abstract translations" cell: one block per language, each starting with a header line
 *   ## hi | human | Dr A. Translator
 *   optional "Title: ..." line, then the translated abstract.
 */
export function parseTranslations(text: unknown): AbstractTranslation[] {
  const out: AbstractTranslation[] = [];
  for (const block of str(text).split(/^##\s*/m).map((b) => b.trim()).filter(Boolean)) {
    const [head, ...rest] = block.split(/\r?\n/);
    const [lang = "", method = "", translator = ""] = head.split("|").map((p) => p.trim());
    let body = rest.join("\n").trim();
    let title: string | undefined;
    const m = body.match(/^Title:\s*(.+)$/m);
    if (m) { title = m[1].trim(); body = body.replace(m[0], "").trim(); }
    const methodKey = /machine.*(check|review)/i.test(method) ? "machine-reviewed" : /machine/i.test(method) ? "machine" : "human";
    const t: AbstractTranslation = { lang, abstract: body, method: methodKey };
    if (title) t.title = title;
    if (translator) t.translator = translator;
    out.push(t);
  }
  return out;
}

/** "Label | value" per line */
const pairs = (v: unknown) => lines(v).map((l) => l.split("|").map((p) => p.trim())).filter(([a, b]) => a && b).map(([label, value]) => ({ label, value }));

export function rowToArticle(row: SheetRow, extractedReferences: string[] = []): Article {
  const refs = lines(row["References"]);
  const article: Article = {
    slug: str(row["Slug"]),
    status: "published",
    title: str(row["Title"]),
    articleType: str(row["Article type"]),
    specialty: str(row["Specialty"]),
    abstract: str(row["Abstract"]),
    keywords: str(row["Keywords"]).split(";").map((k) => k.trim()).filter(Boolean),
    authors: parseAuthors(row["Authors"]),
    affiliations: lines(row["Affiliations"]),
    volume: Number(row["Volume"]) || 1,
    elocator: str(row["Article number"]),
    dates: { received: str(row["Received"]), accepted: str(row["Accepted"]), published: str(row["Published"]) },
    references: refs.length ? refs : extractedReferences,
  };
  const optional: Array<[keyof Article, string]> = [
    ["manuscriptId", "Manuscript ID"], ["doi", "DOI"], ["funding", "Funding"],
    ["conflictsOfInterest", "Competing interests"], ["ethicsStatement", "Ethics statement"],
    ["dataAvailability", "Data availability"], ["trialRegistration", "Trial registration"],
  ];
  for (const [key, col] of optional) {
    const v = str(row[col]);
    if (v) (article as unknown as Record<string, unknown>)[key] = v;
  }
  const opt = (col: string) => str(row[col]) || undefined;
  const kp = { question: opt("Key question"), findings: opt("Key findings"), meaning: opt("Key meaning") };
  if (kp.question || kp.findings || kp.meaning) article.keyPoints = JSON.parse(JSON.stringify(kp));
  const ric = { before: opt("Evidence before this study"), addedValue: opt("Added value of this study"), implications: opt("Implications of all the evidence") };
  if (ric.before || ric.addedValue || ric.implications) article.researchInContext = JSON.parse(JSON.stringify(ric));
  if (opt("Plain-language summary")) article.plainLanguageSummary = opt("Plain-language summary");
  if (opt("Study design")) article.studyDesign = opt("Study design");
  if (opt("Equity statement")) article.equityStatement = opt("Equity statement");
  const translations = parseTranslations(row["Abstract translations"]);
  if (translations.length) article.translations = translations;
  const va = { population: opt("Visual abstract: population"), setting: opt("Visual abstract: setting"), results: pairs(row["Visual abstract: results"]) };
  if (va.population || va.setting || va.results.length) article.visualAbstract = JSON.parse(JSON.stringify({ ...va, results: va.results.length ? va.results : undefined }));
  return article;
}
