# Round 2 review (touchup/r2-home vs project-medicine-relaunch)

Method: full diff read (Home, VolumeCover, AlertsSignup, Layout, ImagingLab); build served at :4173 screenshotted with Playwright at 1440/1024/768/390, light and dark (`/tmp/r2review/`), plus /about and /articles at 1440; DOM geometry probe (x/y of labels, columns, cards) at 1440/1024/390; axe-core WCAG 2.1 A/AA on `/` at 1440 and 390, light and dark; heading outline and tap-target probe at 390. Evidence tags: [code], [shot], [dom], [axe]. Not done: build, tests, git changes; dark hero/closing blocks were only skimmed, dark MRI was checked.

## Verdict: MERGE AFTER FIXES (no Critical)
The composition is now one object: left-column folios, 128px movements, cover on columns 5-6, one red Submit, axe 0, motion hooks intact, no invented facts beyond one empty-state heading. What stops it from being finished: three content lists sit on their own column systems (not the 6-column grid), the hero leaves a 150px hole under the actions, and the facts strip breaks at 768.

## Spec table

| # | Spec item | Result | Evidence |
|---|---|---|---|
| 1 | Masthead: text cols 1-4, no hero search, one red Submit + guidelines link, cover cols 5-6 top-aligned with h1 | Pass | h1 top 193 = cover top 193; cover x=941 w=395 (col 5-6); only one red button [dom][shot] |
| 1 | Phones: h1, cover ~60%, lede, actions | Pass | 390: cover 215px = 55%, y 282-550, above the fold [dom][shot] |
| 1 | Facts strip six cells, serif numerals, sans 15/500, phones 2x3, fee note | Partial | Pass at 1440/1024/390; at 768 "Partner institutions" wraps and its numeral sits 10px lower than its neighbours [shot] (finding 4) |
| 1 | Folio line moves to running head | Pass | Layout.tsx:118-126 [code][shot] |
| 2 | 01 Contents, h2, ruled list, "All articles" at end | Pass | [shot] |
| 3 | 02 Scope, three-column ruled index, counts only at 5+ articles | Pass (columns off-grid, finding 1) | Home.tsx:200 [code] |
| 4 | 03 Imaging: lead, MRI across cols 2-6, credit line under | Pass | [shot] |
| 4 | MRI ~420px, slices contained, CTA off the anatomy, one row of controls, dark frame | Pass with nits | panel 420px, CTA below, one row at 1440, ring in dark [shot]; nits in 7, 9 |
| 5 | 04 For authors: five steps in five columns, "We publish" four-column ruled list, h3 + one link | Partial | pipeline columns at 313/523/732/941/1151 = grid; "We publish" at 313/575/837/1098 = not (finding 1) |
| 6 | 05 Transparency: four notes; roadmap cols 2-4 beside machine cols 5-6 | Partial | roadmap x=313 w=604, machine x=941 = pass; the four notes sit in 2 columns at 313/849 (finding 1) |
| 7 | Alerts: one hairline row, label / text / bottom-border input / text Subscribe | Pass | label x=104, text x=313, input x=732 [dom][shot] |
| - | Movements 128px apart desktop, 80px phone, parts 48-64 | Pass | section top to h2 top = 128 for all five and Alerts [dom] |
| - | Chrome: 32px non-sticky running head, values from JOURNAL | Pass | h-8, `hidden lg:block`, static values [code][shot] |
| - | Footer on 6 columns: brand 1-2, Publish 3, Journal 4, Machine 5, Colophon 6, colophon text | Pass | eyebrows at x=523/732/941/1151 = same lines as the page grid [dom][shot] |
| - | Cover circle r=104 on cover grid | Pass | VolumeCover.tsx:29-30 [code][shot] |
| - | Plain titles, no slogans; red only on Submit and signature | Pass | computed-colour probe finds only logo squares and the hero Submit; cover circle is SVG [dom] |

## Critical
None.

## Important

