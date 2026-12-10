import { JOURNAL } from "@shared/journal";
import { prefersReducedMotion } from "@/lib/motion";
import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { submitContactForm } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";
import {
  Building2, GraduationCap, Globe, Users, Handshake, Award,
  BookOpen, CheckCircle, ArrowRight, Mail, MapPin, Shield,
  Star, Microscope, Stethoscope, Heart, Send, Loader2,
  ExternalLink, Landmark
} from "lucide-react";
import { Link } from "wouter";

/* ────────────────────────────────────────── */
/* TYPES                                      */
/* ────────────────────────────────────────── */

interface PartnerInstitution {
  name: string;
  type: "university" | "hospital" | "research" | "society" | "government";
  location: string;
  country: string;
  partnerSince: string;
  description: string;
  website?: string;
  logo?: string;
  benefits: string[];
  tier: "founding" | "premium" | "standard";
}

interface Committee {
  name: string;
  description: string;
  icon: typeof Building2;
  members: { name: string; role: string; affiliation: string; country: string }[];
}

interface Membership {
  name: string;
  logo?: string;
  url: string;
  status: "member" | "applied" | "planned" | "follows";
  description: string;
}

/* ────────────────────────────────────────── */
/* DATA                                       */
/* ────────────────────────────────────────── */

const committees: Committee[] = [
  {
    name: "Editorial Advisory Board",
    description: "Senior experts who provide strategic direction on the journal's scope, quality standards, and growth trajectory. They advise on special issues, thematic series, and indexing strategy.",
    icon: BookOpen,
    members: [
      { name: "Position Open", role: "Advisor — Internal Medicine", affiliation: "To be appointed", country: "India" },
      { name: "Position Open", role: "Advisor — Surgery", affiliation: "To be appointed", country: "India" },
      { name: "Position Open", role: "Advisor — Public Health", affiliation: "To be appointed", country: "International" },
    ],
  },
  {
    name: "Ethics & Integrity Committee",
    description: "Handles complaints regarding publication misconduct, plagiarism disputes, authorship conflicts, and ethical concerns. Follows COPE (Committee on Publication Ethics) flowcharts for all cases.",
    icon: Shield,
    members: [
      { name: "Dr. Akhileshwar Reddy", role: "Chair", affiliation: "Akiva Health, Jaipur", country: "India" },
      { name: "Position Open", role: "Member — Bioethics Expert", affiliation: "To be appointed", country: "India" },
      { name: "Position Open", role: "Member — Legal Advisor", affiliation: "To be appointed", country: "India" },
    ],
  },
  {
    name: "Statistical Review Panel",
    description: "Reviews statistical methodology, sample size adequacy, and analytical approaches in original research manuscripts. Ensures reproducibility and appropriate interpretation of data.",
    icon: Microscope,
    members: [
      { name: "Position Open", role: "Lead Statistician", affiliation: "To be appointed", country: "India" },
      { name: "Position Open", role: "Biostatistics Reviewer", affiliation: "To be appointed", country: "International" },
    ],
  },
  {
    name: "Young Researchers Forum",
    description: "A mentorship initiative for PG students, residents, and early-career researchers. Members receive guidance on manuscript preparation, research design, and career development in academic publishing.",
    icon: GraduationCap,
    members: [
      { name: "Position Open", role: "Coordinator", affiliation: "To be appointed", country: "India" },
      { name: "Open for applications", role: "Members (PG students & residents)", affiliation: "Any institution", country: "Any" },
    ],
  },
  {
    name: "International Ambassador Network",
    description: "Faculty members from different countries who represent Project Medicine in their region — promoting submissions, identifying reviewers, and building collaborative research networks.",
    icon: Globe,
    members: [
      { name: "Position Open", role: "South Asia Ambassador", affiliation: "To be appointed", country: "Nepal / Bangladesh / Sri Lanka" },
      { name: "Position Open", role: "Middle East Ambassador", affiliation: "To be appointed", country: "Saudi Arabia / UAE" },
      { name: "Position Open", role: "Africa Ambassador", affiliation: "To be appointed", country: "Nigeria / Kenya / Egypt" },
      { name: "Position Open", role: "Southeast Asia Ambassador", affiliation: "To be appointed", country: "Malaysia / Indonesia / Thailand" },
    ],
  },
];

