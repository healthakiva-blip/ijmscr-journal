import { describe, expect, it, vi } from "vitest";

vi.mock("../netlify/functions/oai-records.mjs", () => ({
  default: {
    journal: { title: "Project Medicine: Global Health & Surgery", siteUrl: "https://projectmedicinejournal.com", firstYear: 2027, editorialEmail: "e@x.org", publisher: "Akiva Health", license: { url: "https://creativecommons.org/licenses/by/4.0/" }, eissn: null },
    articles: [{ slug: "pm-2027-001", status: "published", title: "T & <b>", abstract: "A", keywords: ["k"], specialty: "S", authors: [{ givenName: "A", familyName: "B" }], volume: 1, elocator: "e001", dates: { published: "2027-03-01" } }],
  },
}));

const { handle } = await import("../netlify/functions/oai.mjs");

describe("OAI-PMH", () => {
  it("identifies the repository", () => expect(handle({ verb: "Identify" })).toContain("<repositoryName>Project Medicine: Global Health &amp; Surgery</repositoryName>"));
  it("lists records in oai_dc with escaped XML", () => {
    const xml = handle({ verb: "ListRecords", metadataPrefix: "oai_dc" });
    expect(xml).toContain("oai:projectmedicinejournal.com:pm-2027-001");
    expect(xml).toContain("T &amp; &lt;b&gt;");
  });
  it.each([
    [{ verb: "Nope" }, "badVerb"],
    [{ verb: "ListRecords" }, "badArgument"],
    [{ verb: "ListRecords", metadataPrefix: "marc" }, "cannotDisseminateFormat"],
    [{ verb: "ListRecords", metadataPrefix: "oai_dc", from: "2030-01-01" }, "noRecordsMatch"],
    [{ verb: "GetRecord", metadataPrefix: "oai_dc", identifier: "oai:x:y" }, "idDoesNotExist"],
    [{ verb: "Identify", extra: "1" }, "badArgument"],
  ])("returns the right error for %j", (params, code) => expect(handle(params)).toContain(`code="${code}"`));
});
