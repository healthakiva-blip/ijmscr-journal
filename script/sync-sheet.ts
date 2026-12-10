/**
 * Pulls published articles from the Editorial Office Google Sheet into content/articles before a build.
 *
 *   SHEET_SYNC_URL    the Apps Script web-app URL (same as VITE_APPS_SCRIPT_URL)
 *   SHEET_SYNC_TOKEN  the token shown by the sheet's menu: Project Medicine → Show sync token
 *
 * Without both variables the sync is skipped, so local builds and pull-request previews still work.
 * Folders already committed to the repository win: a slug that exists without a .from-sheet marker is left alone.
 */
import { spawnSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { CONTENT_DIR } from "./content";
import { rowToArticle, type SheetRow } from "./sheet-mapping";

const url = process.env.SHEET_SYNC_URL;
const token = process.env.SHEET_SYNC_TOKEN;
const MARKER = ".from-sheet";

if (!url || !token) {
  console.log("Sheet sync skipped: SHEET_SYNC_URL and SHEET_SYNC_TOKEN are not set.");
  process.exit(0);
}

async function get(params: Record<string, string>) {
  const res = await fetch(`${url}?${new URLSearchParams({ ...params, token: token! })}`, { redirect: "follow" });
  if (!res.ok) throw new Error(`Apps Script returned HTTP ${res.status}`);
  const body = await res.json();
  if (!body.success) throw new Error(`Apps Script: ${body.message}`);
  return body;
}

const { articles } = (await get({ action: "articles" })) as { articles: Array<SheetRow & { pdfId?: string; wordId?: string }> };
console.log(`Sheet sync: ${articles.length} published article(s) in the sheet.`);
let written = 0;

for (const row of articles) {
  const slug = String(row["Slug"] ?? "").trim();
  if (!/^[a-z0-9-]+$/.test(slug)) {
    console.warn(`  skipped row with invalid slug "${slug}"`);
    continue;
  }
  const dir = path.join(CONTENT_DIR, slug);
  if (existsSync(dir) && !existsSync(path.join(dir, MARKER))) {
    console.log(`  ${slug}: kept the version committed in the repository`);
    continue;
  }
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  let extractedRefs: string[] = [];
  if (row.wordId) {
    const word = await get({ action: "file", id: String(row.wordId) });
    const tmp = path.join(tmpdir(), `${slug}.docx`);
    writeFileSync(tmp, Buffer.from(word.data, "base64"));
    const r = spawnSync(process.execPath, ["--import", "tsx", "script/import-docx.ts", tmp, slug], { stdio: "inherit", env: process.env });
    if (r.status !== 0) throw new Error(`${slug}: Word conversion failed`);
    const draft = path.join(dir, "article.json");
    if (existsSync(draft)) extractedRefs = JSON.parse(readFileSync(draft, "utf8")).references ?? [];
  }

  const article = rowToArticle(row, extractedRefs);
  if (row.pdfId) {
    const pdf = await get({ action: "file", id: String(row.pdfId) });
    writeFileSync(path.join(dir, "article.pdf"), Buffer.from(pdf.data, "base64"));
  } else {
    article.hasPdf = false;
  }
  writeFileSync(path.join(dir, "article.json"), JSON.stringify(article, null, 2) + "\n");
  writeFileSync(path.join(dir, MARKER), `Synced from the Editorial Office sheet on ${new Date().toISOString()}\n`);
  written++;
  console.log(`  ${slug}: synced`);
}

console.log(`Sheet sync: wrote ${written} article folder(s). The build validates them next.`);
