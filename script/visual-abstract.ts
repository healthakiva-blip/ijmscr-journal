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
let fonts: Array<{ name: string; data: Buffer; weight: 400 | 600 | 700; style: "normal" }> | null = null;
const loadFonts = () =>
  (fonts ??= [
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-600-normal.woff"), weight: 600, style: "normal" },
    { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-700-normal.woff"), weight: 700, style: "normal" },
    { name: "Serif", data: font("@fontsource/source-serif-4", "source-serif-4-latin-600-normal.woff"), weight: 600, style: "normal" },
  ]);

/** Hard cap on characters so a long field can never overflow the card */
const clip = (s: string | undefined, n: number) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…`;
};

const INK = "#0d1526";
// The journal's logo mark (same paths as LogoMark in Layout.tsx)
const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none"><rect x="1" y="1" width="38" height="38" rx="10" fill="#1d4f8f"/><path d="M20 9v22M9 20h22" stroke="white" stroke-opacity=".25" stroke-width="6" stroke-linecap="round"/><path d="M7 21h7l3-7 5 13 3-6h8" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
)}`;
const SKY = "#7dd3fc";
const label = (text: string) =>
  h("div", { fontSize: 13, fontWeight: 700, letterSpacing: 2, color: SKY, textTransform: "uppercase", marginBottom: 10 }, text);
const card = (flex: number, ...children: Node[]) =>
  h("div", {
    flex, flexDirection: "column", padding: "22px 24px", borderRadius: 18,
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)",
  }, ...children);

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
    width: 1200, height: 630, flexDirection: "column", padding: "40px 48px 34px", fontFamily: "Plex", color: "white",
    background: `linear-gradient(160deg, #13203a 0%, ${INK} 55%, #0a101d 100%)`,
  },
    h("div", { justifyContent: "space-between", alignItems: "center" },
      h("div", { alignItems: "center", fontSize: 15, fontWeight: 600, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)" },
        { type: "img", props: { src: LOGO, width: 28, height: 28, style: { marginRight: 12 } } },
        `${JOURNAL.shortName.toUpperCase()} · VISUAL ABSTRACT`),
      h("div", { fontSize: 14, fontWeight: 600, padding: "6px 14px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.85)" },
        `${articleTypeLabel(a.articleType)} · ${a.specialty}`),
    ),
    h("div", { marginTop: 20, fontFamily: "Serif", fontWeight: 600, fontSize: 34, lineHeight: 1.18, color: "white" }, clip(a.title, 150)),
    h("div", { marginTop: 22, flex: 1, minHeight: 0, gap: 18 },
      card(1.05, label("Question"), h("div", { fontSize: 19, lineHeight: 1.38, color: "rgba(255,255,255,0.92)" }, clip(kp.question, 190))),
      who.length
        ? card(0.95, label("Who and how"),
            ...who.map(([k, v]) => h("div", { flexDirection: "column", marginBottom: 10 },
              h("div", { fontSize: 13, color: "rgba(255,255,255,0.55)" }, k),
              h("div", { fontSize: 17, lineHeight: 1.3, color: "rgba(255,255,255,0.92)" }, clip(v, 80)))))
        : null,
      card(1.2, label("Findings"),
        ...(results.length
          ? results.map((r) => h("div", { flexDirection: "column", marginBottom: 10 },
              h("div", { fontSize: 30, fontWeight: 700, color: SKY, lineHeight: 1.1 }, clip(r.value, 28)),
              h("div", { fontSize: 15, lineHeight: 1.3, color: "rgba(255,255,255,0.8)" }, clip(r.label, 70))))
          : [h("div", { fontSize: 19, lineHeight: 1.38, color: "rgba(255,255,255,0.92)" }, clip(kp.findings, 220))])),
    ),
    h("div", {
      marginTop: 18, padding: "16px 22px", borderRadius: 16, alignItems: "center",
      background: "linear-gradient(90deg, rgba(56,189,248,0.28), rgba(29,79,143,0.55))", border: "1px solid rgba(125,211,252,0.35)",
    },
      h("div", { fontSize: 13, fontWeight: 700, letterSpacing: 2, color: SKY, marginRight: 18 }, "MEANING"),
      h("div", { flex: 1, fontSize: 19, lineHeight: 1.32, fontWeight: 600 }, clip(kp.meaning, 170)),
    ),
    h("div", { marginTop: 14, justifyContent: "space-between", fontSize: 14, color: "rgba(255,255,255,0.6)" },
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
