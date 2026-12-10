/**
 * Turns a row of the "Articles" tab in the Editorial Office Google Sheet into article.json.
 * Column formats are explained on the sheet's "Read me" tab.
 */
import type { Article, ArticleAuthor } from "../shared/articles";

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
  return article;
}
