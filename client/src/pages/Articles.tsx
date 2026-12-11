import { useMemo, useState, useEffect } from "react";
import { PageHero } from "@/components/PageShell";
import { Link, useSearch, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ArticleCard from "@/components/ArticleCard";
import { Button } from "@/components/ui/button";
import { ARTICLES, SPECIALTIES, searchArticles, specialtySlug } from "@/lib/content";
import { ARTICLE_TYPES, JOURNAL } from "@shared/journal";
import { Search, X, SlidersHorizontal, Send, FileSearch, Rss } from "lucide-react";

function FilterGroup({
  title, options, value, onChange,
}: { title: string; options: Array<{ value: string; label: string; count: number }>; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="pm-eyebrow text-muted-foreground mb-2">{title}</div>
      <div className="space-y-0.5">
        {[{ value: "", label: "All", count: -1 }, ...options.filter((o) => o.count > 0 || o.value === value)].map((o) => (
          <button
            key={o.value || "all"}
            onClick={() => onChange(o.value)}
            className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-ui text-left transition-colors ${
              value === o.value ? "bg-muted text-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <span className="truncate">{o.label}</span>
            {o.count >= 0 && <span className="pm-mono text-xs">{o.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Articles() {
  // Query strings are not part of the pre-rendered page, so read them only after hydration
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const liveSearch = useSearch();
  const search = mounted ? liveSearch : "";
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);

  const [q, setQ] = useState(params.get("q") ?? "");
  const specialty = params.get("specialty") ?? "";
  const type = params.get("type") ?? "";
  const volume = params.get("volume") ?? "";
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => setQ(params.get("q") ?? ""), [search]);

  const setParam = (key: string, val: string) => {
    const p = new URLSearchParams(search);
    if (val) p.set(key, val); else p.delete(key);
    const s = p.toString();
    navigate(`/articles${s ? `?${s}` : ""}`, { replace: true });
  };

  const results = useMemo(() => {
    return searchArticles(params.get("q") ?? "").filter((a) => {
      if (specialty && a.specialty !== specialty) return false;
      if (type && a.articleType !== type) return false;
      if (volume && String(a.volume) !== volume) return false;
      return true;
    });
  }, [search]);

  const count = (pred: (a: (typeof ARTICLES)[number]) => boolean) => ARTICLES.filter(pred).length;
  const specialtyNames = Array.from(new Set([...SPECIALTIES.map((s) => s.name), ...ARTICLES.map((a) => a.specialty)]));
  const volumes = Array.from(new Set(ARTICLES.map((a) => a.volume))).sort((a, b) => b - a);
  const activeFilters = [specialty && ["specialty", specialty], type && ["type", ARTICLE_TYPES[type] ?? type], volume && ["volume", `Volume ${volume}`]].filter(Boolean) as string[][];

  return (
    <Layout>
      <PageHero eyebrow="Articles" title="Browse published research">
          <form
            role="search" className="mt-8 flex items-center gap-2 rounded-[10px] border bg-card p-1.5 max-w-2xl transition-colors duration-fast focus-within:border-foreground/40"
            onSubmit={(e) => { e.preventDefault(); setParam("q", q.trim()); }}
          >
            <Search className="h-4 w-4 text-muted-foreground ml-3" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, author, keyword or DOI"
              aria-label="Search articles" className="flex-1 bg-transparent text-ui placeholder:text-muted-foreground outline-none py-2"
              data-testid="input-archive-search"
            />
            <Button type="submit" size="sm">Search</Button>
          </form>
        </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[240px_1fr] gap-10">
        <aside className={`${showFilters ? "block" : "hidden"} lg:block space-y-7`}>
          <FilterGroup
            title="Article type"
            value={type}
            onChange={(v) => setParam("type", v)}
            options={Object.entries(ARTICLE_TYPES).map(([value, label]) => ({ value, label, count: count((a) => a.articleType === value) }))}
          />
          <FilterGroup
            title="Specialty"
            value={specialty}
            onChange={(v) => setParam("specialty", v)}
            options={specialtyNames.map((s) => ({ value: s, label: s, count: count((a) => a.specialty === s) }))}
          />
          {volumes.length > 0 && (
            <FilterGroup
              title="Volume"
              value={volume}
              onChange={(v) => setParam("volume", v)}
              options={volumes.map((v) => ({ value: String(v), label: `Volume ${v} (${JOURNAL.firstYear + v - 1})`, count: count((a) => a.volume === v) }))}
            />
          )}
        </aside>

        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-6">
            <Button variant="outline" size="sm" className="lg:hidden gap-1.5" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Filters
            </Button>
            <span className="text-sm text-muted-foreground" data-testid="badge-article-count">
              {results.length} {results.length === 1 ? "article" : "articles"}
            </span>
            {specialty && (
              <a href={`/feeds/${specialtySlug(specialty)}.xml`} className="ml-auto text-meta text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
                <Rss className="h-3.5 w-3.5" aria-hidden="true" /> RSS for {specialty}
              </a>
            )}
            {activeFilters.map(([key, label]) => (
              <button key={key} onClick={() => setParam(key, "")}
                className="text-meta rounded-md border border-foreground bg-background text-foreground px-2.5 py-1 flex items-center gap-1 hover:bg-muted">
                {label} <X className="h-3 w-3" aria-hidden="true" /><span className="sr-only"> (remove filter)</span>
              </button>
            ))}
          </div>

          {results.length > 0 ? (
            <>
              <h2 className="sr-only">Articles</h2>
              <div className="space-y-4">
                {results.map((a) => <ArticleCard key={a.slug} article={a} />)}
              </div>
            </>
          ) : ARTICLES.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-12 text-center pm-grid-light">
              <FileSearch className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h2 className="font-serif text-2xl font-semibold mb-2">Volume 1 is in production</h2>
              <p className="text-muted-foreground max-w-lg mx-auto mb-6">
                The first peer-reviewed articles will appear here as soon as they are published. Submissions remain open in every specialty.
              </p>
              <Button asChild variant="submit" className="gap-2"><Link href="/submit">Submit a manuscript</Link></Button>
            </div>
          ) : (
            <div className="rounded-2xl border p-12 text-center">
              <p className="font-medium mb-1">No articles match these filters</p>
              <p className="text-ui text-muted-foreground mb-4">Try a broader search or clear the filters.</p>
              <Button asChild variant="outline" size="sm"><Link href="/articles">Clear all</Link></Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
