# Measurements: Project Medicine static build

Scope: 17 routes at 1440x900 (all), plus `/` and `/articles/pm-2027-001/` at 390x844. Served from `http://localhost:4173` (built `dist/public`). Chromium headless via Playwright, reduced-motion emulation, page scrolled once to trigger reveal animations before measuring. Only visible elements with direct text are counted as text. Raw data: `/tmp/critique/raw.json`. Generator: `/tmp/critique/measure.py`. The repository was not modified.

## Summary

| Check | Result | Flagged |
|---|---|---|
| 1. Typography: distinct size/family/weight combos (1440) | 40 | 20 combos at off-scale sizes |
| 1. Typography: distinct font families (1440) | 3 | see per-family table |
| 2. Text colours (distinct, 1440) | 16 | 4 element-uses OFF-PALETTE |
| 2. Background colours (distinct, 1440) | 19 | 1 element-uses OFF-PALETTE |
| 2. Border colours (distinct, 1440) | 14 | 280 side-uses OFF-PALETTE |
| 3. Border-radius values in use (distinct, 1440) | 9 | 530 elements with non-zero radius |
| 4. Pages with heading issues | 3 of 19 page-viewport runs | zero/multiple h1 or skipped levels |
| 5. Same-origin links checked (unique URLs) | 67 | 1 non-200 (ok: 66) |
| 6. Images without alt attribute | 0 of 11 images | 3 images have alt="" (decorative) |
| 6. Form controls without accessible name (unique) | 5 flagged of 43 control-instances | see list |
| 7. Uppercase via CSS text-transform (unique) | 0 | see list |
| 7. ALL-CAPS visible text, single token (likely acronyms) | 7 | see list |
| 7. ALL-CAPS visible text, multi-word | 5 | see list |
| 8. Text below 12px (unique element/size/route) | 22 | see list |
| S1. Arbitrary spacing classes (client/src, excl. components/ui) | 21 | 14 not on 4px grid |
| S2. font-semibold / font-bold uses | 172 | semibold 169, bold 3 |
| S3. Hard-coded hex colours in .tsx (excl. components/ui) | 26 | may include a few non-colour tokens |

## 1. Typography inventory (1440, all routes)

Combinations of computed font-size, first font-family, and font-weight on visible text elements. Count = number of text elements. Routes = number of routes where the combo appears. Reference scale is the Tailwind default in px (12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128) because `tailwind.config.ts` does not override `fontSize`.

| Size | Family | Weight | Count | Routes | Flag |
|---|---|---|---|---|---|
| 10px | IBM Plex Mono | 500 | 17 | 17 | off-scale |
| 11px | IBM Plex Mono | 400 | 31 | 2 | off-scale |
| 12px | IBM Plex Mono | 400 | 51 | 17 |  |
| 14px | IBM Plex Mono | 400 | 54 | 17 |  |
| 10.5px | IBM Plex Sans | 400 | 2 | 1 | off-scale |
| 11px | IBM Plex Sans | 500 | 7 | 1 | off-scale |
| 12px | IBM Plex Sans | 400 | 336 | 17 |  |
| 12px | IBM Plex Sans | 500 | 97 | 17 |  |
| 12px | IBM Plex Sans | 600 | 2 | 1 |  |
| 13px | IBM Plex Sans | 400 | 9 | 1 | off-scale |
| 13px | IBM Plex Sans | 500 | 105 | 17 | off-scale |
| 14px | IBM Plex Sans | 400 | 658 | 17 |  |
| 14px | IBM Plex Sans | 500 | 165 | 14 |  |
| 14px | IBM Plex Sans | 600 | 15 | 4 |  |
| 15px | IBM Plex Sans | 400 | 76 | 6 | off-scale |
| 15px | IBM Plex Sans | 500 | 7 | 2 | off-scale |
| 15px | IBM Plex Sans | 600 | 4 | 1 | off-scale |
| 16px | IBM Plex Sans | 400 | 25 | 17 |  |
| 16px | IBM Plex Sans | 500 | 35 | 7 |  |
| 18px | IBM Plex Sans | 400 | 21 | 14 |  |
| 18px | IBM Plex Sans | 500 | 2 | 2 |  |
| 15.3px | Source Serif 4 | 500 | 4 | 1 | off-scale |
| 17px | Source Serif 4 | 400 | 4 | 1 | off-scale |
| 17px | Source Serif 4 | 500 | 4 | 1 | off-scale |
| 18px | Source Serif 4 | 400 | 5 | 2 |  |
| 18px | Source Serif 4 | 500 | 1 | 1 |  |
| 18.4px | Source Serif 4 | 500 | 1 | 1 | off-scale |
| 19px | Source Serif 4 | 500 | 34 | 17 | off-scale |
| 20px | Source Serif 4 | 400 | 25 | 5 |  |
| 20px | Source Serif 4 | 500 | 3 | 2 |  |
| 24px | Source Serif 4 | 400 | 56 | 10 |  |
| 24px | Source Serif 4 | 500 | 2 | 1 |  |
| 26px | Source Serif 4 | 400 | 1 | 1 | off-scale |
| 26px | Source Serif 4 | 500 | 4 | 1 | off-scale |
| 28px | Source Serif 4 | 400 | 5 | 1 | off-scale |
| 30px | Source Serif 4 | 500 | 3 | 1 |  |
| 40px | Source Serif 4 | 400 | 7 | 1 | off-scale |
| 41.6px | Source Serif 4 | 400 | 1 | 1 | off-scale |
| 56px | Source Serif 4 | 400 | 15 | 15 | off-scale |
| 72px | Source Serif 4 | 400 | 1 | 1 |  |

