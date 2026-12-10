/**
 * Turns an article folder into the data the article page renders:
 * metadata + sanitised full-text HTML with section anchors, figure paths, linked citations.
 * Used by the build (prerender) and by the dev server (vite plugin).
 */
import { existsSync, readFileSync } from "fs";
import path from "path";
import sanitizeHtml from "sanitize-html";
import type { Article, ArticlePage } from "../shared/articles";
import { CONTENT_DIR } from "./content";

/** Pixel size of a PNG, JPEG, GIF or WebP file, read from its header; null if unknown or unreadable. */
export function imageSize(file: string): { w: number; h: number } | null {
  if (!existsSync(file)) return null;
  const b = readFileSync(file);
  try {
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
    if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const kind = b.toString("ascii", 12, 16);
      if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (kind === "VP8L") { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
      if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      let o = 2;
      while (o + 9 < b.length) {
        if (b[o] !== 0xff) return null;
        const m = b[o + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(o + 7), h: b.readUInt16BE(o + 5) };
        o += 2 + b.readUInt16BE(o + 2);
      }
    }
  } catch { /* fall through */ }
  return null;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "section";

/** Replace [1], [1,2], [1-3], [1–3, 5] in text (not inside tags) with links to the reference list */
function linkCitations(html: string, refCount: number): string {
  return html
    .split(/(<[^>]+>)/)
    .map((part) =>
      part.startsWith("<")
        ? part
        : part.replace(/\[(\d+(?:\s*[-–,]\s*\d+)*)\]/g, (whole, inner: string) => {
            const nums: number[] = [];
            inner.split(",").forEach((chunk) => {
              const [a, b] = chunk.split(/[-–]/).map((n) => parseInt(n.trim(), 10));
              if (b && b >= a && b - a < 50) for (let i = a; i <= b; i++) nums.push(i);
              else nums.push(a);
            });
            if (!nums.length || nums.some((n) => !n || n > refCount)) return whole;
            const first = nums[0];
            return `<a class="pm-cite" href="#ref-${first}" data-refs="${nums.join(",")}">${whole}</a>`;
          }),
    )
    .join("");
}

export function processBody(raw: string, slug: string, refCount: number) {
  const clean = sanitizeHtml(raw, {
    allowedTags: [
      "h2", "h3", "h4", "p", "ul", "ol", "li", "em", "i", "strong", "b", "sup", "sub", "br", "blockquote",
      "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "figure", "figcaption", "img", "a", "span", "hr", "code", "pre",
    ],
    allowedAttributes: {
      a: ["href", "title"], img: ["src", "alt", "width", "height"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan", "scope"],
      figure: ["id"], table: ["id"],
    },
    allowedSchemes: ["https", "mailto"],
    transformTags: {
      h1: "h2",
      a: (tag, attribs) => ({ tagName: "a", attribs: { ...attribs, rel: "noopener noreferrer", ...(attribs.href?.startsWith("http") ? { target: "_blank" } : {}) } }),
    },
  });

  const sections: Array<{ id: string; title: string }> = [];
  const used = new Set<string>();
  let html = clean.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    let id = slugify(inner);
    while (used.has(id)) id += "-x";
    used.add(id);
    sections.push({ id, title: inner.replace(/<[^>]+>/g, "").trim() });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  // Figures: relative image paths live in the article folder. Their pixel size goes on the tag, so the
  // browser reserves the right height before the image arrives (no layout shift while reading).
  html = html.replace(/<img([^>]*?)src="(?!https?:|\/)([^"]+)"/g, (_m, pre: string, src: string) => {
    const rel = src.replace(/^\.\//, "");
    const size = /\swidth=/.test(pre) ? null : imageSize(path.join(CONTENT_DIR, slug, rel));
    const dims = size ? ` width="${size.w}" height="${size.h}"` : "";
    return `<img${pre}src="/articles/${slug}/${rel}"${dims} loading="lazy" decoding="async"`;
  });
  // Alt text: use the figure caption when the image has none (screen readers)
  html = html.replace(/<figure>([\s\S]*?)<\/figure>/g, (m, inner: string) => {
    if (/<img[^>]*\salt="[^"]+"/.test(inner)) return m;
    const cap = (inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? "").replace(/<[^>]+>/g, "").replace(/"/g, "&quot;").trim();
    return `<figure>${inner.replace(/<img(?![^>]*\salt=")/, `<img alt="${cap || "Figure"}"`).replace(/<img([^>]*?)\salt=""/, `<img$1 alt="${cap || "Figure"}"`)}</figure>`;
  });
  let fig = 0;
  html = html.replace(/<figure>/g, () => `<figure id="figure-${++fig}" class="pm-figure">`);
  let tab = 0;
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (_m, inner: string) => `<div class="pm-table" id="table-${++tab}"><table>${inner}</table></div>`);

  html = linkCitations(html, refCount);
  return { html, sections, figureCount: fig, tableCount: tab };
}

export function loadArticlePage(a: Article): ArticlePage {
  const bodyFile = path.join(CONTENT_DIR, a.slug, "body.html");
  if (!existsSync(bodyFile)) return { ...a, sections: [], figureCount: 0, tableCount: 0 };
  const { html, sections, figureCount, tableCount } = processBody(readFileSync(bodyFile, "utf8"), a.slug, a.references?.length ?? 0);
  return { ...a, bodyHtml: html, sections, figureCount, tableCount };
}
