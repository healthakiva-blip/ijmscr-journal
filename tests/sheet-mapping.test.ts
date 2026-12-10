import { describe, expect, it } from "vitest";
import { parseAuthors, rowToArticle } from "../script/sheet-mapping";
import { validate } from "../script/content";

describe("sheet mapping", () => {
  it("parses one author per line", () => {
    const a = parseAuthors("Asha; Verma; MS; 1,2; https://orcid.org/0000-0002-1825-0097; asha@example.org; Y\nJohn; Okafor; ; 2");
    expect(a).toHaveLength(2);
    expect(a[0]).toMatchObject({ givenName: "Asha", familyName: "Verma", affiliations: [1, 2], orcid: "0000-0002-1825-0097", corresponding: true });
    expect(a[1].corresponding).toBeUndefined();
    expect(a[1].affiliations).toEqual([2]);
  });

  it("builds a valid article from a sheet row", () => {
    const art = rowToArticle({
      Slug: "pm-2027-001", "Website status": "Published", "Manuscript ID": "PM-2027-004", "Article type": "original_research",
      Specialty: "General Surgery", Title: "Outcomes of day-case laparoscopic cholecystectomy", Abstract: "Background: Day-case surgery saves beds.\n\nMethods: We reviewed 120 consecutive patients over two years in one teaching hospital.", Keywords: "a; b; c",
      Authors: "Asha; Verma; MS; 1; ; asha@example.org; Y", Affiliations: "Dept of Surgery, X College, City, India",
      Volume: 1, "Article number": "e001", Received: "2027-01-05", Accepted: "2027-02-20", Published: "2027-03-01",
      Funding: "None.", References: "Ref one.\nRef two.",
    });
    expect(art.keywords).toEqual(["a", "b", "c"]);
    expect(art.references).toEqual(["Ref one.", "Ref two."]);
    expect(art.doi).toBeUndefined();
    art.hasPdf = false;
    expect(validate(art, "pm-2027-001").filter((e) => !/pdf/i.test(e))).toEqual([]);
  });
});
