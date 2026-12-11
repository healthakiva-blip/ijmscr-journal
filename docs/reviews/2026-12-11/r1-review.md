# Round 1 review (touchup/r1-rules, base 9025223)

Method: full diff read; prerendered HTML of 9025223 vs working tree built side by side (/tmp/critique/old, /tmp/critique/new) and text-diffed per route; axe-core (WCAG 2.1 A/AA) and overflow probe on all 18 routes x 2 viewports x 2 schemes against localhost:4173; `tsc`, `tsc --noUnusedLocals`, `vitest` (42 pass) on the copy; screenshots in r1tiles.

## Verdict: DO NOT MERGE as is (merge after fixes)
One content loss on a policy page, a broken primary CTA, and the "0 axe violations" budget is missed on every page in dark mode. All are small fixes.

## Critical

1. **Peer review: the four editorial decisions are gone.** `client/src/pages/PeerReview.tsx:50-51` is `const decisions: Array<[string, string]> = [\n];` (empty). The "Possible editorial decisions" h2 (l.124) now renders an empty `<dl>`. Lost: Accept / Minor Revision / Major Revision / Reject with their descriptions and the `decision-card-*` testids. Evidence: prerendered peer-review HTML has `<h2>Possible editorial decisions</h2><dl class="border-y pm-ruled "></dl>`. Fix: restore the array from `git show 9025223:client/src/pages/PeerReview.tsx` verbatim:
   Accept: "Manuscript is accepted as submitted with no or only minor editorial corrections required." Minor Revision: "Small changes needed — typically clarifications, additional references, or minor textual edits. Usually not re-reviewed." Major Revision: "Substantial changes required — additional data, restructuring, or expanded discussion. Revised manuscript sent back to reviewers." Reject: "Manuscript does not meet the journal's standards of scientific quality, scope, or originality. Authors may be invited to resubmit if fundamental issues can be addressed." Then diff the rendered text again.

2. **Home hero Submit button text is dark ink on red (contrast 2.64:1 light, 3.65:1 dark).** `Home.tsx:123` passes `className="h-12 px-6 text-ui"`. `cn()` is plain `twMerge`, which does not know the new `text-ui` / `text-meta` font sizes, treats them as text colours and drops the Button's `text-primary-foreground`. Evidence: computed colour rgb(30,26,21) on rgb(179,38,30); axe color-contrast on `/` desktop and mobile. Fix in `client/src/lib/utils.ts`:
   `import { extendTailwindMerge } from "tailwind-merge"; const twMerge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: ["meta", "ui"] }] } } });` and use it in `cn`. Then grep for other `cn()` consumers passing `text-ui`/`text-meta` together with a colour class (only this one found today).

## Important

3. **Dark-mode primary fails AA on every page.** `index.css:119-120` `--primary: 4 65% 53%` with white foreground = 4.46:1 (axe reports 4.45) on the header Submit (12px) and every red button (14-15px). Hits all 18 routes in dark. Plan budget is 0 axe violations. Fix: `--primary` and `--sidebar-primary` to `4 65% 51%` (4.71:1 with white). Plan also asked for dark primary buttons as paper-on-ink; not done (still red). Decide, but one of the two must happen.

4. **Red used outside Submit/send** (Round 1 rule). Default `Button` still renders red for: Articles search `Articles.tsx:88` ("Search"), Track `Track.tsx:47` ("Check"), Submit wizard "Continue" `Submit.tsx:228` and "Track this manuscript" `Submit.tsx:145`, "Download letter (PDF)" `submit/steps.tsx:382`, ArticleView not-found "Browse articles" `ArticleView.tsx:122`. Also `index.css:496` `.pm-copy-row[data-copied] .pm-copy-url {color: primary}` (red text on copy), checked checkboxes/radios/progress/switch use primary (`ui/checkbox.tsx`, `ui/progress.tsx`, `accent-[hsl(var(--primary))]` in `steps.tsx:213`, `fields.tsx:33`), and the red marker on the About globe. Fix: `variant="outline"` (or `bg-foreground text-background` as AlertsSignup does) on the first six; change the CSS to `hsl(var(--foreground))`; make checkbox/progress `bg-foreground`; owner decision on the globe marker (the About copy says "the one point marked in red on the globe", so it was deliberate; Round 2 redraws the globe).

