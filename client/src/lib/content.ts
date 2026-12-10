/**
 * Journal content on the client.
 * - ARTICLES: light summaries of every article (bundled; used for lists and search)
 * - useArticlePage(slug): full article with full text. Comes from the server-rendered page on first load,
 *   or is fetched from /articles/<slug>/data.json when navigating inside the app.
 */
import { createContext, useContext, useEffect, useState } from "react";
import MiniSearch from "minisearch";
import index from "virtual:pm-index";
import { type ArticlePage, type ArticleSummary, dataPath } from "@shared/articles";
import {
  Activity, Baby, Bone, Brain, Eye, HeartPulse, Microscope, Pill, Scissors,
  Stethoscope, Syringe, Users, Radiation, Ear, Smile, Globe2, type LucideIcon,
} from "lucide-react";

export const ARTICLES: ArticleSummary[] = index;

export const findSummary = (slug: string) => ARTICLES.find((a) => a.slug === slug);

// ── Search ──────────────────────────────────────────────────────────────────
let search: MiniSearch<ArticleSummary> | null = null;
export function searchArticles(query: string): ArticleSummary[] {
  if (!query.trim()) return ARTICLES;
  if (!search) {
    search = new MiniSearch<ArticleSummary>({
      idField: "slug",
      fields: ["title", "abstract", "keywordText", "authorText", "doi", "specialty"],
      storeFields: ["slug"],
      extractField: (doc, field) =>
        field === "keywordText" ? doc.keywords.join(" ") : field === "authorText" ? doc.authors.join(" ") : (doc as any)[field] ?? "",
      searchOptions: { boost: { title: 3, keywordText: 2, authorText: 2 }, prefix: true, fuzzy: 0.15, combineWith: "AND" },
    });
    search.addAll(ARTICLES);
  }
  return search.search(query).map((r) => findSummary(r.id as string)!).filter(Boolean);
}

// ── Full article loading ───────────────────────────────────────────────────
/** Server render passes the article through this context */
export const ArticleDataContext = createContext<ArticlePage | null>(null);

function readEmbedded(slug: string): ArticlePage | null {
  if (typeof document === "undefined") return null;
  const el = document.getElementById("pm-article-data");
  if (!el?.textContent) return null;
  try {
    const data = JSON.parse(el.textContent) as ArticlePage;
    return data.slug === slug ? data : null;
  } catch {
    return null;
  }
}

export function useArticlePage(slug: string): { article: ArticlePage | null; status: "ready" | "loading" | "missing" } {
  const ssr = useContext(ArticleDataContext);
  const initial = ssr?.slug === slug ? ssr : readEmbedded(slug);
  const [article, setArticle] = useState<ArticlePage | null>(initial);
  const [status, setStatus] = useState<"ready" | "loading" | "missing">(
    initial ? "ready" : findSummary(slug) ? "loading" : "missing",
  );

  useEffect(() => {
    if (article?.slug === slug) return;
    if (!findSummary(slug)) {
      setStatus("missing");
      return;
    }
    let live = true;
    setStatus("loading");
    fetch(import.meta.env.VITE_PREVIEW === "1" ? dataPath(slug).slice(1) : dataPath(slug))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: ArticlePage) => live && (setArticle(d), setStatus("ready")))
      .catch(() => live && setStatus("missing"));
    return () => {
      live = false;
    };
  }, [slug]);

  return { article: article?.slug === slug ? article : null, status };
}

// ── Specialties ──────────────────────────────────────────────────────────────
export interface Specialty {
  name: string;
  icon: LucideIcon;
}

export const SPECIALTIES: Specialty[] = [
  { name: "Internal Medicine", icon: Stethoscope },
  { name: "General Surgery", icon: Scissors },
  { name: "Global & Public Health", icon: Globe2 },
  { name: "Community Medicine", icon: Users },
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology & Neurosurgery", icon: Brain },
  { name: "Orthopaedics", icon: Bone },
  { name: "Obstetrics & Gynaecology", icon: Activity },
  { name: "Paediatrics", icon: Baby },
  { name: "Ophthalmology", icon: Eye },
  { name: "ENT", icon: Ear },
  { name: "Anaesthesiology & Critical Care", icon: Syringe },
  { name: "Radiology & Oncology", icon: Radiation },
  { name: "Pharmacology", icon: Pill },
  { name: "Pathology & Microbiology", icon: Microscope },
  { name: "Dentistry & Oral Surgery", icon: Smile },
];

export const specialtySlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
