---
name: publish-article
description: Publish an accepted manuscript on the Project Medicine journal site — import the Word file, complete article.json, add the PDF, validate, build and (when DOIs are live) produce the Crossref deposit. Use when asked to publish, add, upload or import an article, or to fix a published article's metadata.
---

# Publish an article (Project Medicine)

Every article is one folder: `content/articles/<slug>/` with `article.json`, `article.pdf`, optional `body.html`,
`figures/`, `supplementary/` and a graphical abstract. The model is in `shared/articles.ts`; validation rules are in
`script/content.ts`. Never invent metadata: every value must come from the accepted manuscript, the final PDF or the editor.

## Steps

1. **Slug.** `pm-<year>-<nnn>`, next free number in `content/articles/`. It becomes the permanent URL; never rename a published slug.
2. **Import the Word file:** `npm run import:docx -- <file.docx> <slug>`. This writes `body.html`, extracts figures and
   pre-fills `article.json` (title, abstract, references) from `content/_template/article.json` if none exists.
   Check the console notes; proof-read `body.html` against the PDF (headings, tables, figure captions, citation numbers).
3. **Complete `article.json`:**
   - authors: `givenName`/`familyName` split correctly, `affiliations` numbers, ORCID (verify format), exactly one `corresponding: true`, CRediT `roles` if supplied
   - affiliations: plain strings, or `{ "name": "...", "ror": "https://ror.org/..." }` when the ROR ID is known
   - `articleType` (see `ARTICLE_TYPES` in `shared/journal.ts`), `specialty`, 3+ `keywords`
   - `volume` = year − 2026, `elocator` = `e` + three digits in publication order
   - `dates.received/accepted/published` as `YYYY-MM-DD`
   - declarations: `ethicsStatement`, `trialRegistration`, `dataAvailability`, `funding` (+ structured `funders`), `conflictsOfInterest`
   - optional: `keyPoints`, `supplementary`, `graphicalAbstract`, `featured`
   - leave `doi` empty until the DOI is registered with Crossref
4. **PDF:** save the final typeset PDF as `article.pdf` (title large at top, authors beneath, "References" heading — Google Scholar parses it).
5. **Validate:** `npm run content:check` — fix every reported problem.
6. **Build and look:** `npm run build && npm run preview`, open `/articles/<slug>/`, check the abstract, full text, figures, tables, references and the PDF link.
7. **Tests:** `npm test`.
8. **DOIs (once `doiPrefix` is set in `shared/journal.ts`):** set `"doi": "<prefix>/<slug>"`, run `npm run crossref`, upload
   `dist/crossref/deposit-*.xml` at doi.crossref.org (test at test.crossref.org first), then commit.
9. **Commit and push.** Netlify rebuilds pages, sitemap, RSS and OAI-PMH automatically.

## Corrections and retractions
Add an entry to `notices` (`correction`, `expression_of_concern`, `update`) with date and text. For a retraction set
`"status": "retracted"` and `retractionNote`, and add a `retraction` notice. Never delete a published article (COPE).
