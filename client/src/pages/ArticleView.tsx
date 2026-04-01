import { useEffect, useState } from "react";
import { useParams } from "wouter";
import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Download, Quote, Share2, Printer, Copy, Check,
  Twitter, Linkedin, Facebook, Mail, MessageCircle,
  Calendar, ExternalLink, BookOpen, BarChart2, Users, Info
} from "lucide-react";
import { Link } from "wouter";

// ─── Types ────────────────────────────────────────────────────────────────────
interface AuthorDetail {
  name: string;
  degree?: string;
  department?: string;
  institution?: string;
  city?: string;
  country?: string;
  email?: string;
  orcid?: string;
  linkedin?: string;
  isCorresponding?: boolean;
}

interface EnrichedArticle {
  id: number;
  manuscriptId: string;
  title: string;
  authors: string;
  correspondingAuthor: string;
  correspondingEmail: string;
  affiliation: string;
  articleType: string;
  specialty: string;
  abstract: string;
  keywords: string;
  volume: number;
  issue: number;
  year: number;
  pages: string;
  doi: string;
  pdfLink: string;
  publishedAt: string;
  citations: number;
  downloads: number;
  receivedDate: string;
  acceptedDate: string;
  authorsDetailed: AuthorDetail[];
}

// ─── Enriched sample data ─────────────────────────────────────────────────────
const enrichedArticles: EnrichedArticle[] = [
  {
    id: 1,
    manuscriptId: "IJMSCR-2026-001",
    title: "Prevalence of Hypertension Among Medical Students: A Cross-Sectional Study in a Tertiary Care Hospital",
    authors: "Kumar A, Sharma P, Reddy AK",
    correspondingAuthor: "Dr. Amit Kumar",
    correspondingEmail: "amit@abcmc.edu.in",
    affiliation: "Department of Community Medicine, ABC Medical College, Jaipur",
    articleType: "original_research",
    specialty: "Community Medicine",
    abstract: "Background: Hypertension is a growing public health concern among young adults. This study aimed to assess the prevalence of hypertension among medical students.\n\nMethods: A cross-sectional study was conducted among 450 medical students using standardized blood pressure measurement protocols. The study was conducted between January 2026 and March 2026 at a tertiary care hospital. Participants were categorized based on JNC-8 guidelines.\n\nResults: The overall prevalence of hypertension was 12.4% (95% CI: 9.5–15.8). Male students had significantly higher prevalence (16.2%) compared to females (8.7%). Pre-hypertension was noted in 24.6% of participants. Obesity and family history were significant risk factors (p < 0.05).\n\nConclusion: Hypertension is prevalent among medical students, warranting targeted screening programs and lifestyle interventions. Early identification and management could prevent long-term cardiovascular complications.",
    keywords: "Hypertension, Medical Students, Prevalence, Cross-sectional Study",
    volume: 1,
    issue: 1,
    year: 2026,
    pages: "1-8",
    doi: "10.xxxxx/ijmscr.2026.001",
    pdfLink: "",
    publishedAt: "2026-06-01",
    citations: 0,
    downloads: 14,
    receivedDate: "2026-03-15",
    acceptedDate: "2026-05-10",
    authorsDetailed: [
      {
        name: "Amit Kumar",
        degree: "MD",
        department: "Community Medicine",
        institution: "ABC Medical College",
        city: "Jaipur",
        country: "India",
        email: "amit@abcmc.edu.in",
        orcid: "0000-0001-2345-6789",
        isCorresponding: true,
      },
      {
        name: "Priya Sharma",
        degree: "MBBS, MPH",
        department: "Public Health",
        institution: "XYZ University",
        city: "Delhi",
        country: "India",
        orcid: "0000-0002-3456-7890",
      },
      {
        name: "Akhileshwar Reddy",
        degree: "MD",
        department: "Community Medicine",
        institution: "IJMSCR Editorial Office",
        city: "Jaipur",
        country: "India",
        email: "support@akivahealth.com",
        orcid: "0000-0003-4567-8901",
      },
    ],
  },
  {
    id: 2,
    manuscriptId: "IJMSCR-2026-002",
    title: "A Rare Case of Bilateral Ectopic Pregnancy: Case Report and Literature Review",
    authors: "Patel M, Singh R, Gupta N",
    correspondingAuthor: "Dr. Meera Patel",
    correspondingEmail: "meera@xyzhosp.org",
    affiliation: "Department of Obstetrics & Gynecology, XYZ Hospital, Delhi",
    articleType: "case_report",
    specialty: "Obstetrics & Gynecology",
    abstract: "Introduction: Bilateral ectopic pregnancy is an extremely rare condition with an incidence of approximately 1 in 200,000 pregnancies.\n\nCase Presentation: We present a case of a 28-year-old woman who was diagnosed with bilateral tubal ectopic pregnancy following in vitro fertilization. She presented with acute abdominal pain and spotting at 6 weeks of gestation. The diagnosis was confirmed by transvaginal ultrasonography and elevated serum β-hCG levels.\n\nManagement: Bilateral salpingectomy was performed laparoscopically. The postoperative course was uneventful. Histopathology confirmed ectopic pregnancy in both fallopian tubes.\n\nConclusion: This case highlights the importance of high clinical suspicion in ART pregnancies. Routine ultrasound surveillance following IVF is crucial for early diagnosis of ectopic pregnancy.",
    keywords: "Ectopic Pregnancy, Bilateral, IVF, Case Report",
    volume: 1,
    issue: 1,
    year: 2026,
    pages: "9-13",
    doi: "10.xxxxx/ijmscr.2026.002",
    pdfLink: "",
    publishedAt: "2026-06-01",
    citations: 1,
    downloads: 27,
    receivedDate: "2026-02-20",
    acceptedDate: "2026-04-18",
    authorsDetailed: [
      {
        name: "Meera Patel",
        degree: "MS (OBG)",
        department: "Obstetrics & Gynecology",
        institution: "XYZ Hospital",
        city: "Delhi",
        country: "India",
        email: "meera@xyzhosp.org",
        orcid: "0000-0001-9876-5432",
        isCorresponding: true,
      },
      {
        name: "Rajesh Singh",
        degree: "MD",
        department: "Radiology",
        institution: "XYZ Hospital",
        city: "Delhi",
        country: "India",
      },
      {
        name: "Nisha Gupta",
        degree: "MBBS",
        department: "Obstetrics & Gynecology",
        institution: "XYZ Hospital",
        city: "Delhi",
        country: "India",
        orcid: "0000-0002-1122-3344",
      },
    ],
  },
  {
    id: 3,
    manuscriptId: "IJMSCR-2026-003",
    title: "Knowledge, Attitude and Practice of Hand Hygiene Among Healthcare Workers: A Systematic Review",
    authors: "Reddy AK, Verma S, Iyer L",
    correspondingAuthor: "Dr. Akhileshwar Reddy",
    correspondingEmail: "support@akivahealth.com",
    affiliation: "Department of Community Medicine, IJMSCR Editorial Office",
    articleType: "review_article",
    specialty: "Community Medicine",
    abstract: "Background: Hand hygiene is the most effective measure for preventing healthcare-associated infections (HAIs). Despite its proven efficacy, compliance among healthcare workers (HCWs) remains suboptimal globally.\n\nMethods: This systematic review followed PRISMA guidelines. Electronic databases including PubMed, Scopus, Cochrane, and Google Scholar were searched. A total of 42 studies published between 2015 and 2025 were included, covering diverse healthcare settings across 18 countries.\n\nResults: Overall compliance with WHO five-moment hand hygiene guidelines ranged from 22% to 78%. Knowledge scores were higher in nurses than in physicians. Attitude toward hand hygiene was generally positive, but barriers such as time constraints, skin irritation, and inadequate facilities were consistently reported.\n\nConclusion: Despite adequate knowledge, practice remains poor. Multifaceted strategies including education, feedback, and environmental cues are needed to improve hand hygiene compliance.",
    keywords: "Hand Hygiene, Healthcare Workers, KAP Study, Systematic Review, Infection Control",
    volume: 1,
    issue: 1,
    year: 2026,
    pages: "14-28",
    doi: "10.xxxxx/ijmscr.2026.003",
    pdfLink: "",
    publishedAt: "2026-06-01",
    citations: 3,
    downloads: 52,
    receivedDate: "2026-01-10",
    acceptedDate: "2026-04-05",
    authorsDetailed: [
      {
        name: "Akhileshwar Reddy",
        degree: "MD",
        department: "Community Medicine",
        institution: "IJMSCR Editorial Office",
        city: "Jaipur",
        country: "India",
        email: "support@akivahealth.com",
        orcid: "0000-0003-4567-8901",
        isCorresponding: true,
      },
      {
        name: "Sunita Verma",
        degree: "MSc (Microbiology)",
        department: "Microbiology",
        institution: "PQR Institute",
        city: "Mumbai",
        country: "India",
        orcid: "0000-0001-5566-7788",
      },
      {
        name: "Lakshmi Iyer",
        degree: "MPH",
        department: "Public Health",
        institution: "National Health Institute",
        city: "Chennai",
        country: "India",
        linkedin: "lakshmiiyer-mph",
      },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function articleTypeLabel(type: string) {
  const map: Record<string, string> = {
    original_research: "Original Research",
    case_report: "Case Report",
    review_article: "Review Article",
    short_communication: "Short Communication",
    meta_analysis: "Meta-Analysis",
    letter_to_editor: "Letter to the Editor",
  };
  return map[type] || type;
}

function articleTypeBadgeColor(type: string) {
  const map: Record<string, string> = {
    original_research: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    case_report: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    review_article: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    short_communication: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
    meta_analysis: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
    letter_to_editor: "bg-gray-100 text-gray-700 dark:bg-gray-800/40 dark:text-gray-300",
  };
  return map[type] || "bg-secondary text-secondary-foreground";
}

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}

// ─── ORCID Icon ───────────────────────────────────────────────────────────────
function OrcidIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="ORCID profile">
      <circle cx="12" cy="12" r="12" fill="#A6CE39" />
      <text x="12" y="16.5" textAnchor="middle" fill="white" fontSize="9" fontFamily="Arial, sans-serif" fontWeight="bold">iD</text>
    </svg>
  );
}

