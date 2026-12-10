/*
 * Regenerates the brand images in client/public from the print identity (DESIGN.md):
 * the social card (og-image.png) and the app icons. Run with `npx tsx script/brand-assets.ts`
 * after changing the name, colours or type. Fonts come from the bundled @fontsource packages.
 */
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { JOURNAL } from "../shared/journal";

const PAPER = "#f7f4ee", INK = "#1f1b16", MUTED = "#6f665b", RED = "#b3261e";
const font = (pkg: string, file: string) => readFileSync(path.resolve("node_modules", pkg, "files", file));
const fonts = [
  { name: "Plex", data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff"), weight: 400 as const, style: "normal" as const },
  { name: "Serif", data: font("@fontsource/source-serif-4", "source-serif-4-latin-400-normal.woff"), weight: 400 as const, style: "normal" as const },
];
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: Array<Node | string>): Node =>
  ({ type, props: { style: { display: "flex", ...style }, children } });

async function png(tree: Node, width: number, height: number, out: string) {
  const svg = await satori(tree as never, { width, height, fonts });
  writeFileSync(path.resolve("client/public", out), new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng());
  console.log("wrote", out);
}

// Social card: the masthead on paper, as on the Volume cover
await png(
  h("div", { width: 1200, height: 630, background: PAPER, flexDirection: "column", padding: "72px 80px", fontFamily: "Plex", color: INK, position: "relative" },
    h("div", { alignItems: "center" },
      h("div", { width: 40, height: 40, background: RED, marginRight: 24 }),
      h("div", { fontFamily: "Serif", fontSize: 44, letterSpacing: -0.5 }, JOURNAL.shortName)),
    h("div", { marginTop: 10, marginLeft: 64, fontSize: 24, color: MUTED }, JOURNAL.subtitle),
    h("div", { marginTop: 56, width: 1040, height: 1, background: INK }),
    h("div", { marginTop: 48, fontFamily: "Serif", fontSize: 64, lineHeight: 1.08, letterSpacing: -1.2, maxWidth: 960 },
      "Clinical evidence from every bedside, open to the world"),
    h("div", { marginTop: 72, width: 1040, justifyContent: "space-between", fontSize: 22, color: MUTED },
      h("div", {}, "Peer-reviewed · Open access · Double-blind review"),
      h("div", {}, JOURNAL.siteUrl.replace(/^https?:\/\//, ""))),
  ), 1200, 630, "og-image.png");

// App icons: the red square of the logo, centred on paper
for (const [size, out] of [[180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]] as const) {
  const sq = Math.round(size * 0.46);
  await png(h("div", { width: size, height: size, background: PAPER, alignItems: "center", justifyContent: "center" },
    h("div", { width: sq, height: sq, background: RED })), size, size, out);
}
