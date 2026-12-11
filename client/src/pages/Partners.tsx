import { JOURNAL } from "@shared/journal";
import { PageHero } from "@/components/PageShell";
import { prefersReducedMotion } from "@/lib/motion";
import { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { submitContactForm } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";
import { Facts } from "@/components/Ruled";
import { Send, Loader2 } from "lucide-react";

/* ────────────────────────────────────────── */
/* TYPES                                      */
/* ────────────────────────────────────────── */

interface Membership {
  name: string;
  url: string;
  status: "member" | "applied" | "planned" | "follows";
  description: string;
}

/* ────────────────────────────────────────── */
/* DATA                                       */
/* ────────────────────────────────────────── */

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

const STATUS_LABEL: Record<Membership["status"], string> = {
  member: "Active",
  follows: "Follows",
  applied: "Applied",
  planned: "Planned",
};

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
      <PageHero eyebrow="About" title="Partners & affiliations" lead="Institutional partnerships, organisational memberships and collaborations that strengthen Project Medicine's mission." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">

        <nav aria-label="On this page" className="mb-12">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ui">
            {[["Founding partners", "founding-partners"], ["Partnership tiers", "partnership-tiers"], ["Committees", "committees"], ["Memberships", "memberships"], ["Become a partner", "become-a-partner"]].map(([label, id]) => (
              <li key={id}><a href={`#${id}`} className="pm-link" data-testid={`nav-${id}`}>{label}</a></li>
            ))}
          </ul>
        </nav>

        <section id="founding-partners" className="mb-16 max-w-3xl">
          <h2 className="pm-h2 mb-3">Founding partner places are open</h2>
          <p className="text-ui text-muted-foreground mb-5">
            We are inviting medical colleges, hospitals, universities and professional societies worldwide to become
            founding partners. Partners are listed here only after a written agreement is in place.
          </p>
          <Button
            variant="outline"
            onClick={() => document.getElementById("become-a-partner")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" })}
            data-testid="button-become-partner-cta"
          >
            Express interest
          </Button>
        </section>

        <section id="partnership-tiers" className="mb-16">
          <h2 className="pm-h2 mb-3">Partnership tiers</h2>
          <p className="text-ui text-muted-foreground mb-8 max-w-3xl">
            Three levels of institutional partnership, each designed to meet different collaboration needs. Partnerships are free; the partner benefit is a flat US$200 APC for affiliated corresponding authors.
          </p>

          <div className="grid md:grid-cols-3 gap-x-10 gap-y-10">
            {partnershipTiers.map((tier) => (
              <div key={tier.tier} data-testid={`card-tier-${tier.tier.toLowerCase().replace(/\s+/g, "-")}`}>
                <h3 className="pm-h3">{tier.tier}</h3>
                <p className="text-meta text-muted-foreground mt-1 mb-4">{tier.ideal}</p>
                <ul className="border-y pm-ruled">
                  {tier.benefits.map((b, i) => (
                    <li key={i} className="py-2.5 text-ui">{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="committees" className="mb-16 max-w-3xl">
          <h2 className="pm-h2 mb-3">Committees</h2>
          <p className="text-ui text-muted-foreground">
            Editorial committees are being formed. Clinicians and researchers interested in serving can write to us using the form below.
          </p>
        </section>

        <section id="memberships" className="mb-16">
          <h2 className="pm-h2 mb-3">Organisational memberships and affiliations</h2>
          <p className="text-ui text-muted-foreground mb-8 max-w-3xl">
            Standards bodies, registries and organisations whose guidelines Project Medicine follows or is a member of.
          </p>

          <div className="border-y pm-ruled">
            <div className="hidden md:grid grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_6rem] gap-x-6 py-2 text-meta text-muted-foreground" aria-hidden="true">
              <span>Organisation</span><span>Relationship</span><span>Status</span>
            </div>
            <ul className="pm-ruled">
              {organizationMemberships.map((org) => (
                <li key={org.name} className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_6rem] gap-x-6 gap-y-1 py-4" data-testid={`card-org-${org.name.split("—")[0].trim().toLowerCase().replace(/\s+/g, "-")}`}>
                  <h3 className="pm-h3">
                    <a href={org.url} target="_blank" rel="noopener noreferrer" className="pm-link">
                      {org.name}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  <p className="text-ui text-muted-foreground">{org.description}</p>
                  <span className="pm-mono text-meta text-muted-foreground">{STATUS_LABEL[org.status]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="become-a-partner" className="mb-10">
          <div className="grid lg:grid-cols-5 gap-10 lg:gap-16">
            <div className="lg:col-span-2 space-y-6">
              <h2 className="pm-h2">Become a partner</h2>
              <p className="text-ui text-muted-foreground">
                We welcome partnership inquiries from medical colleges, hospitals, research institutions, professional societies, and government health bodies.
              </p>

              <div>
                <h3 className="pm-h3 mb-3">Why partner with Project Medicine?</h3>
                <ul className="border-y pm-ruled">
                  {[
                    "Dedicated publication support for your faculty and PG students",
                    "Author workshops on research methods and writing",
                    "Discounted or waived publication fees",
                    "Co-branded research excellence certificates",
                    "Help build a credible, open-access journal from the start",
                  ].map((t) => (
                    <li key={t} className="py-2.5 text-ui">{t}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="pm-h3 mb-3">Direct contact</h3>
                <Facts
                  rows={[
                    ["Email", <a key="e" href={`mailto:${JOURNAL.editorialEmail}`} className="pm-link">{JOURNAL.editorialEmail}</a>],
                    ["Publisher", `${JOURNAL.publisherLegal.name}, ${JOURNAL.publisherLegal.address}`],
                  ]}
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              {formSent ? (
                <div>
                  <h3 className="pm-h2 mb-3">Inquiry received</h3>
                  <p className="text-ui text-muted-foreground mb-6 max-w-prose">
                    Thank you for your interest in partnering with Project Medicine. Our team will review your inquiry and respond within 3–5 business days.
                  </p>
                  <Button variant="outline" onClick={() => setFormSent(false)}>Submit another inquiry</Button>
                </div>
              ) : (
                <div>
                  <h3 className="pm-h2 mb-2">Partnership inquiry</h3>
                  <p className="text-ui text-muted-foreground mb-6">Use this form to express interest in partnering with Project Medicine, or in serving on an editorial committee.</p>
                  <form onSubmit={handleInquiry} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Contact person *</Label>
                        <Input id="name" name="name" required placeholder="Full name and designation" className="mt-1" data-testid="input-partner-name" />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input id="email" name="email" type="email" required placeholder="Institutional email preferred" className="mt-1" data-testid="input-partner-email" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="institutionName">Institution or organisation name *</Label>
                      <Input id="institutionName" name="manuscriptId" required placeholder="Institution or society name" className="mt-1" data-testid="input-partner-institution" />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="institutionType">Institution type *</Label>
                        <Select name="institutionType" required>
                          <SelectTrigger id="institutionType" className="mt-1" aria-label="Institution type" data-testid="select-partner-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="medical_college">Medical college</SelectItem>
                            <SelectItem value="university">University</SelectItem>
                            <SelectItem value="hospital">Teaching hospital</SelectItem>
                            <SelectItem value="research_institute">Research institute</SelectItem>
                            <SelectItem value="professional_society">Professional society or association</SelectItem>
                            <SelectItem value="government">Government health body</SelectItem>
                            <SelectItem value="ngo">NGO or non-profit</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="partnershipTier">Partnership tier of interest</Label>
                        <Select name="partnershipTier">
                          <SelectTrigger id="partnershipTier" className="mt-1" aria-label="Partnership tier" data-testid="select-partner-tier">
                            <SelectValue placeholder="Select tier" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="founding">Founding partner</SelectItem>
                            <SelectItem value="academic">Academic partner</SelectItem>
                            <SelectItem value="society">Society partner</SelectItem>
                            <SelectItem value="not_sure">Not sure, please advise</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="message">Message or collaboration ideas *</Label>
                      <Textarea
                        id="message"
                        name="message"
                        required
                        rows={5}
                        placeholder="Tell us about your institution, number of faculty and PG students, research output, and how you would like to collaborate"
                        className="mt-1"
                        data-testid="input-partner-message"
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" className="gap-2" disabled={inquiryMutation.isPending} data-testid="button-partner-submit">
                        {inquiryMutation.isPending ? (
                          <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                        ) : (
                          <><Send className="h-4 w-4" /> Send inquiry</>
                        )}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
