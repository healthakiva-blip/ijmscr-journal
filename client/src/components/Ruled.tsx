/*
 * Hairlines, not boxes (DESIGN.md principle 5). Two shared shapes for every page:
 *
 *   <Facts rows={[["Licence", "CC BY 4.0"], ["Peer review", "Double-blind"]]} />
 *     A ruled definition list: term in the left column, value on the right. `mono` sets the values in
 *     Plex Mono (identifiers, dates, durations).
 *
 *   <RuledList items={[{ title: "…", body: "…", meta: "3–4 weeks", href: "/…" }]} />
 *     Rows separated by hairlines: title (sans 15/500, or serif with `serif`), optional body in muted ink,
 *     optional right-hand meta in mono, optional link on the title. `numbered` adds a mono folio column.
 */
import type { ReactNode } from "react";
import { Link } from "wouter";

export function Facts({ rows, mono = false, className = "" }: { rows: Array<[ReactNode, ReactNode]>; mono?: boolean; className?: string }) {
  return (
    <dl className={`border-y pm-ruled ${className}`}>
      {rows.map(([term, value], i) => (
        <div key={i} className="grid grid-cols-1 gap-y-0.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-x-6 py-3">
          <dt className="text-meta text-muted-foreground">{term}</dt>
          <dd className={`pm-break min-w-0 ${mono ? "pm-mono text-meta" : "text-ui"}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type RuledItem = { title: ReactNode; body?: ReactNode; meta?: ReactNode; href?: string; id?: string };

export function RuledList({ items, serif = false, numbered = false, className = "" }: { items: RuledItem[]; serif?: boolean; numbered?: boolean; className?: string }) {
  return (
    <ol className={`border-y pm-ruled ${className}`}>
      {items.map((it, i) => {
        const title = serif ? <span className="font-serif text-xl leading-snug">{it.title}</span> : <span className="pm-h3">{it.title}</span>;
        return (
          <li key={i} id={it.id} className={`grid gap-x-6 py-4 ${numbered ? "grid-cols-[2.5rem_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]"}`}>
            {numbered && <span className="pm-mono text-meta text-muted-foreground pt-0.5">{String(i + 1).padStart(2, "0")}</span>}
            <div className="min-w-0">
              {it.href
                ? (it.href.startsWith("/") ? <Link href={it.href} className="pm-link">{title}</Link> : <a href={it.href} className="pm-link">{title}</a>)
                : title}
              {it.body && <div className="mt-1 text-sm text-muted-foreground leading-relaxed">{it.body}</div>}
            </div>
            {it.meta ? <span className="pm-mono text-meta text-muted-foreground whitespace-nowrap pt-0.5">{it.meta}</span> : <span />}
          </li>
        );
      })}
    </ol>
  );
}
