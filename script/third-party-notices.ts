/**
 * Writes dist/public/third-party-notices.txt: the licence texts of the open-source libraries that
 * ship in the browser bundle and add visible features (globe, smooth scroll, MRI viewer, etc.).
 * Run by script/build.ts after prerendering.
 */
import { existsSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const PACKAGES = [
  ["cobe", "WebGL globe"],
  ["lenis", "Smooth scrolling"],
  ["@niivue/niivue", "MRI volume viewer"],
  ["@number-flow/react", "Animated numbers"],
  ["number-flow", "Animated numbers (core)"],
  ["cmdk", "Search palette"],
  ["gsap", "Animation (GSAP Standard 'No Charge' License, https://gsap.com/standard-license)"],
  ["react", "UI library"],
  ["react-dom", "UI library"],
];

export function writeThirdPartyNotices(outDir: string) {
  const parts: string[] = [
    "Third-party software used on this website",
    "==========================================",
    "",
    "The MRI volume shown on the home page is the MNI ICBM152 2009 template; see /imaging/LICENSE.txt.",
    "",
  ];
  for (const [name, use] of PACKAGES) {
    const dir = path.resolve("node_modules", name);
    if (!existsSync(dir)) continue;
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
    const local = path.resolve("script/licenses", `${name.split("/").pop()}.txt`);
    const file = [...["LICENSE", "LICENSE.md", "LICENSE.txt", "license", "license.md"].map((f) => path.join(dir, f)), local].find(existsSync);
    parts.push(`── ${name} ${pkg.version} (${pkg.license ?? "see below"}) — ${use}`);
    if (pkg.repository) parts.push(typeof pkg.repository === "string" ? pkg.repository : pkg.repository.url);
    parts.push("", file ? readFileSync(file, "utf8").trim() : "Licence text: see the package's repository.", "", "");
  }
  writeFileSync(path.join(outDir, "third-party-notices.txt"), parts.join("\n"));
}
