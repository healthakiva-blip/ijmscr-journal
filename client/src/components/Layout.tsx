import Seam from "@/components/motion/Seam";
import { Link, useLocation } from "wouter";
import { useState, useEffect, type ComponentType } from "react";
import { Menu, X, Sun, Moon, Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { JOURNAL } from "@shared/journal";
import { useScrollReveal, withViewTransition } from "@/lib/motion";

type NavLink = { label: string; href: string; desc?: string };
type NavGroup = { label: string; items: NavLink[] };

const NAV: Array<NavLink | NavGroup> = [
  { label: "Articles", href: "/articles" },
  {
    label: "For authors",
    items: [
      { label: "Submit a manuscript", href: "/submit", desc: "Online submission in about 10 minutes" },
      { label: "Track a manuscript", href: "/track", desc: "Check the status of your submission" },
      { label: "Author guidelines", href: "/guidelines", desc: "Article types, formatting, references" },
      { label: "Fees & waivers", href: "/fees", desc: "APC, partner rate and waiver policy" },
      { label: "Peer review", href: "/peer-review", desc: "How every manuscript is evaluated" },
      { label: "Ethics & integrity", href: "/ethics", desc: "COPE, ICMJE, consent, AI use" },
    ],
  },
  {
    label: "About",
    items: [
      { label: "About the journal", href: "/about", desc: "Aims, scope and indexing status" },
      { label: "Editorial board", href: "/editorial-board", desc: "Editors and reviewer network" },
      { label: "Policies", href: "/policies", desc: "Open access, licensing, archiving" },
      { label: "Publisher & ownership", href: "/publisher", desc: "Ownership, independence, complaints" },
      { label: "Partner with us", href: "/partners", desc: "Institutions, societies, editors" },
      { label: "Contact", href: "/contact", desc: "Editorial office" },
    ],
  },
];

/** The mark: one square of red ink, the journal's signature (also the favicon) */
export function LogoMark({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return <span aria-hidden="true" className={`block bg-primary shrink-0 ${className}`} />;
}

function Wordmark() {
  return (
    <div className="leading-none">
      <div className="font-serif text-xl font-medium tracking-[-0.01em] text-foreground">{JOURNAL.shortName}</div>
      <div className="text-xs text-muted-foreground mt-1 hidden sm:block">{JOURNAL.subtitle}</div>
    </div>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const revealScope = useScrollReveal<HTMLElement>(location);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  type PaletteProps = { open: boolean; onOpenChange: (o: boolean) => void; isDark: boolean; onToggleTheme: () => void };
  const [Palette, setPalette] = useState<ComponentType<PaletteProps> | null>(null);
  // The search palette's code loads the first time it is opened (or when the browser is idle)
  useEffect(() => {
    if (Palette) return;
    const load = () => import("@/components/CommandPalette").then((m) => setPalette(() => m.default));
    if (paletteOpen) { load(); return; }
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(load) : window.setTimeout(load, 2500);
    return () => { if (!w.requestIdleCallback) clearTimeout(id); };
  }, [paletteOpen, Palette]);
  // Unknown until the browser reports its platform; the shortcut hint is filled in then (no text swap = no layout shift)
  const [isMac, setIsMac] = useState<boolean | null>(null);

  // The Cmd/Ctrl+K and / shortcuts for the search palette
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable=true]");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setPaletteOpen((o) => !o); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setPaletteOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Theme: start from what the inline script in index.html applied (saved choice or system setting)
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);
  // The switch happens inside a view transition, so the whole page cross-fades once instead of each
  // element running its own colour transition at a slightly different moment.
  const toggleTheme = withViewTransition(() => {
    const next = !document.documentElement.classList.contains("dark");
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", next ? "#161513" : "#f7f4ee"));
    try { localStorage.setItem("pm-theme", next ? "dark" : "light"); } catch { /* ignore */ }
  });

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location]);

  const isActive = (href: string) => location === href || location.startsWith(href + "/");

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="pm-skip">Skip to content</a>
      {import.meta.env.VITE_PREVIEW === "1" && (
        <p className="bg-foreground text-background text-xs text-center px-4 py-2">
          Preview build. The article shown is a labelled test file, and the forms are not connected.
        </p>
      )}
      {/* Running head: folio information, desktop only, scrolls away. Static values only, so server and client render the same. */}
      <div className="hidden lg:block h-8 border-b bg-background text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <span className="pm-mono text-foreground">Volume 1 · {JOURNAL.firstYear}</span>
          <span className="text-muted-foreground">
            Open access · {JOURNAL.license.name} · {JOURNAL.eissn ? `eISSN ${JOURNAL.eissn}` : "eISSN application in progress"}
          </span>
        </div>
      </div>
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="pm-progress" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <Link href="/" className="flex items-start gap-3 shrink-0" data-testid="link-home">
            <LogoMark className="h-[18px] w-[18px] mt-px" />
            <Wordmark />
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4" data-testid="nav-main">
            {NAV.map((item) =>
              "href" in item ? (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`inline-flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors duration-fast ${
                    isActive(item.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive(item.href) && <span className="pm-square h-1.5 w-1.5" aria-hidden="true" />}
                  {item.label}
                </Link>
              ) : (
                <DropdownMenu key={item.label} modal={false}>
                  <DropdownMenuTrigger className={`px-3 py-2 text-sm rounded-md transition-colors duration-fast hover:text-foreground flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${item.items.some((s) => isActive(s.href)) ? "text-foreground" : "text-muted-foreground"}`}>
                    {item.items.some((s) => isActive(s.href)) && <span className="pm-square h-1.5 w-1.5" aria-hidden="true" />}
                    {item.label} <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 p-1.5">
                    {item.items.map((sub) => (
                      <DropdownMenuItem key={sub.href} onSelect={() => navigate(sub.href)} className="flex flex-col items-start gap-0.5 py-2 cursor-pointer">
                        <span className="text-sm font-medium">{sub.label}</span>
                        {sub.desc && <span className="text-xs text-muted-foreground">{sub.desc}</span>}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" title="Search the journal" aria-keyshortcuts={isMac === false ? "Control+K" : "Meta+K"} onClick={() => setPaletteOpen(true)} data-testid="button-search-nav"
              className="h-9 gap-2 px-2.5 lg:pr-1.5 lg:border lg:bg-card text-muted-foreground">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only lg:not-sr-only text-xs">Search</span>
              <kbd className="hidden lg:inline-block w-[3.25rem] h-5 leading-4 text-center pm-mono text-xs rounded border bg-background px-1.5 py-0.5" aria-hidden="true">{isMac === null ? "" : isMac ? "⌘ K" : "Ctrl K"}</kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
              data-testid="button-theme-toggle"
            >
              {isDark ? <Sun className="h-4 w-4" strokeWidth={1.5} /> : <Moon className="h-4 w-4" strokeWidth={1.5} />}
            </Button>
            {/* On Home the hero carries the red Submit; the header one steps back to an outline so red appears once per screen */}
            <Button asChild size="sm" variant={location === "/" ? "outline" : "submit"} className="hidden sm:flex gap-1.5 ml-1" data-testid="button-submit-nav">
              <Link href="/submit">Submit</Link>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Close menu" : "Menu"} aria-expanded={mobileOpen} aria-controls="mobile-menu" data-testid="button-mobile-menu">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-menu" className="md:hidden border-t bg-background max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain"
            onKeyDown={(e) => { if (e.key === "Escape") setMobileOpen(false); }}>
            <nav aria-label="Main" className="max-w-7xl mx-auto px-4 py-3 flex flex-col">
              {NAV.map((item, gi) => {
                const links = "href" in item ? [item] : item.items;
                return (
                  <div key={item.label} className={gi > 0 ? "border-t mt-2 pt-2" : ""}>
                    {!("href" in item) && <p className="text-meta text-muted-foreground pt-2 pb-1">{item.label}</p>}
                    {links.map((l) => (
                      <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}
                        className="flex items-center gap-2.5 min-h-11 text-base text-foreground">
                        {isActive(l.href) && <span className="pm-square h-1.5 w-1.5" aria-hidden="true" />}
                        {l.label}
                      </Link>
                    ))}
                  </div>
                );
              })}
              <Button asChild variant="submit" className="mt-3 sm:hidden">
                <Link href="/submit">Submit a manuscript</Link>
              </Button>
            </nav>
          </div>
        )}
      </header>

      <main id="main" ref={revealScope} className="flex-1">{children}</main>
      {Palette && <Palette open={paletteOpen} onOpenChange={setPaletteOpen} isDark={isDark} onToggleTheme={toggleTheme} />}

      <Seam from="page" to="colophon" />
      <footer className="bg-muted text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-0 pb-12 grid gap-x-6 gap-y-10 grid-cols-2 lg:grid-cols-6">
          <div className="col-span-2 space-y-4">
            <div className="flex items-start gap-3">
              <LogoMark className="h-[18px] w-[18px] mt-px" />
              <Wordmark />
            </div>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">{JOURNAL.scope}</p>
            <p className="pm-mono text-xs text-muted-foreground">
              {JOURNAL.eissn ? `eISSN ${JOURNAL.eissn}` : "eISSN: application in progress"} · {JOURNAL.license.name}
            </p>
          </div>
          {[
            { h: "Publish", l: [["Submit manuscript", "/submit"], ["Track manuscript", "/track"], ["Author guidelines", "/guidelines"], ["Fees & waivers", "/fees"], ["Peer review", "/peer-review"], ["Ethics", "/ethics"]] },
            { h: "Journal", l: [["Articles", "/articles"], ["About", "/about"], ["Editorial board", "/editorial-board"], ["Policies", "/policies"], ["Publisher & ownership", "/publisher"], ["Contact", "/contact"]] },
          ].map((col) => (
            <div key={col.h}>
              <div className="pm-eyebrow mb-3">{col.h}</div>
              <ul className="space-y-1 text-sm">
                {col.l.map(([label, href]) => (
                  <li key={href}><Link href={href} className="inline-block py-1 text-foreground/80 transition-colors duration-fast hover:text-foreground hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <div className="pm-eyebrow mb-3">Machine access</div>
            <ul className="space-y-1 text-sm">
              <li><a href="/oai?verb=Identify" className="inline-block py-1 text-foreground/80 transition-colors duration-fast hover:text-foreground hover:underline">OAI-PMH <span className="pm-mono text-xs">/oai</span></a></li>
              <li><a href="/sitemap.xml" className="inline-block py-1 text-foreground/80 transition-colors duration-fast hover:text-foreground hover:underline">Sitemap <span className="pm-mono text-xs">/sitemap.xml</span></a></li>
              <li><a href="/feed.xml" className="inline-block py-1 text-foreground/80 transition-colors duration-fast hover:text-foreground hover:underline">RSS feed <span className="pm-mono text-xs">/feed.xml</span></a></li>
            </ul>
          </div>
          <div>
            <div className="pm-eyebrow mb-3">Colophon</div>
            <p className="text-meta text-muted-foreground">
              Set in Source Serif 4, IBM Plex Sans and IBM Plex Mono.
            </p>
          </div>
        </div>
        <div className="border-t">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row gap-2 justify-between text-xs text-muted-foreground">
            <span className="leading-relaxed">© <span suppressHydrationWarning>{new Date().getFullYear()}</span> {JOURNAL.publisherLegal.name}. Articles are open access under {JOURNAL.license.name}.{" "}
              <span className="whitespace-nowrap"><Link href="/privacy" className="inline-block py-1 hover:text-foreground hover:underline">Privacy</Link> · <Link href="/terms" className="inline-block py-1 hover:text-foreground hover:underline">Terms</Link> · <a href="/third-party-notices.txt" className="inline-block py-1 hover:text-foreground hover:underline">Open-source credits</a></span></span>
            <a href={JOURNAL.publisherUrl} className="py-1 hover:text-foreground" target="_blank" rel="noopener noreferrer">
              Published by <span className="text-foreground">{JOURNAL.publisher}</span>, {JOURNAL.publisherLocation}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
