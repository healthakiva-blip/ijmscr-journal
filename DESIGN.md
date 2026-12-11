# Project Medicine — design system

The site should read like an Italian printed journal: laid paper, black ink and one red, set by a studio
that trusts type and white space. Readers are clinicians, researchers, editors and indexers. Credibility
comes from typography, restraint and accurate information; the technology shows in what the site does
(search, full text, machine access), never in decoration.

Direction (unslop pass, December 2026):

- **Product:** a double-blind, open-access medical journal where clinicians anywhere publish and anyone reads free
- **Character:** exact, unhurried, humane
- **World:** the Italian printed journal (Einaudi covers, Vignelli's grids, Olivetti print): masthead, contents page, colophon
- **Moments:** the Volume cover (the one printed object) and an article's figures and visual abstract; the MRI viewer is the single dark instrument
- **Signature:** one small square of red ink: the logo, the current page in the navigation, the publisher's point on the globe. Nowhere else

## Principles

1. **Editorial, not promotional.** Serif headlines at regular weight, plain language, real facts. No hype
   words, gradient text, glows, glass, grain, orbs or decorative canvases.
2. **Reading comes first.** Article pages use a serif body at 18px with a 68-character measure.
3. **One accent, used rarely.** Red marks the primary action (Submit) and the signature square. Links in
   running text are ink with an underline. Icons take the muted ink colour.
4. **Identifiers in mono, nothing else.** DOIs, manuscript IDs, citations, folios and counts.
5. **Hairlines, not boxes.** Contents, index and fact tables are ruled lists; cards only where a thing can be picked up (an article).
6. **Honest by construction.** No invented articles, editors, partners, metrics or indexing claims.

## Type

| Role | Family | Use |
| --- | --- | --- |
| Display and reading | Source Serif 4 (variable, optical size) | Mastheads and headings at 400–500, article full text |
| Interface | IBM Plex Sans | Navigation, body copy on non-article pages, forms, labels |
| Identifiers | IBM Plex Mono | DOI, manuscript IDs, article numbers, folios |

`.pm-display` sets mastheads: weight 400, tracking −0.022em, line height 1.04. Interface weights are 400 and
500 (`font-semibold` resolves to 500); 600 only for rare emphasis. Sentence case everywhere; no tracked capitals.
Metric-matched fallback faces keep the font swap from moving text.

## Colour (HSL tokens in `client/src/index.css`)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| background | 40 36% 95% (laid paper #f7f4ee) | 40 7% 8% (#161513) | Page |
| card | 40 60% 98% | 30 8% 10% | Panels, cards |
| muted | 37 33% 91% | 36 7% 14% | Raised paper: colophon, notes |
| foreground | 33 17% 10% (ink #1f1b16) | 39 35% 90% | Text, rules, ink buttons |
| muted-foreground | 33 10% 40% | 39 7% 58% | Secondary text, icons |
| border | 37 22% 86% | 36 7% 20% | Hairlines |
| primary | 3 71% 41% (rosso #b3261e) | 4 66% 49% (#cf352a, white text 5:1) | Submit, the signature square |
| ring | ink | paper | Focus rings |

All text pairs meet WCAG 2.1 AA (4.5:1) in both modes; verified with axe on every page.

## Layout

- Container 1280px (`max-w-7xl`), 12-column grid, gutters 24–48px.
- Section rhythm 96px desktop; each section opens with a muted label and a hairline to the margin (`Opening`).
- Radius: controls 8–10px, cards 12px, panels 16px. No pills except where a control is a toggle.
- Shadows: none at rest; the article card lifts 4px on hover. The Volume cover alone carries a soft object shadow.

## Components

- **Page masthead (`PageHero`):** on the paper itself: muted label, display title, lead, hairline beneath.
- **Contents list:** type · specialty · date, serif title, authors, citation in mono, visual abstract thumbnail.
- **Index of specialties:** ruled four-column list with dotted leaders to the article count.
- **Facts table:** ruled definition list of verifiable journal facts (fees, review model, licence).
- **Colophon (footer):** raised paper, logo, columns of links, publisher line. No dark band.

## Motion

Motion is specified in **MOTION.md** (tokens, where each animation is used, spectacles, QA checklist). In short:
one `--ease-out` curve, durations from `--dur-fast` / `--dur-med` / `--dur-slow` / `--dur-count`, transform and
opacity only, no animation libraries, and nothing moves for `prefers-reduced-motion`.

## Article summary layer (Phase 1 of the build plan)

Order on the article page: Key Points → visual abstract (or the authors' own graphical abstract) → plain-language
summary → abstract with language tabs → Research in context (collapsed) → full text → Declarations (with the
authorship equity statement).

- Every word in these blocks comes from the article record. The visual abstract card is rendered at build time
  (`script/visual-abstract.ts`, satori + resvg) from the same fields, and doubles as the `og:image`.
- Translations always show how they were made (`TRANSLATION_METHOD_LABEL`) and say the English abstract is the
  version of record. Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End); each panel carries `lang`/`dir`.
- "Listen" uses the browser's own speech engine (Web Speech API): nothing is sent anywhere. It appears only where
  the API exists and is disabled, with a reason, when the device has no voice for that language.

## Retired (December 2026)

The cinematic layer (hero cell canvas, fake ultrasound, ECG lines, glow pools, film grain, gradient mesh),
the colour-tile icons, the kinetic specialty ribbon, the outline index numerals and the Milano × Seoul
elements (bojagi bands, hanji texture, obangsaek colours) were removed in the unslop pass. The WebGL globe
stays, redrawn as ink dots on paper with the publisher as the one red point.
