/**
 * Renders every route to static HTML (React server render) and writes the files indexers need:
 *   /<route>/index.html                  every site page, fully rendered, with page-specific <head>
 *   /articles/<slug>/index.html          article page + Highwire/Dublin Core/JSON-LD + embedded data
 *   /articles/<slug>/data.json           article data for in-app navigation
 *   /articles/<slug>/<slug>.pdf, figures, supplementary files
 *   /404.html  /sitemap.xml  /robots.txt  /feed.xml  /feeds/<specialty>.xml
 *   netlify/functions/oai-records.mjs    data for the OAI-PMH and metrics functions
 */
import { writeVisualAbstract } from "./visual-abstract";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { createHash } from "crypto";
import { JOURNAL } from "../shared/journal";
import {
  type Article, type ArticlePage, escapeHtml as e, scholarMetaTags, jsonLd, articlePath, articleUrl,
  fullName, doiUrl,
  hasVisualAbstract,
} from "../shared/articles";
import { CONTENT_DIR, loadArticles } from "./content";
import { loadArticlePage } from "./article-data";

const OUT = path.resolve("dist/public");

const specialtySlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every non-article route, with its <title> and meta description */
export const PAGES: Array<[string, string, string]> = [
  ["/", `${JOURNAL.title} | Open-access peer-reviewed journal`, `${JOURNAL.title} publishes peer-reviewed research, case reports and reviews across all medical and surgical specialties.`],
  ["/articles", `Articles | ${JOURNAL.shortName}`, `Browse and search all articles published in ${JOURNAL.title}.`],
  ["/about", `About the journal | ${JOURNAL.shortName}`, `Aims, scope, publication model and indexing status of ${JOURNAL.title}.`],
  ["/guidelines", `Author guidelines | ${JOURNAL.shortName}`, "Article types, manuscript structure, reporting guidelines, referencing style and submission requirements."],
  ["/submit", `Submit a manuscript | ${JOURNAL.shortName}`, `Submit original research, case reports and reviews to ${JOURNAL.title}.`],
  ["/track", `Track a manuscript | ${JOURNAL.shortName}`, "Check the status of a submitted manuscript."],
  ["/fees", `Fees & waivers | ${JOURNAL.shortName}`, "Article processing charge, partner rate and waiver policy. No submission fee; APC payable only after acceptance."],
  ["/editorial-board", `Editorial board | ${JOURNAL.shortName}`, `Editors and reviewers of ${JOURNAL.title}, and how to join.`],
  ["/peer-review", `Peer review | ${JOURNAL.shortName}`, "How manuscripts are screened and evaluated by double-blind peer review."],
  ["/ethics", `Publication ethics | ${JOURNAL.shortName}`, "Ethics, consent, authorship, conflicts of interest, AI use and misconduct policies (COPE, ICMJE)."],
  ["/policies", `Journal policies | ${JOURNAL.shortName}`, "Open access, licensing, copyright, archiving, corrections and retractions."],
  ["/publisher", `Publisher & ownership | ${JOURNAL.shortName}`, "Ownership, management, editorial independence, revenue sources, complaints and appeals."],
  ["/partners", `Partners | ${JOURNAL.shortName}`, `Institutional and society partnerships with ${JOURNAL.title}.`],
  ["/contact", `Contact | ${JOURNAL.shortName}`, "Contact the editorial office."],
  ["/privacy", `Privacy policy | ${JOURNAL.shortName}`, "How personal data of authors, reviewers and readers is collected and protected."],
  ["/terms", `Terms of use | ${JOURNAL.shortName}`, "Terms of use for the journal website and published content."],
];

function copyDir(src: string, dst: string, skip: (f: string) => boolean = () => false) {
  for (const f of readdirSync(src)) {
    if (skip(f)) continue;
    const s = path.join(src, f), d = path.join(dst, f);
    if (statSync(s).isDirectory()) { mkdirSync(d, { recursive: true }); copyDir(s, d); }
    else copyFileSync(s, d);
  }
}

