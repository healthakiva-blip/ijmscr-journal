/**
 * Node-side content loader with validation. Used by prerender, Crossref and OAI builders.
 * Folders starting with "_" (e.g. _template) are ignored.
 */
import { readdirSync, readFileSync, existsSync } from "fs";
import path from "path";
import type { Article } from "../shared/articles";
import { sortArticles } from "../shared/articles";
import { ARTICLE_TYPES } from "../shared/journal";

export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? "content/articles");

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validate(a: Article, folder: string): string[] {
  const errs: string[] = [];
  const req = (cond: unknown, msg: string) => { if (!cond) errs.push(msg); };
  req(a.slug === folder, `slug "${a.slug}" must equal folder name "${folder}"`);
  req(/^[a-z0-9-]+$/.test(a.slug ?? ""), "slug may contain only lowercase letters, digits and hyphens");
  req(["published", "retracted"].includes(a.status), 'status must be "published" or "retracted"');
  req(a.title?.length > 10, "title is missing or too short");
  req(ARTICLE_TYPES[a.articleType], `articleType must be one of: ${Object.keys(ARTICLE_TYPES).join(", ")}`);
  req(a.specialty, "specialty is required");
  req(a.abstract?.length > 100, "abstract is missing or shorter than 100 characters");
  req(Array.isArray(a.keywords) && a.keywords.length >= 3, "at least 3 keywords are required");
  req(Array.isArray(a.authors) && a.authors.length > 0, "at least one author is required");
  req(Array.isArray(a.affiliations) && a.affiliations.length > 0, "at least one affiliation is required");
  (a.authors ?? []).forEach((au, i) => {
    req(au.givenName && au.familyName, `author ${i + 1}: givenName and familyName are required`);
    req(au.affiliations?.length && au.affiliations.every((n) => a.affiliations?.[n - 1]), `author ${i + 1}: affiliations must point to entries in "affiliations"`);
    if (au.orcid) req(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(au.orcid), `author ${i + 1}: ORCID must look like 0000-0002-1825-0097`);
  });
  req((a.authors ?? []).some((au) => au.corresponding), "mark one author as corresponding");
  req(Number.isInteger(a.volume) && a.volume > 0, "volume must be a positive integer");
  req(a.elocator, 'elocator (article number such as "e001") is required');
  req(a.dates && DATE.test(a.dates.received) && DATE.test(a.dates.accepted) && DATE.test(a.dates.published), "dates.received/accepted/published must be YYYY-MM-DD");
  if (a.doi) req(/^10\.\d{4,9}\/\S+$/.test(a.doi), "doi must look like 10.12345/pm-2027-001 (no https://doi.org/)");
  (a.affiliations ?? []).forEach((aff, i) => {
    if (typeof aff === "object") {
      req(aff.name, `affiliation ${i + 1}: name is required`);
      if (aff.ror) req(/^https:\/\/ror\.org\/0[a-z0-9]{8}$/.test(aff.ror), `affiliation ${i + 1}: ror must look like https://ror.org/02mhbdp94`);
    }
  });
  const dir = path.join(CONTENT_DIR, folder);
  if (a.graphicalAbstract) req(existsSync(path.join(dir, a.graphicalAbstract)), `graphicalAbstract file "${a.graphicalAbstract}" not found in the article folder`);
  (a.supplementary ?? []).forEach((s) =>
    req(existsSync(path.join(dir, "supplementary", s.file)), `supplementary file "supplementary/${s.file}" not found`),
  );
  (a.notices ?? []).forEach((n, i) => req(DATE.test(n.date) && n.text, `notice ${i + 1}: needs date (YYYY-MM-DD) and text`));
  (a.translations ?? []).forEach((t, i) => {
    req(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(t.lang ?? ""), `translation ${i + 1}: lang must be a language tag such as "hi" or "pt-BR"`);
    req(t.lang !== "en", `translation ${i + 1}: the English abstract is the main abstract, not a translation`);
    req(["human", "machine-reviewed", "machine"].includes(t.method), `translation ${i + 1}: method must be "human", "machine-reviewed" or "machine"`);
    req(t.abstract?.trim().length > 50, `translation ${i + 1}: abstract text is missing`);
  });
  if (a.translations) req(new Set(a.translations.map((t) => t.lang)).size === a.translations.length, "translations: one entry per language");
  (a.visualAbstract?.results ?? []).forEach((r, i) => req(r.label?.trim() && r.value?.trim(), `visualAbstract result ${i + 1}: needs label and value`));
  if (a.visualAbstract) req(a.keyPoints?.question && a.keyPoints?.meaning, "visualAbstract needs keyPoints.question and keyPoints.meaning");
  return errs;
}

export function loadArticles(): { articles: Article[]; pdfs: Map<string, string> } {
  const articles: Article[] = [];
  const pdfs = new Map<string, string>();
  if (!existsSync(CONTENT_DIR)) return { articles, pdfs };
  const problems: string[] = [];
  for (const folder of readdirSync(CONTENT_DIR)) {
    if (folder.startsWith("_") || folder.startsWith(".")) continue;
    const json = path.join(CONTENT_DIR, folder, "article.json");
    if (!existsSync(json)) continue;
    let a: Article;
    try {
      a = JSON.parse(readFileSync(json, "utf8"));
    } catch (e) {
      problems.push(`${folder}/article.json is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    const errs = validate(a, folder);
    const pdf = path.join(CONTENT_DIR, folder, "article.pdf");
    if (a.hasPdf !== false && !existsSync(pdf)) errs.push('article.pdf is missing (add it, or set "hasPdf": false)');
    if (errs.length) problems.push(...errs.map((e) => `${folder}: ${e}`));
    else {
      articles.push(a);
      if (existsSync(pdf)) pdfs.set(a.slug, pdf);
    }
  }
  if (problems.length) {
    throw new Error(`Article content has problems:\n  - ${problems.join("\n  - ")}`);
  }
  return { articles: sortArticles(articles), pdfs };
}