### Distinct sizes per family

| Family | Distinct sizes | Sizes (px) | Off-scale sizes |
|---|---|---|---|
| IBM Plex Mono | 4 | 10, 11, 12, 14 | 10, 11 |
| IBM Plex Sans | 8 | 10.5, 11, 12, 13, 14, 15, 16, 18 | 10.5, 11, 13, 15 |
| Source Serif 4 | 14 | 15.3, 17, 18, 18.4, 19, 20, 24, 26, 28, 30, 40, 41.6, 56, 72 | 15.3, 17, 18.4, 19, 26, 28, 40, 41.6, 56 |

Combos seen only at 390x844: 3

| Size | Family | Weight |
|---|---|---|
| 30px | Source Serif 4 | 400 |
| 32px | Source Serif 4 | 400 |
| 44px | Source Serif 4 | 400 |

## 2. Colours (1440, all routes)

Colour is shown as computed rgb (alpha shown only when below 1). Nearest palette name is listed when every channel is within 12 of a palette value; otherwise OFF-PALETTE. Transparent values are excluded.

### Text colours

| Colour | Nearest palette | Count |
|---|---|---|
| rgb(112, 103, 92) | muted | 837 |
| rgb(30, 26, 21) | ink,mri-panel | 566 |
| rgba(30, 26, 21, 0.80) | ink,mri-panel | 255 |
| rgb(179, 38, 30) | red | 85 |
| rgba(30, 26, 21, 0.85) | ink,mri-panel | 60 |
| rgb(255, 255, 255) | card | 27 |
| rgba(112, 103, 92, 0.60) | muted | 22 |
| rgba(30, 26, 21, 0.92) | ink,mri-panel | 13 |
| rgba(30, 26, 21, 0.90) | ink,mri-panel | 8 |
| rgb(239, 233, 222) | raised | 7 |
| rgba(239, 233, 222, 0.75) | raised | 4 |
| rgb(31, 27, 22) | ink | 3 |
| rgb(17, 24, 39) | OFF-PALETTE | 3 |
| rgba(239, 233, 222, 0.70) | raised | 2 |
| rgb(247, 244, 238) | paper,card | 2 |
| rgb(69, 26, 3) | OFF-PALETTE | 1 |

### Background colours

| Colour | Nearest palette | Count |
|---|---|---|
| rgb(253, 251, 247) | paper,card | 113 |
| rgb(179, 38, 30) | red | 79 |
| rgb(247, 244, 238) | paper,card | 59 |
| rgb(240, 234, 224) | raised | 54 |
| rgb(30, 26, 21) | ink,mri-panel | 24 |
| rgba(240, 234, 224, 0.40) | raised | 17 |
| rgba(240, 234, 224, 0.60) | raised | 9 |
| rgb(227, 221, 211) | raised,border | 8 |
| rgb(18, 17, 15) | mri-panel | 4 |
| rgb(239, 233, 222) | raised | 3 |
| rgb(255, 255, 255) | card | 3 |
| rgba(240, 234, 224, 0.30) | raised | 3 |
| rgb(239, 239, 239) | paper | 3 |
| rgba(240, 234, 224, 0.50) | raised | 2 |
| rgba(30, 26, 21, 0.35) | ink,mri-panel | 1 |
| rgba(239, 233, 222, 0.10) | raised | 1 |
| rgba(0, 0, 0, 0.35) | OFF-PALETTE | 1 |
| rgb(255, 251, 235) | paper,card | 1 |
| rgb(241, 245, 249) | paper,card | 1 |

### Border colours

