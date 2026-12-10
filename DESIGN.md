# Project Medicine — design system

The site should read like a serious medical journal first and a modern web product second. Readers are
clinicians, researchers, editors and indexers. Credibility comes from typography, restraint and accurate
information; the technology shows in what the site does (search, full text, machine access), not in
decoration.

## Principles

1. **Editorial, not promotional.** Serif headlines, plain language, real facts. No hype words, no
   gradient text, no glows, no fake terminals or code snippets aimed at readers.
2. **Reading comes first.** Article pages use a serif body at 18px with a 68-character measure, a sticky
   contents panel and quiet chrome.
3. **One accent, used for action.** Journal blue marks links and primary buttons. Amber marks open access
   only. Everything else is ink and paper.
4. **Identifiers in mono, nothing else.** DOIs, manuscript IDs, citations and dates in tables use the mono
   face. Labels and eyebrows use the sans.
5. **Motion explains, never decorates.** Short fades on scroll, page transitions, no idle animation.
   All content is visible without JavaScript and with reduced motion.
6. **Honest by construction.** No invented articles, editors, partners, metrics or indexing claims.

## Type

| Role | Family | Use |
| --- | --- | --- |
| Display and reading | Source Serif 4 (variable, optical size) | Headings, article full text, pull figures |
| Interface | IBM Plex Sans | Navigation, body copy on non-article pages, forms, labels |
| Identifiers | IBM Plex Mono | DOI, manuscript IDs, article numbers, code |

Scale (rem): 0.8125 label · 0.875 small · 1 body · 1.125 article body · 1.5 h3 · 2 h2 · 2.75–3.75 h1.
Headings tracking −0.01em; labels +0.02em, never all-caps with wide tracking.

## Colour (HSL tokens in `client/src/index.css`)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| background | 40 33% 98% (paper) | 222 30% 8% | Page |
| card | 0 0% 100% | 222 26% 11% | Panels |
| foreground | 222 40% 12% (ink) | 40 20% 92% | Text |
| muted-foreground | 220 12% 38% | 220 10% 66% | Secondary text |
| border | 35 14% 86% | 222 18% 20% | Hairlines |
| primary | 212 72% 32% (journal blue) | 205 85% 72% | Links, primary buttons |
| accent | 28 80% 34% (open-access amber) | 35 85% 62% | Open-access marks only |
| ink surface | 222 42% 12% | same | Page banners, footer, join band |

All text pairs meet WCAG 2.1 AA (4.5:1) in both modes; verified with axe on every page.

## Layout

- Container 1200px (`max-w-7xl`), 12-column grid, gutters 24px.
- Section rhythm 80px desktop / 56px mobile. Hairline rules between sections instead of tinted bands.
- Radius 8px for panels and inputs; pills only for tags.
- Shadows: none on cards at rest; `shadow-sm` on hover only.

## Components

- **Page banner:** solid ink surface, serif title, one-line lead. No grid pattern or radial glow.
- **Article header:** paper background, serif title, author line, affiliations, citation line in mono.
- **Article card:** type label, serif title, authors, one-line abstract, citation line.
- **Facts panel:** definition list of verifiable journal facts (fees, review model, licence).

## Motion

- Library: GSAP with ScrollTrigger, registered once on the client.
- Reveal: opacity 0→1, y 12px→0, 350ms, `power1.out`, start at `top 88%`, once.
- Elements are only hidden by JavaScript after mount, so server-rendered HTML is always visible.
- `prefers-reduced-motion: reduce` disables all reveals and transitions.
- Page transitions: the browser View Transitions API where supported, 200ms cross-fade.

## Cinematic layer (added December 2026 at the publisher's request)

The home hero, page banners, the submission banner and the footer carry a calm cinematic layer on dark ink surfaces:

- **Imaging motifs, drawn in code:** a procedural ultrasound viewport (labelled "Illustration, not patient data"),
  drifting microscopy cells and an ECG trace. No stock photos and no real patient images.
- **Atmosphere:** film grain, soft light pools and a slow gradient mesh. Gradient text is used once, in the hero line.
- **Glyph tiles:** small glossy icon tiles (`MediGlyph`) act as the site's emoji for specialties, workflow steps and
  submission steps. They are SVG, decorative and hidden from screen readers.
- **Anime-style scene cuts:** page changes pull the old page back and wipe the new one in on a diagonal (View
  Transitions API). Sections rise in with an expo ease.
- **Limits:** canvases pause off screen and in hidden tabs, draw one still frame under reduced motion, and never sit
  under body text. Light content areas stay plain paper and ink.

## Premium layer (open-source libraries)

| Feature | Library (licence) | Where | Rules |
|---|---|---|---|
| Dotted globe that unrolls into a map on scroll | cobe 2 (MIT) | Home, "Global health" | One marker only (editorial office). Never add markers, arcs or counts that imply readership, authors or partners we cannot prove. Loaded after paint; paused off screen. |
| Real MRI volume viewer | NiiVue (BSD-2) + MNI ICBM152 2009 template | Home, "Imaging, in the browser" | Viewer code (~330 kB gz) and volume (0.6 MB) load only on "Open the 3D scan". Always label as a population average, not patient data. Credit line stays visible. |
| Weighted wheel scrolling | Lenis (MIT) | Every page | Off for reduced motion; touch stays native; dialogs and `[data-lenis-prevent]` scroll natively. |
| Masked line-by-line headline reveals | GSAP SplitText (free since 3.13) | `[data-split]` headings below the fold | Never on above-the-fold text. |
| Magnetic buttons | GSAP quickTo | `[data-magnetic]` | Fine pointers only; off for reduced motion. |
| Cmd/Ctrl+K and "/" search palette | cmdk (MIT) + MiniSearch | Header search button | Code loads on first open or when the browser is idle. |
| Odometer percentage | NumberFlow (MIT) | Submission wizard progress | Plain text until loaded. |
| Pointer spotlight, reading progress | CSS only | `.pm-spot` cards, header hairline | Progress uses `animation-timeline: scroll()`; no JavaScript. |

Licence texts are written to `/third-party-notices.txt` at build time (`script/third-party-notices.ts`) and linked from the footer.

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

## Milano × Seoul art direction

- **Italian (Vignelli, Olivetti, Domus):** a strict editorial grid; one dominant numeral per volume cover
  (`components/art/VolumeCover.tsx`); masthead type in letter-spaced caps; hairline index numerals (`.pm-indexed`
  with `data-index="01"`…) behind section openings; rule-line eyebrows (`.pm-rule-label`).
- **Korean:** obangsaek accents (`OBANGSAEK` in `components/art/Bojagi.tsx`: blue, red, yellow, hanji white,
  ink black); bojagi patchwork bands, seeded so server and browser draw the same picture; hanji paper fibres on
  light backgrounds; yeobaek — generous empty space around the cover and section openings; a slow kinetic ribbon
  of specialty names (`components/art/SpecialtyRibbon.tsx`, aria-hidden, paused on hover, still for reduced motion).
- Art never carries facts the journal cannot prove: the cover says only the volume, year, licence and that
  submissions are open; the article count beside it is computed from published articles.
- Publisher lockup in the footer: "A Triyugnarayan Group publication", linking to triyugnarayangroup.com.