const organizationMemberships: Membership[] = [
  {
    name: "COPE — Committee on Publication Ethics",
    url: "https://publicationethics.org",
    status: "planned",
    description: "International body providing guidance on ethical standards in scholarly publishing. Project Medicine follows the COPE Core Practices; membership application is planned.",
  },
  {
    name: "DOAJ — Directory of Open Access Journals",
    url: "https://doaj.org",
    status: "planned",
    description: "Curated directory of open access journals. Application planned after publishing 10+ articles (Year 1-2).",
  },
  {
    name: "CrossRef",
    url: "https://www.crossref.org",
    status: "planned",
    description: "DOI registration agency for scholarly content. Membership application is in preparation; DOIs will be assigned to every article once it is active.",
  },
  {
    name: "ORCID",
    url: "https://orcid.org",
    status: "planned",
    description: "Open Researcher & Contributor ID. Integration planned to link all authors to their unique researcher identifiers.",
  },
  {
    name: "ICMJE — International Committee of Medical Journal Editors",
    url: "https://www.icmje.org",
    status: "follows",
    description: "Project Medicine follows the ICMJE Recommendations for the Conduct, Reporting, Editing, and Publication of Scholarly Work in Medical Journals.",
  },
  {
    name: "Creative Commons",
    url: "https://creativecommons.org",
    status: "follows",
    description: "All Project Medicine articles are published under the CC BY 4.0 International License, enabling maximum reuse and dissemination.",
  },
];

const partnershipTiers = [
  {
    tier: "Founding Partner",
    icon: Star,
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
    benefits: [
      "Logo displayed on homepage and Partners page",
      "Flat US$200 APC for affiliated corresponding authors",
      "Annual co-branded research award for best PG thesis",
      "Joint workshop/webinar collaboration opportunities",
    ],
    ideal: "Medical colleges, universities, and large hospitals seeking long-term research partnership",
  },
  {
    tier: "Academic Partner",
    icon: GraduationCap,
    color: "text-primary",
    bg: "bg-primary/5 border-primary/20",
    benefits: [
      "Listed on Partners page with institution profile",
      "Flat US$200 APC for affiliated corresponding authors",
      "Co-branded publication certificates",
      "Annual research collaboration opportunity",
      "Access to journal analytics dashboard",
    ],
    ideal: "Medical colleges and departments looking to encourage faculty publications",
  },
  {
    tier: "Society Partner",
    icon: Users,
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800",
    benefits: [
      "Listed on Partners page as affiliated society",
      "Special issue or supplement collaboration",
      "Discounted conference proceedings publication",
      "Society members may request APC consideration",
      "Cross-promotion on respective websites",
    ],
    ideal: "Medical associations, specialty societies, and professional organizations",
  },
];

/* ────────────────────────────────────────── */
/* COMPONENT                                  */
/* ────────────────────────────────────────── */

function StatusBadge({ status }: { status: Membership["status"] }) {
  const map: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
    member: { label: "Active", variant: "default" },
    follows: { label: "Follows", variant: "secondary" },
    applied: { label: "Applied", variant: "secondary" },
    planned: { label: "Planned", variant: "outline" },
  };
  const s = map[status] || map.planned;
  return <Badge variant={s.variant} className="text-xs">{s.label}</Badge>;
}

