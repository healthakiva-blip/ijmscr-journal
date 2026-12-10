import { describe, expect, it } from "vitest";
import { parseTranslations, rowToArticle } from "../script/sheet-mapping";
import { validate } from "../script/content";
import { hasVisualAbstract, summarize } from "../shared/articles";
import { visualAbstractTree } from "../script/visual-abstract";
import { INITIAL_DRAFT, STEPS, emptyAuthor, stepErrors, toSubmission, type Draft } from "../client/src/pages/submit/model";

const row = {
  Slug: "pm-2027-002", "Article type": "original_research", Specialty: "General Surgery",
  Title: "Same-day discharge after laparoscopic cholecystectomy",
  Abstract: "Background: Day-case surgery saves beds.\n\nMethods: We reviewed 120 consecutive patients over two years in one teaching hospital.",
  Keywords: "a; b; c", Authors: "Asha; Verma; MS; 1; ; asha@example.org; Y", Affiliations: "Dept of Surgery, X College, India",
  Volume: 1, "Article number": "e002", Received: "2027-01-05", Accepted: "2027-02-20", Published: "2027-03-01",
  "Key question": "Can patients go home the same day?", "Key findings": "Most did.", "Key meaning": "Day-case surgery is feasible here.",
  "Evidence before this study": "Few district-hospital data.", "Plain-language summary": "Short summary.",
  "Study design": "Cohort study", "Equity statement": "Local team led.",
  "Abstract translations": "## hi | human | Dr A. Sharma\nTitle: शीर्षक\nपृष्ठभूमि: यह एक अनुवादित सार है जो पचास से अधिक वर्णों का होना चाहिए ताकि जाँच पास हो।\n\n## es | machine checked\nAntecedentes: Este es un resumen traducido que debe tener más de cincuenta caracteres.",
  "Visual abstract: population": "120 adults", "Visual abstract: results": "Same-day discharge | 84%\nbad line without value",
};

describe("summary fields from the sheet", () => {
  it("parses translation blocks with method, translator and title", () => {
    const t = parseTranslations(row["Abstract translations"]);
    expect(t).toHaveLength(2);
    expect(t[0]).toMatchObject({ lang: "hi", method: "human", translator: "Dr A. Sharma", title: "शीर्षक" });
    expect(t[0].abstract.startsWith("पृष्ठभूमि")).toBe(true);
    expect(t[1]).toMatchObject({ lang: "es", method: "machine-reviewed" });
    expect(t[1].translator).toBeUndefined();
  });

  it("maps key points, context, design, equity and visual abstract inputs", () => {
    const a = rowToArticle(row);
    expect(a.keyPoints).toEqual({ question: "Can patients go home the same day?", findings: "Most did.", meaning: "Day-case surgery is feasible here." });
    expect(a.researchInContext).toEqual({ before: "Few district-hospital data." });
    expect(a.studyDesign).toBe("Cohort study");
    expect(a.equityStatement).toBe("Local team led.");
    expect(a.visualAbstract).toEqual({ population: "120 adults", results: [{ label: "Same-day discharge", value: "84%" }] });
    expect(validate(a, "pm-2027-002")).toEqual([]);
    expect(hasVisualAbstract(a)).toBe(true);
    expect(summarize(a).thumb).toBe("/articles/pm-2027-002/visual-abstract.png");
  });

  it("leaves the new fields out when the columns are empty", () => {
    const a = rowToArticle({ ...row, "Key question": "", "Key findings": "", "Key meaning": "", "Evidence before this study": "",
      "Plain-language summary": "", "Abstract translations": "", "Visual abstract: population": "", "Visual abstract: results": "", "Study design": "", "Equity statement": "" });
    for (const k of ["keyPoints", "researchInContext", "plainLanguageSummary", "translations", "visualAbstract", "studyDesign", "equityStatement"]) expect(a).not.toHaveProperty(k);
    expect(hasVisualAbstract(a)).toBe(false);
  });

  it("rejects bad translations", () => {
    const a = rowToArticle(row);
    a.translations = [{ lang: "en", abstract: "x".repeat(60), method: "human" }, { lang: "Hindi!", abstract: "short", method: "auto" as never }];
    const errs = validate(a, "pm-2027-002").join(" | ");
    expect(errs).toMatch(/English abstract is the main abstract/);
    expect(errs).toMatch(/lang must be a language tag/);
    expect(errs).toMatch(/method must be/);
  });
});

describe("visual abstract card", () => {
  it("uses only the article's own words", () => {
    const a = rowToArticle(row);
    const text = JSON.stringify(visualAbstractTree(a));
    for (const s of ["Can patients go home the same day?", "Day-case surgery is feasible here.", "84%", "Same-day discharge", "120 adults", "Cohort study"]) expect(text).toContain(s);
  });
});

describe("wizard: key points, plain summary, translation, equity", () => {
  const manuscript = STEPS.findIndex((s) => s.key === "manuscript");
  const authors = STEPS.findIndex((s) => s.key === "authors");
  const base: Draft = {
    ...INITIAL_DRAFT, articleType: "original_research", title: "A long enough title for the study", keywords: "a; b; c",
    abstractBackground: "x", abstractMethods: "x", abstractResults: "x", abstractConclusion: "x",
  };
  const sixty = Array(70).fill("word").join(" ");

  it("requires key points and a 60-150 word summary for research", () => {
    const e = stepErrors(manuscript, base, {}).join(" ");
    expect(e).toMatch(/three Key Points/);
    expect(e).toMatch(/plain-language summary has 0 words/);
    expect(stepErrors(manuscript, { ...base, kpQuestion: "Q?", kpFindings: "F.", kpMeaning: "M.", plainSummary: sixty }, {})).toEqual([]);
  });

  it("does not require them for a case report", () => {
    const d = { ...base, articleType: "case_report", abstractText: "A short case abstract." };
    expect(stepErrors(manuscript, d, {})).toEqual([]);
  });

  it("checks a translation only when one is started", () => {
    const ok = { ...base, kpQuestion: "Q?", kpFindings: "F.", kpMeaning: "M.", plainSummary: sixty };
    expect(stepErrors(manuscript, { ...ok, translationLang: "hi" }, {}).join(" ")).toMatch(/how the abstract was translated/);
    const full = { ...ok, translationLang: "hi", translationMethod: "human" as const, translationText: "अ".repeat(60) };
    expect(stepErrors(manuscript, full, {})).toEqual([]);
    expect(toSubmission(full).translation).toMatchObject({ lang: "hi", method: "human" });
  });

  it("asks for an equity statement only when authors span countries", () => {
    const one = { ...emptyAuthor(true), name: "A", institution: "X", country: "India", email: "a@x.org" };
    const two = { ...emptyAuthor(false), name: "B", institution: "Y", country: "Kenya", email: "b@y.org" };
    expect(stepErrors(authors, { ...base, authors: [one] }, {}).join(" ")).not.toMatch(/equity/);
    expect(stepErrors(authors, { ...base, authors: [one, two] }, {}).join(" ")).toMatch(/equity statement/);
    expect(stepErrors(authors, { ...base, authors: [one, two], equityStatement: sixty }, {}).join(" ")).not.toMatch(/equity/);
  });
});
