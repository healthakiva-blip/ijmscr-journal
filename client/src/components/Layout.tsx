import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Menu, X, Sun, Moon, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Author Guidelines", href: "/guidelines" },
  { label: "Submit Manuscript", href: "/submit" },
  { label: "Archive", href: "/archive" },
  { label: "Editorial Board", href: "/editorial-board" },
  { label: "Policies", href: "/policies" },
  { label: "Contact", href: "/contact" },
];

function JournalLogo() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-label="IJMSCR Logo">
      <rect x="2" y="2" width="36" height="36" rx="4" stroke="currentColor" strokeWidth="2"/>
      <path d="M8 10h24M8 14h24M8 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
      <text x="20" y="33" textAnchor="middle" fill="currentColor" fontFamily="'Source Serif 4', Georgia, serif" fontSize="12" fontWeight="700">IJ</text>
    </svg>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => 
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top accent bar */}
      <div className="h-1 journal-gradient dark:journal-gradient-dark" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top row: Logo + Journal name */}
          <div className="flex items-center justify-between py-3">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer" data-testid="link-home">
                <div className="text-primary">
                  <JournalLogo />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-foreground leading-tight tracking-tight">
                    IJMSCR
                  </div>
                  <div className="text-xs text-muted-foreground leading-tight hidden sm:block">
                    International Journal of Medical Sciences & Clinical Research
                  </div>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDark(!isDark)}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                data-testid="button-theme-toggle"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              
              <Link href="/submit">
                <Button size="sm" className="hidden sm:flex" data-testid="button-submit-nav">
                  Submit Manuscript
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1 pb-2 overflow-x-auto" data-testid="nav-main">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span
                  className={`px-3 py-1.5 text-sm rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    location === item.href
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-background">
            <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span
                    className={`block px-3 py-2 text-sm rounded-md cursor-pointer ${
                      location === item.href
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Journal info */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="text-primary"><JournalLogo /></div>
                <span className="font-serif font-bold text-lg">IJMSCR</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Peer-reviewed, open-access, multidisciplinary medical journal published by Akiva Health.
              </p>
              <p className="text-xs text-muted-foreground mt-2">ISSN: Application in progress</p>
            </div>

            {/* Quick links */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Quick Links</h4>
              <ul className="space-y-2">
                {[
                  { label: "About", href: "/about" },
                  { label: "Author Guidelines", href: "/guidelines" },
                  { label: "Submit Manuscript", href: "/submit" },
                  { label: "Archive", href: "/archive" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Policies */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Policies</h4>
              <ul className="space-y-2">
                {[
                  { label: "Publication Ethics", href: "/ethics" },
                  { label: "Peer Review Process", href: "/peer-review" },
                  { label: "All Policies", href: "/policies" },
                  { label: "Editorial Board", href: "/editorial-board" },
                ].map((link, i) => (
                  <li key={i}>
                    <Link href={link.href}>
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Contact</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Editor-in-Chief: Dr. Akhileshwar Reddy</p>
                <p>
                  <a href="mailto:support@akivahealth.com" className="hover:text-primary transition-colors" target="_blank" rel="noopener noreferrer">
                    support@akivahealth.com
                  </a>
                </p>
                <p>Published by Akiva Health</p>
                <p>Jaipur, Rajasthan, India</p>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} IJMSCR. All rights reserved. Published by Akiva Health.
            </p>
            <p className="text-xs text-muted-foreground">
              Open Access under CC BY 4.0 License
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