// ─── CC License Icon ──────────────────────────────────────────────────────────
function CCIcon() {
  return (
    <svg width="40" height="14" viewBox="0 0 80 28" fill="none" aria-label="CC BY 4.0">
      <rect width="28" height="28" rx="14" fill="#4A90D9" />
      <text x="14" y="19" textAnchor="middle" fill="white" fontSize="12" fontFamily="Arial" fontWeight="bold">CC</text>
      <rect x="32" width="28" height="28" rx="14" fill="#4A90D9" />
      <text x="46" y="19" textAnchor="middle" fill="white" fontSize="12" fontFamily="Arial" fontWeight="bold">BY</text>
    </svg>
  );
}

// ─── Citation builders ────────────────────────────────────────────────────────
function buildVancouver(a: EnrichedArticle): string {
  const year = new Date(a.publishedAt).getFullYear();
  return `${a.authors}. ${a.title}. Int J Med Sci Clin Res. ${year};${a.volume}(${a.issue}):${a.pages}. doi: ${a.doi}`;
}

function buildAPA(a: EnrichedArticle): string {
  const year = new Date(a.publishedAt).getFullYear();
  const firstAuthor = a.authorsDetailed[0];
  const lastName = firstAuthor.name.split(" ").pop() ?? firstAuthor.name;
  const initials = firstAuthor.name.split(" ").slice(0, -1).map((n) => n[0] + ".").join(" ");
  const authorStr =
    a.authorsDetailed.length > 1
      ? `${lastName}, ${initials}, et al.`
      : `${lastName}, ${initials}`;
  return `${authorStr} (${year}). ${a.title}. International Journal of Medical Sciences & Clinical Research, ${a.volume}(${a.issue}), ${a.pages}. https://doi.org/${a.doi}`;
}

