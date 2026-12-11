# R2 QA checks: Project Medicine build (http://localhost:4173)

Scripts were run read-only against dist/public. No repository files were edited, nothing was built or committed. Raw logs are in /tmp/critique/reports/run_r2_*.log. Helper scripts for checks 7 and 8 are in /tmp/r2/ (overflow.py, copyrow.py). Route list for check 7 is in /tmp/r2/routes.txt (taken from dist/public/sitemap.xml, 16 routes).

## Results per check

### 1. axe WCAG 2.1 AA, desktop (/tmp/axe.py)
- Light: none reported.
- Dark: none reported.
- Total violation types: **0**

### 2. axe WCAG 2.1 AA, phone width 390px (/tmp/axe_m.py)
- Light: none reported.
- Dark: none reported.
- Total violation types: **0**

### 3. Submission wizard axe (/tmp/axe_submit.py)
- Light, steps 0 to 7: none reported (`light dark class: False`).
- Dark, steps 0 to 7: none reported (`dark dark class: True`).
- Total violations: **0**

### 4. Motion QA (/tmp/motion_qa.py)
- Hero counters at print time: `[[False, 'US$0'], [False, 'US$1,000'], [False, 'US$200']]` (second value is the counter ghost text; the first is the `pm-done` class check).
- Pipeline drawn: True (transform matrix(1, 0, 0, 1, 0, 0)).
- Roadmap wipe: True (transform matrix(0, 0, 0, 1, 0, 0)).
- Pending reveals left after scroll: 0.
- CLS after full scroll: 0.0016 (shifts: `#text` in `SPAN.text-muted-foreground`, and `NAV.hidden md:flex`).
- Copy button: morph shown, `https://projectmedicinejournal.com/oai?verb=Identify` copied.
- Console/page errors: none (`errors: []`).
- Reduced motion: `RM html class:` empty; 0 animated elements; `counters done: True`.
- No-JS: fee figures render as text (US$0:1, US$1,000:1, US$200:1).
- Anomalies: none flagged by the script. See note below on the counter class.

### 5. Measurements (/tmp/critique/measure.py)
Printed: `routes/page-runs: 19 unique links: 67 non-200: 1`, `typo combos: 34 off-scale combos: 16`, `arb spacing: 22 off-grid: 12 hex: 28`. Full output: /tmp/critique/reports/measurements.md.

| Check | Result |
|---|---|
| Distinct type combos (size/family/weight, 1440) | 34 |
| Off-scale type combos | 16 |
| Off-palette border side-uses | 168 |
| Off-palette text element-uses | 3 |
| Off-palette background element-uses | 0 |
| Text below 12px (unique element/size/route) | 4 |
| Pages with heading issues (of 19 page-viewport runs) | 0 |
| Hard-coded hex colours in .tsx (excl. components/ui) | 28 |
| Arbitrary spacing classes (off 4px grid) | 22 (12 off-grid) |
| font-semibold/bold uses | 39 (semibold 37, bold 2) |
| Border-radius elements with non-zero radius | 256 |
| Distinct text colours | 15 |
| Distinct background colours | 13 |
| Distinct border colours | 10 |
| Same-origin link targets checked | 67 (1 non-200: `/oai?verb=Identify`, 404) |
| Images without alt | 0 of 11 (3 have alt="" decorative) |
| Form controls without accessible name | 5 of 43 control-instances |

### 6. Core Web Vitals, throttled 4G, compressed server (/tmp/cwv_gz.py)
- Desktop `/`: LCP 576 ms, CLS 0.002
- Desktop `/articles/pm-2027-001`: LCP 476 ms, CLS 0
- Mobile `/`: LCP 900 ms, CLS 0.001
- Mobile `/articles/pm-2027-001`: LCP 736 ms, CLS 0

serve_gz (port 4174) was started for this run as PID 2096 and stopped by that PID. The main server on port 4173 is still running (HTTP 200).

### 7. Horizontal overflow at 390px, every sitemap route (/tmp/r2/overflow.py)

| Route | scrollWidth |
|---|---|
| / | 390 |
| /articles/ | 390 |
| /about/ | 390 |
| /guidelines/ | 390 |
| /submit/ | 390 |
| /fees/ | 390 |
| /editorial-board/ | 390 |
| /peer-review/ | 390 |
| /ethics/ | 390 |
| /policies/ | 390 |
| /publisher/ | 390 |
| /partners/ | 390 |
| /contact/ | 390 |
| /privacy/ | 390 |
| /terms/ | 390 |
| /articles/pm-2027-001/ | 390 |

