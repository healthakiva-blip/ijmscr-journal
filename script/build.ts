/**
 * Production build:
 *  1. validate content (fails fast with readable errors)
 *  2. client bundle            → dist/public
 *  3. server-render bundle     → dist/server (used only at build time)
 *  4. prerender every route, article data, feeds, sitemap, OAI data
 */
import { build as viteBuild } from "vite";
import { rm } from "fs/promises";
import { loadArticles } from "./content";

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  const { articles } = loadArticles();
  console.log(`content OK: ${articles.length} article(s)`);

  console.log("building client...");
  await viteBuild();

  console.log("building server renderer...");
  await viteBuild({
    build: { ssr: "src/entry-server.tsx", outDir: "../dist/server", emptyOutDir: true, rollupOptions: { output: { manualChunks: undefined } } },
    logLevel: "warn",
  });

  console.log("prerendering...");
  const { prerender } = await import("./prerender");
  await prerender();
  const { writeThirdPartyNotices } = await import("./third-party-notices");
  writeThirdPartyNotices("dist/public");
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
