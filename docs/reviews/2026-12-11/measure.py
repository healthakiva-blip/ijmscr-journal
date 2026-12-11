#!/usr/bin/env python3
"""QA measurements for the Project Medicine static build.

Read-only against the repository (only reads client/src and the served build).
Writes only under /tmp/critique/: raw.json and reports/measurements.md.
Run: python3 /tmp/critique/measure.py
"""
import collections
import json
import pathlib
import re
from urllib.parse import urldefrag

from playwright.sync_api import sync_playwright

BASE = "http://localhost:4173"
ORIGIN = BASE
REPO = pathlib.Path("/home/claude/ijmscr-journal")
SRC = REPO / "client" / "src"
OUT = pathlib.Path("/tmp/critique")
REPORT = OUT / "reports" / "measurements.md"
RAW = OUT / "raw.json"

ROUTES = [
    "/", "/articles/", "/articles/pm-2027-001/", "/about/", "/guidelines/", "/submit/",
    "/track/", "/fees/", "/editorial-board/", "/peer-review/", "/ethics/", "/policies/",
    "/publisher/", "/partners/", "/contact/", "/privacy/", "/terms/",
]
EXTRA_ROUTES = {"/", "/articles/pm-2027-001/"}
VP_MAIN = ("1440x900", 1440, 900)
VP_EXTRA = ("390x844", 390, 844)

# Palette from the brief; "near" = every channel within 12 of the palette value.
PALETTE = {
    "paper": (247, 244, 238), "card": (253, 251, 247), "raised": (239, 233, 223),
    "ink": (31, 27, 22), "muted": (111, 102, 91), "border": (228, 221, 209),
    "red": (179, 38, 30), "mri-panel": (18, 17, 15),
}
NEAR = 12
# Tailwind default font-size scale in px (tailwind.config.ts does not override fontSize).
TW_SCALE = {12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128}
SPACING_PROPS = {
    "p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml",
    "gap", "gap-x", "gap-y", "space-x", "space-y", "inset", "inset-x", "inset-y",
    "top", "right", "bottom", "left", "w", "h", "min-w", "min-h", "max-w", "max-h",
}

JS_ELEMENTS = r"""
() => {
  const sideNames = ['Top', 'Right', 'Bottom', 'Left'];
  const own = el => { let s = ''; for (const n of el.childNodes) if (n.nodeType === 3) s += n.textContent; return s.replace(/\s+/g, ' ').trim(); };
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const borders = [];
    for (const s of sideNames) {
      if (parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none') borders.push(cs['border' + s + 'Color']);
    }
    out.push({
      tag: el.tagName.toLowerCase(),
      cls: String(el.getAttribute('class') || '').slice(0, 90),
      text: own(el).slice(0, 90),
      fs: parseFloat(cs.fontSize),
      ff: cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, ''),
      fw: cs.fontWeight,
      color: cs.color,
      tt: cs.textTransform,
      bg: cs.backgroundColor,
      borders,
      radii: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius],
    });
  }
  return out;
}
"""

JS_A11Y = r"""
() => {
  const imgs = [...document.querySelectorAll('img')].map(i => ({
    src: (i.getAttribute('src') || '').slice(0, 120),
    hasAlt: i.hasAttribute('alt'),
    alt: i.getAttribute('alt'),
    visible: i.getBoundingClientRect().width > 0 && getComputedStyle(i).display !== 'none',
  }));
  const fields = [...document.querySelectorAll('input, select, textarea')]
    .filter(el => !['hidden', 'submit', 'button', 'reset', 'image'].includes((el.type || '').toLowerCase()))
    .map(el => {
      let named = null;
      const al = el.getAttribute('aria-label');
      const lb = el.getAttribute('aria-labelledby');
      if (al && al.trim()) named = 'aria-label';
      else if (lb && lb.split(/\s+/).some(id => document.getElementById(id))) named = 'aria-labelledby';
      else if (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) named = 'label[for]';
      else if (el.closest('label')) named = 'wrapping label';
      else if (el.title && el.title.trim()) named = 'title';
      return {
        tag: el.tagName.toLowerCase(), type: el.type || '', id: el.id || '', name: el.name || '',
        placeholder: el.placeholder || '', named,
        visible: el.getBoundingClientRect().width > 0 && getComputedStyle(el).display !== 'none',
        snippet: el.outerHTML.slice(0, 140),
      };
    });
  return { imgs, fields };
}
"""