| Colour | Nearest palette | Count |
|---|---|---|
| rgb(227, 221, 211) | raised,border | 941 |
| rgb(144, 30, 24) | OFF-PALETTE | 108 |
| rgb(179, 170, 158) | OFF-PALETTE | 88 |
| rgba(0, 0, 0, 0.05) | OFF-PALETTE | 80 |
| rgba(30, 26, 21, 0.20) | ink,mri-panel | 52 |
| rgba(239, 233, 222, 0.15) | raised | 36 |
| rgb(112, 103, 92) | muted | 16 |
| rgb(30, 26, 21) | ink,mri-panel | 8 |
| rgb(179, 38, 30) | red | 5 |
| rgb(226, 215, 197) | border | 4 |
| rgb(252, 211, 77) | OFF-PALETTE | 4 |
| rgba(30, 26, 21, 0.80) | ink,mri-panel | 2 |
| rgba(30, 26, 21, 0.28) | ink,mri-panel | 1 |
| rgba(239, 233, 222, 0.10) | raised | 1 |

Colours in unparseable format: 0

Colours seen only at 390x844 (text / bg / border): 14 / 12 / 10

## 3. Border radii (1440)

Values are shown per element; when the four corners differ, the four values are listed in TL TR BR BL order.

| Radius | Elements |
|---|---|
| 6px | 256 |
| 9px | 92 |
| 9999px | 72 |
| 12px | 54 |
| 4px | 26 |
| 16px | 12 |
| 50% | 9 |
| 8px | 6 |
| 10px | 3 |

## 4. Heading outline

### Flagged pages

| Route | Viewport | Issues |
|---|---|---|
| /articles/ | 1440x900 | skip h1->h3 ('TEST FIXTURE: Day-case laparoscopic chol') |
| /ethics/ | 1440x900 | skip h1->h3 ('COPE Compliance Statement') |
| /contact/ | 1440x900 | skip h1->h3 ('Email') |

| Route | Viewport | h1 count | Visible headings | Result |
|---|---|---|---|---|
| / | 1440x900 | 1 | 18 | ok |
| /articles/ | 1440x900 | 1 | 2 | skip h1->h3 ('TEST FIXTURE: Day-case laparoscopic chol') |
| /articles/pm-2027-001/ | 1440x900 | 1 | 16 | ok |
| /about/ | 1440x900 | 1 | 8 | ok |
| /guidelines/ | 1440x900 | 1 | 14 | ok |
| /submit/ | 1440x900 | 1 | 2 | ok |
| /track/ | 1440x900 | 1 | 1 | ok |
| /fees/ | 1440x900 | 1 | 6 | ok |
| /editorial-board/ | 1440x900 | 1 | 5 | ok |
| /peer-review/ | 1440x900 | 1 | 13 | ok |
| /ethics/ | 1440x900 | 1 | 10 | skip h1->h3 ('COPE Compliance Statement') |
| /policies/ | 1440x900 | 1 | 27 | ok |
| /publisher/ | 1440x900 | 1 | 7 | ok |
| /partners/ | 1440x900 | 1 | 20 | ok |
| /contact/ | 1440x900 | 1 | 7 | skip h1->h3 ('Email') |
| /privacy/ | 1440x900 | 1 | 9 | ok |
| /terms/ | 1440x900 | 1 | 7 | ok |
| / | 390x844 | 1 | 18 | ok |
| /articles/pm-2027-001/ | 390x844 | 1 | 16 | ok |

<details>
<summary>Full heading outline per page (h1 to h4, visible only, in order)</summary>

**/ (1440x900)**

h1: Clinical evidence from every bedside, open to the world / h2: The journal at a glance / h2: From submission to publication / h2: New articles / h3: TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital / h2: Every specialty, one journal / h2: Written anywhere, read everywhere / h2: Figures you can turn over in your hands / h2: Built so your work gets found / h3: Scholar-ready pages / h3: Persistent identifiers / h3: Open harvesting / h3: Full text, two formats / h3: Machine access / h2: Indexing roadmap / h2: We publish / h2: New-article alerts / h2: Help build a journal the world can rely on

**/articles/ (1440x900)**

h1: Browse published research / h3: TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital

**/articles/pm-2027-001/ (1440x900)**

h1: TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital / h2: Key points / h2: Visual abstract / h2: In plain words / h2: Abstract / h3: Evidence before this study / h3: Added value of this study / h3: Implications of all the available evidence / h2: Introduction / h2: Methods / h3: Study design / h2: Results / h2: Discussion / h2: Declarations / h2: References / h2: Article history

**/about/ (1440x900)**

h1: Project Medicine: Global Health & Surgery / h2: About the journal / h2: Scope / h3: Mission / h3: Vision / h2: Article types / h2: Indexing status / h2: Journal information

