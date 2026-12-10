/**
 * Builds each article's visual abstract as a 1200x630 PNG at publication:
 *   /articles/<slug>/visual-abstract.png  (download link on the page + social share image)
 *
 * Every word on the card comes from the article record (Key Points, study design, population,
 * results the authors reported). Nothing is generated or summarised by software, and an article
 * without Key Points simply gets no card.
 *
 * Rendering: satori (JSX-like tree -> SVG with text as outlines) + resvg (SVG -> PNG).
 * Both run only at build time; nothing here ships to the browser.
 */
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { type Article, articleTypeLabel, hasVisualAbstract, publishedYear } from "../shared/articles";
import { JOURNAL } from "../shared/journal";

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: Array<Node | string | null | undefined | false>): Node => ({
  type,
  props: { style: { display: "flex", boxSizing: "border-box", ...style }, children: children.filter((c) => c !== null && c !== undefined && c !== false) },
});

const font = (pkg: string, file: string) => readFileSync(path.resolve("node_modules", pkg, "files", file));
let fonts: Array<{ name: string; data: Buffer; weight: 400 | 500 | 600; style: "normal" }> | null = null;
const loadFonts = () =>
  (fonts ??= [
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-500-normal.woff"), weight: 500, style: "normal" },
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-600-normal.woff"), weight: 600, style: "normal" },
    { name: "Serif", data: font("@fontsource/source-serif-4", "source-serif-4-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Serif", data: font("@fontsource/source-serif-4", "source-serif-4-latin-500-normal.woff"), weight: 500, style: "normal" },
  ]);

/** Hard cap on characters so a long field can never overflow the card */
const clip = (s: string | undefined, n: number) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…`;
};

// Print palette (DESIGN.md): laid paper, black ink, one red
const PAPER = "#f7f4ee";
const INK = "#1f1b16";
const MUTED = "#6f665b";
const RULE = "#d9d1c4";
const RED = "#b3261e";
const label = (text: string) =>
  h("div", { fontSize: 15, fontWeight: 600, color: INK, marginBottom: 12 }, text);
const column = (flex: number, first: boolean, ...children: Node[]) =>
  h("div", { flex, flexDirection: "column", paddingLeft: first ? 0 : 28, paddingRight: 20, borderLeft: first ? "none" : `1px solid ${RULE}` }, ...children);

export function visualAbstractTree(a: Article): Node {
  const kp = a.keyPoints!;
  const va = a.visualAbstract ?? {};
  const results = (va.results ?? []).slice(0, 3);
  const who = [
    ["Design", a.studyDesign],
    ["Population", va.population],
    ["Setting", va.setting],
  ].filter(([, v]) => v) as Array<[string, string]>;
  const cite = `${JOURNAL.abbreviation}. ${publishedYear(a)};${a.volume}:${a.elocator}${a.doi ? ` · doi:${a.doi}` : ""}`;

  return h("div", {
    width: 1200, height: 630, flexDirection: "column", padding: "40px 52px 34px", fontFamily: "Plex", color: INK, background: PAPER,
  },
    h("div", { justifyContent: "space-between", alignItems: "center", paddingBottom: 16, borderBottom: `1px solid ${INK}` },
      h("div", { alignItems: "center", fontSize: 17, color: INK },
        h("div", { width: 16, height: 16, background: RED, marginRight: 12 }),
        h("div", { fontFamily: "Serif", fontWeight: 500, fontSize: 21, marginRight: 14 }, JOURNAL.shortName),
        h("div", { color: MUTED, fontSize: 15 }, "Visual abstract")),
      h("div", { fontSize: 15, color: MUTED }, `${articleTypeLabel(a.articleType)} · ${a.specialty}`),
    ),
    h("div", { marginTop: 22, fontFamily: "Serif", fontWeight: 400, fontSize: 36, lineHeight: 1.16, letterSpacing: -0.5, color: INK }, clip(a.title, 150)),
    h("div", { marginTop: 26, flex: 1, minHeight: 0 },
      column(1.05, true, label("Question"), h("div", { fontSize: 19, lineHeight: 1.4, color: INK }, clip(kp.question, 190))),
      ...(who.length
        ? [column(0.95, false, label("Who and how"),
            ...who.map(([k, v]) => h("div", { flexDirection: "column", marginBottom: 12 },
              h("div", { fontSize: 14, color: MUTED }, k),
              h("div", { fontSize: 17, lineHeight: 1.32, color: INK }, clip(v, 80)))))]
        : []),
      column(1.2, false, label("Findings"),
        ...(results.length
          ? results.map((r) => h("div", { flexDirection: "column", marginBottom: 12 },
              h("div", { fontFamily: "Serif", fontSize: 32, fontWeight: 500, color: RED, lineHeight: 1.1 }, clip(r.value, 28)),
              h("div", { fontSize: 15, lineHeight: 1.32, color: MUTED }, clip(r.label, 70))))
          : [h("div", { fontSize: 19, lineHeight: 1.4, color: INK }, clip(kp.findings, 220))])),
    ),
    h("div", { marginTop: 18, paddingTop: 16, borderTop: `1px solid ${INK}`, alignItems: "baseline" },
      h("div", { fontSize: 15, fontWeight: 600, color: INK, marginRight: 20 }, "Meaning"),
      h("div", { flex: 1, fontFamily: "Serif", fontSize: 21, lineHeight: 1.3, color: INK }, clip(kp.meaning, 170)),
    ),
    h("div", { marginTop: 16, justifyContent: "space-between", fontSize: 14, color: MUTED },
      h("div", {}, cite),
      h("div", {}, `${JOURNAL.siteUrl.replace(/^https?:\/\//, "")} · ${JOURNAL.license.name}`),
    ),
  );
}

/** Renders the card for one article; returns false when the article lacks the fields for one. */
export async function writeVisualAbstract(a: Article, dir: string): Promise<boolean> {
  if (!hasVisualAbstract(a)) return false;
  const svg = await satori(visualAbstractTree(a) as never, { width: 1200, height: 630, fonts: loadFonts() });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  writeFileSync(path.join(dir, "visual-abstract.png"), png);
  return true;
}