1. **Three lists are on private column systems, so the "one grid" claim fails below the pipeline.** Home.tsx:198 (`sm:grid-cols-2 lg:grid-cols-3 gap-x-12`), :251 (`lg:grid-cols-4 gap-x-6`), :274 (`sm:grid-cols-2 gap-x-12`). Measured at 1440: content grid lines are 313/523/732/941/1151; specialties start at 313/670/1027 (gap 48, not the 24 gutter), "We publish" at 313/575/837/1098, discovery notes at 313/849. Nothing in these three rows lines up with the pipeline above or the roadmap/machine pair below, and two different gutters (24 and 48) appear. Why: it is exactly the "five column systems" defect from home-chrome.md #2, reduced but not removed. Fix: give every inner list the same 5-column subgrid (`lg:grid-cols-5 gap-x-6`) and span items on it: specialties 3 items of 5 cannot fit, so use `lg:grid-cols-5` with each item `lg:col-span-1` (13 names, 3 rows of 5) or keep three columns but make them cols 2-3 / 4 / 5-6 spans of the content grid; "We publish" 9 types as five columns (two rows); discovery notes 4 columns is too tight, so use `lg:grid-cols-5` with spans 2+3 or put them in the roadmap/machine band. Replace `gap-x-12` with `gap-x-6` everywhere on Home.

2. **Hero has a 150-200px hole under the actions and the 768 layout strands the cover.** Home.tsx:95-122. At 1440 the Submit row ends at y≈537 while the cover ends at 686 and its caption at 740 [shot][dom]; the left column is empty beside the cover's lower third. At 768 the cover (w 40%) sits left under the h1 with the right 55% of the screen empty, then the lede repeats the same left edge [shot]. Why: the cover is the page's one object and its anchoring edge is not tied to anything. Fix: desktop, move the caption under the left text block (or into the facts note) so the cover is the last thing in cols 5-6 and ends level with the actions (`lg:row-span-2` stays, caption `lg:col-span-4 lg:row-start-3`), or lengthen the lede measure. At `sm`-`md`, put cover and lede/actions side by side (`sm:grid-cols-6`: cover cols 1-2, text cols 3-6) or centre the cover at 60% like phones.

3. **Empty-state heading states an unverified fact.** Home.tsx:150 "The first articles are in peer review now". It renders only when there are zero articles, but CLAUDE.md says every claim must be true, and nothing in shared/journal.ts or the content says any manuscript is in review. The spec offered it as an option. Fix: "Volume 1 is open for submissions", which the cover already says, or have the owner confirm.

4. **Facts strip breaks at 768.** Home.tsx:82, 128-137. `md:grid-cols-6` gives 120px cells; "Partner institutions" wraps to two lines and the numeral beneath it drops ~10px [shot]; cells use `md:px-3`, so text edges don't match any grid line. Fix: keep 3x2 up to `lg` (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`) with the same border rules, or shorten the term to "Partner rate" only if the owner agrees (copy change).

## Minor

5. **Type scale leaks.** `text-sm` 14px at Home.tsx:164 (author line) and :310 (machine list), Layout.tsx footer lists (`ul ... text-sm`, :242); arbitrary sizes `text-[2rem]` :133, `text-[1.5rem]` :163, `text-[2.75rem]/text-[4.5rem]` :96; computed sizes on `/` include 14px, 30px and 26px outside the 12/13/15/16/18 set [dom]. This was open in r1-review #13 and not addressed. Fix: map to `text-meta` / `text-ui`, add `display-*` tokens for the numeral and h1, `pm-h3` for the contents title.

6. **Phone: "We publish" is nine stacked 52px rows (470px)** and the roadmap/machine lists follow with ~80px of dead space before Alerts at 390 [shot]. Fix: `grid-cols-2` from the base breakpoint for the article types; drop `gap-y-12` where the machine block is last.