**/guidelines/ (1440x900)**

h1: Author guidelines / h2: Quick reference / h3: Manuscript preparation / h4: General format / h4: Title page (separate file) / h4: Abstract / h3: Article types & word limits / h3: Manuscript structure (IMRAD) / h3: Key Points, plain-language summary, translations and equity statement / h3: References (Vancouver style) / h3: Tables, figures & supplementary material / h3: Ethical requirements / h3: Submission process / h3: Publication fees

**/submit/ (1440x900)**

h1: Submit a manuscript / h2: Article type

**/track/ (1440x900)**

h1: Track your manuscript

**/fees/ (1440x900)**

h1: Fees & waivers / h2: Article processing charge / h2: What the APC covers / h2: Waivers and discounts / h2: Fees never affect editorial decisions / h2: Invoicing and refunds

**/editorial-board/ (1440x900)**

h1: Editorial board / h2: Editor-in-Chief / h3: Dr. Akhileshwar Reddy / h2: Section editors are being appointed / h2: Join as an editor or reviewer

**/peer-review/ (1440x900)**

h1: Peer review process / h2: Overview / h2: Review timeline / h2: Possible editorial decisions / h2: Detailed guidelines / h3: Reviewer selection criteria / h4: Eligibility requirements / h4: Exclusion criteria / h3: Reviewer guidelines / h4: Review report requirements / h3: The Editor's Role / h3: Appeal process / h3: Become a reviewer

**/ethics/ (1440x900)**

h1: Publication Ethics & Malpractice Statement / h3: COPE Compliance Statement / h3: Duties of Editors / h3: Duties of Reviewers / h3: Duties of Authors / h3: Plagiarism Policy / h3: Retraction & Correction Policy / h3: Data Sharing & Reproducibility / h3: AI & Large Language Model (LLM) Policy / h3: Complaints & Appeals Procedure

**/policies/ (1440x900)**

h1: Policies & Guidelines / h2: Core Policy Documents / h3: Publication Ethics / h3: Peer Review Process / h2: Open Access Policy / h3: Article Processing Charges (APCs) / h3: No Embargo Period / h3: Indexing & Discoverability / h2: Copyright & Licensing / h3: Author Copyright Retention / h3: Creative Commons Attribution 4.0 International (CC BY 4.0) / h3: Self-Archiving & Preprints / h2: Plagiarism Policy / h3: Consequences / h2: Conflict of Interest Policy / h3: Author Disclosure Requirements / h3: Reviewer & Editor Conflicts / h2: Data Sharing Policy / h3: Data Availability Statement / h3: Recommended Repositories / h3: Clinical Trial Registration / h2: Digital Preservation / h3: Current Measures / h2: Generative AI Policy / h3: Permitted Uses / h3: Prohibited Uses / h3: Mandatory Disclosure

**/publisher/ (1440x900)**

h1: Publisher & ownership / h2: Publisher / h2: Ownership & management / h2: Editorial independence / h2: Author services firewall / h2: Revenue & advertising / h2: Complaints & appeals

**/partners/ (1440x900)**

h1: Partners & affiliations / h2: Founding partner places are open / h2: Partnership tiers / h2: Committees & advisory groups / h3: Editorial Advisory Board / h3: Ethics & Integrity Committee / h3: Statistical Review Panel / h3: Young Researchers Forum / h3: International Ambassador Network / h2: Organizational memberships & affiliations / h3: COPE — Committee on Publication Ethics / h3: DOAJ — Directory of Open Access Journals / h3: CrossRef / h3: ORCID / h3: ICMJE — International Committee of Medical Journal Editors / h3: Creative Commons / h2: Become a partner / h3: Why partner with Project Medicine? / h3: Direct contact / h2: Join a Committee or Network

**/contact/ (1440x900)**

h1: Contact us / h3: Email / h3: WhatsApp / h3: Publisher / h3: Website / h3: Manuscript status / h3: Response time

**/privacy/ (1440x900)**

h1: Privacy policy / h2: Who is responsible / h2: What we collect / h2: How we use it / h2: Who we share it with / h2: How long we keep it / h2: Your rights / h2: Cookies & analytics / h2: Contact & grievances

**/terms/ (1440x900)**

h1: Terms of use / h2: Articles and licensing / h2: Website content / h2: Not medical advice / h2: Submissions / h2: Liability / h2: Governing law

**/ (390x844)**

