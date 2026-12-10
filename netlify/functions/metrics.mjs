/**
 * Article metrics: GET /api/metrics?slug=x → { views, downloads }; POST { slug, type } increments.
 * Storage: Netlify Blobs (no database to run). Known bots are ignored. No IPs or cookies are stored.
 */
import { getStore } from "@netlify/blobs";
import data from "./oai-records.mjs";

const SLUGS = new Set(data.articles.map((a) => a.slug));
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|headless|lighthouse|python|curl|wget/i;

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...extra } });

export default async (req) => {
  const store = getStore("article-metrics");
  const url = new URL(req.url);

  if (req.method === "GET") {
    const slug = url.searchParams.get("slug") ?? "";
    if (!SLUGS.has(slug)) return json({ error: "unknown article" }, 404);
    const m = (await store.get(slug, { type: "json" })) ?? { views: 0, downloads: 0 };
    return json(m, 200, { "cache-control": "public, max-age=300" });
  }

  if (req.method === "POST") {
    if (BOT.test(req.headers.get("user-agent") ?? "")) return json({ ok: true, ignored: "bot" });
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const { slug, type } = body ?? {};
    if (!SLUGS.has(slug) || !["view", "download"].includes(type)) return json({ error: "bad request" }, 400);
    const m = (await store.get(slug, { type: "json" })) ?? { views: 0, downloads: 0 };
    if (type === "view") m.views += 1; else m.downloads += 1;
    await store.setJSON(slug, m);
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405);
};
