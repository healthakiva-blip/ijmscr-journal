import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import Layout from "@/components/Layout";
import { KeyPointsBox, ResearchInContext, PlainSummary, AbstractSection, VisualAbstract } from "@/components/article/Summaries";
import ArticleCard, { TypePill, fmtDate } from "@/components/ArticleCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ARTICLES, useArticlePage } from "@/lib/content";
import { useMetrics, recordMetric } from "@/lib/metrics";
import { JOURNAL } from "@shared/journal";
import {
  type ArticlePage, citeAPA, citeBibtex, citeRIS, citeVancouver, doiUrl, fullName, pdfPath,
  articleUrl, publishedYear, affName, referenceLinks,
} from "@shared/articles";
import {
  Download, Quote, Share2, Copy, Check, Mail, Linkedin, MessageCircle, Twitter, FileQuestion, ArrowLeft, AlertTriangle, Printer, Eye, Info, Paperclip, History, ExternalLink,
} from "lucide-react";

function OrcidIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="text-muted-foreground">
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <text x="12" y="16.3" textAnchor="middle" fill="hsl(var(--background))" fontSize="9.5" fontFamily="Arial" fontWeight="bold">iD</text>
    </svg>
  );
}

function CopyBlock({ label, text, mono }: { label: string; text: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="pm-eyebrow text-muted-foreground">{label}</span>
        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1"
          onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}>
          {copied ? <><Check className="h-3 w-3 text-foreground" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
        </Button>
      </div>
      <pre className={`text-xs p-3 rounded-lg bg-muted/60 border whitespace-pre-wrap break-words leading-relaxed ${mono ? "pm-mono" : "font-sans"}`}>{text}</pre>
    </div>
  );
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function CiteDialog({ article, open, onOpenChange }: { article: ArticlePage; open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="font-serif">Cite this article</DialogTitle></DialogHeader>
        <div className="space-y-5">
          <CopyBlock label="Vancouver (ICMJE)" text={citeVancouver(article)} />
          <CopyBlock label="APA 7" text={citeAPA(article)} />
          <CopyBlock label="BibTeX" text={citeBibtex(article)} mono />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => download(`${article.slug}.ris`, citeRIS(article), "application/x-research-info-systems")}>Download .ris</Button>
            <Button variant="outline" size="sm" onClick={() => download(`${article.slug}.bib`, citeBibtex(article), "application/x-bibtex")}>Download .bib</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ShareRow({ article }: { article: ArticlePage }) {
  const url = articleUrl(article);
  const text = `${article.title} — ${JOURNAL.shortName}`;
  const [copied, setCopied] = useState(false);
  const links = [
    { label: "X", Icon: Twitter, href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { label: "LinkedIn", Icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "WhatsApp", Icon: MessageCircle, href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text} ${url}`)}` },
    { label: "Email", Icon: Mail, href: `mailto:?subject=${encodeURIComponent(article.title)}&body=${encodeURIComponent(`${text}\n${url}`)}` },
  ];
  return (
    <div className="flex items-center gap-1">
      {links.map(({ label, Icon, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${label}`}
          className="h-9 w-9 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
          <Icon className="h-4 w-4" />
        </a>
      ))}
      <button aria-label="Copy link to this article" onClick={() => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
        className="h-9 w-9 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
        {copied ? <Check className="h-4 w-4 text-foreground" /> : <Share2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

/** Altmetric and Dimensions badges — only when a DOI exists; scripts load after the page is interactive */
function AttentionBadges({ doi }: { doi: string }) {
  useEffect(() => {
    const add = (src: string) => {
      if (document.querySelector(`script[src="${src}"]`)) return (window as any)._altmetric_embed_init?.();
      const s = document.createElement("script");
      s.src = src; s.async = true; document.body.appendChild(s);
    };
    add("https://d1bxh8uas1mnw7.cloudfront.net/assets/embed.js");
    add("https://badge.dimensions.ai/badge.js");
  }, [doi]);
  return (
    <div className="flex items-center gap-4">
      <div className="altmetric-embed" data-badge-type="donut" data-badge-popover="left" data-doi={doi} data-hide-no-mentions="true" />
      <span className="__dimensions_badge_embed__" data-doi={doi} data-style="small_circle" data-hide-zero-citations="true" />
    </div>
  );
}

function NotFound() {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <FileQuestion className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-semibold mb-2">Article not found</h1>
        <p className="text-muted-foreground mb-6">This link may be mistyped, or the article may not be published yet.</p>
        <Button asChild><Link href="/articles">Browse articles</Link></Button>
      </div>
    </Layout>
  );
}

function Loading() {
  return (
    <Layout>
      <div className="h-64 border-b bg-card" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-4 animate-pulse" aria-busy="true" aria-label="Loading article">
        {[80, 95, 70, 90, 60].map((w, i) => <div key={i} className="h-4 rounded bg-muted" style={{ width: `${w}%` }} />)}
      </div>
    </Layout>
  );
}

const NOTICE_LABEL = { correction: "Correction", expression_of_concern: "Expression of concern", retraction: "Retraction", update: "Update" } as const;

export default function ArticleView() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { article, status } = useArticlePage(slug);
  if (status === "missing") return <NotFound />;
  if (!article) return <Loading />;
  return <ArticleBody article={article} />;
}

function ArticleBody({ article }: { article: ArticlePage }) {
  const [citeOpen, setCiteOpen] = useState(false);
  const [zoom, setZoom] = useState<{ src: string; caption: string } | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const metrics = useMetrics(article.slug);
  const [activeId, setActiveId] = useState("abstract");

  // Highlight the section being read in the contents panel
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = ["abstract", ...article.sections.map((x) => x.id), "supplementary", "declarations", "references", "history"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top);
      if (vis[0]) setActiveId(vis[0].target.id);
    }, { rootMargin: "-80px 0px -70% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [article]);

  useEffect(() => {
    document.title = `${article.title} | ${JOURNAL.shortName}`;
    recordMetric(article.slug, "view");
  }, [article.slug]);

  // Citation hover text + click-to-zoom figures inside the full text
  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLAnchorElement>("a.pm-cite").forEach((a) => {
      const nums = (a.dataset.refs ?? "").split(",").map(Number);
      a.title = nums.map((n) => `[${n}] ${article.references?.[n - 1] ?? ""}`).join("\n");
    });
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest("figure img") as HTMLImageElement | null;
      if (!img) return;
      const cap = img.closest("figure")?.querySelector("figcaption")?.textContent ?? img.alt;
      setZoom({ src: img.src, caption: cap });
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [article]);

  const related = useMemo(() => {
    const kw = new Set(article.keywords.map((k) => k.toLowerCase()));
    return ARTICLES.filter((a) => a.slug !== article.slug)
      .map((a) => ({ a, score: (a.specialty === article.specialty ? 2 : 0) + a.keywords.filter((k) => kw.has(k.toLowerCase())).length }))
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, 3)
      .map((x) => x.a);
  }, [article]);

  const issue = article.issue ? `, Issue ${article.issue}` : "";
  const corresponding = article.authors.filter((a) => a.corresponding && a.email);
  const hasDeclarations = article.equityStatement || article.ethicsStatement || article.trialRegistration || article.dataAvailability || article.funding || article.conflictsOfInterest || article.authors.some((a) => a.roles?.length);
  const toc: Array<[string, string]> = [
    ["abstract", "Abstract"],
    ...article.sections.map((s) => [s.id, s.title] as [string, string]),
    ...(article.supplementary?.length ? [["supplementary", "Supplementary material"] as [string, string]] : []),
    ...(hasDeclarations ? [["declarations", "Declarations"] as [string, string]] : []),
    ...(article.references?.length ? [["references", "References"] as [string, string]] : []),
    ["history", "Article history"],
  ];

  return (
    <Layout>
      <CiteDialog article={article} open={citeOpen} onOpenChange={setCiteOpen} />
      <Dialog open={!!zoom} onOpenChange={(v) => !v && setZoom(null)}>
        <DialogContent className="max-w-5xl">
          <DialogHeader><DialogTitle className="sr-only">Figure</DialogTitle></DialogHeader>
          {zoom && <figure><img src={zoom.src} alt={zoom.caption} className="w-full h-auto rounded" /><figcaption className="text-sm text-muted-foreground mt-3">{zoom.caption}</figcaption></figure>}
        </DialogContent>
      </Dialog>

      <section className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10">
          <Link href="/articles" className="group text-meta text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 py-1 mb-5">
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-fast group-hover:-translate-x-0.5" aria-hidden="true" /> All articles
          </Link>
          <div className="flex items-center gap-x-2 gap-y-1 mb-4 flex-wrap text-sm text-muted-foreground">
            <TypePill type={article.articleType} />
            <span aria-hidden="true">·</span>
            <span>{article.specialty}</span>
            {article.bodyHtml && <><span aria-hidden="true">·</span><span>Full text</span></>}
          </div>
          <h1 className="font-serif text-3xl sm:text-[2.6rem] font-semibold leading-[1.15] text-foreground max-w-4xl" data-testid="title-article-view">
            {article.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-ui" data-testid="authors-list-view">
            {article.authors.map((au, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                <span className="font-medium">{fullName(au)}</span>
                <sup className="text-muted-foreground text-xs">{au.affiliations.join(",")}</sup>
                {au.corresponding && (
                  <a href="#correspondence" className="inline-grid place-items-center h-6 w-6 -m-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted" title="Corresponding author">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">Corresponding author</span>
                  </a>
                )}
                {au.orcid && (
                  <a href={`https://orcid.org/${au.orcid}`} target="_blank" rel="noopener noreferrer" title={`ORCID ${au.orcid}`}
                    className="inline-grid place-items-center h-6 w-6 -m-1 rounded-full hover:bg-muted">
                    <OrcidIcon /><span className="sr-only">ORCID iD of {fullName(au)} (opens in a new tab)</span>
                  </a>
                )}
              </span>
            ))}
          </div>
          <ol className="mt-3 space-y-0.5 text-sm text-muted-foreground">
            {article.affiliations.map((aff, i) => <li key={i}><sup>{i + 1}</sup> {affName(aff)}</li>)}
          </ol>
          <div className="pm-mono text-meta text-muted-foreground mt-6 pt-4 border-t flex flex-wrap gap-x-5 gap-y-1.5">
            <span>{JOURNAL.abbreviation}. {publishedYear(article)};{article.volume}{article.issue ? `(${article.issue})` : ""}:{article.elocator}</span>
            {article.doi && <a href={doiUrl(article)} className="pm-link">doi:{article.doi}</a>}
            <span>Published {fmtDate(article.dates.published)}</span>
          </div>
        </div>
      </section>

      {(article.status === "retracted" || article.notices?.length) && (
        <div className="border-b border-l-4 border-l-foreground bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-2 text-sm">
            {article.status === "retracted" && (
              <p className="flex gap-2"><AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" /><span><strong>This article has been retracted.</strong> {article.retractionNote}</span></p>
            )}
            {article.notices?.map((n, i) => (
              <p key={i} className="flex gap-2"><Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>{NOTICE_LABEL[n.type]} ({fmtDate(n.date)}):</strong> {n.text}{n.doi && <> <a className="pm-link" href={`https://doi.org/${n.doi}`}>doi:{n.doi}</a></>}</span></p>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[minmax(0,1fr)_280px] gap-12 xl:gap-16">
        <article className="min-w-0 space-y-12">
          <KeyPointsBox article={article} />

          {article.graphicalAbstract ? (
            <figure>
              <img src={`/articles/${article.slug}/${article.graphicalAbstract}`} alt={`Graphical abstract: ${article.title}`} className="w-full h-auto rounded-xl border" loading="lazy" decoding="async" />
              <figcaption className="pm-eyebrow text-muted-foreground mt-2">Graphical abstract</figcaption>
            </figure>
          ) : <VisualAbstract article={article} />}

          <PlainSummary article={article} />

          <AbstractSection article={article} />

          <ResearchInContext article={article} />

          {article.bodyHtml && (
            <div ref={bodyRef} className="pm-fulltext" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
          )}

          {article.supplementary?.length ? (
            <section id="supplementary" className="scroll-mt-24">
              <h2 className="font-serif text-2xl font-semibold mb-4">Supplementary material</h2>
              <ul className="space-y-2">
                {article.supplementary.map((s) => (
                  <li key={s.file}>
                    <a className="inline-flex items-center gap-2 text-ui pm-link" href={`/articles/${article.slug}/supplementary/${s.file}`}>
                      <Paperclip className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> {s.title} <span className="pm-mono text-xs text-muted-foreground">({s.file})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasDeclarations && (
            <section id="declarations" className="scroll-mt-24">
              <h2 className="font-serif text-2xl font-semibold mb-5">Declarations</h2>
              <dl className="space-y-4 text-ui">
                {([
                  ["Ethics approval and consent", article.ethicsStatement],
                  ["Trial registration", article.trialRegistration],
                  ["Data availability", article.dataAvailability],
                  ["Funding", article.funding],
                  ["Competing interests", article.conflictsOfInterest],
                  ["Authorship equity statement", article.equityStatement],
                ] as const).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}><dt className="pm-eyebrow text-muted-foreground mb-1">{k}</dt><dd>{v}</dd></div>
                ))}
                {article.authors.some((a) => a.roles?.length) && (
                  <div><dt className="pm-eyebrow text-muted-foreground mb-1">Author contributions (CRediT)</dt>
                    <dd><ul className="space-y-1">{article.authors.filter((a) => a.roles?.length).map((a) => <li key={fullName(a)}><strong>{fullName(a)}:</strong> {a.roles!.join(", ")}</li>)}</ul></dd></div>
                )}
              </dl>
            </section>
          )}

          {article.references && article.references.length > 0 && (
            <section id="references" className="scroll-mt-24">
              <h2 className="font-serif text-2xl font-semibold mb-5">References</h2>
              <ol className="space-y-3 text-ui text-foreground/85">
                {article.references.map((r, i) => {
                  const l = referenceLinks(r);
                  return (
                    <li key={i} id={`ref-${i + 1}`} className="flex gap-3 scroll-mt-24 rounded -mx-2 px-2 py-1 transition-colors duration-med target:bg-muted">
                      <span className="pm-mono text-meta text-muted-foreground w-6 shrink-0 text-right pt-0.5">{i + 1}.</span>
                      <span className="pm-break min-w-0">
                        {r}
                        <span className="block mt-1 text-meta text-muted-foreground">
                          {[
                            l.doi ? ["DOI", `https://doi.org/${l.doi}`] : null,
                            ["PubMed", l.pubmed],
                            ["Google Scholar", l.scholar],
                          ].filter((x): x is string[] => !!x).map(([label, href], j) => (
                            <span key={label}>
                              {j > 0 && <span aria-hidden="true"> · </span>}
                              <a href={href} target="_blank" rel="noopener noreferrer" className="pm-link hover:text-foreground">
                                {label}
                                <span className="sr-only"> for reference {i + 1} (opens in a new tab)</span>
                              </a>
                            </span>
                          ))}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          <section id="history" className="scroll-mt-24">
            <h2 className="font-serif text-2xl font-semibold mb-5 flex items-center gap-2"><History className="h-5 w-5 text-muted-foreground" aria-hidden="true" /> Article history</h2>
            <ol className="relative border-l ml-2 space-y-4">
              {[
                ["Received", article.dates.received], ["Accepted", article.dates.accepted], ["Published", article.dates.published],
                ...(article.notices ?? []).map((n) => [NOTICE_LABEL[n.type], n.date]),
              ].map(([k, d], i) => (
                <li key={i} className="pl-5 relative">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-foreground" />
                  <span className="text-sm font-medium">{k}</span> <span className="pm-mono text-xs text-muted-foreground ml-2">{fmtDate(d)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-t pt-4 text-meta text-muted-foreground">
            © {publishedYear(article)} The Authors. This is an open-access article distributed under the{" "}
            <a href={JOURNAL.license.url} className="pm-link">{JOURNAL.license.name}</a> licence, which permits
            unrestricted use, distribution and reproduction in any medium, provided the original work is properly cited.
          </section>

          {related.length > 0 && (
            <section className="pm-no-print">
              <h2 className="font-serif text-xl font-semibold mb-4">Related articles</h2>
              <div className="grid md:grid-cols-3 gap-4">{related.map((a) => <ArticleCard key={a.slug} article={a} compact />)}</div>
            </section>
          )}
        </article>

        <aside className="space-y-4 pm-no-print lg:h-full">
          {article.hasPdf !== false && (
            <Button variant="outline" className="w-full gap-2" asChild data-testid="button-download-pdf-view">
              <a href={pdfPath(article)} onClick={() => recordMetric(article.slug, "download")}><Download className="h-4 w-4" /> Download PDF</a>
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="gap-1.5" onClick={() => setCiteOpen(true)} data-testid="button-cite-view"><Quote className="h-4 w-4" /> Cite</Button>
            <Button variant="outline" className="gap-1.5" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="pm-eyebrow text-muted-foreground mb-3">Metrics</div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div><div className="font-serif text-xl font-semibold">{metrics ? metrics.views.toLocaleString() : "—"}</div><div className="text-xs text-muted-foreground flex items-center justify-center gap-1"><Eye className="h-3 w-3" aria-hidden="true" /> Views</div></div>
              <div><div className="font-serif text-xl font-semibold">{metrics ? metrics.downloads.toLocaleString() : "—"}</div><div className="text-xs text-muted-foreground flex items-center justify-center gap-1"><Download className="h-3 w-3" aria-hidden="true" /> Downloads</div></div>
            </div>
            {article.doi && <div className="mt-4 pt-4 border-t"><AttentionBadges doi={article.doi} /></div>}
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="pm-eyebrow text-muted-foreground mb-2">Share</div>
            <ShareRow article={article} />
          </div>


          <dl className="border-y pm-ruled text-ui" data-testid="card-article-details">
            {[
              ["Volume", `${article.volume}${issue}`],
              ["Article number", article.elocator],
              ["Received", fmtDate(article.dates.received)],
              ["Accepted", fmtDate(article.dates.accepted)],
              ["Published", fmtDate(article.dates.published)],
              ["Licence", JOURNAL.license.name],
              ...(article.figureCount ? [["Figures", String(article.figureCount)]] : []),
              ...(article.tableCount ? [["Tables", String(article.tableCount)]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-meta text-muted-foreground">{k}</dt><dd className="pm-mono text-meta text-right">{v}</dd></div>
            ))}
            {article.doi && (
              <div className="py-2"><dt className="text-meta text-muted-foreground mb-1">DOI</dt>
                <dd><a href={doiUrl(article)} className="pm-mono text-meta pm-link break-all inline-flex items-center gap-1">{article.doi} <ExternalLink className="h-3 w-3" aria-hidden="true" /></a></dd></div>
            )}
          </dl>

          {corresponding.length > 0 && (
            <div id="correspondence" className="rounded-lg border bg-card p-4 text-ui scroll-mt-24 target:ring-2 target:ring-foreground/20">
              <div className="pm-eyebrow text-muted-foreground mb-2">Correspondence</div>
              {corresponding.map((au) => (
                <div key={au.email}>{fullName(au)}<br /><a href={`mailto:${au.email}`} className="pm-link text-meta break-all">{au.email}</a></div>
              ))}
            </div>
          )}
          <nav className="hidden lg:block lg:sticky lg:top-24 border-t pt-4" aria-label="On this page">
            <div className="pm-eyebrow text-muted-foreground mb-2">On this page</div>
            <ul className="pm-toc space-y-0.5 text-ui border-l">
              {toc.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={activeId === id ? "location" : undefined}
                    className={`block -ml-px border-l-2 pl-3 py-1 line-clamp-1 transition-colors ${activeId === id ? "border-foreground text-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </Layout>
  );
}