h1: Clinical evidence from every bedside, open to the world / h2: The journal at a glance / h2: From submission to publication / h2: New articles / h3: TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital / h2: Every specialty, one journal / h2: Written anywhere, read everywhere / h2: Figures you can turn over in your hands / h2: Built so your work gets found / h3: Scholar-ready pages / h3: Persistent identifiers / h3: Open harvesting / h3: Full text, two formats / h3: Machine access / h2: Indexing roadmap / h2: We publish / h2: New-article alerts / h2: Help build a journal the world can rely on

**/articles/pm-2027-001/ (390x844)**

h1: TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital / h2: Key points / h2: Visual abstract / h2: In plain words / h2: Abstract / h3: Evidence before this study / h3: Added value of this study / h3: Implications of all the available evidence / h2: Introduction / h2: Methods / h3: Study design / h2: Results / h2: Discussion / h2: Declarations / h2: References / h2: Article history

</details>

## 5. Internal links

Unique same-origin targets: 67. Each was requested once (redirects followed).

### Non-200 targets

| URL | Status | Final URL / error | Linked from |
|---|---|---|---|
| http://localhost:4173/oai?verb=Identify | 404 | http://localhost:4173/oai?verb=Identify | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |

<details>
<summary>All checked targets</summary>

| URL | Status | Linked from |
|---|---|---|
| http://localhost:4173/ | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/about | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/about/ | 200 | /about/ |
| http://localhost:4173/articles | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/articles/ | 200 | /articles/ |
| http://localhost:4173/articles/pm-2027-001 | 200 | /, /articles/ |
| http://localhost:4173/articles/pm-2027-001/ | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles/pm-2027-001/pm-2027-001.pdf | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles/pm-2027-001/visual-abstract.png | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles?q=First%20keyword | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles?q=Second%20keyword | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles?q=Third%20keyword | 200 | /articles/pm-2027-001/ |
| http://localhost:4173/articles?specialty=Anaesthesiology%20%26%20Critical%20Care | 200 | / |
| http://localhost:4173/articles?specialty=Cardiology | 200 | / |
| http://localhost:4173/articles?specialty=Community%20Medicine | 200 | / |
| http://localhost:4173/articles?specialty=Dentistry%20%26%20Oral%20Surgery | 200 | / |
| http://localhost:4173/articles?specialty=ENT | 200 | / |
| http://localhost:4173/articles?specialty=General%20Surgery | 200 | / |
| http://localhost:4173/articles?specialty=Global%20%26%20Public%20Health | 200 | / |
| http://localhost:4173/articles?specialty=Internal%20Medicine | 200 | / |
| http://localhost:4173/articles?specialty=Neurology%20%26%20Neurosurgery | 200 | / |
| http://localhost:4173/articles?specialty=Obstetrics%20%26%20Gynaecology | 200 | / |
| http://localhost:4173/articles?specialty=Ophthalmology | 200 | / |
| http://localhost:4173/articles?specialty=Orthopaedics | 200 | / |
| http://localhost:4173/articles?specialty=Paediatrics | 200 | / |
| http://localhost:4173/articles?specialty=Pathology%20%26%20Microbiology | 200 | / |
| http://localhost:4173/articles?specialty=Pharmacology | 200 | / |
| http://localhost:4173/articles?specialty=Radiology%20%26%20Oncology | 200 | / |
| http://localhost:4173/articles?type=case_report | 200 | / |
| http://localhost:4173/articles?type=case_series | 200 | / |
| http://localhost:4173/articles?type=editorial | 200 | / |
| http://localhost:4173/articles?type=letter_to_editor | 200 | / |
| http://localhost:4173/articles?type=meta_analysis | 200 | / |
| http://localhost:4173/articles?type=original_research | 200 | / |
| http://localhost:4173/articles?type=review_article | 200 | / |
| http://localhost:4173/articles?type=short_communication | 200 | / |
| http://localhost:4173/articles?type=systematic_review | 200 | / |
| http://localhost:4173/contact | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/contact/ | 200 | /contact/ |
| http://localhost:4173/editorial-board | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/editorial-board/ | 200 | /editorial-board/ |
| http://localhost:4173/ethics | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/ethics/ | 200 | /ethics/ |
| http://localhost:4173/feed.xml | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/fees | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/fees/ | 200 | /fees/ |
| http://localhost:4173/guidelines | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/guidelines/ | 200 | /guidelines/ |
| http://localhost:4173/oai?verb=Identify | 404 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/partners | 200 | /fees/ |
| http://localhost:4173/partners/ | 200 | /partners/ |
| http://localhost:4173/peer-review | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/peer-review/ | 200 | /peer-review/ |
| http://localhost:4173/policies | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/policies/ | 200 | /policies/ |
| http://localhost:4173/privacy | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/privacy/ | 200 | /privacy/ |
| http://localhost:4173/publisher | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/publisher/ | 200 | /publisher/ |
| http://localhost:4173/sitemap.xml | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/submit | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/submit/ | 200 | /submit/ |
| http://localhost:4173/terms | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/terms/ | 200 | /terms/ |
| http://localhost:4173/third-party-notices.txt | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/track | 200 | /, /about/, /articles/, /articles/pm-2027-001/, /contact/, /editorial-board/, /ethics/, /fees/, /guidelines/, /partners/, /peer-review/, /policies/, /privacy/, /publisher/, /submit/, /terms/, /track/ |
| http://localhost:4173/track/ | 200 | /track/ |

