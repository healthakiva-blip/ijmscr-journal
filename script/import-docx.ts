/**
 * Import an accepted manuscript from Word into an article folder.
 *
 *   npm run import:docx -- path/to/final-manuscript.docx pm-2027-001
 *
 * Creates/updates content/articles/<slug>/:
 *   body.html      full text (headings, paragraphs, lists, tables, figures with captions)
 *   figures/       images extracted from the document
 *   article.json   created from the template if missing (title, abstract, references pre-filled)
 *
 * Conventions in the Word file (standard for medical manuscripts):
 *   - Section headings use Word "Heading 1" (Introduction, Methods, …) and "Heading 2" for subsections
 *   - A heading named "Abstract" and one named "References" (or "Bibliography")
 *   - Figure captions start with "Figure 1", table captions with "Table 1"
 * Always proof-read the result against the final PDF.
 */
import mammoth from "mammoth";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { CONTENT_DIR } from "./content";

const [docx, slug] = process.argv.slice(2);
if (!docx || !slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: npm run import:docx -- <file.docx> <slug, e.g. pm-2027-001>");
  process.exit(1);
}

const dir = path.join(CONTENT_DIR, slug);
const figDir = path.join(dir, "figures");
mkdirSync(figDir, { recursive: true });

let imageNo = 0;
const result = await mammoth.convertToHtml(
  { path: docx },
  {
    styleMap: [
      "p[style-name='Title'] => h1:fresh",
      "p[style-name='Heading 1'] => h2:fresh",
      "p[style-name='Heading 2'] => h3:fresh",
      "p[style-name='Heading 3'] => h4:fresh",
      "p[style-name='Caption'] => p.caption:fresh",
    ],
    convertImage: mammoth.images.imgElement(async (image) => {
      const ext = (image.contentType.split("/")[1] ?? "png").replace("jpeg", "jpg");
      const name = `figure-${++imageNo}.${ext}`;
      writeFileSync(path.join(figDir, name), Buffer.from(await image.read("base64"), "base64"));
      return { src: `figures/${name}` };
    }),
  },
);

let html = result.value;
const text = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// Title
let title = "";
html = html.replace(/<h1>([\s\S]*?)<\/h1>/, (_m, t) => ((title = text(t)), ""));

// Split into sections by <h2>
const parts = html.split(/(?=<h2>)/);
let abstract = "";
const references: string[] = [];
const keep: string[] = [];
for (const part of parts) {
  const h = part.match(/^<h2>([\s\S]*?)<\/h2>/);
  const heading = h ? text(h[1]).toLowerCase() : "";
  const content = h ? part.slice(h[0].length) : part;
  if (/^abstract/.test(heading)) {
    abstract = [...content.matchAll(/<(p|h3)>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2])).filter(Boolean).join("\n\n");
  } else if (/^(references|bibliography)/.test(heading)) {
    const items = [...content.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
    const paras = [...content.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]).replace(/^\[?\d+[\].)]\s*/, ""));
    references.push(...(items.length ? items : paras).filter(Boolean));
  } else if (!h && !text(part)) {
    // empty preamble
  } else if (!h) {
    // text before the first heading (author block etc.) is metadata, not body
  } else {
    keep.push(part);
  }
}
html = keep.join("\n");

// Figures: <p><img></p> followed by a "Figure N" caption paragraph → <figure>
html = html.replace(
  /<p>(<img [^>]+>)<\/p>\s*<p(?: class="caption")?>((?:<[^>]+>)*\s*(?:Figure|Fig\.)\s*\d+[\s\S]*?)<\/p>/gi,
  (_m, img, cap) => `<figure>${img}<figcaption>${cap}</figcaption></figure>`,
);
html = html.replace(/<p>(<img [^>]+>)<\/p>/g, (_m, img) => `<figure>${img}</figure>`);
// Tables: "Table N" caption paragraph directly before a table → <caption>
html = html.replace(
  /<p(?: class="caption")?>((?:<[^>]+>)*\s*Table\s*\d+[\s\S]*?)<\/p>\s*<table>/gi,
  (_m, cap) => `<table><caption>${cap}</caption>`,
);
// First table row → header row when it is bold-only
html = html.replace(/<table>(<caption>[\s\S]*?<\/caption>)?<tr>([\s\S]*?)<\/tr>/g, (m, cap = "", row: string) =>
  /<td><p><strong>/.test(row) || /<td><strong>/.test(row)
    ? `<table>${cap}<thead><tr>${row.replace(/<td>/g, "<th>").replace(/<\/td>/g, "</th>")}</tr></thead>`
    : m,
);
html = html.replace(/<(td|th)><p>([\s\S]*?)<\/p><\/\1>/g, "<$1>$2</$1>");

writeFileSync(path.join(dir, "body.html"), html.trim() + "\n");

const jsonPath = path.join(dir, "article.json");
if (!existsSync(jsonPath)) {
  const tpl = JSON.parse(readFileSync(path.resolve("content/_template/article.json"), "utf8"));
  Object.assign(tpl, { slug, title: title || tpl.title, abstract: abstract || tpl.abstract, references: references.length ? references : tpl.references });
  writeFileSync(jsonPath, JSON.stringify(tpl, null, 2) + "\n");
  console.log(`Created ${path.relative(process.cwd(), jsonPath)} from the template — fill in authors, dates, type, keywords and declarations.`);
} else {
  console.log(`Kept existing article.json. Extracted ${references.length} reference(s)${abstract ? " and the abstract" : ""}; copy them in if needed.`);
}
if (result.messages.length) console.log(`Word conversion notes:\n  ${result.messages.map((m) => m.message).join("\n  ")}`);
console.log(`Wrote body.html (${keep.length} section(s), ${imageNo} figure(s)). Add the final PDF as article.pdf, then run: npm run content:check`);