JS_STRUCT = r"""
() => ({
  headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => ({
    level: +h.tagName[1],
    text: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 110),
    visible: h.getBoundingClientRect().width > 0 && getComputedStyle(h).display !== 'none',
  })),
  hrefs: [...document.querySelectorAll('a[href]')].map(a => a.href),
})
"""

RGB_RE = re.compile(r"rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)")


SRGB_RE = re.compile(r"color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*/\s*([\d.]+%?))?\s*\)")


def parse_color(s):
    sm = SRGB_RE.match((s or "").strip())
    if sm:  # Chrome reports some colour-mix results as color(srgb 0-1 floats)
        r, g, b = (round(float(sm.group(i)) * 255) for i in (1, 2, 3))
        a = sm.group(4)
        alpha = 1.0 if a is None else (float(a[:-1]) / 100 if a.endswith("%") else float(a))
        return r, g, b, alpha
    m = RGB_RE.match((s or "").strip())
    if not m:
        return None
    r, g, b = (round(float(m.group(i))) for i in (1, 2, 3))
    a = m.group(4)
    if a is None:
        alpha = 1.0
    elif a.endswith("%"):
        alpha = float(a[:-1]) / 100
    else:
        alpha = float(a)
    return r, g, b, alpha


def norm_color(s):
    """Return (display string, rgb) or None for transparent; 'UNPARSED' marker for unknown formats."""
    c = parse_color(s)
    if c is None:
        return ("UNPARSED: " + s, None)
    r, g, b, a = c
    if a == 0:
        return None
    disp = f"rgb({r}, {g}, {b})" if a >= 0.999 else f"rgba({r}, {g}, {b}, {a:.2f})"
    return (disp, (r, g, b))


def nearest_palette(rgb):
    if rgb is None:
        return "UNPARSED"
    hits = [n for n, (pr, pg, pb) in PALETTE.items()
            if max(abs(rgb[0] - pr), abs(rgb[1] - pg), abs(rgb[2] - pb)) <= NEAR]
    return ",".join(hits) if hits else "OFF-PALETTE"


def scroll_and_settle(page):
    page.evaluate("""async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += 300) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
        window.scrollTo(0, 0);
    }""")
    page.wait_for_timeout(600)


def collect(browser_ctx_by_vp):
    jobs = [(r, VP_MAIN) for r in ROUTES] + [(r, VP_EXTRA) for r in ROUTES if r in EXTRA_ROUTES]
    pages = []
    for route, (vname, _w, _h) in jobs:
        ctx = browser_ctx_by_vp[vname]
        page = ctx.new_page()
        try:
            try:
                resp = page.goto(BASE + route, wait_until="networkidle", timeout=60000)
            except Exception:
                resp = page.goto(BASE + route, wait_until="load", timeout=60000)
            status = resp.status if resp else None
            scroll_and_settle(page)
            pages.append({
                "route": route, "vp": vname, "status": status,
                "elements": page.evaluate(JS_ELEMENTS),
                "a11y": page.evaluate(JS_A11Y),
                "struct": page.evaluate(JS_STRUCT),
            })
        finally:
            page.close()
    return pages


def check_links(pages, request_ctx):
    targets = collections.defaultdict(set)
    for pg in pages:
        for h in pg["struct"]["hrefs"]:
            if not h.startswith(ORIGIN):
                continue
            u, _frag = urldefrag(h)
            if u:
                targets[u].add(pg["route"])
    results = {}
    for u in sorted(targets):
        try:
            r = request_ctx.get(u, timeout=30000, max_redirects=10)
            results[u] = {"status": r.status, "final": r.url}
        except Exception as e:  # network-level failure
            results[u] = {"status": "ERR", "final": str(e)[:160]}
    return targets, results


def esc(s):
    return str(s).replace("|", "\\|").replace("\n", " ")


def table(headers, rows):
    if not rows:
        return "_none_\n"
    out = ["| " + " | ".join(headers) + " |", "|" + "|".join("---" for _ in headers) + "|"]
    for r in rows:
        out.append("| " + " | ".join(esc(c) for c in r) + " |")
    return "\n".join(out) + "\n"


def details(summary, body):
    return f"<details>\n<summary>{summary}</summary>\n\n{body}\n</details>\n"