</details>

## 6. Images and form controls

### Images without alt attribute

_none_

### Form controls without an accessible name

Checked: aria-label, aria-labelledby, label[for], wrapping label, title. A placeholder alone is listed separately because it is not a reliable accessible name.

| Route | Viewport | Tag | Type | id/name | Kind | Visibility | Snippet |
|---|---|---|---|---|---|---|---|
| / | 1440x900 | input | text |  | no name | visible | <input aria-hidden="true" tabindex="-1" autocomplete="off" style="position:absolute;left:-10000px" value=""> |
| /editorial-board/ | 1440x900 | input | text | website | no name | visible | <input name="website" tabindex="-1" autocomplete="off"> |
| /partners/ | 1440x900 | select | select-one | institutionType | no name | visible | <select aria-hidden="true" required="" tabindex="-1" name="institutionType" style="position: absolute; border: 0px; width: 1px; height: 1px; |
| /partners/ | 1440x900 | select | select-one | partnershipTier | no name | visible | <select aria-hidden="true" tabindex="-1" name="partnershipTier" style="position: absolute; border: 0px; width: 1px; height: 1px; padding: 0p |
| /contact/ | 1440x900 | select | select-one | subject | no name | visible | <select aria-hidden="true" required="" tabindex="-1" name="subject" style="position: absolute; border: 0px; width: 1px; height: 1px; padding |

## 7. Uppercase text

### CSS text-transform: uppercase (rendered as caps, source text may be mixed case)

_none_

### Visible text is ALL CAPS, single token (acronyms, e.g. MD, PDF; likely fine)

| Route | Viewport | Tag | Class | Text |
|---|---|---|---|---|
| / | 1440x900 | div | text-[15px] | DOAJ |
| / | 1440x900 | a | inline-block py-1 text-foreground/80 transition-co | OAI-PMH |
| /about/ | 1440x900 | span | text-sm font-medium flex-1 | DOAJ |
| /ethics/ | 1440x900 | a | text-primary hover:underline | ICMJE |
| /ethics/ | 1440x900 | a | text-primary hover:underline | WAME |
| /policies/ | 1440x900 | a | text-primary hover:underline | CTRI |
| /partners/ | 1440x900 | h3 | font-semibold text-sm leading-tight | ORCID |

### Visible text is ALL CAPS, multi-word

| Route | Viewport | Tag | Class | Text |
|---|---|---|---|---|
| / | 1440x900 | dd | font-serif text-[1.75rem] leading-tight mt-1.5 tab | CC BY 4.0 |
| /articles/pm-2027-001/ | 1440x900 | a | text-primary hover:underline | CC BY 4.0 |
| /articles/pm-2027-001/ | 1440x900 | dd | pm-mono text-xs text-right | CC BY 4.0 |
| /ethics/ | 1440x900 | p | mt-6 pm-mono text-xs text-muted-foreground | COPE · ICMJE · WAME · DOAJ · CONSORT |
| /terms/ | 1440x900 | a | text-primary underline | CC BY 4.0 |

## 8. Text below 12px

| Size | Route | Viewport | Tag | Text |
|---|---|---|---|---|
| 10.5px | /articles/pm-2027-001/ | 1440x900 | sup | 1 |
| 10.5px | /articles/pm-2027-001/ | 1440x900 | sup | 2 |
| 10.5px | /articles/pm-2027-001/ | 390x844 | sup | 1 |
| 10.5px | /articles/pm-2027-001/ | 390x844 | sup | 2 |
| 10px | / | 1440x900 | kbd | Ctrl K |
| 11px | / | 1440x900 | figcaption | Sagittal |
| 11px | / | 1440x900 | figcaption | Coronal |
| 11px | / | 1440x900 | figcaption | Axial |
| 11px | / | 1440x900 | span | population average, not patient data |
| 11px | / | 1440x900 | span | MNI ICBM152 · T1-weighted · |
| 11px | / | 390x844 | figcaption | Sagittal |
| 11px | / | 390x844 | figcaption | Coronal |
| 11px | / | 390x844 | figcaption | Axial |
| 11px | / | 390x844 | span | population average, not patient data |
| 11px | /articles/ | 1440x900 | span | 1 |
| 11px | /articles/ | 1440x900 | span | 0 |
| 11px | /peer-review/ | 1440x900 | div | Day 0 |
| 11px | /peer-review/ | 1440x900 | div | 1–3 days |
| 11px | /peer-review/ | 1440x900 | div | ~1 week |
| 11px | /peer-review/ | 1440x900 | div | 3–4 weeks |
| 11px | /peer-review/ | 1440x900 | div | 2–4 weeks |
| 11px | /peer-review/ | 1440x900 | div | 1–2 weeks |

