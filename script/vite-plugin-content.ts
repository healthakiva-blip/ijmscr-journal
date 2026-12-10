/**
 * Vite plugin that exposes journal content to the app:
 *  - `virtual:pm-index`  → light summaries of every article (lists, search)
 *  - dev server: /articles/<slug>/data.json and article files (PDF, figures, supplementary)
 * In production the same files are written by script/prerender.ts.
 */
import type { Plugin } from "vite";
import { existsSync, createReadStream, statSync } from "fs";
import path from "path";
import { summarize } from "../shared/articles";
import { CONTENT_DIR, loadArticles } from "./content";
import { loadArticlePage } from "./article-data";

const VIRTUAL = "virtual:pm-index";
const RESOLVED = "\0" + VIRTUAL;
const MIME: Record<string, string> = { ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".gif": "image/gif", ".webp": "image/webp" };

export default function pmContent(): Plugin {
  return {
    name: "pm-content",
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : undefined;
    },
    load(id) {
      if (id !== RESOLVED) return;
      this.addWatchFile(CONTENT_DIR);
      const { articles } = loadArticles();
      return `export default ${JSON.stringify(articles.map(summarize))};`;
    },
    configureServer(server) {
      server.watcher.add(CONTENT_DIR);
      server.watcher.on("all", (_e, file) => {
        if (file.startsWith(CONTENT_DIR)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: "full-reload" });
        }
      });
      server.middlewares.use((req, res, next) => {
        const m = req.url?.split("?")[0].match(/^\/articles\/([a-z0-9-]+)\/(.+)$/);
        if (!m) return next();
        const [, slug, rest] = m;
        if (rest === "data.json") {
          const a = loadArticles().articles.find((x) => x.slug === slug);
          if (!a) return next();
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(loadArticlePage(a)));
          return;
        }
        const file = rest === `${slug}.pdf` ? path.join(CONTENT_DIR, slug, "article.pdf") : path.join(CONTENT_DIR, slug, rest);
        if (!file.startsWith(path.join(CONTENT_DIR, slug)) || !existsSync(file) || statSync(file).isDirectory()) return next();
        res.setHeader("content-type", MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream");
        createReadStream(file).pipe(res);
      });
    },
  };
}
