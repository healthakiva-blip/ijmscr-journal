import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Send, FileText, AlertTriangle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Guidelines() {
  return (
    <Layout>
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-semibold mb-2 text-white">Author Guidelines</h1>
          <p className="text-white/80">Instructions for preparing and submitting your manuscript</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="space-y-8">

          {/* Quick reference */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-5">
              <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Quick Reference
              </h2>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Manuscript format</span>
                  <span className="font-medium">MS Word (.doc/.docx)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference style</span>
                  <span className="font-medium">Vancouver</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Font</span>
                  <span className="font-medium">Times New Roman, 12pt</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Line spacing</span>
                  <span className="font-medium">Double</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Abstract limit</span>
                  <span className="font-medium">250 words (structured)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Keywords</span>
                  <span className="font-medium">3–6 (MeSH terms)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Accordion type="multiple" defaultValue={["manuscript-prep"]} className="space-y-3">
            
            <AccordionItem value="manuscript-prep" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Manuscript Preparation
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <h4 className="text-foreground font-semibold text-sm">General Format</h4>
                  <ul>
                    <li>Manuscripts should be prepared in MS Word format (.doc or .docx)</li>
                    <li>Use Times New Roman, 12-point font throughout</li>
                    <li>Double-spaced with 1-inch (2.5 cm) margins on all sides</li>
                    <li>Pages should be numbered consecutively</li>
                    <li>Line numbers should be included for review purposes</li>
                  </ul>

                  <h4 className="text-foreground font-semibold text-sm">Title Page (separate file)</h4>
                  <ul>
                    <li>Full title of the manuscript (concise and informative)</li>
                    <li>Running title (not exceeding 50 characters)</li>
                    <li>Full names of all authors with highest academic degrees</li>
                    <li>Department and institutional affiliations for each author</li>
                    <li>Name, address, email, and phone of the corresponding author</li>
                    <li>ORCID iD of corresponding author (if available)</li>
                    <li>Word count (abstract and main text separately)</li>
                    <li>Number of tables, figures, and supplementary files</li>
                  </ul>

                  <h4 className="text-foreground font-semibold text-sm">Abstract</h4>
                  <ul>
                    <li><strong>Original research:</strong> Structured abstract (Background, Methods, Results, Conclusion) — max 250 words</li>
                    <li><strong>Case reports:</strong> Unstructured abstract — max 150 words</li>
                    <li><strong>Review articles:</strong> Unstructured abstract — max 250 words</li>
                    <li>Include 3–6 keywords below the abstract (use MeSH terms where possible)</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="article-types" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Article Types & Word Limits
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 pr-4 font-semibold">Article Type</th>
                        <th className="text-left py-2 pr-4 font-semibold">Word Limit</th>
                        <th className="text-left py-2 pr-4 font-semibold">Abstract</th>
                        <th className="text-left py-2 font-semibold">References</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b">
                        <td className="py-2 pr-4">Original Research</td>
                        <td className="py-2 pr-4">3,000–5,000</td>
                        <td className="py-2 pr-4">250 (structured)</td>
                        <td className="py-2">Up to 40</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Review Article</td>
                        <td className="py-2 pr-4">4,000–6,000</td>
                        <td className="py-2 pr-4">250 (unstructured)</td>
                        <td className="py-2">Up to 80</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Case Report</td>
                        <td className="py-2 pr-4">1,500–2,500</td>
                        <td className="py-2 pr-4">150 (unstructured)</td>
                        <td className="py-2">Up to 15</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Short Communication</td>
                        <td className="py-2 pr-4">1,000–2,000</td>
                        <td className="py-2 pr-4">150 (structured)</td>
                        <td className="py-2">Up to 15</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Meta-Analysis</td>
                        <td className="py-2 pr-4">4,000–6,000</td>
                        <td className="py-2 pr-4">250 (structured)</td>
                        <td className="py-2">No limit</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-4">Letter to the Editor</td>
                        <td className="py-2 pr-4">500–1,000</td>
                        <td className="py-2 pr-4">Not required</td>
                        <td className="py-2">Up to 5</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="structure" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Manuscript Structure (IMRAD)
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <p>Original research articles should follow the IMRAD structure:</p>
                  <ol>
                    <li><strong>Introduction:</strong> Background, rationale, and objectives of the study</li>
                    <li><strong>Methods:</strong> Study design, setting, participants, interventions, data collection, and statistical analysis. Mention ethics approval and consent.</li>
                    <li><strong>Results:</strong> Present findings with appropriate tables and figures. Do not repeat table data in text.</li>
                    <li><strong>Discussion:</strong> Interpret findings in context of existing literature. Address limitations.</li>
                    <li><strong>Conclusion:</strong> Brief summary of key findings and their implications</li>
                  </ol>
                  <p><strong>Additional sections:</strong> Acknowledgments, Funding source, Conflict of interest declaration, Author contributions (CRediT format encouraged)</p>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="summaries" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Key Points, plain-language summary, translations and equity statement
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <p>Research articles (original research, short communications, case series, systematic reviews and meta-analyses) need two short summaries, entered in the submission form:</p>
                  <ul>
                    <li><strong>Key Points:</strong> three parts of one or two sentences each (up to 50 words): <em>Question</em> (what the study asked), <em>Findings</em> (the main result with its key number) and <em>Meaning</em> (what it means for patients or practice). They appear in a box above the article.</li>
                    <li><strong>Plain-language summary:</strong> 60 to 150 words for patients and the public, in everyday words without abbreviations.</li>
                  </ul>
                  <p><strong>Visual abstract.</strong> On publication we build a visual abstract from your Key Points, study design, population and up to three results you report. It uses only your words and numbers, and you approve it at the proof stage.</p>
                  <p><strong>Abstract in another language (optional).</strong> You may add your abstract in the language of the place where the research was done or of your readers. Tell us honestly how it was translated: by a fluent person, by machine and then checked, or by machine alone. It is published with that label beside the English abstract, which remains the version of record.</p>
                  <p><strong>Authorship equity statement.</strong> When the authors are based in more than one country, describe how researchers from the country where the study took place were involved in its design, leadership, data and authorship. The statement is published with the article.</p>
                  <p>Original research may also include an optional <strong>Research in context</strong> panel: evidence before this study, the added value of this study, and the implications of all the available evidence.</p>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="references" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                References (Vancouver Style)
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <p>References must follow the <strong>Vancouver style</strong> (ICMJE recommendations).</p>
                  
                  <h4 className="text-foreground font-semibold text-sm">In-text Citations</h4>
                  <p>Use superscript Arabic numerals in the order of appearance. Example: "...as reported previously.<sup>1,3–5</sup>"</p>
                  <p>Preferred format: Author et al. (Year)[Reference number] — e.g., "Smith et al. (2023)[4] reported..."</p>

                  <h4 className="text-foreground font-semibold text-sm">Reference List Examples</h4>
                  <p><strong>Journal article:</strong></p>
                  <p className="bg-muted/50 p-2 rounded text-xs font-mono">
                    Sharma A, Patel B, Kumar C. Title of article. J Med Sci. 2024;15(2):123-130. doi:10.1234/jms.2024.001
                  </p>
                  <p><strong>Book:</strong></p>
                  <p className="bg-muted/50 p-2 rounded text-xs font-mono">
                    Park K. Park's Textbook of Preventive and Social Medicine. 26th ed. Jabalpur: Bhanot Publishers; 2021.
                  </p>
                  <p><strong>Web source:</strong></p>
                  <p className="bg-muted/50 p-2 rounded text-xs font-mono">
                    World Health Organization. Global Health Estimates. Available from: https://www.who.int/data. Accessed March 15, 2026.
                  </p>

                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3 mt-3">
                    <p className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
                      <span>All references must be verifiable and authentic. The editorial team performs reference validation. Fabricated references will lead to manuscript rejection.</span>
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="figures" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Tables, Figures & Supplementary Material
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <h4 className="text-foreground font-semibold text-sm">Tables</h4>
                  <ul>
                    <li>Submit as editable Word tables (not images)</li>
                    <li>Number consecutively (Table 1, Table 2, etc.)</li>
                    <li>Each table should have a brief, descriptive title</li>
                    <li>Use footnotes for abbreviations and symbols</li>
                  </ul>
                  <h4 className="text-foreground font-semibold text-sm">Figures</h4>
                  <ul>
                    <li>Minimum resolution: 300 dpi</li>
                    <li>Accepted formats: TIFF, JPEG, PNG, EPS</li>
                    <li>Number consecutively (Figure 1, Figure 2, etc.)</li>
                    <li>Include figure legends on a separate page</li>
                    <li>Patient photographs must have written consent and eyes masked</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="ethics-req" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Ethical Requirements
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <ul>
                    <li><strong>Ethics approval:</strong> Studies involving human subjects must have Institutional Ethics Committee (IEC) approval. Mention the approval number in the Methods section.</li>
                    <li><strong>Informed consent:</strong> Written informed consent from participants (or waiver from IEC) is mandatory.</li>
                    <li><strong>Animal studies:</strong> Must comply with CPCSEA/institutional animal ethics guidelines.</li>
                    <li><strong>Clinical trials:</strong> Must be registered with CTRI or equivalent registry. Provide registration number.</li>
                    <li><strong>Plagiarism:</strong> All manuscripts are screened using plagiarism detection software. Similarity index must be below 15% (excluding references and methodology).</li>
                    <li><strong>Conflicts of interest:</strong> All authors must declare any financial or personal conflicts of interest.</li>
                    <li><strong>Reporting guidelines:</strong> Follow STROBE (observational), CONSORT (RCTs), PRISMA (systematic reviews), CARE (case reports), STARD (diagnostic accuracy) as applicable.</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="submission-process" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Submission Process
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <ol>
                    <li>Prepare your manuscript following the guidelines above</li>
                    <li>Complete the online submission form on our website</li>
                    <li>Upload your manuscript file (Word format) and any supplementary files</li>
                    <li>Receive acknowledgment email with Manuscript ID within 48 hours</li>
                    <li>Manuscript undergoes initial editorial screening</li>
                    <li>Double-blind peer review (2–4 weeks)</li>
                    <li>Editorial decision communicated via email</li>
                    <li>Revisions submitted (if applicable) within the stipulated time</li>
                    <li>Final acceptance, copyediting, and publication</li>
                  </ol>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="fees" className="border rounded-lg px-4">
              <AccordionTrigger className="text-base font-semibold py-4">
                Publication Fees
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                  <p>Project Medicine charges an Article Processing Charge (APC), payable only after acceptance, to cover peer review management, copyediting, typesetting, DOI registration and hosting. Full details are on the <Link href="/fees" className="text-primary underline">Fees & waivers</Link> page.</p>
                  <table className="text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 pr-4 font-semibold">Category</th>
                        <th className="text-left py-2 font-semibold">Fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Standard APC</td>
                        <td className="py-2">US$1,000</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2 pr-4">Partner medical colleges</td>
                        <td className="py-2">US$200 flat</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-4">Fee Waiver</td>
                        <td className="py-2">On request, guided by World Bank country income classification</td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="text-xs">Fees are charged only after acceptance, never at submission. No submission fee is charged.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* CTA */}
          <div className="text-center pt-6">
            <Link href="/submit">
              <Button size="lg" className="gap-2">
                <Send className="h-4 w-4" /> Submit Your Manuscript
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