## Static scans (client/src, excluding components/ui)

### S1. Arbitrary spacing values not on a 4px grid: 14 of 21

| File | Line | Class | Px |
|---|---|---|---|
| client/src/components/Layout.tsx | 42 | h-[18px] | 18px |
| client/src/components/Layout.tsx | 42 | w-[18px] | 18px |
| client/src/components/Layout.tsx | 122 | h-[18px] | 18px |
| client/src/components/Layout.tsx | 122 | w-[18px] | 18px |
| client/src/components/Layout.tsx | 211 | h-[18px] | 18px |
| client/src/components/Layout.tsx | 211 | w-[18px] | 18px |
| client/src/components/MediGlyph.tsx | 9 | h-[18px] | 18px |
| client/src/components/MediGlyph.tsx | 9 | w-[18px] | 18px |
| client/src/pages/ArticleView.tsx | 380 | -left-[5px] | 5px |
| client/src/pages/Home.tsx | 176 | top-[5px] | 5px |
| client/src/pages/Home.tsx | 177 | left-[5px] | 5px |
| client/src/pages/Home.tsx | 181 | h-[11px] | 11px |
| client/src/pages/Home.tsx | 181 | w-[11px] | 11px |
| client/src/pages/Submit.tsx | 221 | -left-[9999px] | 9999px |

### S2. font-semibold / font-bold per file

| File | font-semibold | font-bold |
|---|---|---|
| client/src/components/ArticleCard.tsx | 1 | 0 |
| client/src/index.css | 2 | 2 |
| client/src/pages/About.tsx | 6 | 0 |
| client/src/pages/ArticleView.tsx | 9 | 0 |
| client/src/pages/Articles.tsx | 1 | 0 |
| client/src/pages/Contact.tsx | 7 | 0 |
| client/src/pages/EditorialBoard.tsx | 5 | 0 |
| client/src/pages/Ethics.tsx | 37 | 0 |
| client/src/pages/Fees.tsx | 1 | 0 |
| client/src/pages/Guidelines.tsx | 23 | 0 |
| client/src/pages/Partners.tsx | 10 | 0 |
| client/src/pages/PeerReview.tsx | 20 | 1 |
| client/src/pages/Policies.tsx | 30 | 0 |
| client/src/pages/Submit.tsx | 2 | 0 |
| client/src/pages/Track.tsx | 1 | 0 |
| client/src/pages/not-found.tsx | 1 | 0 |
| client/src/pages/submit/steps.tsx | 13 | 0 |

### S3. Hard-coded hex colours in .tsx

Lines in-page anchors (href/to/src = "#...") are excluded. Check each entry: some may be tokens rather than colours.

