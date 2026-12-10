# Publishing an article

Every published article is one folder. No code changes are needed.

```
content/articles/pm-2027-001/
  article.json           ← metadata (copy content/_template/article.json)
  article.pdf            ← final typeset PDF
  body.html              ← full text (created by npm run import:docx)
  figures/               ← images used in the full text
  supplementary/         ← optional files listed in article.json "supplementary"
  graphical-abstract.png ← optional, shown on cards and social shares
```

**Fastest route:** `npm run import:docx -- final-manuscript.docx pm-2027-001` converts the accepted Word file into
`body.html` + `figures/` and pre-fills `article.json` (title, abstract, references). Then complete the remaining fields.

## Steps

1. **Pick the slug.** `pm-<year>-<number>`, e.g. `pm-2027-001`. It becomes the permanent URL
   `https://projectmedicinejournal.com/articles/pm-2027-001/` and should never change.
2. **Copy the template.** `content/_template/article.json` → `content/articles/<slug>/article.json`.
3. **Fill in the metadata** exactly as printed in the PDF:
   - `title`, `abstract` (blank line between sections; `Background:` style headings are detected), `keywords` (3+)
   - `authors` with `givenName` / `familyName` split correctly (indexers depend on this), `affiliations` numbers,
     ORCID iD if the author has one, and one `"corresponding": true`
   - `articleType` — one of: `original_research`, `case_report`, `case_series`, `review_article`,
     `systematic_review`, `meta_analysis`, `short_communication`, `letter_to_editor`, `editorial`
   - `volume` (2027 = 1, 2028 = 2 …) and `elocator` (`e001`, `e002` … in publication order)
   - `dates` as `YYYY-MM-DD`
   - `references` — one string per reference, Vancouver style (these feed Google Scholar and Crossref citation matching)
   - optional: `keyPoints` (JAMA-style `question` / `findings` / `meaning`, and/or BMJ-style `known` / `adds` /
     `implications` lists), `researchInContext` (`before` / `addedValue` / `implications`), `plainLanguageSummary`,
     `studyDesign`, `equityStatement`, `translations` (`[{ lang, title?, abstract, method, translator? }]`, where
     `method` is `human`, `machine-reviewed` or `machine` and is shown to readers), `visualAbstract`
     (`population`, `setting`, up to three `results` as `{ label, value }`), `dataAvailability`,
     `trialRegistration`, structured `funders`, CRediT `roles` per author, ROR IDs on affiliations, `featured`
   - a visual abstract PNG (`visual-abstract.png`, also the social share image) is built automatically when
     `keyPoints.question`, `keyPoints.meaning` and either `keyPoints.findings` or `visualAbstract.results` are
     present. It uses only those words. Copy numbers exactly as the paper reports them.
   - leave `doi` empty until the DOI is actually registered
4. **Add the PDF** as `article.pdf` in the same folder. The article title must be in large type at the top
   of page 1 with authors directly beneath it, and the reference list must be headed "References"
   (Google Scholar parses the PDF this way).
5. **Check it:** `npm run content:check` — lists every problem in plain English.
6. **Commit and push** to `main`. Netlify rebuilds; the article page, PDF, sitemap, RSS feed and OAI-PMH
   records update automatically.

## After Crossref membership is active

1. Put the prefix in `shared/journal.ts` → `doiPrefix: "10.xxxxx"`.
2. In each article set `"doi": "10.xxxxx/pm-2027-001"` (prefix + slug).
3. `npm run crossref` → writes `dist/crossref/deposit-<timestamp>.xml`.
4. Upload it at https://doi.crossref.org (test first at https://test.crossref.org) and wait for the
   success email. Then push the updated `article.json` files so the DOIs show on the site.

## After the ISSN is assigned

Set `eissn: "1234-5678"` in `shared/journal.ts`. It then appears in the footer, About page, citation
meta tags, RSS, OAI-PMH and Crossref deposits.

## Retractions

Set `"status": "retracted"` and add a `"retractionNote"`. The article stays online with a retraction
banner (COPE requires the record to remain).
