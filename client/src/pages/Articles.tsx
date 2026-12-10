import Seam from "@/components/motion/Seam";
import { useMemo, useState, useEffect } from "react";
import Ecg from "@/components/vfx/Ecg";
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
        {[{ value: "", label: "All", count: -1 }, ...options].map((o) => (
          <button
            key={o.value || "all"}
            onClick={() => onChange(o.value)}
            className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm text-left transition-colors ${
              value === o.value ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <span className="truncate">{o.label}</span>
            {o.count >= 0 && <span className="pm-mono text-[11px]">{o.count}</span>}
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
      <section className="pm-ink pm-grain text-white overflow-hidden isolate">
        <div className="pm-mesh" aria-hidden="true" />
        <Ecg className="absolute bottom-0 left-0 w-full h-8 opacity-60 pointer-events-none" beats={12} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="pm-eyebrow text-sky-200 mb-3">Articles</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-6">Browse published research</h1>
          <form
            className="flex items-center gap-2 rounded-xl bg-white/[0.06] ring-1 ring-white/15 p-1.5 max-w-2xl focus-within:ring-sky-200/60"
            onSubmit={(e) => { e.preventDefault(); setParam("q", q.trim()); }}
          >
            <Search className="h-4 w-4 text-white/50 ml-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, author, keyword or DOI"
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none py-2"
              data-testid="input-archive-search"
            />
            <Button type="submit" size="sm" className="rounded-lg">Search</Button>
          </form>
        </div>
      </section>
      <Seam from="inkBottom" to="page" />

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
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
            </Button>
            <span className="pm-mono text-xs text-muted-foreground" data-testid="badge-article-count">
              {results.length} result{results.length === 1 ? "" : "s"}
            </span>
            {specialty && (
              <a href={`/feeds/${specialtySlug(specialty)}.xml`} className="ml-auto text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1">
                <Rss className="h-3.5 w-3.5" /> RSS for {specialty}
              </a>
            )}
            {activeFilters.map(([key, label]) => (
              <button key={key} onClick={() => setParam(key, "")}
                className="text-xs rounded-full bg-primary/10 text-primary px-2.5 py-1 flex items-center gap-1 hover:bg-primary/20">
                {label} <X className="h-3 w-3" />
              </button>
            ))}
          </div>

          {results.length > 0 ? (
            <div className="space-y-4">
              {results.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          ) : ARTICLES.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-12 text-center pm-grid-light">
              <FileSearch className="h-8 w-8 text-primary mx-auto mb-4" />
              <h2 className="font-serif text-2xl font-semibold mb-2">Volume 1 is in production</h2>
              <p className="text-muted-foreground max-w-lg mx-auto mb-6">
                The first peer-reviewed articles will appear here as soon as they are published. Submissions remain open in every specialty.
              </p>
              <Button asChild className="gap-2"><Link href="/submit"><Send className="h-4 w-4" aria-hidden="true" /> Submit a manuscript</Link></Button>
            </div>
          ) : (
            <div className="rounded-2xl border p-12 text-center">
              <p className="font-medium mb-1">No articles match these filters</p>
              <p className="text-sm text-muted-foreground mb-4">Try a broader search or clear the filters.</p>
              <Button asChild variant="outline" size="sm"><Link href="/articles">Clear all</Link></Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
