# r1 QA checks: Project Medicine build (http://localhost:4173)

Scripts were run read-only against dist/public. No repository files were edited. Raw logs are in /tmp/critique/reports/run_*.log.

## 1. axe WCAG 2.1 AA, desktop (/tmp/axe.py)
- Light: 1 node, color-contrast, on `/` (`.px-6`, fg #1e1a15 on bg #b3261e, ratio 2.64).
- Dark: 26 nodes, color-contrast, on 18 pages (e.g. `/`, `.text-primary-foreground`, fg #ffffff on bg #d54439, ratio 4.45, 12px).
- Total violation types: **2**

## 2. axe WCAG 2.1 AA, phone width (/tmp/axe_m.py)
- Light: 1 node, color-contrast, on `/` (`.px-6`, ratio 2.64).
- Dark: 8 nodes, color-contrast, on 8 pages (`.px-6`, fg #eee8dd on bg #d54439, ratio 3.65).
- Total violation types: **2**

## 3. Submission wizard axe (/tmp/axe_submit.py)
- Light: class not applied in the light run (`light dark class: False`); no violations reported.
- Dark, steps 0 to 7: color-contrast on `.min-h-8` (steps 0 to 5, 2 to 3 nodes) and `.sm:flex` (steps 6 and 7).
- Total violations: **8**

## 4. Motion QA (/tmp/motion_qa.py)
- Hero counters: US$0, US$1,000, US$200 all reached final value.
- Pipeline drawn: yes. Roadmap wipe: yes. Pending reveals left after scroll: 0.
- CLS after full scroll: 0.0022 (element: nav `.hidden md:flex`).
- Copy button: morph shown, OAI address copied.
- Console/page errors: none.
- Reduced motion: `pm-motion` class absent; 0 animated elements.
- No-JS: fee figures render as text (US$0, US$1,000, US$200).
- Anomalies: none found.

## 5. Measurements (/tmp/critique/measure.py)
Before (earlier run, copied to measurements-before.md) vs after (measurements.md, this run).

| Check | Before | After |
|---|---|---|
| Distinct type combos (size/family/weight, 1440) | 40 | 36 |
| Off-scale type combos | 20 | 18 |
| Off-palette border side-uses | 280 | 196 |
| Off-palette text element-uses | 4 | 3 |
| Off-palette background element-uses | 1 | 1 |
| Text below 12px (unique element/size/route) | 22 | 13 |
| Pages with heading issues (of 19 page-viewport runs) | 3 | 0 |
| Hard-coded hex colours in .tsx (excl. components/ui) | 26 | 23 |
| Arbitrary spacing classes (off 4px grid) | 21 (14 off-grid) | 19 (14 off-grid) |
| font-semibold/bold uses | 172 | 39 |
| Border-radius elements with non-zero radius | 530 | 267 |
| Distinct text colours | 16 | 15 |
| Distinct background colours | 19 | 14 |
| Distinct border colours | 14 | 11 |

Other checks (same in both runs): 67 same-origin link targets, 1 non-200 (`http://localhost:4173/oai?verb=Identify`, 404, linked from 17 pages). 0 images without alt. 5 form controls without accessible name.

## 6. Core Web Vitals, throttled 4G, compressed server (/tmp/cwv_gz.py)
- Desktop `/`: LCP 396 ms, CLS 0.002
- Desktop `/articles/pm-2027-001`: LCP 368 ms, CLS 0
- Mobile `/`: LCP 768 ms, CLS 0.001
- Mobile `/articles/pm-2027-001`: LCP 736 ms, CLS 0

The compressed server was stopped with `pkill -f serve_gz.mjs`. The main server on port 4173 is still running (HTTP 200).

## Errors
None of the scripts errored.
