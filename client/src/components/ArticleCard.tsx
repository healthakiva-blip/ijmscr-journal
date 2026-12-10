import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import type { ArticleSummary } from "@shared/articles";
import { articleTypeLabel } from "@shared/articles";

export function TypePill({ type }: { type: string }) {
  return (
    <span className="inline-flex items-center text-xs font-semibold text-primary">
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
      className="group pm-spot flex flex-col rounded-lg border bg-card p-5 transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-sm"
      data-testid={`card-article-${article.slug}`}
      data-reveal
    >
      {article.thumb && !compact && (
        <img src={import.meta.env.VITE_PREVIEW === "1" ? article.thumb.replace(/^\//, "") : article.thumb} alt="" loading="lazy" className="mb-4 aspect-[16/9] w-full rounded-lg object-cover border bg-muted" />
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <TypePill type={article.articleType} />
        <span className="text-xs text-muted-foreground">· {fmtDate(article.published)}</span>
        {article.status === "retracted" && (
          <span className="text-xs font-semibold text-destructive">Retracted</span>
        )}
        <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      </div>
      <h3 className="font-serif font-semibold text-[1.1875rem] leading-snug mb-2 group-hover:text-primary transition-colors">
        {article.title}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-1">{authorLine(article)}</p>
      {!compact && (
        <p className="text-sm text-muted-foreground/90 mt-3 line-clamp-2">{article.abstract.replace(/^[A-Za-z ]{2,25}:\s*/, "")}</p>
      )}
      <div className="text-xs text-muted-foreground mt-auto pt-4 flex gap-3 flex-wrap">
        <span>{article.specialty}</span>
        <span className="pm-mono">Vol {article.volume} · {article.elocator}</span>
        {article.doi && <span className="pm-mono">doi:{article.doi}</span>}
      </div>
    </Link>
  );
}
