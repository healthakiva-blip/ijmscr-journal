import { describe, expect, it } from "vitest";
import {
  type Article, citeVancouver, citeAPA, citeBibtex, citeRIS, scholarMetaTags, splitAbstract,
  referenceLinks, vancouverName, summarize,
} from "../shared/articles";
import { validate } from "../script/content";
import { processBody } from "../script/article-data";

const base: Article = {
  slug: "pm-2027-001",
  status: "published",
  title: "Outcomes of day-case laparoscopic cholecystectomy in a district hospital",
  articleType: "original_research",
  specialty: "General Surgery",
  abstract: "Background: Day-case surgery expands capacity.\n\nMethods: Prospective cohort of adults undergoing surgery over twelve months.\n\nResults: Most were discharged the same day.",
  keywords: ["Day-case surgery", "Cholecystectomy", "Global surgery"],
  authors: [
    { givenName: "Asha Rani", familyName: "Verma", affiliations: [1], email: "a@x.org", orcid: "0000-0002-1825-0097", corresponding: true },
    { givenName: "John", familyName: "Okafor", affiliations: [1, 2] },
  ],
  affiliations: ["Dept of Surgery, A College, India", { name: "Global Health, B University, Nigeria", ror: "https://ror.org/02mhbdp94" }],
  volume: 1,
  elocator: "e001",
  doi: "10.99999/pm-2027-001",
  dates: { received: "2027-01-05", accepted: "2027-02-20", published: "2027-03-01" },
  references: ["Smith J. Title. Lancet. 2020;395:100-10. doi:10.1016/S0140-6736(20)30001-1", "Kumar R. Title two. BMJ. 2021;1:1."],
};

describe("citations", () => {
  it("formats Vancouver with NLM author initials", () => {
    expect(vancouverName(base.authors[0])).toBe("Verma AR");
    expect(citeVancouver(base)).toBe(
      "Verma AR, Okafor J. Outcomes of day-case laparoscopic cholecystectomy in a district hospital. Proj Med. 2027;1:e001. doi:10.99999/pm-2027-001",
    );
  });
  it("formats APA with DOI link", () => {
    expect(citeAPA(base)).toContain("Verma, A. R., & Okafor, J. (2027).");
    expect(citeAPA(base)).toContain("https://doi.org/10.99999/pm-2027-001");
  });
  it("escapes & in BibTeX journal title and includes DOI", () => {
    expect(citeBibtex(base)).toContain("Global Health \\& Surgery");
    expect(citeBibtex(base)).toContain("doi     = {10.99999/pm-2027-001}");
  });
  it("produces RIS with one AU line per author", () => {
    expect(citeRIS(base).match(/^AU {2}- /gm)).toHaveLength(2);
  });
});

describe("indexer metadata", () => {
  const tags = scholarMetaTags(base);
  const get = (n: string) => tags.filter(([k]) => k === n).map(([, v]) => v);
  it("has the Google Scholar essentials", () => {
    expect(get("citation_title")).toEqual([base.title]);
    expect(get("citation_author")).toEqual(["Verma, Asha Rani", "Okafor, John"]);
    expect(get("citation_publication_date")).toEqual(["2027/03/01"]);
    expect(get("citation_pdf_url")[0]).toMatch(/\/articles\/pm-2027-001\/pm-2027-001\.pdf$/);
    expect(get("citation_reference")).toHaveLength(2);
  });
  it("resolves object affiliations to names", () => {
    expect(get("citation_author_institution")).toContain("Global Health, B University, Nigeria");
  });
  it("summaries stay small", () => {
    expect(JSON.stringify(summarize(base)).length).toBeLessThan(2000);
  });
});

describe("abstract and references", () => {
  it("splits structured abstracts", () => {
    expect(splitAbstract(base.abstract).map((s) => s.heading)).toEqual(["Background", "Methods", "Results"]);
  });
  it("finds DOIs in free-text references", () => {
    expect(referenceLinks(base.references![0]).doi).toBe("10.1016/S0140-6736(20)30001-1");
    expect(referenceLinks(base.references![1]).doi).toBeUndefined();
  });
});

describe("content validation", () => {
  it("accepts a complete article (PDF check aside)", () => {
    expect(validate({ ...base, hasPdf: false }, "pm-2027-001")).toEqual([]);
  });
  it("reports readable errors", () => {
    const errs = validate({ ...base, slug: "Bad Slug", articleType: "essay", keywords: ["x"], dates: { received: "5/1/27", accepted: "", published: "" } } as Article, "pm-2027-001");
    expect(errs.join("\n")).toMatch(/slug/);
    expect(errs.join("\n")).toMatch(/articleType/);
    expect(errs.join("\n")).toMatch(/keywords/);
    expect(errs.join("\n")).toMatch(/YYYY-MM-DD/);
  });
});

describe("full-text processing", () => {
  const { html, sections, figureCount, tableCount } = processBody(
    `<h2>Introduction</h2><p>Known [1] and [1-2]; not a citation [9].</p><script>alert(1)</script>
     <figure><img src="figures/f1.png" onerror="x()"><figcaption>Figure 1</figcaption></figure><table><tr><td>a</td></tr></table><h2>Introduction</h2>`,
    "pm-2027-001",
    2,
  );
  it("adds unique section ids", () => expect(sections.map((s) => s.id)).toEqual(["introduction", "introduction-x"]));
  it("links valid citations only", () => {
    expect(html).toContain('href="#ref-1" data-refs="1"');
    expect(html).toContain('data-refs="1,2"');
    expect(html).toContain("[9]");
    expect(html).not.toContain('data-refs="9"');
  });
  it("strips scripts and event handlers", () => {
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
  });
  it("rewrites figure paths and counts figures and tables", () => {
    expect(html).toContain('src="/articles/pm-2027-001/figures/f1.png"');
    expect(figureCount).toBe(1);
    expect(tableCount).toBe(1);
  });
});
