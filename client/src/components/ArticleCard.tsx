import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import type { ArticleSummary } from "@shared/articles";
import { articleTypeLabel } from "@shared/articles";

export function TypePill({ type }: { type: string }) {
  return (
    <span className="inline-flex items-center font-medium text-foreground">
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
      className="group pm-lift flex flex-col rounded-xl border bg-card p-5"
      data-testid={`card-article-${article.slug}`}
      data-reveal
    >
      {article.thumb && !compact && (
        <img src={import.meta.env.VITE_PREVIEW === "1" ? article.thumb.replace(/^\//, "") : article.thumb} alt="" width={1200} height={630} loading="lazy" decoding="async" className="mb-4 aspect-[16/9] w-full rounded-md object-cover border bg-muted" />
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap text-meta">
        <TypePill type={article.articleType} />
        <span className="text-meta text-muted-foreground">· {fmtDate(article.published)}</span>
        {article.status === "retracted" && (
          <span className="text-meta font-semibold text-destructive">Retracted</span>
        )}
        <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-fast" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3 className="font-serif font-medium text-[1.25rem] leading-snug mb-2 underline-offset-4 decoration-1 group-hover:underline">
        {article.title}
      </h3>
      <p className="text-ui text-muted-foreground line-clamp-1">{authorLine(article)}</p>
      {!compact && (
        <p className="text-ui text-muted-foreground mt-3 line-clamp-2">{article.abstract.replace(/^[A-Za-z ]{2,25}:\s*/, "")}</p>
      )}
      <div className="text-meta text-muted-foreground mt-auto pt-4 flex gap-3 flex-wrap">
        <span>{article.specialty}</span>
        <span className="pm-mono">Vol {article.volume} · {article.elocator}</span>
        {article.doi && <span className="pm-mono">doi:{article.doi}</span>}
      </div>
    </Link>
  );
}