function buildBibtex(a: EnrichedArticle): string {
  const year = new Date(a.publishedAt).getFullYear();
  const key = `${(a.authorsDetailed[0].name.split(" ").pop() ?? "Author")}${year}`;
  return `@article{${key},
  title   = {${a.title}},
  author  = {${a.authorsDetailed.map((au) => au.name).join(" and ")}},
  journal = {International Journal of Medical Sciences \\& Clinical Research},
  year    = {${year}},
  volume  = {${a.volume}},
  number  = {${a.issue}},
  pages   = {${a.pages}},
  doi     = {${a.doi}}
}`;
}

// ─── Cite Modal ───────────────────────────────────────────────────────────────
function CiteModal({ article, open, onClose }: { article: EnrichedArticle; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(null), 2200);
    });
  };

  const citations = [
    { label: "Vancouver", text: buildVancouver(article) },
    { label: "APA", text: buildAPA(article) },
    { label: "BibTeX", text: buildBibtex(article) },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl" data-testid="modal-cite-view">
        <DialogHeader>
          <DialogTitle className="font-serif text-base">Cite This Article</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 mt-2">
          {citations.map(({ label, text }) => (
            <div key={label} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs gap-1"
                  onClick={() => copyToClipboard(text, label)}
                  data-testid={`button-copy-${label.toLowerCase()}-view`}
                >
                  {copied === label ? (
                    <><Check className="h-3 w-3 text-green-500" /> Copied</>
                  ) : (
                    <><Copy className="h-3 w-3" /> Copy</>
                  )}
                </Button>
              </div>
              <pre className={`text-xs p-3 rounded-md bg-muted/50 whitespace-pre-wrap break-words leading-relaxed ${label === "BibTeX" ? "font-mono text-[11px]" : "font-sans"}`}>
                {text}
              </pre>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Share Popover ────────────────────────────────────────────────────────────
function SharePopover({ article }: { article: EnrichedArticle }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const articleUrl = `https://ijmscr.akivahealth.com/#/article/${article.manuscriptId}`;
  const doiUrl = `https://doi.org/${article.doi}`;
  const shareText = `${article.title} — Published in IJMSCR. DOI: ${doiUrl}`;

  const shareLinks = [
    {
      label: "Twitter / X",
      icon: <Twitter className="h-4 w-4" />,
      color: "text-sky-500",
      action: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(articleUrl)}`, "_blank"),
    },
    {
      label: "LinkedIn",
      icon: <Linkedin className="h-4 w-4" />,
      color: "text-blue-600",
      action: () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`, "_blank"),
    },
    {
      label: "Facebook",
      icon: <Facebook className="h-4 w-4" />,
      color: "text-blue-800 dark:text-blue-400",
      action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`, "_blank"),
    },
    {
      label: "WhatsApp",
      icon: <MessageCircle className="h-4 w-4" />,
      color: "text-green-600",
      action: () => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + articleUrl)}`, "_blank"),
    },
    {
      label: "Email",
      icon: <Mail className="h-4 w-4" />,
      color: "text-orange-500",
      action: () => {
        const subject = encodeURIComponent(`Research Article: ${article.title}`);
        const body = encodeURIComponent(
          `I thought you might be interested in this article:\n\n${article.title}\n\nAuthors: ${article.authors}\nPublished in: IJMSCR, Vol. ${article.volume}, Issue ${article.issue} (${article.year})\nDOI: ${doiUrl}\nURL: ${articleUrl}`
        );
        window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
      },
    },
  ];

  const copyLink = () => {
    navigator.clipboard.writeText(articleUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-share-view">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-3" align="end" data-testid="popover-share-view">
        <p className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Share this article</p>
        <div className="space-y-0.5">
          {shareLinks.map(({ label, icon, color, action }) => (
            <button
              key={label}
              onClick={action}
              className={`flex items-center gap-2.5 w-full px-2 py-1.5 rounded text-sm hover:bg-muted/60 transition-colors ${color}`}
              data-testid={`button-share-${label.toLowerCase().replace(/\s/g, "-")}-view`}
            >
              {icon}
              <span className="text-foreground text-xs">{label}</span>
            </button>
          ))}
          <div className="border-t my-1.5" />
          <button
            onClick={copyLink}
            className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded text-sm hover:bg-muted/60 transition-colors text-muted-foreground"
            data-testid="button-copy-link-view"
          >
            {copiedLink ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            <span className="text-foreground text-xs">{copiedLink ? "Copied!" : "Copy link"}</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── 404 page ─────────────────────────────────────────────────────────────────
function ArticleNotFound() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">Article Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The article you are looking for does not exist or may have been moved.
        </p>
        <Button asChild>
          <Link href="/archive">Browse Archive</Link>
        </Button>
      </div>
    </Layout>
  );
}

// ─── Main ArticleView ─────────────────────────────────────────────────────────
export default function ArticleView() {
  const params = useParams<{ id: string }>();
  const [citeOpen, setCiteOpen] = useState(false);

  const article = enrichedArticles.find((a) => a.manuscriptId === params.id);

  // ── Google Scholar meta tags ─────────────────────────────────────────────
  useEffect(() => {
    if (!article) return;

    const pdfUrl = article.pdfLink
      ? article.pdfLink
      : `https://ijmscr.akivahealth.com/pdf/${article.manuscriptId}.pdf`;

    const metaTags: Array<[string, string]> = [
      ["citation_title", article.title],
      ["citation_journal_title", "International Journal of Medical Sciences & Clinical Research"],
      ["citation_volume", String(article.volume)],
      ["citation_issue", String(article.issue)],
      ["citation_firstpage", article.pages.split("-")[0]],
      ["citation_lastpage", article.pages.split("-")[1] ?? article.pages.split("-")[0]],
      ["citation_publication_date", article.publishedAt.replace(/-/g, "/")],
      ["citation_doi", article.doi],
      ["citation_pdf_url", pdfUrl],
      ["citation_abstract", article.abstract.replace(/\n/g, " ")],
      ["citation_issn", "XXXX-XXXX"],
      ["citation_publisher", "Akiva Health"],
    ];

    // One citation_author per author
    article.authorsDetailed.forEach((author) => {
      metaTags.push(["citation_author", author.name]);
    });

    const elements: HTMLMetaElement[] = [];

    metaTags.forEach(([name, content]) => {
      const meta = document.createElement("meta");
      meta.setAttribute("name", name);
      meta.setAttribute("content", content);
      document.head.appendChild(meta);
      elements.push(meta);
    });

    // Set page title
    const prevTitle = document.title;
    document.title = `${article.title} | IJMSCR`;

    return () => {
      elements.forEach((el) => el.parentNode?.removeChild(el));
      document.title = prevTitle;
    };
  }, [article]);

  if (!article) {
    return <ArticleNotFound />;
  }

  const correspondingAuthor = article.authorsDetailed.find((a) => a.isCorresponding);
  const doiUrl = `https://doi.org/${article.doi}`;
  const articleUrl = `https://ijmscr.akivahealth.com/#/article/${article.manuscriptId}`;
  const pageStart = article.pages.split("-")[0];

  // Parse abstract into sections if structured
  const abstractSections = article.abstract
    .split(/\n\n/)
    .map((block) => {
      const colonIdx = block.indexOf(":");
      if (colonIdx > 0 && colonIdx < 30 && /^[A-Z]/.test(block)) {
        return { heading: block.slice(0, colonIdx), body: block.slice(colonIdx + 1).trim() };
      }
      return { heading: null, body: block };
    });

  return (
    <Layout>
      <CiteModal article={article} open={citeOpen} onClose={() => setCiteOpen(false)} />

      {/* ── Hero header ── */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav className="text-xs text-white/60 mb-4 flex items-center gap-1" data-testid="breadcrumb-article">
            <Link href="/archive"><span className="hover:text-white cursor-pointer transition-colors">Archive</span></Link>
            <span>/</span>
            <span>Vol. {article.volume}, Issue {article.issue}</span>
            <span>/</span>
            <span className="text-white/80">{article.manuscriptId}</span>
          </nav>

          {/* Article type badge */}
          <div className="mb-3">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${articleTypeBadgeColor(article.articleType)}`}
              data-testid="badge-article-type-view">
              {articleTypeLabel(article.articleType)}
            </span>
          </div>

          {/* Title */}
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight mb-5" data-testid="title-article-view">
            {article.title}
          </h1>

          {/* Authors list */}
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-4" data-testid="authors-list-view">
            {article.authorsDetailed.map((author, idx) => (
              <span key={idx} className="flex items-center gap-1 text-sm">
                <span className="text-white font-medium">{author.name}</span>
                <sup className="text-white/70 text-[10px]">{idx + 1}</sup>
                {author.isCorresponding && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-yellow-300 font-bold text-xs" data-testid={`icon-corresponding-view-${idx}`}>✉</span>
                    </TooltipTrigger>
                    <TooltipContent>Corresponding author</TooltipContent>
                  </Tooltip>
                )}
                {author.orcid && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={`https://orcid.org/${author.orcid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`link-orcid-view-${idx}`}
                        className="opacity-90 hover:opacity-100 transition-opacity"
                      >
                        <OrcidIcon size={14} />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>ORCID: {author.orcid}</TooltipContent>
                  </Tooltip>
                )}
                {author.linkedin && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={`https://linkedin.com/in/${author.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`link-linkedin-view-${idx}`}
                        className="opacity-70 hover:opacity-100 transition-opacity"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="white">
                          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                          <circle cx="4" cy="4" r="2" />
                        </svg>
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>LinkedIn</TooltipContent>
                  </Tooltip>
                )}
              </span>
            ))}
          </div>

          {/* Corresponding author email */}
          {correspondingAuthor?.email && (
            <p className="text-xs text-white/80 flex items-center gap-1.5" data-testid="corresponding-email-view">
              <Mail className="h-3.5 w-3.5 text-yellow-300" />
              Correspondence:{" "}
              <a href={`mailto:${correspondingAuthor.email}`} className="text-yellow-200 hover:text-white underline underline-offset-2 transition-colors">
                {correspondingAuthor.email}
              </a>
            </p>
          )}
        </div>
      </section>

      {/* ── Metadata bar ── */}
      <div className="border-b bg-muted/20 dark:bg-muted/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground" data-testid="metadata-bar">
            <span className="flex items-center gap-1">
              <ExternalLink className="h-3.5 w-3.5" />
              DOI:{" "}
              <a href={doiUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline ml-1" data-testid="link-doi-view">
                {article.doi}
              </a>
            </span>
            <span><strong className="text-foreground/70">Manuscript ID:</strong> {article.manuscriptId}</span>
            <span>
              <strong className="text-foreground/70">Volume:</strong> {article.volume} &nbsp;
              <strong className="text-foreground/70">Issue:</strong> {article.issue} &nbsp;
              <strong className="text-foreground/70">Pages:</strong> {article.pages} &nbsp;
              <strong className="text-foreground/70">Year:</strong> {article.year}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Received: {formatDate(article.receivedDate)} &nbsp;·&nbsp;
              Accepted: {formatDate(article.acceptedDate)} &nbsp;·&nbsp;
              Published: {formatDate(article.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <CCIcon />
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                CC BY 4.0 License
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap gap-2 border-b" data-testid="action-buttons-row">
        <Button className="gap-2" asChild data-testid="button-download-pdf-view">
          <a href={article.pdfLink || "#"} target="_blank" rel="noopener noreferrer">
            <Download className="h-4 w-4" />
            Download PDF
          </a>
        </Button>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => setCiteOpen(true)} data-testid="button-cite-view">
          <Quote className="h-4 w-4" />
          Cite This Article
        </Button>
        <SharePopover article={article} />
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => window.print()}
          data-testid="button-print-view"
        >
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>

      {/* ── Main body ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Left: Article content tabs ── */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="abstract">
              <TabsList className="mb-6 w-full sm:w-auto" data-testid="tabs-article">
                <TabsTrigger value="abstract" data-testid="tab-abstract">Abstract</TabsTrigger>
                <TabsTrigger value="authors" data-testid="tab-authors">Authors</TabsTrigger>
                <TabsTrigger value="cite" data-testid="tab-cite">How to Cite</TabsTrigger>
              </TabsList>

              {/* Abstract tab */}
              <TabsContent value="abstract" className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl font-bold mb-4" data-testid="heading-abstract">Abstract</h2>
                  <div className="space-y-4 text-sm leading-relaxed text-foreground/90" data-testid="abstract-body">
                    {abstractSections.map((section, i) => (
                      <div key={i}>
                        {section.heading && (
                          <span className="font-semibold text-foreground">{section.heading}: </span>
                        )}
                        <span>{section.body}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <h3 className="text-sm font-semibold mb-2.5 text-muted-foreground uppercase tracking-wide">Keywords</h3>
                  <div className="flex flex-wrap gap-1.5" data-testid="keywords-section">
                    {article.keywords.split(",").map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-xs font-normal">
                        {kw.trim()}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Authors tab */}
              <TabsContent value="authors">
                <h2 className="font-serif text-xl font-bold mb-4">Author Information</h2>
                <div className="overflow-x-auto rounded-lg border" data-testid="authors-table">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/40">
                        <th className="text-left px-4 py-2.5 font-semibold text-xs text-muted-foreground uppercase tracking-wide">#</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-xs text-muted-foreground uppercase tracking-wide">Name & Degree</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-xs text-muted-foreground uppercase tracking-wide">Department / Institution</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-xs text-muted-foreground uppercase tracking-wide">Location</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-xs text-muted-foreground uppercase tracking-wide">ORCID / Contact</th>
                      </tr>
                    </thead>
                    <tbody>
                      {article.authorsDetailed.map((author, idx) => (
                        <tr
                          key={idx}
                          className={`border-b last:border-0 ${author.isCorresponding ? "bg-primary/5" : ""}`}
                          data-testid={`row-author-${idx}`}
                        >
                          <td className="px-4 py-3 text-muted-foreground">{idx + 1}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-sm">{author.name}</div>
                            {author.degree && (
                              <div className="text-xs text-muted-foreground">{author.degree}</div>
                            )}
                            {author.isCorresponding && (
                              <span className="inline-flex items-center gap-1 text-xs text-primary mt-0.5">
                                <Mail className="h-3 w-3" /> Corresponding
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div>{author.department}</div>
                            <div className="text-xs text-muted-foreground">{author.institution}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {author.city && author.country ? `${author.city}, ${author.country}` : author.country ?? author.city ?? "—"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-1">
                              {author.orcid && (
                                <a
                                  href={`https://orcid.org/${author.orcid}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-xs hover:underline text-foreground/80"
                                  data-testid={`link-orcid-table-${idx}`}
                                >
                                  <OrcidIcon size={12} />
                                  {author.orcid}
                                </a>
                              )}
                              {author.email && (
                                <a
                                  href={`mailto:${author.email}`}
                                  className="text-xs text-primary hover:underline"
                                  data-testid={`link-email-table-${idx}`}
                                >
                                  {author.email}
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Affiliation notes */}
                <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                  {article.authorsDetailed.map((author, idx) => (
                    <p key={idx}>
                      <sup className="font-bold">{idx + 1}</sup>{" "}
                      {[author.department, author.institution, author.city, author.country].filter(Boolean).join(", ")}
                    </p>
                  ))}
                </div>
              </TabsContent>

              {/* How to cite tab */}
              <TabsContent value="cite">
                <h2 className="font-serif text-xl font-bold mb-4">How to Cite</h2>
                <div className="space-y-5" data-testid="how-to-cite-section">
                  {[
                    { label: "Vancouver (Recommended)", text: buildVancouver(article) },
                    { label: "APA 7th Edition", text: buildAPA(article) },
                    { label: "BibTeX", text: buildBibtex(article) },
                  ].map(({ label, text }) => {
                    const [copied, setCopied] = useState(false);
                    const doCopy = () => {
                      navigator.clipboard.writeText(text).then(() => {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      });
                    };
                    return (
                      <div key={label} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs gap-1"
                            onClick={doCopy}
                            data-testid={`button-copy-${label.replace(/\s/g, "-").toLowerCase()}`}
                          >
                            {copied ? (
                              <><Check className="h-3 w-3 text-green-500" /> Copied</>
                            ) : (
                              <><Copy className="h-3 w-3" /> Copy</>
                            )}
                          </Button>
                        </div>
                        <div className={`text-xs p-3 rounded-md bg-muted/40 leading-relaxed break-words ${label === "BibTeX" ? "font-mono whitespace-pre" : ""}`}>
                          {text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-4">
            {/* Article metrics */}
            <Card data-testid="card-metrics">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                  <BarChart2 className="h-4 w-4 text-primary" />
                  Article Metrics
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-muted/40 rounded-lg" data-testid="metric-downloads-view">
                    <div className="text-2xl font-bold text-primary">{article.downloads ?? 0}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                      <Download className="h-3 w-3" /> Downloads
                    </div>
                  </div>
                  <div className="text-center p-3 bg-muted/40 rounded-lg" data-testid="metric-citations-view">
                    <div className="text-2xl font-bold text-primary">{article.citations ?? 0}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                      <Quote className="h-3 w-3" /> Citations
                    </div>
                  </div>
                </div>
                <div className="mt-3 p-2 bg-muted/20 rounded text-center">
                  <p className="text-xs text-muted-foreground">Altmetric</p>
                  <div className="w-10 h-10 mx-auto mt-1 rounded-full bg-gradient-to-br from-orange-400 to-yellow-300 flex items-center justify-center text-white text-xs font-bold">
                    —
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Article details */}
            <Card data-testid="card-article-details">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-primary" />
                  Article Details
                </h3>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Manuscript ID</dt>
                    <dd className="font-medium text-right">{article.manuscriptId}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="font-medium text-right">{articleTypeLabel(article.articleType)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Specialty</dt>
                    <dd className="font-medium text-right">{article.specialty}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Volume / Issue</dt>
                    <dd className="font-medium text-right">{article.volume} / {article.issue}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Pages</dt>
                    <dd className="font-medium">{article.pages}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Year</dt>
                    <dd className="font-medium">{article.year}</dd>
                  </div>
                  <div className="border-t pt-2 flex justify-between gap-2">
                    <dt className="text-muted-foreground">Received</dt>
                    <dd className="font-medium">{formatDate(article.receivedDate)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Accepted</dt>
                    <dd className="font-medium">{formatDate(article.acceptedDate)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Published</dt>
                    <dd className="font-medium">{formatDate(article.publishedAt)}</dd>
                  </div>
                  <div className="border-t pt-2">
                    <dt className="text-muted-foreground mb-1">DOI</dt>
                    <dd>
                      <a
                        href={doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline break-all text-xs"
                        data-testid="link-doi-sidebar"
                      >
                        {article.doi}
                      </a>
                    </dd>
                  </div>
                  <div className="border-t pt-2 flex items-center gap-1.5">
                    <CCIcon />
                    <span className="text-muted-foreground">CC BY 4.0</span>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Quick access */}
            <Card data-testid="card-quick-access">
              <CardContent className="p-4 space-y-2">
                <Button className="w-full gap-2 text-sm" asChild data-testid="button-pdf-sidebar">
                  <a href={article.pdfLink || "#"} target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" />
                    Full Text PDF
                  </a>
                </Button>
                <Button variant="outline" className="w-full gap-2 text-sm" onClick={() => setCiteOpen(true)} data-testid="button-cite-sidebar">
                  <Quote className="h-4 w-4" />
                  Export Citation
                </Button>
                <Button variant="ghost" className="w-full gap-2 text-sm" asChild data-testid="button-back-archive">
                  <Link href="/archive">
                    <BookOpen className="h-4 w-4" />
                    Back to Archive
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
