import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import type { ArticleSummary } from "@shared/articles";
import { articleTypeLabel } from "@shared/articles";

const TYPE_TONE: Record<string, string> = {
  original_research: "text-sky-700 bg-sky-50 ring-sky-200 dark:text-sky-300 dark:bg-sky-950/40 dark:ring-sky-900",
  case_report: "text-amber-700 bg-amber-50 ring-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:ring-amber-900",
  case_series: "text-amber-700 bg-amber-50 ring-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:ring-amber-900",
  review_article: "text-violet-700 bg-violet-50 ring-violet-200 dark:text-violet-300 dark:bg-violet-950/40 dark:ring-violet-900",
  systematic_review: "text-violet-700 bg-violet-50 ring-violet-200 dark:text-violet-300 dark:bg-violet-950/40 dark:ring-violet-900",
  meta_analysis: "text-rose-700 bg-rose-50 ring-rose-200 dark:text-rose-300 dark:bg-rose-950/40 dark:ring-rose-900",
};

export function TypePill({ type }: { type: string }) {
  return (
    <span className={`pm-mono inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-wide ring-1 ${TYPE_TONE[type] ?? "text-emerald-700 bg-emerald-50 ring-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/40 dark:ring-emerald-900"}`}>
      {articleTypeLabel(type)}
    </span>
  );
}

/** "First A, Second B … Last Z" in the style readers expect from multi-author medical papers */
export function authorLine(a: { authors: string[] }) {
  const names = a.authors;
  if (names.length <= 3) return names.join(", ");
  return `${names[0]}, ${names[1]} … ${names[names.length - 1]}`;
}

export const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ArticleCard({ article, compact = false }: { article: ArticleSummary; compact?: boolean }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group block rounded-xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5"
      data-testid={`card-article-${article.slug}`}
    >
      {article.thumb && !compact && (
        <img src={article.thumb} alt="" loading="lazy" className="mb-4 aspect-[16/9] w-full rounded-lg object-cover border bg-muted" />
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <TypePill type={article.articleType} />
        <span className="pm-mono text-[11px] text-muted-foreground">{fmtDate(article.published)}</span>
        {article.status === "retracted" && (
          <span className="pm-mono text-[11px] uppercase text-destructive">Retracted</span>
        )}
        <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <h3 className="font-serif font-semibold text-[16px] leading-snug mb-2 group-hover:text-primary transition-colors">
        {article.title}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-1">{authorLine(article)}</p>
      {!compact && (
        <p className="text-sm text-muted-foreground/90 mt-3 line-clamp-2">{article.abstract.replace(/^[A-Za-z ]{2,25}:\s*/, "")}</p>
      )}
      <div className="pm-mono text-[11px] text-muted-foreground mt-3 flex gap-3 flex-wrap">
        <span>{article.specialty}</span>
        <span>Vol {article.volume} · {article.elocator}</span>
        {article.doi && <span>doi:{article.doi}</span>}
      </div>
    </Link>
  );
}
