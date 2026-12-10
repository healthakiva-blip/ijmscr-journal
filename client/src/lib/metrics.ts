/** Article-level views and downloads, stored by the /api/metrics Netlify function. No cookies, no personal data. */
import { useEffect, useState } from "react";

export interface Metrics { views: number; downloads: number }

export function recordMetric(slug: string, type: "view" | "download") {
  if (typeof window === "undefined") return;
  const key = `pm-${type}-${slug}`;
  try {
    if (type === "view" && sessionStorage.getItem(key)) return; // one view per article per browser session
    sessionStorage.setItem(key, "1");
  } catch { /* storage blocked: still count */ }
  const body = JSON.stringify({ slug, type });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/metrics", new Blob([body], { type: "application/json" }));
  else fetch("/api/metrics", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

export function useMetrics(slug: string): Metrics | null {
  const [m, setM] = useState<Metrics | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/metrics?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d && typeof d.views === "number" && setM(d))
      .catch(() => {});
    return () => { live = false; };
  }, [slug]);
  return m;
}