All 16 routes are at 390, so none is over the limit.

### 8. 1024px and 1440px on "/" (/tmp/r2/overflow.py, /tmp/r2/copyrow.py)
- Elements with right edge beyond the viewport: none at 1024px; none at 1440px.
- Document scrollWidth: 1024 at 1024px, 1440 at 1440px.
- Machine-access rows (`.pm-copy-row`, 3 rows): at 1024px each row is 309px wide, right edge 1000, same as its parent, and does not overflow. At 1440px each row is 395px wide, right edge 1336, same as its parent, and does not overflow. Each row is a single flex line (`flex-wrap: nowrap`, `items-center`). Its children (`/oai` link, description span, copy button) share one row band and the description span is `text-right ml-auto`. None wraps.

## Compared with Round 1

| Check | R1 number | R2 number |
|---|---|---|
| 1. axe desktop, violation types | 2 | 0 |
| 1. axe desktop, light nodes | 1 (color-contrast, `/`) | 0 |
| 1. axe desktop, dark nodes | 26 (color-contrast, 18 pages) | 0 |
| 2. axe phone, violation types | 2 | 0 |
| 2. axe phone, light nodes | 1 | 0 |
| 2. axe phone, dark nodes | 8 | 0 |
| 3. submission wizard, total violations | 8 | 0 |
| 4. motion, CLS after scroll | 0.0022 | 0.0016 |
| 4. motion, console/page errors | none | none |
| 4. motion, reduced-motion animated elements | 0 | 0 |
| 5. type combos (1440) | 36 | 34 |
| 5. off-scale type combos | 18 | 16 |
| 5. off-palette border side-uses | 196 | 168 |
| 5. off-palette text element-uses | 3 | 3 |
| 5. off-palette background element-uses | 1 | 0 |
| 5. text below 12px | 13 | 4 |
| 5. pages with heading issues | 0 | 0 |
| 5. hard-coded hex colours in .tsx | 23 | 28 |
| 5. arbitrary spacing classes (off-grid) | 19 (14) | 22 (12) |
| 5. font-semibold/bold uses | 39 | 39 |
| 5. border-radius elements, non-zero | 267 | 256 |
| 5. distinct text / background / border colours | 15 / 14 / 11 | 15 / 13 / 10 |
| 5. same-origin links, non-200 | 67, 1 | 67, 1 |
| 5. images without alt | 0 | 0 |
| 5. form controls without accessible name | 5 | 5 |
| 6. CWV desktop `/` LCP / CLS | 396 ms / 0.002 | 576 ms / 0.002 |
| 6. CWV desktop article LCP / CLS | 368 ms / 0 | 476 ms / 0 |
| 6. CWV mobile `/` LCP / CLS | 768 ms / 0.001 | 900 ms / 0.001 |
| 6. CWV mobile article LCP / CLS | 736 ms / 0 | 736 ms / 0 |
| 7. overflow at 390px, routes over 390 | not measured in R1 | 0 of 16 |
| 8. right-edge overflow at 1024 / 1440 on "/" | not measured in R1 | 0 / 0 |

## Violations

None. Checks 1, 2, 3, 7 and 8 report no failures. No axe rule id is reported in any run, so there is no rule id, route, theme, viewport or failing selector to list.

## Notes (not failures)
- Check 4: the printed `pm-done` class check on the three hero counters was False 1.5 s after load, while the counter ghost text showed the final values (US$0, US$1,000, US$200). The reduced-motion section printed `counters done: True`. R1 recorded that all three reached their final value. The script does not separate these states, so this run does not confirm R1's reading either way.
- Check 5: the `/oai?verb=Identify` 404 is a link target that appears on 17 pages. It was the same in R1 and is not a new failure.
- Check 6: every LCP is higher than in R1, but all four values are well under 1 s. Each value is a single sample from one run.
- Check 8: the `childRows` figure printed by a first pass was 4 for each copy row. That count included the screen-reader-only span and the button, and a second pass showed all children on one line, so it is not a wrap.
- Dark-scheme check: with `prefers-color-scheme: dark`, `<html>` gets the `dark` class and body background is rgb(22, 21, 19). The dark axe run is therefore exercising the dark theme.
