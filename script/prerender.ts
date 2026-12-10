/**
 * Runs after `vite build`. Produces everything crawlers and indexers need as plain files:
 *   /articles/<slug>/index.html   article page with Highwire + Dublin Core + JSON-LD in <head>
 *                                 and the abstract/references as static HTML in <body>
 *   /articles/<slug>/<slug>.pdf   the article PDF
 *   /articles/index.html          browse-all list of simple links (Google Scholar "browse interface")
 *   /<page>/index.html            static shells with proper <title>/<meta> for each site page
 *   /sitemap.xml  /robots.txt  /feed.xml
 *   netlify/functions/oai-records.mjs    data for the OAI-PMH endpoint
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "fs";
import path from "path";
import { JOURNAL } from "../shared/journal";
import {
  type Article, escapeHtml as e, scholarMetaTags, jsonLd, staticArticleHtml, articlePath, articleUrl,
  fullName, articleTypeLabel, publishedYear, doiUrl,
} from "../shared/articles";
import { loadArticles } from "./content";

const OUT = path.resolve("dist/public");
const template = readFileSync(path.join(OUT, "index.html"), "utf8");

function page(opts: { path: string; title: string; description: string; head?: string; body?: string }) {
  const canonical = `${JOURNAL.siteUrl}${opts.path}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${e(opts.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(opts.description)}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(opts.title)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(opts.description)}" />`)
    .replace("</head>", `    <link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n${opts.head ?? ""}  </head>`);
  if (opts.body) html = html.replace('<div id="root"></div>', `<div id="root">${opts.body}</div>`);
  const dir = path.join(OUT, opts.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
}

const { articles, pdfs } = loadArticles();

// ── Article pages ─────────────────────────────────────────────────────────
for (const a of articles) {
  const metas = scholarMetaTags(a)
    .map(([n, c]) => `    <meta name="${e(n)}" content="${e(c)}" />`)
    .join("\n");
  const ld = `    <script type="application/ld+json">${JSON.stringify(jsonLd(a)).replace(/</g, "\\u003c")}</script>\n`;
  page({
    path: articlePath(a),
    title: `${a.title} | ${JOURNAL.shortName}`,
    description: a.abstract.replace(/\s+/g, " ").slice(0, 300),
    head: `${metas}\n    <meta property="og:type" content="article" />\n${ld}`,
    body: staticArticleHtml(a),
  });
  const pdf = pdfs.get(a.slug);
  if (pdf) copyFileSync(pdf, path.join(OUT, "articles", a.slug, `${a.slug}.pdf`));
}

// ── Browse page: every article reachable through simple links ─────────────
const byVolume = new Map<number, Article[]>();
articles.forEach((a) => byVolume.set(a.volume, [...(byVolume.get(a.volume) ?? []), a]));
const browse = [...byVolume.entries()]
  .sort((x, y) => y[0] - x[0])
  .map(([v, list]) => `<h2>Volume ${v} (${JOURNAL.firstYear + v - 1})</h2><ul>${list
    .map((a) => `<li><a href="${articlePath(a)}">${e(a.title)}</a><br>${e(a.authors.map(fullName).join(", "))}. ${e(articleTypeLabel(a.articleType))}. ${publishedYear(a)};${a.volume}:${e(a.elocator)}.</li>`)
    .join("")}</ul>`)
  .join("");
page({
  path: "/articles/",
  title: `Articles | ${JOURNAL.title}`,
  description: `All articles published in ${JOURNAL.title}.`,
  body: `<main style="max-width:52rem;margin:0 auto;padding:2rem 1rem"><h1>Articles</h1>${browse || "<p>The first articles are in peer review.</p>"}</main>`,
});

// ── Static shells for site pages (correct titles for search engines) ───────
const PAGES: Array<[string, string, string]> = [
  ["/about/", "About the journal", `Aims, scope, publication model and indexing status of ${JOURNAL.title}.`],
  ["/guidelines/", "Author guidelines", "Article types, manuscript structure, referencing style and submission requirements."],
  ["/submit/", "Submit a manuscript", `Submit original research, case reports and reviews to ${JOURNAL.title}.`],
  ["/editorial-board/", "Editorial board", `Editors and reviewers of ${JOURNAL.title}.`],
  ["/peer-review/", "Peer review process", "How manuscripts are screened and evaluated by double-blind peer review."],
  ["/ethics/", "Publication ethics", "Ethics, consent, authorship, conflicts of interest and misconduct policies (COPE, ICMJE)."],
  ["/policies/", "Journal policies", "Open access, licensing, copyright, archiving, corrections and retractions."],
  ["/partners/", "Partners", `Institutional and society partnerships with ${JOURNAL.title}.`],
  ["/contact/", "Contact", "Contact the editorial office."],
];
for (const [p, t, d] of PAGES) page({ path: p, title: `${t} | ${JOURNAL.shortName}`, description: d });

// ── sitemap.xml / robots.txt / feed.xml ─────────────────────────────────────
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ["/", today], ["/articles/", articles[0]?.dates.published ?? today],
  ...PAGES.map(([p]) => [p, today]),
  ...articles.map((a) => [articlePath(a), a.dates.published]),
];
writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(([u, d]) => `  <url><loc>${JOURNAL.siteUrl}${u}</loc><lastmod>${d}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
writeFileSync(
  path.join(OUT, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /submit\n\nSitemap: ${JOURNAL.siteUrl}/sitemap.xml\n`,
);
const rfc822 = (d: string) => new Date(`${d}T00:00:00Z`).toUTCString();
writeFileSync(
  path.join(OUT, "feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>${e(JOURNAL.title)}</title>
  <link>${JOURNAL.siteUrl}/</link>
  <atom:link href="${JOURNAL.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
  <description>${e(JOURNAL.scope)}</description>
  <language>${JOURNAL.language}</language>
${articles.slice(0, 50).map((a) => `  <item>
    <title>${e(a.title)}</title>
    <link>${articleUrl(a)}</link>
    <guid isPermaLink="${a.doi ? "false" : "true"}">${a.doi ? e(doiUrl(a)) : articleUrl(a)}</guid>
    <pubDate>${rfc822(a.dates.published)}</pubDate>
${a.authors.map((au) => `    <dc:creator>${e(fullName(au))}</dc:creator>`).join("\n")}
    <category>${e(a.specialty)}</category>
    <description>${e(a.abstract.replace(/\s+/g, " "))}</description>
  </item>`).join("\n")}
</channel>
</rss>
`,
);

// ── Data for the OAI-PMH Netlify function ──────────────────────────────────
mkdirSync("netlify/functions", { recursive: true });
writeFileSync(
  "netlify/functions/oai-records.mjs",
  `// Generated by script/prerender.ts at build time. Do not edit.\nexport default ${JSON.stringify({ generated: new Date().toISOString(), journal: JOURNAL, articles })};\n`,
);

console.log(`prerendered ${articles.length} article(s), ${PAGES.length + 2} pages, sitemap (${urls.length} URLs), feed, OAI data`);
