# Going live — projectmedicinejournal.com

About an hour of work once the domain is bought. Do the steps in order.

## 1. Netlify site (≈10 min)

1. Netlify → **Add new site → Import an existing project → GitHub** → `healthakiva-blip/ijmscr-journal`.
2. Branch to deploy: `main`. Build settings come from `netlify.toml` (`npm run build`, publish `dist/public`, Node 22).
3. **Site configuration → Environment variables:** add `VITE_APPS_SCRIPT_URL` = the Apps Script web-app URL (step 3).
4. Deploy. Check the `*.netlify.app` preview: home, `/articles/`, `/fees/`, `/oai?verb=Identify`, `/sitemap.xml`.

## 2. Domain (≈15 min + DNS propagation)

1. Buy `projectmedicinejournal.com` (and ideally `.org` to protect the name).
2. Netlify → **Domain management → Add a domain** → `projectmedicinejournal.com`.
3. Either use Netlify DNS (change the nameservers at the registrar to the four Netlify ones) **or** at the registrar add:
   - `A` record `@` → `75.2.60.5`
   - `CNAME` `www` → `<your-site>.netlify.app`
   (Use the exact values Netlify shows on screen; they can change.)
4. Wait for **HTTPS certificate: provisioned**, then enable **Force HTTPS**. Make `projectmedicinejournal.com` the primary domain so `www` redirects to it.

## 3. Google Apps Script back office (≈15 min)

1. Open the manuscript tracker Sheet → **Extensions → Apps Script**. Replace the code with `google-apps-script/Code.gs`.
2. **Deploy → Manage deployments → Edit → New version** (Execute as: *Me*, Who has access: *Anyone*). Approve the
   Drive, Gmail and Sheets permissions. Copy the web-app URL into Netlify (step 1.3) and redeploy the site.
3. In the Apps Script editor run `setupStatusDropdown` once (adds the allowed statuses to the Status column).
4. **Triggers → Add trigger:** function `onStatusEdit`, event source *From spreadsheet*, event type *On edit*. This keeps
   the "last updated" date current for the manuscript tracker.
5. Test: submit a dummy manuscript on the live site → check the Sheet row, the Drive folder, both emails, and `/track`.
   Then delete the test row and folder.

## 4. Search engines and indexers (≈15 min)

1. **Google Search Console** → add property `projectmedicinejournal.com` (DNS verification) → **Sitemaps** → submit `sitemap.xml`.
2. **Bing Webmaster Tools** → import from Search Console.
3. After the first articles are live: follow `docs/INDEXING.md` (Google Scholar inclusion, ISSN, Crossref, BASE via OAI-PMH, DOAJ).

## 5. Before announcing the journal

- [ ] Fill in the full registered street address in `shared/journal.ts` (`publisherLegal.address`).
- [ ] Add confirmed editors to `content/editors.json` (name, degrees, role, section, institution, country, ORCID).
- [ ] Sign the internal editorial-independence policy described on `/publisher`.
- [ ] Remove or replace any partner tiers you do not intend to offer on `/partners`.
- [ ] Run `npm run build && npm test` locally or check the green tick on GitHub Actions.

## Updating the site

Edit content or code → commit → push to `main`. Netlify rebuilds automatically; GitHub Actions validates content, types,
the build and tests on every push. Pull-request branches get Netlify deploy previews.