| File | Line | Hex | Source line |
|---|---|---|---|
| client/src/components/ImagingLab.tsx | 139 | #efe9de | <div className="absolute inset-0 grid grid-cols-3 gap-px bg-[#efe9de]/10"> |
| client/src/components/ImagingLab.tsx | 141 | #12110f | <figure key={p.label} className="relative bg-[#12110f] flex items-center justify-center overflow-hidden"> |
| client/src/components/ImagingLab.tsx | 143 | #efe9de | <figcaption className="absolute left-3 top-3 pm-mono text-[11px] text-[#efe9de]/75">{p.label.charAt(0) + p.label.slice(1 |
| client/src/components/ImagingLab.tsx | 147 | #efe9de | <Button size="lg" onClick={open} disabled={state === "loading"} className="gap-2 bg-[#efe9de] text-[#1f1b16] hover:bg-wh |
| client/src/components/ImagingLab.tsx | 147 | #1f1b16 | <Button size="lg" onClick={open} disabled={state === "loading"} className="gap-2 bg-[#efe9de] text-[#1f1b16] hover:bg-wh |
| client/src/components/ImagingLab.tsx | 147 | #efe9de | <Button size="lg" onClick={open} disabled={state === "loading"} className="gap-2 bg-[#efe9de] text-[#1f1b16] hover:bg-wh |
| client/src/components/ImagingLab.tsx | 147 | #12110f | <Button size="lg" onClick={open} disabled={state === "loading"} className="gap-2 bg-[#efe9de] text-[#1f1b16] hover:bg-wh |
| client/src/components/ImagingLab.tsx | 154 | #efe9de | <span className="absolute right-3 bottom-3 pm-mono text-[11px] text-[#efe9de]/70 pointer-events-none"> |
| client/src/components/ImagingLab.tsx | 159 | #efe9de | <div className="border-t border-[#efe9de]/10 p-4 grid gap-4 lg:grid-cols-[auto_auto_1fr] lg:items-center text-[#efe9de]" |
| client/src/components/ImagingLab.tsx | 159 | #efe9de | <div className="border-t border-[#efe9de]/10 p-4 grid gap-4 lg:grid-cols-[auto_auto_1fr] lg:items-center text-[#efe9de]" |
| client/src/components/ImagingLab.tsx | 163 | #efe9de | className="pm-chip inline-flex items-center gap-1.5 rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:o |
| client/src/components/ImagingLab.tsx | 163 | #efe9de | className="pm-chip inline-flex items-center gap-1.5 rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:o |
| client/src/components/ImagingLab.tsx | 163 | #1f1b16 | className="pm-chip inline-flex items-center gap-1.5 rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:o |
| client/src/components/ImagingLab.tsx | 171 | #efe9de | className="pm-chip rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:opacity-40 aria-pressed:bg-[#efe9d |
| client/src/components/ImagingLab.tsx | 171 | #efe9de | className="pm-chip rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:opacity-40 aria-pressed:bg-[#efe9d |
| client/src/components/ImagingLab.tsx | 171 | #1f1b16 | className="pm-chip rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:opacity-40 aria-pressed:bg-[#efe9d |
| client/src/components/ImagingLab.tsx | 177 | #efe9de | <label htmlFor="mri-cut" className="text-xs text-[#efe9de]/75 whitespace-nowrap">Cut away</label> |
| client/src/components/ImagingLab.tsx | 181 | #efe9de | className="pm-chip inline-flex items-center gap-1 rounded-md border border-[#efe9de]/15 px-3 py-1.5 text-xs disabled:opa |
| client/src/components/Layout.tsx | 99 | #161513 | document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", next ? "#161513" : "#f7f4 |
| client/src/components/Layout.tsx | 99 | #f7f4ee | document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", next ? "#161513" : "#f7f4 |
| client/src/components/art/VolumeCover.tsx | 9 | #1f1b16 | const INK = "#1f1b16"; |
| client/src/components/art/VolumeCover.tsx | 10 | #b3261e | const RED = "#b3261e"; |
| client/src/components/art/VolumeCover.tsx | 11 | #fbf8f2 | const PAPER = "#fbf8f2"; |
| client/src/components/art/VolumeCover.tsx | 12 | #c9962e | const OCHRE = "#c9962e"; |
| client/src/pages/ArticleView.tsx | 22 | #A6CE39 | <circle cx="12" cy="12" r="12" fill="#A6CE39" /> |
| client/src/pages/ArticleView.tsx | 250 | #A6CE39 | className="inline-grid place-items-center h-6 w-6 -m-1 rounded-full hover:bg-[#A6CE39]/15"> |

## Interpretation notes

- Off-scale font sizes are mostly 10.5px, 10px, and 11px labels and captions (see section 8). Each is a measured value, not a judgement on intent.
- Border OFF-PALETTE entries: `rgb(144, 30, 24)` (108 side-uses, a red tint) and `rgb(179, 170, 158)` (88 side-uses) are not in the palette. `rgba(0, 0, 0, 0.05)` (80) is a neutral overlay.
- Text OFF-PALETTE entries: `rgb(17, 24, 39)` (3) and `rgb(69, 26, 3)` (1) look like default utility colours.
- Section 5: `http://localhost:4173/oai?verb=Identify` returns 404 and is linked from every route (most likely a footer link).
- Section 6 form-control flags are mostly anti-spam honeypot fields or aria-hidden, tabindex=-1 controls (`/` search, `/editorial-board/` website, `/partners/` selects, `/contact/` subject). Most are false positives; confirm with an axe run.
- Section 4: visible heading text "TEST FIXTURE: Day-case laparoscopic cholecystectomy in a district hospital" appears on `/` and `/articles/`.
- Section 7: the single-token ALL-CAPS items are acronyms (DOAJ, ORCID, CC BY 4.0 and similar). Text-transform uppercase is not used anywhere on these routes.
