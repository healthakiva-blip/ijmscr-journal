# Project Medicine — implementation strategy

Goal: a journal that top researchers trust, readers enjoy, and indexers accept on the first application.
Benchmarks: The Lancet and BMJ for editorial standards and article pages, Cureus for speed, breadth and
author experience.

The strategy has five tracks. Code can deliver tracks 3–5 completely; tracks 1–2 are mostly people and
process, which the website supports but cannot replace.

## Track 1 — Governance and integrity (people; highest impact on indexing)

| Item | Owner | Status |
|---|---|---|
| International editorial board: EiC + 6–10 section editors across medicine and surgery, ≥3 countries, named with institution + ORCID | Publisher | **To do** — board page is data-driven (`content/editors.json`) |
| Written editorial-independence firewall between the journal and Akiva Health's paid publication-support services, published | Publisher | Policy text published on /publisher; **sign internally** |
| Reviewer pool (target 100+ across specialties) with verified institutional emails | Editors | Join form live; **recruit** |
| Integrity screening: similarity check (Crossref Similarity Check after membership), image checks, reviewer/author identity verification, no unverified author-suggested reviewers | Editors | Policy published; tools after Crossref membership |
| COPE membership application | Publisher | After first year |
| Third-party archiving (PKP PN or CLOCKSS) | Publisher | Before DOAJ application |

## Track 2 — Editorial workflow

Phase A (launch): website submission → Google Sheet + Drive folder per manuscript → editor email; author
confirmation email; public manuscript-status tracker driven by the Sheet's Status column. Editors run review
by email using the templates in `docs/EDITORIAL-WORKFLOW.md`.

Phase B (≈ 30+ submissions/month): move the back office to OJS 3 (free, self-hosted or PKP-hosted) or a
hosted system (Scholastica, Janeway). The public website stays as is; accepted articles are exported to
`content/articles/` the same way.

## Track 3 — Reader and author experience (built)

- Full-text HTML articles: sections, figures, tables, linked references, key-findings box, supplementary
  files, data availability, article history and corrections, related articles, citation export, metrics
- Article import from Word (`npm run import:docx`)
- Fast search across titles, abstracts, keywords and authors; specialty and type filters; per-specialty RSS
- Transparent fees and waivers, publisher and ownership, complaints, advertising, privacy and terms pages
- Manuscript status tracker; newsletter sign-up; editor/reviewer applications

## Track 4 — Indexing and metadata (built; applications follow docs/INDEXING.md)

- Pre-rendered pages with Highwire, Dublin Core and schema.org metadata; full text in HTML
- Sitemap, RSS (site + specialty), OAI-PMH 2.0 (`/oai`)
- Crossref deposit XML (with ORCID, ROR, funder and licence data), DOAJ article XML export
- Order of applications: Google Scholar → ISSN → Crossref → BASE/OpenAlex → DOAJ → PMC → Scopus/Embase

## Track 5 — Engineering quality (built)

- Every route rendered to static HTML at build time and hydrated in the browser; real 404s
- Light article index in the app bundle; full articles load on demand
- Security headers, spam protection, privacy-respecting metrics (Netlify Blobs), WCAG-minded UI
- Unit tests (citations, validation, OAI-PMH) and GitHub Actions CI on every push

## Milestones

| When | Milestone |
|---|---|
| Week 0 | Domain bought, Netlify live, Apps Script redeployed, Search Console verified |
| Weeks 0–6 | Editorial board named; first 5–10 articles through review; house PDF template in use |
| First articles live | ISSN application; Crossref membership; Google Scholar picks up articles |
| 10 research articles | DOAJ application (needs ISSN + archiving) |
| Month 12 | Publish real turnaround statistics; consider OJS migration; COPE application |
| Month 24, 25+ articles | PMC application (JATS XML via production vendor) |
| Year 2–3 | Scopus and Embase applications |