7. **MRI details.** (a) The "Axial" poster label overlaps the top of its slice and the three black slice rectangles read as boxes against `#12110f` (ImagingLab.tsx:142-145; use `p-8 pt-10` or `object-contain` on a `bg-black` figure with the caption outside). (b) Loading and error states are not announced and the error shows only "Try again" (ImagingLab.tsx:156-159); add `<p role="status" aria-live="polite">` with "Loading the scan" / "The scan could not be loaded". (c) Before the scan opens the whole control row is disabled and the "3D" segment looks pressed; fine for a11y but reads as dead UI; consider hiding the row until ready. (d) Tap targets 36px (segments, select, Reset) and 32px (copy buttons) at 390 [dom]; above WCAG 2.2 AA's 24px, below the 44px used in the menu; raise to `min-h-11` on phones.

8. **Red-family outside Submit/signature.** ImagingLab.tsx:65 crosshair `[0.91,0.44,0.37]` and `index.css:412` `.pm-range { accent-color: #e8705e }` are coral, i.e. the dark-mode salmon that home-chrome.md #6 retired. [code] The ready state was not exercised in a shot (WebGL not run). Fix: paper `#efe9de` for both.

9. **Running head hard-codes "Volume 1"** (Layout.tsx:122) while the cover derives the volume from the articles. It will be wrong in 2028. Fix: derive from `JOURNAL.firstYear` plus the latest article volume, via a small shared helper that is the same on server and client (no `Date`).

10. **Colophon repeats the bottom bar.** Footer column 6 says "Published by Triyugnarayan Group, Hyderabad, India. Articles are licensed CC BY 4.0", and the bar below says "Articles are open access under CC BY 4.0" and "Published by Triyugnarayan Group, Hyderabad, India" [shot, Layout.tsx:~262-270]. Fix: drop the duplicate sentences from the bottom bar.

11. **AlertsSignup.** (a) The form unmounts on success while Subscribe has focus, so focus falls to `<body>` (AlertsSignup.tsx:23-40); keep the form mounted and `hidden`, or move focus to the status paragraph (`tabIndex={-1}`). (b) Focus indication on the input is only a 1px underline thickening (`focus-visible:shadow-[0_1px_0_0 ...]`); passes contrast but is weak; use a 2px bottom border. (c) Subscribe is 40px tall. (d) The error uses `role=status`; `role=alert` is better for failures.

12. **Test fixture visible.** The built preview shows "TEST FIXTURE" and "1 article so far" under the cover (content/articles/pm-2027-001 untracked, noted in r1-review #7). Make sure it is not committed and that production counts are real.

13. `Link` + `sr-only` span + `decorative` cover (Home.tsx:101-104) fixes r1 #16 (axe 0 incl. label-content-name). Good; no action.

## Checked and fine
- Heading order: h1, sr-only h2 (facts), h2 per movement, h3 inside; Alerts h2 last; no skipped levels [dom]. Sections use `aria-labelledby`; folio/label paragraphs are plain text.
- axe: 0 violations at 1440 and 390, light and dark [axe].
- Motion hooks present: `data-stats` + `Count` (:128,133), `data-draw`, `.pm-connector`, `.pm-connector-v`, `.pm-node`, `.pm-step` (:232-240), `data-wipe`, `data-wipe-item`, `.pm-wipe` (:290-299), `CopyEndpoint` (:311), `data-reveal` on contents items, imaging, discovery notes, machine (8 uses vs 4 before). Pipeline connector is `top-[5px]`, still on the node line.
- SSR: no `window`/`document` during render in Home, AlertsSignup or Layout's running head (static JOURNAL values); `matchMedia`/`IntersectionObserver` are in effects in ImagingLab; `import.meta.env` is build-time. No server/client mismatch spotted.
- Copy: all new strings trace to shared/journal.ts or existing Home copy; h1, specialty lead, discovery lead, editors paragraph and the credit line are verbatim; the colophon sentence matches the spec. Only item 3 is unbacked.
- Layout regressions: running head desktop only; footer eyebrows align with page grid on /about and /articles at 1440 [shot]; machine-access list on phones changed from a wrapped row to a stacked list (fine). Policy wording untouched.