5. **Two red Submit buttons on Home.** Plan: header Submit becomes an outline button where the hero already has one. `Layout.tsx:175` is unconditional. Fix: `variant={pathname === "/" ? "outline" : "default"}` via the existing `useLocation`.

6. **Publisher page scrolls sideways on phones (39px) and About/Contact/Partners by 2px.** `Ruled.tsx:17` `grid-cols-[minmax(0,11rem)_minmax(0,1fr)]` keeps two columns at 390px; long unbreakable values (emails, URLs) push `dl` to 413px (axe/overflow probe: scrollWidth 429 vs 390). The 2px cases are the `support@akivahealth.com` link overflowing its Facts cell. Fix: `grid-cols-1 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]`, add `break-words [overflow-wrap:anywhere]` on `dd`.

7. **Untracked test fixture in the tree.** `content/articles/pm-2027-001/` is `??` (not ignored) and renders "TEST FIXTURE" on Home, Articles and `/articles/pm-2027-001/`. Plan notes say it is preview-only. Do not `git add -A`; add to `.git/info/exclude` or keep it out of the commit. CLAUDE.md: no invented article metadata on the live site.

8. **Footer copyright year now reads 2027 while today is 11 Dec 2026.** `Layout.tsx:251` `Math.max(new Date().getFullYear(), JOURNAL.firstYear)`. Not asked for, and it is a dated claim on every page. Fix: revert to `new Date().getFullYear()` (or ask the owner). Same commit also changed the footer machine-access wording ("sitemap.xml" to "Sitemap /sitemap.xml", added "/oai", "/feed.xml" labels); harmless but unrequested.

9. **Reference links in ArticleView are indistinguishable from surrounding text** (`ArticleView.tsx:~356`: `hover:text-foreground hover:underline`, muted colour, no resting underline, text is also muted). WCAG 1.4.1 (links in text blocks need a non-colour cue) and a regression from the old bordered pills; the plan asked for plain `DOI · PubMed · Scholar` text links, which should still be underlined. Fix: `className="pm-link"`.

10. **Wording changes beyond the owner-approved list** (verbatim, before to after). Policy pages Fees, Publisher, Privacy, Terms: none besides the eyebrow case below. Others:
   - All pages (nav, eyebrows on Fees, Publisher, Privacy, Terms, Ethics, Policies): "For Authors" to "For authors" (label case; within "sentence-case leaks" scope).
   - Policies eyebrow: "Journal Policies" to "Journal policies"; badge row "COPE · DOAJ · Scopus · PMC · ISSN · ICMJE" to "COPE · DOAJ · ICMJE" (follows from the approved lead but is not itself on the list; confirm with owner).
   - Policies: hub badge "Double-Blind" is unchanged in text.
   - Partners lead: "Institutional partnerships, advisory committees, organizational memberships, and collaborative networks that strengthen Project Medicine's mission." to "Institutional partnerships, organisational memberships and collaborations that strengthen Project Medicine's mission."
   - Partners: "Organizational memberships & affiliations" to "Organisational memberships and affiliations"; "Standards bodies, registries, and organizations whose guidelines…" to "…registries and organisations…"; "Visit website" links removed (org name is now the link); "Contact Person *" to "Contact person *"; "Institution / Organization Name *" to "Institution or organisation name *"; "Institution Type *" to "Institution type *"; "Message / Collaboration Ideas *" to "Message or collaboration ideas *"; "Send Inquiry" to "Send inquiry"; "Fill out the form to express interest in partnering with Project Medicine." to "Use this form to express interest in partnering with Project Medicine, or in serving on an editorial committee."; removed section "Join a Committee or Network" (with its links to /editorial-board and /contact); committees collapsed to the new text "Editorial committees are being formed. Clinicians and researchers interested in serving can write to us using the form below." (collapse is approved; the new sentence and the other edits are not). The "Founding partners" eyebrow was dropped.
   - Guidelines: added heading "Requirements by topic". About: "Access & licence" to "Access and licence"; "Editorial office:" to "Editorial office".
   - Ethics section title "COPE Compliance Statement" (l.~14) still says compliance while the eyebrow now says "Follows COPE guidance"; owner call, body untouched.
   Fix: either revert the Partners spelling/label/lead edits or have the owner approve the list above.

