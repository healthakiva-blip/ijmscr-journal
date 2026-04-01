import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useQuery } from "@tanstack/react-query";
import {
  Search, FileText, Download, ExternalLink, BookOpen, Calendar,
  ChevronDown, ChevronRight, Quote, Share2, Copy, Check,
  Twitter, Linkedin, Facebook, Mail, MessageCircle, Eye, BarChart2
} from "lucide-react";
import { Link } from "wouter";
import type { Article } from "@shared/schema";

// ─── Author detail type ──────────────────────────────────────────────────────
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

// ─── Enriched article type ───────────────────────────────────────────────────
interface EnrichedArticle extends Article {
  receivedDate: string;
  acceptedDate: string;
  authorsDetailed: AuthorDetail[];
}

// ─── Base sample data ────────────────────────────────────────────────────────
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
    abstract: "Background: Hypertension is a growing public health concern among young adults. This study aimed to assess the prevalence of hypertension among medical students.\n\nMethods: A cross-sectional study was conducted among 450 medical students using standardized blood pressure measurement protocols.\n\nResults: The overall prevalence of hypertension was 12.4% (95% CI: 9.5–15.8). Male students had higher prevalence (16.2%) compared to females (8.7%).\n\nConclusion: Hypertension is prevalent among medical students, warranting screening programs and lifestyle interventions.",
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
    abstract: "Bilateral ectopic pregnancy is an extremely rare condition with an incidence of approximately 1 in 200,000 pregnancies. We present a case of a 28-year-old woman who was diagnosed with bilateral tubal ectopic pregnancy following in vitro fertilization. The diagnosis was confirmed by transvaginal ultrasonography and managed surgically. This case highlights the importance of high clinical suspicion in ART pregnancies.",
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
    abstract: "Hand hygiene is the most effective measure for preventing healthcare-associated infections. This systematic review analyzed 42 studies published between 2015 and 2025 to assess the knowledge, attitude, and practice of hand hygiene among healthcare workers globally. Overall compliance with WHO guidelines ranged from 22% to 78%. The review identifies key barriers and facilitators for improving hand hygiene practices in healthcare settings.",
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

