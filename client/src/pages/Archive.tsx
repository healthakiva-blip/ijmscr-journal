import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Search, FileText, Download, ExternalLink, BookOpen, Calendar } from "lucide-react";
import type { Article } from "@shared/schema";

const sampleArticles: Article[] = [
  {
    id: 1,
    manuscriptId: "IJMSCR-2026-001",
    title: "Prevalence of Hypertension Among Medical Students: A Cross-Sectional Study in a Tertiary Care Hospital",
    authors: "Kumar A, Sharma P, Reddy AK",
    correspondingAuthor: "Dr. Amit Kumar",
    correspondingEmail: "amit@example.com",
    affiliation: "Department of Community Medicine, ABC Medical College, Jaipur",
    articleType: "original_research",
    specialty: "Community Medicine",
    abstract: "Background: Hypertension is a growing public health concern among young adults. This study aimed to assess the prevalence of hypertension among medical students.\n\nMethods: A cross-sectional study was conducted among 450 medical students using standardized blood pressure measurement protocols.\n\nResults: The overall prevalence of hypertension was 12.4% (95% CI: 9.5-15.8). Male students had higher prevalence (16.2%) compared to females (8.7%).\n\nConclusion: Hypertension is prevalent among medical students, warranting screening programs and lifestyle interventions.",
    keywords: "Hypertension, Medical Students, Prevalence, Cross-sectional Study",
    volume: 1,
    issue: 1,
    year: 2026,
    pages: "1-8",
    doi: "10.xxxxx/ijmscr.2026.001",
    pdfLink: "",
    publishedAt: "2026-06-01",
    citations: 0,
    downloads: 0,
  },
  {
    id: 2,
    manuscriptId: "IJMSCR-2026-002",
    title: "A Rare Case of Bilateral Ectopic Pregnancy: Case Report and Literature Review",
    authors: "Patel M, Singh R, Gupta N",
    correspondingAuthor: "Dr. Meera Patel",
    correspondingEmail: "meera@example.com",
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
    citations: 0,
    downloads: 0,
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
    citations: 0,
    downloads: 0,
  },
];

function ArticleTypeLabel(type: string) {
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

export default function Archive() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterSpecialty, setFilterSpecialty] = useState("all");
  const [expandedAbstract, setExpandedAbstract] = useState<number | null>(null);

  // For now, use sample data. Backend will serve real articles.
  const { data: articles = sampleArticles } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    retry: false,
    initialData: sampleArticles,
  });

  const filtered = articles.filter((a) => {
    const matchesSearch = searchQuery === "" ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.keywords.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || a.articleType === filterType;
    const matchesSpecialty = filterSpecialty === "all" || a.specialty === filterSpecialty;
    return matchesSearch && matchesType && matchesSpecialty;
  });

  const uniqueSpecialties = [...new Set(articles.map(a => a.specialty))];

  return (
    <Layout>
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">Article Archive</h1>
          <p className="text-white/80">Browse published articles by volume, issue, or search</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Search and filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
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
              {uniqueSpecialties.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Volume heading */}
        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-xl font-bold">Volume 1, Issue 1 (2026)</h2>
          <Badge variant="outline" className="ml-2">{filtered.length} articles</Badge>
        </div>

        {/* Articles list */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No articles found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            filtered.map((article) => (
              <Card key={article.id} className="hover:border-primary/20 transition-colors" data-testid={`card-article-${article.id}`}>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {ArticleTypeLabel(article.articleType)}
                    </Badge>
                    <Badge variant="outline" className="text-xs">{article.specialty}</Badge>
                    <span className="text-xs text-muted-foreground">
                      pp. {article.pages}
                    </span>
                  </div>

                  <h3 className="font-serif font-semibold text-base mb-1 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {article.authors}
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    {article.affiliation}
                  </p>

                  {/* Abstract toggle */}
                  <div className="mb-3">
                    <button
                      onClick={() => setExpandedAbstract(expandedAbstract === article.id ? null : article.id)}
                      className="text-sm text-primary hover:underline cursor-pointer"
                      data-testid={`button-abstract-${article.id}`}
                    >
                      {expandedAbstract === article.id ? "Hide Abstract" : "Show Abstract"}
                    </button>
                    {expandedAbstract === article.id && (
                      <div className="mt-2 p-3 bg-muted/30 rounded text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                        {article.abstract}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Published: {new Date(article.publishedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                    {article.doi && (
                      <span>DOI: {article.doi}</span>
                    )}
                    <span>ID: {article.manuscriptId}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 mt-2">
                    {article.keywords.split(",").map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-xs py-0">
                        {kw.trim()}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
