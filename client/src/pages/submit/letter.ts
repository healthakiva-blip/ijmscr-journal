/**
 * Builds the "Request for consideration and authors' declaration" PDF, pre-filled with the
 * manuscript title and every author, with a signature line for each. Runs in the browser;
 * pdf-lib is loaded only when the author clicks Download.
 */
import { JOURNAL } from "@shared/journal";
import { ARTICLE_TYPE_OPTIONS, type Draft } from "./model";

/** Standard PDF fonts only cover Latin-1; replace anything else so generation never fails. */
const safe = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");

export async function buildDeclarationPdf(d: Draft): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Authors' declaration - ${d.title}`);
  pdf.setCreator(JOURNAL.title);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595.28, H = 841.89, M = 56, ink = rgb(0.1, 0.12, 0.18), quiet = rgb(0.38, 0.4, 0.45);
  let page = pdf.addPage([W, H]);
  let y = H - M;

  const wrap = (text: string, size: number, width: number, f = font) => {
    const out: string[] = [];
    for (const para of safe(text).split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (f.widthOfTextAtSize(next, size) > width && line) { out.push(line); line = word; } else line = next;
      }
      out.push(line);
    }
    return out;
  };
  const ensure = (h: number) => { if (y - h < M) { page = pdf.addPage([W, H]); y = H - M; } };
  const write = (text: string, { size = 10.5, f = font, color = ink, gap = 4, indent = 0 } = {}) => {
    for (const l of wrap(text, size, W - 2 * M - indent, f)) {
      ensure(size + gap);
      page.drawText(l, { x: M + indent, y: y - size, size, font: f, color });
      y -= size + gap;
    }
  };

  const type = ARTICLE_TYPE_OPTIONS.find((t) => t.value === d.articleType)?.label ?? d.articleType;
  const corr = d.authors.find((a) => a.corresponding);

  write(JOURNAL.title, { size: 9, color: quiet });
  y -= 10;
  write("Request for consideration and authors' declaration", { size: 15, f: bold, gap: 6 });
  y -= 6;
  write("To: The Editor-in-Chief", { f: bold });
  write(`Date: ____________________`);
  y -= 6;
  write(`We, the undersigned authors, submit the ${type.toLowerCase()} entitled "${d.title || "[title]"}" and request that it be considered for publication in ${JOURNAL.title}. We understand that publication depends on the outcome of double-blind peer review and the editors' decision.`);
  y -= 4;
  write("Each of us declares that:", { f: bold });
  const points = [
    "The manuscript is original, has not been published before, and is not under consideration by another journal.",
    "I meet the ICMJE authorship criteria, have read and approved the final manuscript, and agree to its submission and to the order of authors.",
    "Required ethics approval and informed consent were obtained, and the documents uploaded with the submission are genuine.",
    "All funding and competing interests have been declared in the submission.",
    "No data, images or text have been fabricated, falsified or plagiarised, and any use of AI tools has been disclosed.",
    `If accepted, the article will be published open access under the ${JOURNAL.license.name} licence, and the publication fee policy on the journal website applies.`,
    "The corresponding author named below may act for all authors in correspondence with the journal.",
  ];
  points.forEach((p, i) => write(`${i + 1}. ${p}`, { indent: 10 }));
  y -= 10;

  // Signature table
  const cols = [M, M + 24, M + 250, M + 380, W - M];
  const header = ["#", "Author name and affiliation", "Signature", "Date"];
  const row = (cells: string[], h: number, f = font, size = 9) => {
    ensure(h);
    cells.forEach((c, i) => {
      const lines = wrap(c, size, cols[i + 1] - cols[i] - 8, f).slice(0, Math.floor((h - 6) / (size + 2)));
      lines.forEach((l, j) => page.drawText(l, { x: cols[i] + 4, y: y - 4 - size - j * (size + 2), size, font: f, color: ink }));
    });
    page.drawRectangle({ x: M, y: y - h, width: W - 2 * M, height: h, borderColor: quiet, borderWidth: 0.6 });
    cols.slice(1, -1).forEach((x) => page.drawLine({ start: { x, y }, end: { x, y: y - h }, color: quiet, thickness: 0.6 }));
    y -= h;
  };
  row(header, 20, bold);
  d.authors.forEach((a, i) => {
    const aff = [a.department, a.institution, a.city, a.country].filter(Boolean).join(", ");
    row([String(i + 1), `${a.name || "[name]"}${a.degrees ? `, ${a.degrees}` : ""}${a.corresponding ? " (corresponding)" : ""}\n${aff}`, "", ""], 46);
  });
  y -= 14;
  write("Corresponding author", { f: bold });
  write(`${corr?.name ?? "[name]"}  |  ${corr?.email ?? "[email]"}${d.phone ? `  |  ${d.phone}` : ""}`);
  y -= 8;
  write("Every author must sign by hand or with a verified e-signature. Typed names are not accepted. Signatures may be collected on separate copies of this page and uploaded together as one file.", { size: 8.5, color: quiet });

  const bytes = await pdf.save();
  return new Blob([bytes], { type: "application/pdf" });
}
