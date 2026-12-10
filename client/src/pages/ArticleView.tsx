import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import Layout from "@/components/Layout";
import { TypePill, fmtDate } from "@/components/ArticleCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { findArticle } from "@/lib/content";
import { JOURNAL } from "@shared/journal";
import {
  type Article, citeAPA, citeBibtex, citeRIS, citeVancouver, doiUrl, fullName, pdfPath,
  articleUrl, splitAbstract, publishedYear,
} from "@shared/articles";
import {
  Download, Quote, Share2, Copy, Check, Mail, Linkedin, MessageCircle, Twitter,
  FileQuestion, ArrowLeft, AlertTriangle, Printer,
} from "lucide-react";

function OrcidIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="ORCID iD">
      <circle cx="12" cy="12" r="12" fill="#A6CE39" />
      <text x="12" y="16.3" textAnchor="middle" fill="white" fontSize="9.5" fontFamily="Arial" fontWeight="bold">iD</text>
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
          {copied ? <><Check className="h-3 w-3 text-emerald-500" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
        </Button>
      </div>
      <pre className={`text-xs p-3 rounded-lg bg-muted/60 border whitespace-pre-wrap break-words leading-relaxed ${mono ? "pm-mono text-[11px]" : "font-sans"}`}>{text}</pre>
    </div>
  );
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function CiteDialog({ article, open, onOpenChange }: { article: Article; open: boolean; onOpenChange: (v: boolean) => void }) {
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

function ShareRow({ article }: { article: Article }) {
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
          className="h-8 w-8 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
          <Icon className="h-4 w-4" />
        </a>
      ))}
      <button aria-label="Copy link" onClick={() => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
        className="h-8 w-8 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
        {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

function NotFound() {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <FileQuestion className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">Article not found</h1>
        <p className="text-muted-foreground mb-6">This link may be mistyped, or the article may not be published yet.</p>
        <Link href="/articles"><Button>Browse articles</Button></Link>
      </div>
    </Layout>
  );
}

const SECTION = "scroll-mt-24";

export default function ArticleView() {
  const { slug } = useParams<{ slug: string }>();
  const article = findArticle(slug ?? "");
  const [citeOpen, setCiteOpen] = useState(false);

  useEffect(() => {
    if (article) document.title = `${article.title} | ${JOURNAL.shortName}`;
  }, [article]);

  if (!article) return <NotFound />;

  const issue = article.issue ? `, Issue ${article.issue}` : "";
  const corresponding = article.authors.filter((a) => a.corresponding && a.email);
  const toc = [
    ["abstract", "Abstract"],
    ...(article.funding || article.conflictsOfInterest || article.ethicsStatement ? [["declarations", "Declarations"]] : []),
    ...(article.references?.length ? [["references", "References"]] : []),
  ];

  return (
    <Layout>
      <CiteDialog article={article} open={citeOpen} onOpenChange={setCiteOpen} />

      <section className="pm-ink text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <Link href="/articles" className="pm-mono text-xs text-white/50 hover:text-white inline-flex items-center gap-1.5 mb-6">
            <ArrowLeft className="h-3.5 w-3.5" /> articles / {article.slug}
          </Link>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <TypePill type={article.articleType} />
            <span className="pm-mono text-xs text-white/50">{article.specialty}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-white max-w-4xl" data-testid="title-article-view">
            {article.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm" data-testid="authors-list-view">
            {article.authors.map((au, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                <span className="text-white">{fullName(au)}</span>
                <sup className="text-white/50 text-[10px]">{au.affiliations.join(",")}</sup>
                {au.corresponding && <span className="text-cyan-300 text-xs" title="Corresponding author">✉</span>}
                {au.orcid && (
                  <a href={`https://orcid.org/${au.orcid}`} target="_blank" rel="noopener noreferrer" title={`ORCID ${au.orcid}`}><OrcidIcon /></a>
                )}
              </span>
            ))}
          </div>
          <ol className="mt-3 space-y-0.5 text-xs text-white/50">
            {article.affiliations.map((aff, i) => <li key={i}><sup>{i + 1}</sup> {aff}</li>)}
          </ol>
          <div className="pm-mono text-xs text-white/60 mt-6 flex flex-wrap gap-x-5 gap-y-1.5">
            <span>{JOURNAL.abbreviation}. {publishedYear(article)};{article.volume}{article.issue ? `(${article.issue})` : ""}:{article.elocator}</span>
            {article.doi && <a href={doiUrl(article)} className="text-cyan-300 hover:underline">doi:{article.doi}</a>}
            <span>Published {fmtDate(article.dates.published)}</span>
          </div>
        </div>
      </section>

      {article.status === "retracted" && (
        <div className="bg-destructive/10 border-b border-destructive/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex gap-3 text-sm">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
            <div><strong>This article has been retracted.</strong> {article.retractionNote}</div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[1fr_300px] gap-12">
        <article className="min-w-0 space-y-12">
          <section id="abstract" className={SECTION}>
            <h2 className="font-serif text-2xl font-bold mb-5">Abstract</h2>
            <div className="space-y-4 text-[15px] leading-relaxed text-foreground/90" data-testid="abstract-body">
              {splitAbstract(article.abstract).map((s, i) => (
                <p key={i}>{s.heading && <span className="font-semibold text-foreground">{s.heading}: </span>}{s.body}</p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {article.keywords.map((k) => (
                <Link key={k} href={`/articles?q=${encodeURIComponent(k)}`} className="text-xs rounded-full border px-3 py-1 hover:border-primary hover:text-primary">{k}</Link>
              ))}
            </div>
          </section>

          {(article.funding || article.conflictsOfInterest || article.ethicsStatement) && (
            <section id="declarations" className={SECTION}>
              <h2 className="font-serif text-2xl font-bold mb-5">Declarations</h2>
              <dl className="space-y-4 text-sm">
                {article.ethicsStatement && <div><dt className="pm-eyebrow text-muted-foreground mb-1">Ethics</dt><dd>{article.ethicsStatement}</dd></div>}
                {article.funding && <div><dt className="pm-eyebrow text-muted-foreground mb-1">Funding</dt><dd>{article.funding}</dd></div>}
                {article.conflictsOfInterest && <div><dt className="pm-eyebrow text-muted-foreground mb-1">Competing interests</dt><dd>{article.conflictsOfInterest}</dd></div>}
              </dl>
            </section>
          )}

          {article.references && article.references.length > 0 && (
            <section id="references" className={SECTION}>
              <h2 className="font-serif text-2xl font-bold mb-5">References</h2>
              <ol className="space-y-2.5 text-sm text-foreground/85 list-decimal pl-6 marker:text-muted-foreground marker:pm-mono">
                {article.references.map((r, i) => <li key={i} className="pl-1">{r}</li>)}
              </ol>
            </section>
          )}

          <section className="rounded-xl border p-5 text-sm text-muted-foreground">
            © {publishedYear(article)} The Authors. This is an open-access article distributed under the{" "}
            <a href={JOURNAL.license.url} className="text-primary hover:underline">{JOURNAL.license.name}</a> licence, which permits
            unrestricted use, distribution and reproduction in any medium, provided the original work is properly cited.
          </section>
        </article>

        <aside className="lg:sticky lg:top-24 self-start space-y-4 pm-no-print">
          {article.hasPdf !== false && (
            <Button className="w-full gap-2" asChild data-testid="button-download-pdf-view">
              <a href={pdfPath(article)}><Download className="h-4 w-4" /> Download PDF</a>
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="gap-1.5" onClick={() => setCiteOpen(true)} data-testid="button-cite-view"><Quote className="h-4 w-4" /> Cite</Button>
            <Button variant="outline" className="gap-1.5" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
          </div>
          <div className="rounded-xl border p-4">
            <div className="pm-eyebrow text-muted-foreground mb-2">Share</div>
            <ShareRow article={article} />
          </div>

          <nav className="rounded-xl border p-4 hidden lg:block">
            <div className="pm-eyebrow text-muted-foreground mb-2">On this page</div>
            <ul className="space-y-1 text-sm">
              {toc.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-muted-foreground hover:text-primary">{label}</a></li>)}
            </ul>
          </nav>

          <dl className="rounded-xl border p-4 text-sm space-y-2.5" data-testid="card-article-details">
            {[
              ["Volume", `${article.volume}${issue}`],
              ["Article number", article.elocator],
              ["Received", fmtDate(article.dates.received)],
              ["Accepted", fmtDate(article.dates.accepted)],
              ["Published", fmtDate(article.dates.published)],
              ["Licence", JOURNAL.license.name],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3"><dt className="text-muted-foreground">{k}</dt><dd className="pm-mono text-xs text-right">{v}</dd></div>
            ))}
            {article.doi && (
              <div className="pt-2 border-t"><dt className="text-muted-foreground mb-1">DOI</dt>
                <dd><a href={doiUrl(article)} className="pm-mono text-xs text-primary hover:underline break-all">{article.doi}</a></dd></div>
            )}
          </dl>

          {corresponding.length > 0 && (
            <div className="rounded-xl border p-4 text-sm">
              <div className="pm-eyebrow text-muted-foreground mb-2">Correspondence</div>
              {corresponding.map((au) => (
                <div key={au.email}>{fullName(au)}<br /><a href={`mailto:${au.email}`} className="text-primary text-xs break-all">{au.email}</a></div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </Layout>
  );
}