export async function prerender() {
  // Put the render-blocking stylesheet ahead of the module preloads so it is not starved of bandwidth
  // on slow connections (the scripts are deferred and only needed for interactivity).
  const rawTemplate = readFileSync(path.join(OUT, "index.html"), "utf8");
  const cssLink = rawTemplate.match(/<link rel="stylesheet" crossorigin href="\/assets\/[^"]+\.css">/)?.[0];
  const template = cssLink
    ? rawTemplate.replace(cssLink, "").replace('<link rel="preconnect" href="https://fonts.googleapis.com">', `${cssLink}\n    <link rel="preconnect" href="https://fonts.googleapis.com">`)
    : rawTemplate;
  // Scripts only add interactivity to server-rendered HTML, so let text and styles win the bandwidth race.
  const tunedTemplate = template
    .replace(/<link rel="modulepreload" crossorigin/g, '<link rel="modulepreload" fetchpriority="low" crossorigin')
    .replace('<script type="module" crossorigin', '<script type="module" fetchpriority="low" crossorigin')
    .replace(/<link rel="stylesheet" crossorigin href="\/assets/, '<link rel="stylesheet" fetchpriority="high" crossorigin href="/assets');
  const { render } = (await import(pathToFileURL(path.resolve("dist/server/entry-server.js")).href)) as {
    render: (url: string, article?: ArticlePage | null) => string;
  };

  const write = (route: string, html: string) => {
    const file = route === "/404" ? path.join(OUT, "404.html") : path.join(OUT, route, "index.html");
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, html);
  };

  const pageHtml = (o: { canonical?: string; title: string; description: string; head?: string; app: string; tail?: string; image?: string }) => {
    let html = tunedTemplate
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${e(o.title)}</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(o.description)}" />`)
      .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(o.title)}" />`)
      .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(o.description)}" />`);
    if (o.image) html = html.replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${e(o.image)}" />`);
    const canon = o.canonical
      ? `    <link rel="canonical" href="${o.canonical}" />\n    <meta property="og:url" content="${o.canonical}" />\n`
      : `    <meta name="robots" content="noindex" />\n`;
    return html
      .replace("</head>", `${canon}${o.head ?? ""}  </head>`)
      .replace("<!--app-->", o.app)
      .replace("</body>", `${o.tail ?? ""}</body>`);
  };

  const { articles } = loadArticles();

  // ── Site pages ──────────────────────────────────────────────────────────
  for (const [route, title, description] of PAGES) {
    write(route, pageHtml({ canonical: `${JOURNAL.siteUrl}${route === "/" ? "/" : `${route}/`}`, title, description, app: render(route) }));
  }
  write("/404", pageHtml({ title: `Page not found | ${JOURNAL.shortName}`, description: "Page not found", app: render("/__not_found__") }));

  // ── Articles ────────────────────────────────────────────────────────────
  for (const a of articles) {
    const page = loadArticlePage(a);
    const dir = path.join(OUT, "articles", a.slug);
    mkdirSync(dir, { recursive: true });
    const metas = scholarMetaTags(a).map(([n, c]) => `    <meta name="${e(n)}" content="${e(c)}" />`).join("\n");
    const ld = `    <script type="application/ld+json">${JSON.stringify(jsonLd(a)).replace(/</g, "\\u003c")}</script>\n`;
    const dataJson = JSON.stringify(page);
    writeFileSync(path.join(dir, "data.json"), dataJson);
    writeFileSync(
      path.join(dir, "index.html"),
      pageHtml({
        canonical: articleUrl(a),
        title: `${a.title} | ${JOURNAL.shortName}`,
        description: a.abstract.replace(/\s+/g, " ").slice(0, 300),
        head: `${metas}\n    <meta property="og:type" content="article" />\n${ld}`,
        image: a.graphicalAbstract
          ? `${JOURNAL.siteUrl}/articles/${a.slug}/${a.graphicalAbstract}`
          : hasVisualAbstract(a) ? `${JOURNAL.siteUrl}/articles/${a.slug}/visual-abstract.png` : undefined,
        app: render(`/articles/${a.slug}`, page),
        tail: `<script id="pm-article-data" type="application/json">${dataJson.replace(/</g, "\\u003c")}</script>\n`,
      }),
    );
    // Files: PDF (renamed to <slug>.pdf), figures, graphical abstract, supplementary
    copyDir(path.join(CONTENT_DIR, a.slug), dir, (f) => ["article.json", "body.html", "article.pdf", "index.html", "data.json"].includes(f));
    try { copyFileSync(path.join(CONTENT_DIR, a.slug, "article.pdf"), path.join(dir, `${a.slug}.pdf`)); } catch { /* hasPdf: false */ }
    await writeVisualAbstract(a, dir);
  }

  // ── sitemap.xml / robots.txt ────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<[string, string]> = [
    ...PAGES.filter(([r]) => r !== "/track").map(([r]) => [r === "/" ? "/" : `${r}/`, r === "/articles" ? articles[0]?.dates.published ?? today : today] as [string, string]),
    ...articles.map((a) => [articlePath(a), a.notices?.at(-1)?.date ?? a.dates.published] as [string, string]),
  ];
  writeFileSync(
    path.join(OUT, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(([u, d]) => `  <url><loc>${JOURNAL.siteUrl}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`,
  );
  writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /track\nDisallow: /api/\n\nSitemap: ${JOURNAL.siteUrl}/sitemap.xml\n`);

  // ── RSS: whole journal + one feed per specialty ─────────────────────────
  const rfc822 = (d: string) => new Date(`${d}T00:00:00Z`).toUTCString();
  const feed = (title: string, self: string, list: Article[]) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>${e(title)}</title>
  <link>${JOURNAL.siteUrl}/</link>
  <atom:link href="${JOURNAL.siteUrl}${self}" rel="self" type="application/rss+xml" />
  <description>${e(JOURNAL.scope)}</description>
  <language>${JOURNAL.language}</language>
${list.slice(0, 50).map((a) => `  <item>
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
`;
  writeFileSync(path.join(OUT, "feed.xml"), feed(JOURNAL.title, "/feed.xml", articles));
  mkdirSync(path.join(OUT, "feeds"), { recursive: true });
  const specialties = Array.from(new Set(articles.map((a) => a.specialty)));
  for (const s of specialties) {
    writeFileSync(path.join(OUT, "feeds", `${specialtySlug(s)}.xml`), feed(`${JOURNAL.shortName} — ${s}`, `/feeds/${specialtySlug(s)}.xml`, articles.filter((a) => a.specialty === s)));
  }

  // ── Security & caching headers (Netlify _headers file) ──────────────────
  const inlineScripts = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${inlineScripts.join(" ")} https://d1bxh8uas1mnw7.cloudfront.net https://api.altmetric.com https://badge.dimensions.ai`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://badge.dimensions.ai",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://script.google.com https://script.googleusercontent.com https://metrics-api.dimensions.ai https://api.altmetric.com",
    "frame-src https://badge.dimensions.ai",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
  writeFileSync(
    path.join(OUT, "_headers"),
    `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Frame-Options: DENY

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/articles/*
  Cache-Control: public, max-age=600

/articles/*.pdf
  Content-Disposition: inline
  Cache-Control: public, max-age=86400
`,
  );

  // ── Data for Netlify functions (OAI-PMH, metrics) ──────────────────────
  mkdirSync("netlify/functions", { recursive: true });
  writeFileSync(
    "netlify/functions/oai-records.mjs",
    `// Generated by script/prerender.ts at build time. Do not edit.\nexport default ${JSON.stringify({ generated: new Date().toISOString(), journal: JOURNAL, articles })};\n`,
  );

  console.log(`prerendered ${PAGES.length} pages + 404, ${articles.length} article(s), sitemap (${urls.length} URLs), ${specialties.length + 1} feed(s), OAI data`);
}
