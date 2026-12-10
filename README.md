# Project Medicine: Global Health & Surgery

Website and publishing system for a peer-reviewed, open-access journal covering all medical and surgical
specialties. Published by **Akiva Health**. Live at **https://projectmedicinejournal.com** (once the
domain is connected).

## What's in here

| Path | Purpose |
|---|---|
| `shared/journal.ts` | Journal identity: title, domain, ISSN, DOI prefix, publisher. Change values here only. |
| `content/articles/<slug>/` | One folder per published article: `article.json` + `article.pdf`. See [docs/PUBLISHING.md](docs/PUBLISHING.md). |
| `client/` | React + Tailwind site (home, article browser, article pages, policies, submission form). |
| `script/prerender.ts` | Build step: static article pages with Google Scholar / Dublin Core / JSON-LD metadata, sitemap, RSS, OAI data. |
| `script/crossref.ts` | Generates Crossref deposit XML (`npm run crossref`). |
| `netlify/functions/oai.mjs` | OAI-PMH 2.0 endpoint at `/oai` for harvesters (BASE, CORE, DOAJ). |
| `google-apps-script/Code.gs` | Receives submissions: logs to Google Sheets, saves uploaded files to Google Drive, emails the editor. |
| `docs/INDEXING.md` | Step-by-step indexing roadmap (Google Scholar → Crossref → DOAJ → PMC/Scopus). |

## Commands

```bash
npm install
npm run dev             # local dev server on :5000
npm run content:check   # validate every article.json / PDF
npm run build           # production build into dist/public (what Netlify runs)
npm run crossref        # Crossref deposit XML for articles with a DOI
```

## Deployment (Netlify)

1. Netlify → Add new site → Import this GitHub repo. Settings come from `netlify.toml`.
2. Environment variable `VITE_APPS_SCRIPT_URL` = your Google Apps Script web-app URL.
3. Domain management → add `projectmedicinejournal.com`, enable HTTPS.
4. Google Search Console → add the domain → submit `https://projectmedicinejournal.com/sitemap.xml`.

### Google Apps Script (submissions)

1. Open the script project attached to the manuscript tracker Sheet and paste `google-apps-script/Code.gs`.
2. Deploy → Manage deployments → **New version** (Execute as: Me; Access: Anyone).
3. Approve the new **Google Drive** permission: uploaded manuscripts are saved to a Drive folder named
   "Project Medicine Submissions", one sub-folder per manuscript ID, linked in column Q of the Sheet.

## Licence

Site code © Akiva Health. Published articles are open access under CC BY 4.0.