def static_scans():
    files = [p for p in SRC.rglob("*") if p.is_file()
             and p.suffix in {".ts", ".tsx", ".js", ".jsx", ".css"}
             and "/components/ui/" not in p.as_posix()]
    arb = re.compile(r"(?<![A-Za-z0-9_\-])(-?)([a-z]+(?:-[a-z]+)?)-\[(-?\d*\.?\d+)(px|rem|em)\]")
    arb_hits, arb_total = [], 0
    font_counts = collections.Counter()
    font_per_file = {}
    hex_hits = []
    hex_re = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b")
    fw_re = re.compile(r"\bfont-(semibold|bold)\b")
    for p in sorted(files):
        rel = p.relative_to(REPO).as_posix()
        for ln, line in enumerate(p.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            for m in arb.finditer(line):
                prop = m.group(2)
                if prop not in SPACING_PROPS:
                    continue
                arb_total += 1
                val, unit = float(m.group(3)), m.group(4)
                px = val * (16 if unit in ("rem", "em") else 1)
                if abs(px / 4 - round(px / 4)) > 1e-6:
                    arb_hits.append((rel, ln, m.group(0), f"{px:g}px"))
            fws = fw_re.findall(line)
            for w in fws:
                font_counts[w] += 1
                font_per_file[rel] = font_per_file.get(rel, collections.Counter())
                font_per_file[rel][w] += 1
            if p.suffix == ".tsx":
                for m in hex_re.finditer(line):
                    before = line[:m.start()]
                    if re.search(r"(href|to|src)\s*=\s*[\"'`{]\s*$", before):
                        continue  # in-page anchors such as href="#add" are not colours
                    hex_hits.append((rel, ln, m.group(0), line.strip()[:120]))
    return arb_total, arb_hits, font_counts, font_per_file, hex_hits


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctxs = {}
        for vname, w, h in (VP_MAIN, VP_EXTRA):
            ctxs[vname] = browser.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        pages = collect(ctxs)
        targets, link_results = check_links(pages, ctxs[VP_MAIN[0]].request)
        browser.close()

    RAW.write_text(json.dumps({"pages": pages, "links": link_results}, default=str))

    # ---------- 1. typography (1440 primary; 390 extra-only listed separately)
    def text_keys(vp):
        c = collections.Counter(); routes = collections.defaultdict(set); fam = collections.defaultdict(set)
        for pg in pages:
            if pg["vp"] != vp:
                continue
            for e in pg["elements"]:
                if not e["text"]:
                    continue
                k = (e["fs"], e["ff"], e["fw"])
                c[k] += 1; routes[k].add(pg["route"]); fam[e["ff"]].add(e["fs"])
        return c, routes, fam

    typo, typo_routes, fam_sizes = text_keys(VP_MAIN[0])
    typo390, _, _ = text_keys(VP_EXTRA[0])
    typo_rows = []
    for (fs, ff, fw), n in sorted(typo.items(), key=lambda kv: (kv[0][1], kv[0][0], kv[0][2])):
        flag = "" if fs in TW_SCALE else "off-scale"
        typo_rows.append([f"{fs:g}px", ff, fw, n, len(typo_routes[(fs, ff, fw)]), flag])
    fam_rows = []
    for ff, sizes in sorted(fam_sizes.items()):
        ss = sorted(sizes)
        off = [f"{s:g}" for s in ss if s not in TW_SCALE]
        fam_rows.append([ff, len(ss), ", ".join(f"{s:g}" for s in ss), ", ".join(off) or "none"])
    extra_typo = sorted(set(typo390) - set(typo), key=lambda k: (k[1], k[0]))
    typo_off_count = sum(1 for k in typo if k[0] not in TW_SCALE)

    # ---------- 2. colours
    text_c, bg_c, bd_c = collections.Counter(), collections.Counter(), collections.Counter()
    text_c_route = collections.defaultdict(set)
    unparsed = collections.Counter()
    text_c390, bg_c390, bd_c390 = set(), set(), set()
    for pg in pages:
        for e in pg["elements"]:
            vp = pg["vp"]
            tgt = []
            if e["text"]:
                tgt.append(("text", e["color"], text_c if vp == VP_MAIN[0] else None))
            tgt.append(("bg", e["bg"], bg_c if vp == VP_MAIN[0] else None))
            for b in e["borders"]:
                tgt.append(("border", b, bd_c if vp == VP_MAIN[0] else None))
            for kind, raw_c, counter in tgt:
                nc = norm_color(raw_c)
                if nc is None:
                    continue
                disp, rgb = nc
                if disp.startswith("UNPARSED"):
                    unparsed[disp] += 1
                    continue
                if counter is not None:
                    counter[(disp, nearest_palette(rgb))] += 1
                    if kind == "text":
                        text_c_route[(disp, nearest_palette(rgb))].add(pg["route"])
                else:
                    (text_c390 if kind == "text" else bg_c390 if kind == "bg" else bd_c390).add(disp)

    def col_rows(counter):
        return [[d, near, n] for (d, near), n in sorted(counter.items(), key=lambda kv: -kv[1])]

    off_text = sum(n for (d, near), n in text_c.items() if near == "OFF-PALETTE")
    off_bg = sum(n for (d, near), n in bg_c.items() if near == "OFF-PALETTE")
    off_bd = sum(n for (d, near), n in bd_c.items() if near == "OFF-PALETTE")

    # ---------- 3. radii (1440)
    rad = collections.Counter()
    for pg in pages:
        if pg["vp"] != VP_MAIN[0]:
            continue
        for e in pg["elements"]:
            if all(r == "0px" for r in e["radii"]):
                continue
            rad[" ".join(e["radii"]) if len(set(e["radii"])) > 1 else e["radii"][0]] += 1
    rad_rows = [[v, n] for v, n in rad.most_common()]

    # ---------- 4. headings
    head_rows, head_flags = [], []
    outlines = []
    for pg in pages:
        hs = [h for h in pg["struct"]["headings"] if h["visible"]]
        h1 = [h for h in hs if h["level"] == 1]
        issues = []
        if len(h1) == 0:
            issues.append("zero h1")
        if len(h1) > 1:
            issues.append(f"{len(h1)} h1")
        prev = 0
        for h in hs:
            if prev and h["level"] > prev + 1:
                issues.append(f"skip h{prev}->h{h['level']} ('{h['text'][:40]}')")
            prev = h["level"]
        outline = " / ".join(f"h{h['level']}: {h['text']}" for h in hs if h["level"] <= 4)
        head_rows.append([pg["route"], pg["vp"], len(h1), len(hs), "; ".join(issues) or "ok"])
        if issues:
            head_flags.append([pg["route"], pg["vp"], "; ".join(issues)])
        outlines.append((pg["route"], pg["vp"], outline))

    # ---------- 5. links
    bad_links = []
    for u, r in sorted(link_results.items()):
        if r["status"] != 200:
            bad_links.append([u, r["status"], r["final"], ", ".join(sorted(targets[u]))])
    ok_links = sum(1 for r in link_results.values() if r["status"] == 200)

    # ---------- 6. alt and input names
    alt_rows = []
    img_total = 0
    decorative = 0
    for pg in pages:
        for im in pg["a11y"]["imgs"]:
            img_total += 1
            if im["hasAlt"] and im["alt"] == "":
                decorative += 1
            if not im["hasAlt"]:
                alt_rows.append([pg["route"], pg["vp"], "img without alt", im["src"], "visible" if im["visible"] else "hidden"])
    input_rows = []
    input_total = 0
    for pg in pages:
        for f in pg["a11y"]["fields"]:
            input_total += 1
            if f["named"] is None:
                kind = "placeholder-only" if f["placeholder"] else "no name"
                input_rows.append([pg["route"], pg["vp"], f["tag"], f["type"], f["id"] or f["name"], kind,
                                   "visible" if f["visible"] else "hidden", f["snippet"]])
    # de-duplicate input rows that repeat across routes but are identical
    seen = set(); input_rows_u = []
    for r in input_rows:
        k = (r[2], r[3], r[4], r[5], r[7])
        if k in seen:
            continue
        seen.add(k); input_rows_u.append(r)

    # ---------- 7. uppercase
    up_tt, up_caps, up_acr = [], [], []
    for pg in pages:
        for e in pg["elements"]:
            t = e["text"]
            if not t:
                continue
            if e["tt"] == "uppercase":
                up_tt.append([pg["route"], pg["vp"], e["tag"], e["cls"][:50], t[:60]])
            letters = sum(ch.isalpha() for ch in t)
            if letters > 3 and t == t.upper() and not e["tt"] == "uppercase":
                row = [pg["route"], pg["vp"], e["tag"], e["cls"][:50], t[:60]]
                (up_acr if " " not in t else up_caps).append(row)
    # dedupe rows
    def dedupe(rows):
        seen, out = set(), []
        for r in rows:
            k = tuple(r[2:])
            if k in seen:
                continue
            seen.add(k); out.append(r)
        return out
    up_tt_u, up_caps_u, up_acr_u = dedupe(up_tt), dedupe(up_caps), dedupe(up_acr)

    # ---------- 8. text below 12px
    small = []
    for pg in pages:
        for e in pg["elements"]:
            if e["text"] and e["fs"] < 12:
                small.append([e["fs"], pg["route"], pg["vp"], e["tag"], e["text"][:70]])
    small_u = dedupe([[s[0], s[1], s[2], s[3], s[4]] for s in small])
    small_u = [[f"{r[0]:g}px", r[1], r[2], r[3], r[4]] for r in small_u]
    small_u.sort(key=lambda r: (r[0], r[1]))

    # ---------- static scans
    arb_total, arb_hits, font_counts, font_per_file, hex_hits = static_scans()

    # ---------- write report
    n_routes = len(ROUTES)
    lines = []
    A = lines.append
    A("# Measurements: Project Medicine static build\n")
    A(f"Scope: {n_routes} routes at 1440x900 (all), plus `/` and `/articles/pm-2027-001/` at 390x844. "
      "Served from `http://localhost:4173` (built `dist/public`). Chromium headless via Playwright, "
      "reduced-motion emulation, page scrolled once to trigger reveal animations before measuring. "
      "Only visible elements with direct text are counted as text. Raw data: `/tmp/critique/raw.json`. "
      "Generator: `/tmp/critique/measure.py`. The repository was not modified.\n")

    A("## Summary\n")
    A(table(["Check", "Result", "Flagged"], [
        ["1. Typography: distinct size/family/weight combos (1440)", len(typo), f"{typo_off_count} combos at off-scale sizes"],
        ["1. Typography: distinct font families (1440)", len(fam_sizes), "see per-family table"],
        ["2. Text colours (distinct, 1440)", len(text_c), f"{off_text} element-uses OFF-PALETTE"],
        ["2. Background colours (distinct, 1440)", len(bg_c), f"{off_bg} element-uses OFF-PALETTE"],
        ["2. Border colours (distinct, 1440)", len(bd_c), f"{off_bd} side-uses OFF-PALETTE"],
        ["3. Border-radius values in use (distinct, 1440)", len(rad), f"{sum(rad.values())} elements with non-zero radius"],
        ["4. Pages with heading issues", f"{len(head_flags)} of {len(pages)} page-viewport runs", "zero/multiple h1 or skipped levels"],
        ["5. Same-origin links checked (unique URLs)", len(link_results), f"{len(bad_links)} non-200 (ok: {ok_links})"],
        ["6. Images without alt attribute", f"{len(alt_rows)} of {img_total} images", f"{decorative} images have alt=\"\" (decorative)"],
        ["6. Form controls without accessible name (unique)", f"{len(input_rows_u)} flagged of {input_total} control-instances", "see list"],
        ["7. Uppercase via CSS text-transform (unique)", len(up_tt_u), "see list"],
        ["7. ALL-CAPS visible text, single token (likely acronyms)", len(up_acr_u), "see list"],
        ["7. ALL-CAPS visible text, multi-word", len(up_caps_u), "see list"],
        ["8. Text below 12px (unique element/size/route)", len(small_u), "see list"],
        ["S1. Arbitrary spacing classes (client/src, excl. components/ui)", arb_total, f"{len(arb_hits)} not on 4px grid"],
        ["S2. font-semibold / font-bold uses", sum(font_counts.values()), f"semibold {font_counts['semibold']}, bold {font_counts['bold']}"],
        ["S3. Hard-coded hex colours in .tsx (excl. components/ui)", len(hex_hits), "may include a few non-colour tokens"],
    ]))

    A("## 1. Typography inventory (1440, all routes)\n")
    A("Combinations of computed font-size, first font-family, and font-weight on visible text elements. "
      "Count = number of text elements. Routes = number of routes where the combo appears. "
      "Reference scale is the Tailwind default in px (12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128) because `tailwind.config.ts` does not override `fontSize`.\n")
    A(table(["Size", "Family", "Weight", "Count", "Routes", "Flag"], typo_rows))
    A("### Distinct sizes per family\n")
    A(table(["Family", "Distinct sizes", "Sizes (px)", "Off-scale sizes"], fam_rows))
    A(f"Combos seen only at 390x844: {len(extra_typo)}\n")
    if extra_typo:
        A(table(["Size", "Family", "Weight"], [[f"{k[0]:g}px", k[1], k[2]] for k in extra_typo]))

    A("## 2. Colours (1440, all routes)\n")
    A("Colour is shown as computed rgb (alpha shown only when below 1). Nearest palette name is listed when every channel is within 12 of a palette value; otherwise OFF-PALETTE. Transparent values are excluded.\n")
    A("### Text colours\n")
    A(table(["Colour", "Nearest palette", "Count"], col_rows(text_c)))
    A("### Background colours\n")
    A(table(["Colour", "Nearest palette", "Count"], col_rows(bg_c)))
    A("### Border colours\n")
    A(table(["Colour", "Nearest palette", "Count"], col_rows(bd_c)))
    A(f"Colours in unparseable format: {sum(unparsed.values())}\n")
    A(f"Colours seen only at 390x844 (text / bg / border): {len(text_c390)} / {len(bg_c390)} / {len(bd_c390)}\n")

    A("## 3. Border radii (1440)\n")
    A("Values are shown per element; when the four corners differ, the four values are listed in TL TR BR BL order.\n")
    A(table(["Radius", "Elements"], rad_rows))

    A("## 4. Heading outline\n")
    A("### Flagged pages\n")
    A(table(["Route", "Viewport", "Issues"], head_flags))
    A(table(["Route", "Viewport", "h1 count", "Visible headings", "Result"], head_rows))
    A(details("Full heading outline per page (h1 to h4, visible only, in order)",
              "\n".join(f"**{r} ({vp})**\n\n{o}\n" for r, vp, o in outlines)))

    A("## 5. Internal links\n")
    A(f"Unique same-origin targets: {len(link_results)}. Each was requested once (redirects followed).\n")
    A("### Non-200 targets\n")
    A(table(["URL", "Status", "Final URL / error", "Linked from"], bad_links))
    A(details("All checked targets",
              table(["URL", "Status", "Linked from"],
                    [[u, r["status"], ", ".join(sorted(targets[u]))] for u, r in sorted(link_results.items())])))

    A("## 6. Images and form controls\n")
    A("### Images without alt attribute\n")
    A(table(["Route", "Viewport", "Issue", "src", "Visibility"], alt_rows))
    A("### Form controls without an accessible name\n")
    A("Checked: aria-label, aria-labelledby, label[for], wrapping label, title. A placeholder alone is listed separately because it is not a reliable accessible name.\n")
    A(table(["Route", "Viewport", "Tag", "Type", "id/name", "Kind", "Visibility", "Snippet"], input_rows_u))

    A("## 7. Uppercase text\n")
    A("### CSS text-transform: uppercase (rendered as caps, source text may be mixed case)\n")
    A(table(["Route", "Viewport", "Tag", "Class", "Text"], up_tt_u))
    A("### Visible text is ALL CAPS, single token (acronyms, e.g. MD, PDF; likely fine)\n")
    A(table(["Route", "Viewport", "Tag", "Class", "Text"], up_acr_u))
    A("### Visible text is ALL CAPS, multi-word\n")
    A(table(["Route", "Viewport", "Tag", "Class", "Text"], up_caps_u))

    A("## 8. Text below 12px\n")
    A(table(["Size", "Route", "Viewport", "Tag", "Text"], small_u))

    A("## Static scans (client/src, excluding components/ui)\n")
    A(f"### S1. Arbitrary spacing values not on a 4px grid: {len(arb_hits)} of {arb_total}\n")
    A(table(["File", "Line", "Class", "Px"], arb_hits))
    A("### S2. font-semibold / font-bold per file\n")
    A(table(["File", "font-semibold", "font-bold"],
            [[f, c["semibold"], c["bold"]] for f, c in sorted(font_per_file.items())]))
    A("### S3. Hard-coded hex colours in .tsx\n")
    A("Lines in-page anchors (href/to/src = \"#...\") are excluded. Check each entry: some may be tokens rather than colours.\n")
    A(table(["File", "Line", "Hex", "Source line"], hex_hits))

    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text("\n".join(lines), encoding="utf-8")
    print("wrote", REPORT)
    print("routes/page-runs:", len(pages), "unique links:", len(link_results), "non-200:", len(bad_links))
    print("typo combos:", len(typo), "off-scale combos:", typo_off_count)
    print("arb spacing:", arb_total, "off-grid:", len(arb_hits), "hex:", len(hex_hits))


if __name__ == "__main__":
    main()
