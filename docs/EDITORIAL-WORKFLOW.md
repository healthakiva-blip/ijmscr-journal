# Editorial workflow (launch phase)

The website collects submissions into the **Submissions** sheet and a Drive folder per manuscript. Editors run the
process from the sheet. Change the **Status** column (dropdown) at each step — authors see it on `/track`.

| Status | Who | What happens | Target time |
|---|---|---|---|
| Submitted | System | Row, Drive folder, editor + author emails created automatically | — |
| Editorial screening | Managing editor | Scope, completeness, ethics approval, reporting checklist, similarity check, image check, author identity | 7 days |
| Under review | Handling editor | Invite ≥2 independent reviewers (verified institutional emails; no unverified author-suggested reviewers). Send blinded files only | 21 days for reports |
| Revision requested | Handling editor | Send reviewer reports + decision letter; authors respond point by point | Authors: 30 days |
| Decision: accepted / rejected | Handling editor (EiC confirms) | Decision letter. Waiver/partner-rate handling goes to the publisher office only | — |
| In production | Production | Copyedit, typeset PDF, `npm run import:docx`, proofs to authors | 14 days |
| Published | Production | Push to `main` (see `docs/PUBLISHING.md`); Crossref deposit when DOIs are live | — |

## Rules that protect the journal's credibility

- The Editor-in-Chief never handles a manuscript he authored or has any conflict with; another editor does, end to end.
- Editorial-board manuscripts: max ~25% of a year's research articles (DOAJ limit), always handled by a non-conflicted editor.
- Anyone who provided paid author services (Akiva Health) on a manuscript takes no part in its review or decision.
- Waiver requests and partner status are never shown to the handling editor or reviewers.
- Keep every review report and decision letter in the manuscript's Drive folder (10-year retention, see Privacy policy).

## Email templates

**Reviewer invitation** — Subject: *Review invitation: [ID] — Project Medicine*
> Dear Dr [Name], I would like to invite you to review "[Title]" ([article type]) for *Project Medicine: Global Health &
> Surgery*. The abstract is below. Please reply within 3 days to accept or decline, and declare any competing interest.
> We ask for the report within 21 days. Reviews are double-blind; please do not share the manuscript. [Abstract]

**Decision — revision** — Subject: *Decision on [ID]: revision requested*
> Dear Dr [Name], thank you for submitting "[Title]". The reviewers' comments are below. Please revise the manuscript and
> provide a point-by-point response within 30 days, with changes highlighted. [Reports]

**Decision — accept** — Subject: *Accepted: [ID]*
> Dear Dr [Name], I am pleased to accept "[Title]" for publication. The publisher's office will send the APC invoice
> (or waiver confirmation) and our production team will send proofs.

**Decision — reject** — Subject: *Decision on [ID]*
> Dear Dr [Name], after careful consideration we are unable to accept "[Title]". [Reasons / reports]. You may appeal within
> 30 days as described at projectmedicinejournal.com/publisher.

## When volume grows

At around 30+ submissions a month, move the back office to OJS 3 or a hosted system (Scholastica, Janeway). Keep this
website as the public face; accepted articles are still published through `content/articles/`.
