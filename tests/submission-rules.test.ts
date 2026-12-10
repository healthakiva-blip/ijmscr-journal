import { readFileSync } from "fs";
import vm from "vm";
import { describe, expect, it } from "vitest";
import { INITIAL_DRAFT, fileSlots, stepErrors, type Draft } from "../client/src/pages/submit/model";

// The website and the Apps Script back office must agree on which files are mandatory.
const gs: { requiredRoles: (s: unknown) => string[] } = {} as never;
vm.createContext(gs);
vm.runInContext(readFileSync("google-apps-script/Code.gs", "utf8"), gs);

const draft = (p: Partial<Draft>) => ({ ...INITIAL_DRAFT, ...p }) as Draft;

describe("submission rules", () => {
  it.each([
    ["original_research", "yes", "no"], ["original_research", "no", "yes"], ["case_report", "yes", "no"],
    ["case_series", "yes", "no"], ["review_article", "no", "no"], ["systematic_review", "yes", "no"],
  ] as const)("%s humans=%s animals=%s: client and server require the same files", (articleType, humans, animals) => {
    const d = draft({ articleType, humans, animals });
    const client = fileSlots(d).filter((s) => s.required && s.role !== "reporting-checklist").map((s) => s.role).sort();
    const server = [...gs.requiredRoles({ articleType, ethics: { humans, animals } })].sort();
    expect(client).toEqual(server);
  });

  it("requires the IEC letter for human research and patient consent for case reports", () => {
    expect(fileSlots(draft({ articleType: "original_research", humans: "yes" })).some((s) => s.role === "ethics-approval" && s.required)).toBe(true);
    const cr = fileSlots(draft({ articleType: "case_report", humans: "yes" }));
    expect(cr.some((s) => s.role === "patient-consent" && s.required)).toBe(true);
    expect(cr.some((s) => s.role === "ethics-approval")).toBe(false);
  });

  it("blocks a clinical trial without a registration number", () => {
    const e = stepErrors(3, draft({ articleType: "original_research", humans: "no", animals: "no", isTrial: "yes" }), {});
    expect(e.join(" ")).toMatch(/registered/);
  });
});