// ─── Volume/Issue structure ───────────────────────────────────────────────────
const volumes = [
  {
    volume: 1,
    year: 2026,
    issues: [
      { issue: 1, month: "Jun", year: 2026, isCurrent: true },
      { issue: 2, month: "Sep", year: 2026, isCurrent: false },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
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
function OrcidIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="ORCID">
      <circle cx="12" cy="12" r="12" fill="#A6CE39" />
      <text x="12" y="16.5" textAnchor="middle" fill="white" fontSize="9" fontFamily="Arial, sans-serif" fontWeight="bold">iD</text>
    </svg>
  );
}

// ─── Citation formats ─────────────────────────────────────────────────────────
function buildVancouver(article: EnrichedArticle): string {
  const year = new Date(article.publishedAt).getFullYear();
  return `${article.authors}. ${article.title}. Int J Med Sci Clin Res. ${year};${article.volume}(${article.issue}):${article.pages}. doi: ${article.doi}`;
}

function buildAPA(article: EnrichedArticle): string {
  const year = new Date(article.publishedAt).getFullYear();
  const firstAuthor = article.authorsDetailed[0];
  const authorStr =
    article.authorsDetailed.length > 1
      ? `${firstAuthor.name.split(" ").pop()}, ${firstAuthor.name.split(" ")[0][0]}., et al.`
      : `${firstAuthor.name.split(" ").pop()}, ${firstAuthor.name.split(" ")[0][0]}.`;
  return `${authorStr} (${year}). ${article.title}. International Journal of Medical Sciences & Clinical Research, ${article.volume}(${article.issue}), ${article.pages}. https://doi.org/${article.doi}`;
}

function buildBibtex(article: EnrichedArticle): string {
  const year = new Date(article.publishedAt).getFullYear();
  const key = `${article.authorsDetailed[0].name.split(" ").pop()}${year}`;
  return `@article{${key},
  title   = {${article.title}},
  author  = {${article.authorsDetailed.map(a => a.name).join(" and ")}},
  journal = {International Journal of Medical Sciences \\& Clinical Research},
  year    = {${year}},
  volume  = {${article.volume}},
  number  = {${article.issue}},
  pages   = {${article.pages}},
  doi     = {${article.doi}}
}`;
}

// ─── Cite Modal ───────────────────────────────────────────────────────────────
function CiteModal({ article, open, onClose }: { article: EnrichedArticle; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const citations = [
    { label: "Vancouver", text: buildVancouver(article) },
    { label: "APA", text: buildAPA(article) },
    { label: "BibTeX", text: buildBibtex(article) },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg" data-testid="modal-cite">
        <DialogHeader>
          <DialogTitle className="font-serif text-base">Cite This Article</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {citations.map(({ label, text }) => (
            <div key={label} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs gap-1"
                  onClick={() => copyToClipboard(text, label)}
                  data-testid={`button-copy-${label.toLowerCase()}`}
                >
                  {copied === label ? (
                    <><Check className="h-3 w-3 text-green-500" /> Copied</>
                  ) : (
                    <><Copy className="h-3 w-3" /> Copy</>
                  )}
                </Button>
              </div>
              <pre className={`text-xs p-3 rounded bg-muted/50 whitespace-pre-wrap break-words font-mono leading-relaxed ${label === "BibTeX" ? "text-[11px]" : ""}`}>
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
        const body = encodeURIComponent(`I thought you might be interested in this article:\n\n${article.title}\n\nAuthors: ${article.authors}\nPublished in: IJMSCR, Vol. ${article.volume}, Issue ${article.issue} (${article.year})\nDOI: ${doiUrl}\nURL: ${articleUrl}`);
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
        <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" data-testid={`button-share-${article.id}`}>
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-3" align="end" data-testid={`popover-share-${article.id}`}>
        <p className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Share this article</p>
        <div className="space-y-0.5">
          {shareLinks.map(({ label, icon, color, action }) => (
            <button
              key={label}
              onClick={action}
              className={`flex items-center gap-2.5 w-full px-2 py-1.5 rounded text-sm hover:bg-muted/60 transition-colors ${color}`}
              data-testid={`button-share-${label.toLowerCase().replace(/\s/g, "-")}-${article.id}`}
            >
              {icon}
              <span className="text-foreground text-xs">{label}</span>
            </button>
          ))}
          <div className="border-t my-1.5" />
          <button
            onClick={copyLink}
            className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded text-sm hover:bg-muted/60 transition-colors text-muted-foreground"
            data-testid={`button-copy-link-${article.id}`}
          >
            {copiedLink ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            <span className="text-foreground text-xs">{copiedLink ? "Copied!" : "Copy link"}</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── Article Card ─────────────────────────────────────────────────────────────
function ArticleCard({ article }: { article: EnrichedArticle }) {
  const [abstractOpen, setAbstractOpen] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);

  return (
    <>
      <CiteModal article={article} open={citeOpen} onClose={() => setCiteOpen(false)} />
      <Card
        className="hover:border-primary/30 transition-all duration-200 hover:shadow-md"
        data-testid={`card-article-${article.id}`}
      >
        <CardContent className="p-5">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${articleTypeBadgeColor(article.articleType)}`}
              data-testid={`badge-type-${article.id}`}>
              {articleTypeLabel(article.articleType)}
            </span>
            <Badge variant="outline" className="text-xs" data-testid={`badge-specialty-${article.id}`}>
              {article.specialty}
            </Badge>
            <span className="text-xs text-muted-foreground">pp. {article.pages}</span>
          </div>

          {/* Title */}
          <Link href={`/article/${article.manuscriptId}`}>
            <h3
              className="font-serif font-semibold text-[15px] mb-2 leading-snug hover:text-primary transition-colors cursor-pointer"
              data-testid={`title-article-${article.id}`}
            >
              {article.title}
            </h3>
          </Link>

          {/* Authors with ORCID */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 mb-1.5">
            {article.authorsDetailed.map((author, idx) => (
              <span key={idx} className="flex items-center gap-1 text-sm text-muted-foreground">
                {idx > 0 && <span className="text-muted-foreground/50">,</span>}
                <span className="text-foreground/80">{author.name}</span>
                {author.isCorresponding && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-primary text-xs font-bold" data-testid={`icon-corresponding-${article.id}-${idx}`}>*</span>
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
                        data-testid={`link-orcid-${article.id}-${idx}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <OrcidIcon size={13} />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>ORCID: {author.orcid}</TooltipContent>
                  </Tooltip>
                )}
              </span>
            ))}
          </div>

          {/* Affiliation */}
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{article.affiliation}</p>

          {/* Dates row */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Received: {formatDate(article.receivedDate)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-green-500" />
              Accepted: {formatDate(article.acceptedDate)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-primary" />
              Published: {formatDate(article.publishedAt)}
            </span>
          </div>

          {/* DOI */}
          {article.doi && (
            <p className="text-xs text-muted-foreground mb-3">
              DOI:{" "}
              <a
                href={`https://doi.org/${article.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
                data-testid={`link-doi-${article.id}`}
              >
                {article.doi}
              </a>
            </p>
          )}

          {/* Keywords */}
          <div className="flex flex-wrap items-center gap-1 mb-4">
            {article.keywords.split(",").map((kw, i) => (
              <Badge key={i} variant="outline" className="text-xs py-0 h-5 font-normal">
                {kw.trim()}
              </Badge>
            ))}
          </div>

          {/* Abstract toggle */}
          {abstractOpen && (
            <div className="mb-4 p-3 bg-muted/30 rounded-md text-sm text-muted-foreground whitespace-pre-line leading-relaxed border-l-2 border-primary/30">
              {article.abstract}
            </div>
          )}

          {/* Metrics + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
            {/* Metrics */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1" data-testid={`metric-downloads-${article.id}`}>
                <Download className="h-3.5 w-3.5" />
                {article.downloads ?? 0} downloads
              </span>
              <span className="flex items-center gap-1" data-testid={`metric-citations-${article.id}`}>
                <Quote className="h-3.5 w-3.5" />
                {article.citations ?? 0} citations
              </span>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={() => setAbstractOpen(!abstractOpen)}
                data-testid={`button-abstract-${article.id}`}
              >
                <Eye className="h-3.5 w-3.5" />
                {abstractOpen ? "Hide" : "Abstract"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                asChild
                data-testid={`button-pdf-${article.id}`}
              >
                <a href={article.pdfLink || "#"} target="_blank" rel="noopener noreferrer">
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </a>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={() => setCiteOpen(true)}
                data-testid={`button-cite-${article.id}`}
              >
                <Quote className="h-3.5 w-3.5" />
                Cite
              </Button>
              <SharePopover article={article} />
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" asChild data-testid={`button-view-${article.id}`}>
                <Link href={`/article/${article.manuscriptId}`}>
                  <ExternalLink className="h-3.5 w-3.5" />
                  View
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

// ─── Main Archive Page ────────────────────────────────────────────────────────
export default function Archive() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterSpecialty, setFilterSpecialty] = useState("all");
  const [selectedVolume, setSelectedVolume] = useState<number | null>(1);
  const [selectedIssue, setSelectedIssue] = useState<number | null>(1);
  const [expandedVolumes, setExpandedVolumes] = useState<number[]>([1]);

  // Use enriched sample data (backend will replace with real API in future)
  const { data: rawArticles = enrichedArticles } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    retry: false,
    initialData: enrichedArticles as unknown as Article[],
  });

  const articles = rawArticles as unknown as EnrichedArticle[];

  const filtered = articles.filter((a) => {
    const matchesSearch =
      searchQuery === "" ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.keywords.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || a.articleType === filterType;
    const matchesSpecialty = filterSpecialty === "all" || a.specialty === filterSpecialty;
    const matchesVolume = selectedVolume === null || a.volume === selectedVolume;
    const matchesIssue = selectedIssue === null || a.issue === selectedIssue;
    return matchesSearch && matchesType && matchesSpecialty && matchesVolume && matchesIssue;
  });

  const uniqueSpecialties = Array.from(new Set(articles.map((a) => a.specialty)));

  const toggleVolume = (vol: number) => {
    setExpandedVolumes((prev) =>
      prev.includes(vol) ? prev.filter((v) => v !== vol) : [...prev, vol]
    );
  };

  const countForIssue = (vol: number, iss: number) =>
    articles.filter((a) => a.volume === vol && a.issue === iss).length;

  const countForVolume = (vol: number) =>
    articles.filter((a) => a.volume === vol).length;

  const selectedVolObj = volumes.find((v) => v.volume === selectedVolume);
  const selectedIssObj = selectedVolObj?.issues.find((i) => i.issue === selectedIssue);

  return (
    <Layout>
      {/* Header */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">Article Archive</h1>
          <p className="text-white/80">Browse published articles by volume, issue, or search by title, author, or keyword</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* ── Sidebar: Volume/Issue navigation ── */}
          <aside className="lg:w-56 flex-shrink-0" data-testid="sidebar-volumes">
            <div className="sticky top-20">
              <h2 className="font-semibold text-sm mb-3 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-primary" />
                Browse by Issue
              </h2>

              <div className="space-y-1">
                {/* All articles */}
                <button
                  className={`flex w-full items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                    selectedVolume === null
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                  onClick={() => { setSelectedVolume(null); setSelectedIssue(null); }}
                  data-testid="nav-all-articles"
                >
                  <span>All Articles</span>
                  <Badge variant="secondary" className="text-xs h-5 min-w-5 flex items-center justify-center">
                    {articles.length}
                  </Badge>
                </button>

                {/* Volume items */}
                {volumes.map((vol) => (
                  <div key={vol.volume}>
                    {/* Volume header */}
                    <button
                      className={`flex w-full items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedVolume === vol.volume && selectedIssue === null
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-foreground/70 hover:bg-muted/60 hover:text-foreground"
                      }`}
                      onClick={() => {
                        toggleVolume(vol.volume);
                        setSelectedVolume(vol.volume);
                        setSelectedIssue(null);
                      }}
                      data-testid={`nav-volume-${vol.volume}`}
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        {expandedVolumes.includes(vol.volume) ? (
                          <ChevronDown className="h-3.5 w-3.5 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
                        )}
                        Vol. {vol.volume} ({vol.year})
                      </span>
                      <Badge variant="secondary" className="text-xs h-5 min-w-5 flex items-center justify-center">
                        {countForVolume(vol.volume)}
                      </Badge>
                    </button>

                    {/* Issue items */}
                    {expandedVolumes.includes(vol.volume) && (
                      <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-border pl-2">
                        {vol.issues.map((iss) => (
                          <button
                            key={iss.issue}
                            className={`flex w-full items-center justify-between px-2 py-1.5 rounded text-xs transition-colors ${
                              selectedVolume === vol.volume && selectedIssue === iss.issue
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            }`}
                            onClick={() => { setSelectedVolume(vol.volume); setSelectedIssue(iss.issue); }}
                            data-testid={`nav-issue-${vol.volume}-${iss.issue}`}
                          >
                            <span className="flex items-center gap-1">
                              Issue {iss.issue} ({iss.month} {iss.year})
                              {iss.isCurrent && (
                                <span className="ml-1 inline-flex items-center px-1.5 py-0 rounded-full text-[10px] font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                  Current
                                </span>
                              )}
                            </span>
                            <Badge variant="secondary" className="text-xs h-4 min-w-4 flex items-center justify-center">
                              {countForIssue(vol.volume, iss.issue)}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* ── Main content ── */}
          <div className="flex-1 min-w-0">
            {/* Search and filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, author, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-archive-search"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-type">
                  <SelectValue placeholder="Article type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="original_research">Original Research</SelectItem>
                  <SelectItem value="case_report">Case Report</SelectItem>
                  <SelectItem value="review_article">Review Article</SelectItem>
                  <SelectItem value="short_communication">Short Communication</SelectItem>
                  <SelectItem value="meta_analysis">Meta-Analysis</SelectItem>
                  <SelectItem value="letter_to_editor">Letter to Editor</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-specialty">
                  <SelectValue placeholder="Specialty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All specialties</SelectItem>
                  {uniqueSpecialties.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Issue heading */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="font-serif text-lg font-bold">
                  {selectedVolume === null
                    ? "All Articles"
                    : selectedIssue !== null
                    ? `Volume ${selectedVolume}, Issue ${selectedIssue} — ${selectedIssObj?.month} ${selectedIssObj?.year}`
                    : `Volume ${selectedVolume} (${selectedVolObj?.year})`}
                </h2>
                {selectedIssObj?.isCurrent && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                    Current Issue
                  </span>
                )}
              </div>
              <Badge variant="outline" data-testid="badge-article-count">
                {filtered.length} article{filtered.length !== 1 ? "s" : ""}
              </Badge>
            </div>

            {/* Articles list */}
            <div className="space-y-4">
              {filtered.length === 0 ? (
                <Card>
                  <CardContent className="p-10 text-center">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium mb-1">No articles found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
                  </CardContent>
                </Card>
              ) : (
                filtered.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