## Minor

11. Unused code: `Fees.tsx:8` `usd`; `ArticleView.tsx:13` `splitAbstract` import; `Home.tsx:172` unused `i`; `components/MediGlyph.tsx` now has no importers (Submit stopped using it). `tsc --noUnusedLocals` reports the first three. `RuledList` is used only in About and PeerReview, while Ethics, Policies, Partners, EditorialBoard still hand-roll `border-y pm-ruled` lists, so "shared component" is only partly adopted.
12. Remaining centred frame: `Track.tsx:36` `max-w-3xl mx-auto`; empty/success states `Submit.tsx:135`, `ArticleView.tsx:118`, `Articles.tsx:148`. No `max-w-4xl/6xl` frames remain (the two `max-w-4xl` are h1 measures).
13. Type scale not fully enforced: `ImagingLab.tsx:143,154` `text-[11px]` (<12px, not a keycap); `text-sm` (14px, off the 12/13/15/16/18 sans scale) still used about 90 times (steps.tsx 18, Summaries 13, Home 10); arbitrary `text-[2.6rem]`, `[1.625rem]`, `[1.0625rem]`, `[1.5rem]`, `[1.25rem]`, `[2.75rem]`, `[4.5rem]` remain in Home, ArticleView, Summaries, ArticleCard; ArticleView h2s still `font-serif text-2xl font-semibold` rather than `pm-h2`. `ArticleView.tsx:~226` link has both `text-sm text-meta` (order-dependent).
14. Track placeholder changed to an invented ID `PM-2026-007` (`Track.tsx`), while Contact uses `PM-2027-001` and IDs start at 2027; use `PM-2027-001`. The `data-testid="timeline-step-N"` in PeerReview became `id="timeline-step-N"`; `button-contact-link`, `button-editorial-board-link`, `card-committee-*` testids went with the removed Partners blocks.
15. Visual: Policies "Core Policy Documents" shows a double rule with an empty gap (desktop-*-policies--01 at y~1042-1091). Imaging panel has large dead black bands above and below each view and wraps the controls on two rows (Round 2 item). About: Facts column beside the globe is only ~380px wide, values wrap at 4 words. About/Policies/Ethics content sits in `max-w-3xl` leaving the right 40% empty at 1440 (consistent with the plan's left edge, but looks unfinished).
16. axe also flags `label-content-name-mismatch` on the Home cover link (`aria-label="Volume 1: browse its articles"` while visible text differs); probably pre-existing, but it breaks the 0-violation budget.
17. Articles list hides zero-count filters; in a production build with no articles the specialty and type filters disappear entirely, and "1 result" became "1 article" (Round 3 scope, harmless).

## What checked out
- Policy body text (Fees, Publisher, Privacy, Terms, Ethics, Policies bodies) is byte-identical in rendered text apart from the items above; Ethics eyebrow and Policies lead match the approved wording.
- Accordion triggers: Ethics uses `h2 > button` (valid, h3 inside); PeerReview/Guidelines use the existing `h3 > button` with h4 content. No skipped heading levels and exactly one h1 on all 18 prerendered pages.
- Hard-coded contact details are gone from pages (all via `JOURNAL.*`); only form placeholders and the Terms jurisdiction sentence remain.
- Mobile menu (grouped, 44px rows, mobile Submit), 404, VolumeCover (ochre square and red bar removed, circle kept), logo and pm-square red: fine. No `text-primary` left in pages. `tsc` clean, 42 tests pass, build prerenders 16 pages + 404.

## Declined to judge
- Contact page: removal of the "email us your Manuscript ID" paragraph in favour of the tracking link (not a policy page, reads as an improvement).
- Home copy edits ("Specialties", "Imaging", "Discovery and indexing", "Editors and reviewers") and the new Imaging lede sentence "The data is a population average, not patient data." (matches the viewer caption; owner approved titles only).
- Public email being an akivahealth.com address (open owner decision 2).
- The lit-sphere globe styling (Round 2 item).
