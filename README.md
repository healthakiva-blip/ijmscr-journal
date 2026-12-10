# Project Medicine: Global Health & Surgery

Website and publishing system for a peer-reviewed, open-access journal covering all medical and surgical
specialties. Published by Triyugnarayan Group (Triyugnarayan Group LLP, Hyderabad). Domain: **projectmedicinejournal.com**.

**Going live:** [docs/DEPLOY.md](docs/DEPLOY.md) · **Strategy:** [docs/STRATEGY.md](docs/STRATEGY.md) ·
**Publishing articles:** [docs/PUBLISHING.md](docs/PUBLISHING.md) · **Editorial workflow:** [docs/EDITORIAL-WORKFLOW.md](docs/EDITORIAL-WORKFLOW.md) ·
**Indexing:** [docs/INDEXING.md](docs/INDEXING.md)

## Commands

```bash
npm install
npm run dev               # dev server on :5000 (forms need VITE_APPS_SCRIPT_URL in .env)
npm run content:check     # validate every article
npm run import:docx -- manuscript.docx pm-2027-001   # Word → full-text article
npm run build             # render every page to dist/public
npm run preview           # serve the production build on :4173
npm test                  # unit tests (citations, metadata, full text, OAI-PMH)
npm run crossref          # Crossref deposit XML (needs doiPrefix)
npm run doaj              # DOAJ article XML (needs eissn)
```

## How it works

| Path | Purpose |
|---|---|
| `shared/journal.ts` | Journal identity, publisher, fees, policies — change values here only |
| `content/articles/<slug>/` | One folder per article: `article.json`, `article.pdf`, optional `body.html`, `figures/`, `supplementary/` |
| `content/editors.json` | Editorial board shown on `/editorial-board` |
| `client/` | React + Tailwind site. Every route is rendered to static HTML at build time and hydrated in the browser |
| `script/` | Build: content validation, full-text processing, prerender, feeds, Crossref/DOAJ exports, Word import |
| `netlify/functions/` | `oai` (OAI-PMH 2.0 at `/oai`), `metrics` (article views/downloads via Netlify Blobs) |
| `google-apps-script/Code.gs` | Submission back office: Sheet + Drive + emails, manuscript tracker, alerts, board applications |
| `.claude/skills/` | Claude skills for this project (publishing, web quality, accessibility, SEO, editorial integrity) — see `THIRD_PARTY.md` |
| `tests/` | Vitest unit tests; CI runs content check, type-check, build and tests on every push |

Each article page ships Google Scholar (Highwire), Dublin Core and schema.org metadata, full text in HTML, a PDF,
RSS (site and per specialty), sitemap and OAI-PMH records.

## Licence

Site code and design © Triyugnarayan Group LLP. Published articles are open access under CC BY 4.0.
Third-party skills keep their own licences (see `.claude/skills/THIRD_PARTY.md`).