export default function Partners() {
  const { toast } = useToast();
  const [formSent, setFormSent] = useState(false);

  const inquiryMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      return submitContactForm({ ...data, subject: "partnership_inquiry" });
    },
    onSuccess: () => {
      setFormSent(true);
      toast({ title: "Partnership inquiry sent successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to send inquiry", description: err.message, variant: "destructive" });
    },
  });

  const handleInquiry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    inquiryMutation.mutate(Object.fromEntries(fd) as Record<string, string>);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <Handshake className="h-8 w-8 text-white/80" />
            <h1 className="font-serif text-3xl font-semibold text-white">Partners & affiliations</h1>
          </div>
          <p className="text-white/80 max-w-2xl">
            Institutional partnerships, advisory committees, organizational memberships, and collaborative networks that strengthen Project Medicine's mission.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Quick Navigation ─────────────────── */}
        <nav aria-label="On this page" className="flex flex-wrap gap-2 mb-10">
          {[["Founding partners", "founding-partners"], ["Partnership tiers", "partnership-tiers"], ["Committees", "committees"], ["Memberships", "memberships"], ["Become a partner", "become-a-partner"]].map(([label, id]) => (
            <Button key={id} asChild variant="outline" size="sm" className="text-xs" data-testid={`nav-${id}`}>
              <a href={`#${id}`}>{label}</a>
            </Button>
          ))}
        </nav>

        {/* ── Founding partners ─────────────────── */}
        <section id="founding-partners" className="mb-14">
          <div className="rounded-2xl border border-dashed p-8 sm:p-10 pm-grid-light grid lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2">
              <div className="pm-eyebrow text-primary mb-2">Founding partners</div>
              <h2 className="font-serif text-2xl font-semibold mb-2">Founding partner places are open</h2>
              <p className="text-sm text-muted-foreground">
                We are inviting medical colleges, hospitals, universities and professional societies worldwide to become
                founding partners. Partners are listed here only after a written agreement is in place.
              </p>
            </div>
            <Button
              onClick={() => document.getElementById("become-a-partner")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" })}
              className="gap-2"
              data-testid="button-become-partner-cta"
            >
              <Handshake className="h-4 w-4" /> Express interest
            </Button>
          </div>
        </section>

        {/* ── Partnership Tiers ────────────────── */}
        <section id="partnership-tiers" className="mb-14">
          <h2 className="font-serif text-xl font-semibold mb-2 flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Partnership tiers
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Three levels of institutional partnership, each designed to meet different collaboration needs. Partnerships are free; the partner benefit is a flat US$200 APC for affiliated corresponding authors.
          </p>

          <div className="grid md:grid-cols-3 gap-5">
            {partnershipTiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <Card key={tier.tier} className={`border ${tier.bg}`} data-testid={`card-tier-${tier.tier.toLowerCase().replace(/\s+/g, "-")}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className={`h-5 w-5 ${tier.color}`} />
                      <CardTitle className="text-base">{tier.tier}</CardTitle>
                    </div>
                    <CardDescription className="text-xs">{tier.ideal}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {tier.benefits.map((b, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle className={`h-4 w-4 mt-0.5 shrink-0 ${tier.color}`} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Committees & Groups ──────────────── */}
        <section id="committees" className="mb-14">
          <h2 className="font-serif text-xl font-semibold mb-2 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Committees & advisory groups
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Specialized committees that support the journal's operations, quality assurance, and community building.
          </p>

          <div className="space-y-5">
            {committees.map((committee) => {
              const Icon = committee.icon;
              return (
                <Card key={committee.name} data-testid={`card-committee-${committee.name.toLowerCase().replace(/\s+/g, "-")}`}>
                  <CardContent className="p-5">
                    <div className="flex flex-col lg:flex-row gap-5">
                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4 text-primary" />
                          </div>
                          <h3 className="font-semibold text-base">{committee.name}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{committee.description}</p>
                      </div>
                      {/* Members */}
                      <div className="lg:w-80 shrink-0">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Members</p>
                        <div className="space-y-2">
                          {committee.members.map((m, i) => (
                            <div key={i} className="flex items-start gap-2 text-sm">
                              <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${m.name.includes("Open") || m.name.includes("application") ? "bg-amber-400" : "bg-primary"}`} />
                              <div>
                                <span className={m.name.includes("Open") || m.name.includes("application") ? "text-amber-800 dark:text-amber-300 italic" : "font-medium"}>
                                  {m.name}
                                </span>
                                <span className="text-muted-foreground"> — {m.role}</span>
                                {!m.name.includes("Open") && !m.name.includes("application") && (
                                  <p className="text-xs text-muted-foreground">{m.affiliation}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Organizational Memberships ────────── */}
        <section id="memberships" className="mb-14">
          <h2 className="font-serif text-xl font-semibold mb-2 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            Organizational memberships & affiliations
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Standards bodies, registries, and organizations whose guidelines Project Medicine follows or is a member of.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {organizationMemberships.map((org) => (
              <Card key={org.name} className="hover:border-primary/30 transition-colors" data-testid={`card-org-${org.name.split("—")[0].trim().toLowerCase().replace(/\s+/g, "-")}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-sm leading-tight">{org.name}</h3>
                    <StatusBadge status={org.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{org.description}</p>
                  <a
                    href={org.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 py-1 text-xs text-primary hover:underline"
                  >
                    Visit website <ExternalLink className="h-3 w-3" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ── Become a Partner / Inquiry Form ──── */}
        <section id="become-a-partner" className="mb-14">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Info Column */}
            <div className="lg:col-span-2 space-y-5">
              <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
                <Handshake className="h-5 w-5 text-primary" />
                Become a partner
              </h2>
              <p className="text-sm text-muted-foreground">
                We welcome partnership inquiries from medical colleges, hospitals, research institutions, professional societies, and government health bodies.
              </p>

              <Card className="pm-ink text-white border-0">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-3 text-white">Why partner with Project Medicine?</h3>
                  <ul className="space-y-2 text-sm text-white/90">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                      <span>Dedicated publication support for your faculty and PG students</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                      <span>Author workshops on research methods and writing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                      <span>Discounted or waived publication fees</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                      <span>Co-branded research excellence certificates</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                      <span>Help build a credible, open-access journal from the start</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-sm mb-2">Direct contact</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-primary shrink-0" />
                      <a href="mailto:support@akivahealth.com" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">support@akivahealth.com</a>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <span>{JOURNAL.publisherLegal.name}, {JOURNAL.publisherLegal.address}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-3">
              {formSent ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-4">
                      <CheckCircle className="h-8 w-8" />
                    </div>
                    <h2 className="font-serif text-xl font-semibold mb-2">Inquiry received</h2>
                    <p className="text-muted-foreground text-sm mb-4">
                      Thank you for your interest in partnering with Project Medicine. Our team will review your inquiry and respond within 3–5 business days.
                    </p>
                    <Button variant="outline" onClick={() => setFormSent(false)}>Submit another inquiry</Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Partnership inquiry</CardTitle>
                    <CardDescription>Fill out the form to express interest in partnering with Project Medicine.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleInquiry} className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Contact Person *</Label>
                          <Input id="name" name="name" required placeholder="Full name and designation" className="mt-1" data-testid="input-partner-name" />
                        </div>
                        <div>
                          <Label htmlFor="email">Email *</Label>
                          <Input id="email" name="email" type="email" required placeholder="Institutional email preferred" className="mt-1" data-testid="input-partner-email" />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="institutionName">Institution / Organization Name *</Label>
                        <Input id="institutionName" name="manuscriptId" required placeholder="Institution or society name" className="mt-1" data-testid="input-partner-institution" />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Institution Type *</Label>
                          <Select name="institutionType" required>
                            <SelectTrigger className="mt-1" aria-label="Institution type" data-testid="select-partner-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="medical_college">Medical College</SelectItem>
                              <SelectItem value="university">University</SelectItem>
                              <SelectItem value="hospital">Teaching Hospital</SelectItem>
                              <SelectItem value="research_institute">Research Institute</SelectItem>
                              <SelectItem value="professional_society">Professional Society / Association</SelectItem>
                              <SelectItem value="government">Government Health Body</SelectItem>
                              <SelectItem value="ngo">NGO / Non-Profit</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Partnership tier of interest</Label>
                          <Select name="partnershipTier">
                            <SelectTrigger className="mt-1" aria-label="Partnership tier" data-testid="select-partner-tier">
                              <SelectValue placeholder="Select tier" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="founding">Founding Partner</SelectItem>
                              <SelectItem value="academic">Academic Partner</SelectItem>
                              <SelectItem value="society">Society Partner</SelectItem>
                              <SelectItem value="not_sure">Not sure — please advise</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="message">Message / Collaboration Ideas *</Label>
                        <Textarea
                          id="message"
                          name="message"
                          required
                          rows={4}
                          placeholder="Tell us about your institution, number of faculty/PG students, research output, and how you'd like to collaborate..."
                          className="mt-1"
                          data-testid="input-partner-message"
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit" className="gap-2" disabled={inquiryMutation.isPending} data-testid="button-partner-submit">
                          {inquiryMutation.isPending ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                          ) : (
                            <><Send className="h-4 w-4" /> Send Inquiry</>
                          )}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </section>

        {/* ── Call to Action for Committees ─────── */}
        <section className="mb-10">
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="p-8 text-center">
              <Heart className="h-8 w-8 text-primary/40 mx-auto mb-3" />
              <h2 className="font-serif text-lg font-semibold mb-2">Join a Committee or Network</h2>
              <p className="text-sm text-muted-foreground max-w-lg mx-auto mb-4">
                Project Medicine is building its advisory committees, reviewer panels, and international ambassador network.
                If you are an experienced medical professional, educator, or researcher and would like to contribute, we'd love to hear from you.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild variant="outline" className="gap-2" data-testid="button-editorial-board-link">
                  <Link href="/editorial-board"><Users className="h-4 w-4" aria-hidden="true" /> Editorial board <ArrowRight className="h-3 w-3" aria-hidden="true" /></Link>
                </Button>
                <Button asChild variant="outline" className="gap-2" data-testid="button-contact-link">
                  <Link href="/contact"><Mail className="h-4 w-4" aria-hidden="true" /> Contact us <ArrowRight className="h-3 w-3" aria-hidden="true" /></Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </Layout>
  );
}
