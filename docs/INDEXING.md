# Indexing playbook — Project Medicine: Global Health & Surgery

Ordered by when each step becomes possible. Requirements were checked in December 2026; re-check each
official page before applying.

## Stage 0 — before launch (now)

- [ ] Register **projectmedicinejournal.com** and point it at Netlify (custom domain + HTTPS).
- [ ] Recruit a real **editorial board**: section editors across medicine and surgery from several
      countries, with full names, affiliations and ORCID links on the Editorial Board page. Every index
      below checks this; a one-person board is the most common reason for rejection.
- [ ] Publish the **APC / fee policy** (or state there are no fees) on the Guidelines page. DOAJ and
      Scopus both require clear, public fee information.
- [ ] Keep editorial-board authorship low: DOAJ rejects journals where more than 25% of articles in a
      year come from the editorial board.
- [ ] Keep the journal's editorial decisions separate from Akiva Health's paid publication-support
      services, and disclose that relationship on the Policies page. Reviewers look for this.

## Stage 1 — first articles online

| Index | Requirement | Action |
|---|---|---|
| **Google Scholar** | Each article on its own URL with `citation_*` meta tags and a PDF; no login | Already built in. Submit the sitemap in Google Search Console. Inclusion follows automatically within weeks. |
| **ISSN (online)** | ISSN India (CSIR-NIScPR) assigns online ISSNs only after the first issue is online with a reasonable number of articles. Free. | Apply at nsl.niscpr.res.in → ISSNPROCESS once 5–10 articles are live. |
| **Crossref (DOIs)** | Membership; fee is US$200/yr when publishing revenue/expenses are ≤ US$1,000, otherwise US$275/yr, plus per-DOI fees. A journal needs an ISSN (or a title-level DOI) to deposit. | Apply at crossref.org/membership, then follow docs/PUBLISHING.md. |

## Stage 2 — automatic once DOIs and OAI-PMH exist

- **OpenAlex, Dimensions, Semantic Scholar**: pick up Crossref metadata automatically.
- **BASE**: register the OAI-PMH endpoint `https://projectmedicinejournal.com/oai` at base-search.net
  ("Suggest repository").
- **ROAD**: automatic once the ISSN is assigned and the journal is open access.

## Stage 3 — DOAJ (counts for NMC faculty promotion in India)

- Eligible after **more than one year of publishing OR at least 10 open-access research articles**, and
  at least 5 research articles per year after that.
- Needs: ISSN confirmed by the ISSN portal, editorial board with affiliations, peer-review policy, licence
  (CC BY ✓), APC policy, plagiarism policy, archiving policy (the site already says LOCKSS/CLOCKSS/Portico
  are *planned* — joining PKP PN or CLOCKSS before applying strengthens the application).
- Apply at doaj.org/apply. A rejected journal must wait 6 months before reapplying.

## Stage 4 — PubMed Central, Scopus, Embase

- **PubMed Central**: at least **25 peer-reviewed articles** in final form; NLM expects a publishing
  history of about **two years** and a predictable schedule; registered ISSN. Accepted journals must then
  supply full-text **JATS XML** — plan a typesetting vendor or JATS workflow before applying.
- **MEDLINE**: higher bar (40+ peer-reviewed articles, abstracts for all peer-reviewed content).
- **Scopus**: ISSN, regular publication history, English abstracts, public ethics statement, editor
  standing and citations from Scopus-indexed journals. Expect 2+ years before an application is realistic.
- **Embase**: similar timeline to Scopus.

## Do not

- Do not list an index as "applied" or "indexed" until it is true (the site's roadmap shows real status).
- Do not pay for "indexing" in Index Copernicus, SJIF, ISI-lookalikes or similar. They do not count for
  NMC and are viewed negatively by DOAJ and Scopus reviewers.
- Do not offer faster review or guaranteed acceptance to partners or paying authors.
