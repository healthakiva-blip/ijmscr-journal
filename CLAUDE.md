# Project Medicine journal — notes for Claude

- Journal identity, fees and publisher details live only in `shared/journal.ts`. Never hard-code them in pages.
- Articles are folders in `content/articles/`; use the `publish-article` skill. Never invent article metadata, editors,
  partner institutions, indexing status or statistics — the site's credibility depends on every claim being true.
- Every route is server-rendered at build time (`client/src/entry-server.tsx`, `script/prerender.ts`). Code that runs
  during render must not touch `window`/`document`; use effects. New routes must be added to `App.tsx` and `PAGES` in
  `script/prerender.ts`.
- Before finishing a change: `npm run check && npm run build && npm test`. For UI changes, preview with `npm run preview`
  and use the `accessibility` / `web-quality-audit` skills (target: zero axe WCAG 2.1 AA violations, light and dark).
- Submissions and published articles live in the Google Sheet back office (`google-apps-script/Code.gs`, `docs/BACKEND-SETUP.md`); keep `client/src/pages/submit/model.ts` and `requiredRoles` in Code.gs in step.
- Policy pages (fees, publisher, privacy, terms, ethics) are legal/indexing-sensitive: change wording only when asked.
