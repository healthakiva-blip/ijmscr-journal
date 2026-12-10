import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { FileText, Send, Search, Sun, Moon, Compass, ArrowRight } from "lucide-react";
import {
  CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from "@/components/ui/command";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ARTICLES, searchArticles } from "@/lib/content";
import { withViewTransition } from "@/lib/motion";
import { setSmoothScrollPaused } from "@/lib/smooth";

/*
 * Cmd/Ctrl + K anywhere: one box to jump to any article or page (cmdk, MIT, github.com/pacocoursey/cmdk).
 * Article matches come from the same MiniSearch index as the Articles page.
 */

const PAGES: Array<[string, string, string]> = [
  ["Submit a manuscript", "/submit", "authors submission upload"],
  ["Track a manuscript", "/track", "status manuscript id"],
  ["Author guidelines", "/guidelines", "format references word count"],
  ["Fees and waivers", "/fees", "apc price waiver cost"],
  ["Peer review", "/peer-review", "double blind reviewers"],
  ["Ethics and integrity", "/ethics", "iec consent cope icmje ai"],
  ["About the journal", "/about", "aims scope indexing"],
  ["Editorial board", "/editorial-board", "editors reviewers join"],
  ["Policies", "/policies", "open access licence archiving"],
  ["Publisher and ownership", "/publisher", "owner complaints"],
  ["Partner with us", "/partners", "institutions societies"],
  ["Contact the editorial office", "/contact", "email help"],
  ["All articles", "/articles", "browse search"],
];

export default function CommandPalette({ open, onOpenChange, isDark, onToggleTheme }: {
  open: boolean; onOpenChange: (o: boolean) => void; isDark: boolean; onToggleTheme: () => void;
}) {
  const [, rawNavigate] = useLocation();
  const navigate = useMemo(() => withViewTransition(rawNavigate), [rawNavigate]);
  const [q, setQ] = useState("");

  useEffect(() => { setSmoothScrollPaused(open); if (!open) setQ(""); }, [open]);

  const query = q.trim().toLowerCase();
  const articles = (query ? searchArticles(q) : ARTICLES).slice(0, 6);
  const pages = query
    ? PAGES.filter(([label, , words]) => query.split(/\s+/).every((t) => `${label} ${words}`.toLowerCase().includes(t)))
    : PAGES;
  const showTheme = !query || "theme dark light mode appearance".includes(query);
  const go = (href: string) => { onOpenChange(false); navigate(href); };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <DialogTitle className="sr-only">Search the journal</DialogTitle>
      <DialogDescription className="sr-only">Type to find articles and pages. Use the arrow keys to move and Enter to open.</DialogDescription>
      <CommandInput placeholder="Search articles, authors, pages…" value={q} onValueChange={setQ} />
      <CommandList className="max-h-[60vh]" data-lenis-prevent>
        {!articles.length && !pages.length && !showTheme && <div className="py-6 text-center text-sm">
          No match. <button type="button" className="text-primary underline underline-offset-4" onClick={() => go(`/articles?q=${encodeURIComponent(q)}`)}>Search all articles for “{q}”</button>
        </div>}
        {articles.length > 0 && (
          <CommandGroup heading="Articles">
            {articles.map((a) => (
              <CommandItem key={a.slug} value={`article ${a.title} ${a.authors.join(" ")} ${a.keywords.join(" ")}`} onSelect={() => go(`/articles/${a.slug}`)}>
                <FileText className="text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{a.specialty} · {a.authors.slice(0, 3).join(", ")}{a.authors.length > 3 ? " et al." : ""}</div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {pages.length > 0 && <CommandSeparator />}
        {pages.length > 0 && <CommandGroup heading="Pages">
          {pages.map(([label, href, words]) => (
            <CommandItem key={href} value={`page ${label} ${words}`} onSelect={() => go(href)}>
              {href === "/submit" ? <Send aria-hidden="true" /> : <Compass aria-hidden="true" />} {label}
              <CommandShortcut><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>}
        {q.trim() && (
          <CommandGroup heading="Search">
            <CommandItem value={`search all ${q}`} onSelect={() => go(`/articles?q=${encodeURIComponent(q)}`)}>
              <Search aria-hidden="true" /> Search all articles for “{q}”
            </CommandItem>
          </CommandGroup>
        )}
        {showTheme && <CommandSeparator />}
        {showTheme && <CommandGroup heading="Settings">
          <CommandItem value="theme dark light mode appearance" onSelect={() => { onToggleTheme(); onOpenChange(false); }}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />} Switch to {isDark ? "light" : "dark"} mode
          </CommandItem>
        </CommandGroup>}
      </CommandList>
    </CommandDialog>
  );
}
