import { Link } from "wouter";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen, FileText, Users, Shield, Clock, Globe,
  ArrowRight, CheckCircle, Send, Search
} from "lucide-react";

const articleTypes = [
  "Original Research",
  "Case Reports",
  "Review Articles",
  "Short Communications",
  "Meta-Analyses",
  "Letters to the Editor",
];

const specialties = [
  "Anatomy", "Physiology", "Biochemistry", "Pathology", "Microbiology",
  "Pharmacology", "Community Medicine", "General Medicine", "Surgery",
  "OBG", "Pediatrics", "Orthopedics", "Ophthalmology", "ENT",
  "Psychiatry", "Anesthesiology", "Radiology", "Super Specialties"
];

const stats = [
  { label: "Peer Review", value: "Double-Blind", icon: Shield },
  { label: "Decision Time", value: "2-4 Weeks", icon: Clock },
  { label: "Access", value: "Open Access", icon: Globe },
  { label: "Article Types", value: "6 Categories", icon: FileText },
];

export default function Home() {
  return (
    <Layout>
      {/* Hero */}
      <section className="journal-gradient dark:journal-gradient-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4 bg-white/15 text-white border-white/20 hover:bg-white/20">
              Open Access &middot; Peer-Reviewed &middot; Multidisciplinary
            </Badge>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 text-white" data-testid="text-hero-title">
              International Journal of Medical Sciences &amp; Clinical Research
            </h1>
            <p className="text-lg sm:text-xl text-white/85 leading-relaxed mb-8 max-w-2xl">
              IJMSCR publishes high-quality, peer-reviewed research across all medical specialties. 
              Fast turnaround. Rigorous review. Global reach.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/submit">
                <Button size="lg" variant="secondary" className="gap-2 font-semibold" data-testid="button-submit-hero">
                  <Send className="h-4 w-4" /> Submit Manuscript
                </Button>
              </Link>
              <Link href="/archive">
                <Button size="lg" variant="ghost" className="gap-2 text-white border-white/30 border hover:bg-white/10 hover:text-white" data-testid="button-archive-hero">
                  <Search className="h-4 w-4" /> Browse Archive
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats row */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x">
            {stats.map((stat) => (
              <div key={stat.label} className="py-6 px-4 sm:px-6 text-center">
                <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <div className="font-semibold text-sm">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-5 gap-12">
            <div className="lg:col-span-3">
              <h2 className="font-serif text-2xl font-bold mb-4" data-testid="text-about-heading">About IJMSCR</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                <p>
                  The International Journal of Medical Sciences and Clinical Research (IJMSCR) is a 
                  peer-reviewed, open-access, multidisciplinary journal published by Akiva Health. 
                  IJMSCR accepts original research, case reports, review articles, short communications, 
                  meta-analyses, and letters to the editor across all medical specialties — pre-clinical, 
                  para-clinical, clinical, and super specialty.
                </p>
                <p className="mt-3">
                  Our mission is to provide a credible, fast-turnaround platform for Indian PG students, 
                  medical faculty, residents, and researchers worldwide to publish their work with 
                  rigorous peer review and ethical standards.
                </p>
              </div>
              <Link href="/about">
                <Button variant="link" className="px-0 mt-4 gap-1" data-testid="link-read-more">
                  Read more about IJMSCR <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="lg:col-span-2">
              <Card className="bg-muted/30">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-sm mb-4">Why Publish With Us</h3>
                  <ul className="space-y-3">
                    {[
                      "Double-blind peer review",
                      "Fast editorial decisions (2–4 weeks)",
                      "Open access under CC BY 4.0",
                      "No hidden charges",
                      "COPE-compliant ethics standards",
                      "DOI for every article",
                      "Indexing applications in progress",
                      "Institutional discount available",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Article types */}
      <section className="py-16 bg-muted/20 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-serif text-2xl font-bold mb-2 text-center">We Accept</h2>
          <p className="text-sm text-muted-foreground text-center mb-8">Across all medical specialties</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {articleTypes.map((type) => (
              <Card key={type} className="text-center hover:border-primary/30 transition-colors">
                <CardContent className="p-4">
                  <FileText className="h-5 w-5 text-primary mx-auto mb-2" />
                  <span className="text-sm font-medium">{type}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-serif text-2xl font-bold mb-2 text-center">Scope & Specialties</h2>
          <p className="text-sm text-muted-foreground text-center mb-8 max-w-xl mx-auto">
            IJMSCR covers all medical disciplines including but not limited to:
          </p>
          <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
            {specialties.map((s) => (
              <Badge key={s} variant="outline" className="text-sm py-1.5 px-3">
                {s}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Editor & Publisher */}
      <section className="py-16 bg-muted/20 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-2xl font-bold mb-4">Editor-in-Chief</h2>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="font-semibold text-lg">Dr. Akhileshwar Reddy</h3>
            <p className="text-sm text-muted-foreground mt-1">MBBS, MD (Community Medicine)</p>
            <p className="text-sm text-muted-foreground">Publisher &amp; Editor-in-Chief, IJMSCR</p>
            <p className="text-sm text-muted-foreground">Founder, Akiva Health</p>
            <div className="mt-6">
              <Link href="/editorial-board">
                <Button variant="outline" className="gap-2">
                  View Editorial Board <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-serif text-2xl font-bold mb-3 text-white">Ready to Publish?</h2>
          <p className="text-white/80 mb-6 max-w-xl mx-auto">
            Submit your manuscript today. Our editorial team provides constructive feedback with fast turnaround times.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/submit">
              <Button size="lg" variant="secondary" className="gap-2 font-semibold">
                <Send className="h-4 w-4" /> Submit Now
              </Button>
            </Link>
            <Link href="/guidelines">
              <Button size="lg" variant="ghost" className="gap-2 text-white border-white/30 border hover:bg-white/10 hover:text-white">
                <BookOpen className="h-4 w-4" /> Author Guidelines
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
