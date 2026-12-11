# Touch-up plan (from the 11 Dec 2026 design review)

Five reviews of the Italian print redesign (commit 10e18f6) are in `docs/reviews/2026-12-11/`:
home and chrome, article and forms, inner pages, measurements, and GitHub skills. This file turns them
into rounds. Each round is small enough to review in one sitting and ships as its own branch.

## How a round runs

1. **Branch:** `touchup/rN-<name>` from `project-medicine-relaunch`.
2. **Brief:** the lead (Opus) writes one brief per file group from the findings listed below, so no two
   implementers edit the same file.
3. **Build:** Sonnet implementers work the briefs in parallel; Haiku runs the mechanical checks
   (`npm run check && npm run build && npm test`, axe light/dark at 1440 and 390, `docs/reviews/2026-12-11/measure.py`,
   Core Web Vitals on throttled 4G, screenshots of every route).
4. **Review:** a fresh reviewer agent reads the diff against the round's findings
   (skills: `requesting-code-review`, `critique-typography`, `critique-composition`, `unslop`), and the lead
   checks each comment before acting on it (`receiving-code-review`).
5. **Close:** the preview artifact is republished, the owner looks, and the branch is merged into
   `project-medicine-relaunch` and pushed (`finishing-a-development-branch`). Nothing goes to `main`
   without the owner's say.

Budgets for every round: LCP < 2.5 s on slow 4G, CLS < 0.05, 0 axe violations, motion JS < 15 kB gz,
no new dependencies without a reason, policy-page wording untouched unless the owner approves.

## Round 1: enforce the rules already written in DESIGN.md (no owner decisions needed)

- **Red only for Submit and the signature square.** One link rule in `index.css` (ink, 1px underline,
  offset .18em) and remove `text-primary` from about 88 running-text links; `.pm-fulltext a` and
  `.pm-cite` to ink; article PDF button, DOI, reference links, history dots, TOC marker, findings numbers to ink.
  Cover: drop the ochre square and the red bar. Header Submit as an outline button on pages whose hero
  already has the red Submit. Dark mode primary deeper (about #d4392f) and dark primary buttons as paper-on-ink.
- **One content frame.** Every page on `max-w-7xl` with the masthead's left edge; remove the centred
  `max-w-4xl` / `max-w-6xl` wrappers (Guidelines, PeerReview, Ethics, Policies, EditorialBoard, Submit, ArticleView).
- **One type scale.** 40 size/weight combinations today (20 off-scale). Define the scale as tokens
  (12, 13, 15, 16, 18 sans; 18, 20, 26, 32, 40, 56, 72 serif; 12, 13 mono) and map every arbitrary size to it.
  No text below 12px except decorative keycaps.
- **Hairlines, not boxes.** A shared `RuledList` / `Facts` component; replace cards on About, Fees stat tiles,
  Publisher facts, Contact, machine access; remove icon discs, pill badges and dashed empty-state panels.
- **Housekeeping.** Contact details only from `shared/journal.ts` (9+ hard-coded copies today); skipped
  heading levels on /articles/, /ethics/, /contact/; 14 off-grid spacing values; sentence-case leaks in
  labels (not policy wording); seam gap above the footer; dead CSS.

## Round 2: the home page as one designed object

- One 6-column grid (the cover's own grid) for hero, facts, pipeline, specialties and footer.
- Five movements instead of ten equal sections: masthead and cover; Contents of Volume 1 directly under it;
  Specialties index; For authors (pipeline, fees, article types); Transparency (indexing roadmap and machine
  access as one ruled block). Section labels hang in the left margin column.
- Hero: cover locked to the text block's top and bottom; one search (the header's), one red Submit;
  the cover above the fold on phones.
- Globe redrawn as pure ink dots with a hairline limb (no lit sphere), or moved to About (owner decision);
  MRI controls in one row, panel height trimmed, dark-mode frame.
- Closing movement without cards; colophon footer with real colophon facts; phone menu with group labels.
- Plain section titles instead of slogans (owner approves the copy).

## Round 3: the article as a printed page

- One summary object: Key points as a ruled list; the visual abstract as an image link or one figure.
- One identifier line under the authors (citation, DOI, received/accepted/published, licence); remove the
  repeated dates and the history timeline.
- One reading column (68ch); figures and tables break out wider as plates; booktabs tables; "Figure 1." labels.
- References as plain `DOI · PubMed · Scholar` text links; abstract as bare serif text; keywords as a line.
- Phones: action row (PDF, Cite, Listen) under the header and a collapsible contents list.
- Bold move: citation marginalia (hover or tap `[3]` shows the reference beside the paragraph).
- Articles list as a contents list; hide zero-count filters.
- Submit: inline field errors with `aria-invalid` / `aria-describedby`, summary links to fields, the
  double-blind note on the Authors step, no progress bar duplication. Track: status map, clearer result.

## Round 4: one long-form template for text pages

- PageHero, then a 12-column grid with a sticky numbered contents column (a `<details>` on phones), prose at
  17px / 68ch, open sections instead of accordion walls, numbered anchors, "Updated" in the masthead.
- Convert Guidelines, Ethics, Peer review and About; rebuild Contact, Editorial board and 404 on ruled lists.
- Owner decisions first: /policies/ as a contents page that links to the single source of each policy;
  Partners simplified (11 "Position open" seats); a single Masthead/colophon page in place of Publisher,
  Partners and Editorial board.

## Round 5: lock it in

- Visual regression: a Playwright screenshot baseline per route (desktop/phone, light/dark) committed under
  `tests/visual/`, compared on every round.
- Rubric pass with `critique-typography` and `critique-composition` on every route; fix what fails.
- Print stylesheet check for the article; dark-mode pass; final Core Web Vitals and axe.

## Decided by the owner (11 Dec 2026)

- COPE: "Follows COPE guidance"; the Policies lead says the framework is built to COPE, DOAJ and ICMJE
  guidance and that memberships and indexing applications are planned (applied in Round 1).
- Home keeps the MRI viewer; the globe moved to About (Round 1).
- Plain section titles on Home; the hero headline stays (Round 1).
- Partners: one paragraph on committees being formed, plus the memberships table and the form (Round 1).

## Round 1 status: done on branch `touchup/r1-rules`

Ink buttons by default with a `submit` variant for the red; red only on Submit and the signature square;
links in ink; one frame; Facts and RuledList on every inner page; headings fixed; tailwind-merge taught the
new sizes. Checks: axe 0 (desktop, phone, wizard, light and dark), no phone overflow, CLS 0.002,
LCP 0.4 s desktop / 0.77 s mobile on slow 4G, 42 tests. Review: docs/reviews/2026-12-11/r1-review.md
(all Critical and Important items fixed). Still open from the review, for later rounds: about 90 `text-sm`
uses to map onto the scale, remaining arbitrary display sizes, Ethics section title "COPE Compliance
Statement" (owner call), the MRI panel (Round 2).

## Owner decisions still open

1. Ethics body section title "COPE Compliance Statement" (policy wording; left as is).
2. The journal's public email is an akivahealth.com address.
3. Founder's affiliation city: Hyderabad (editors.json) vs Jaipur (Partners page).
5. /policies/ duplicates Ethics, Peer review, Fees and Guidelines: make it an index of links.

## Notes

- `/oai` returns 404 on the local preview server only; on Netlify it is routed to the OAI function.
- The "TEST FIXTURE" article appears in previews only; production builds have no articles.
