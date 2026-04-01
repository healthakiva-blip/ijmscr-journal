import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Target, Eye, Award, Globe, FileCheck } from "lucide-react";

export default function About() {
  return (
    <Layout>
      {/* Header */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">About IJMSCR</h1>
          <p className="text-white/80">International Journal of Medical Sciences &amp; Clinical Research</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="font-serif text-xl font-bold mb-3">About the Journal</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                <p>
                  The International Journal of Medical Sciences and Clinical Research (IJMSCR) is a 
                  peer-reviewed, open-access, multidisciplinary journal published by Akiva Health. 
                  IJMSCR accepts original research, case reports, review articles, short communications, 
                  meta-analyses, and letters to the editor across all medical specialties — pre-clinical, 
                  para-clinical, clinical, and super specialty.
                </p>
                <p>
                  Founded with the mission of providing a credible, accessible platform for medical 
                  researchers worldwide, IJMSCR maintains the highest standards of peer review and 
                  publication ethics while ensuring a fast, supportive editorial process.
                </p>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold mb-3">Scope</h2>
              <p className="text-sm text-muted-foreground mb-4">
                IJMSCR covers all medical specialties including but not limited to:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  "Anatomy", "Physiology", "Biochemistry", "Pathology", "Microbiology",
                  "Pharmacology", "Community Medicine", "Forensic Medicine",
                  "General Medicine", "General Surgery", "Obstetrics & Gynecology",
                  "Pediatrics", "Orthopedics", "Ophthalmology", "ENT",
                  "Psychiatry", "Anesthesiology", "Radiology", "Dermatology",
                  "Pulmonology", "Cardiology", "Nephrology", "Neurology",
                  "Gastroenterology", "Oncology", "Emergency Medicine"
                ].map((s) => (
                  <Badge key={s} variant="outline" className="justify-center py-1.5 text-xs">
                    {s}
                  </Badge>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold mb-3">Mission & Vision</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-5">
                    <Target className="h-5 w-5 text-primary mb-2" />
                    <h3 className="font-semibold text-sm mb-1">Mission</h3>
                    <p className="text-sm text-muted-foreground">
                      To provide a rigorous yet accessible platform for medical research publication, 
                      particularly supporting Indian PG students, residents, and faculty while maintaining 
                      international standards.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <Eye className="h-5 w-5 text-primary mb-2" />
                    <h3 className="font-semibold text-sm mb-1">Vision</h3>
                    <p className="text-sm text-muted-foreground">
                      To become a recognized, indexed journal contributing to the global body of 
                      medical knowledge through high-quality, evidence-based research publication.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold mb-3">Target Audience</h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Indian postgraduate medical students and residents
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Medical faculty and educators across all specialties
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Clinical and public health researchers worldwide
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Healthcare professionals seeking evidence-based literature
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold mb-3">Publication Model</h2>
              <div className="text-sm text-muted-foreground space-y-2">
                <p><strong className="text-foreground">Frequency:</strong> Quarterly (4 issues per year)</p>
                <p><strong className="text-foreground">Access:</strong> Open Access under Creative Commons Attribution 4.0 International License (CC BY 4.0)</p>
                <p><strong className="text-foreground">Peer Review:</strong> Double-blind peer review</p>
                <p><strong className="text-foreground">Language:</strong> English</p>
                <p><strong className="text-foreground">Format:</strong> Online</p>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="bg-primary text-white">
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Journal Information</h3>
                <dl className="space-y-2.5 text-sm">
                  <div>
                    <dt className="text-white/70 text-xs">Publisher</dt>
                    <dd className="font-medium">Akiva Health</dd>
                  </div>
                  <div>
                    <dt className="text-white/70 text-xs">Editor-in-Chief</dt>
                    <dd className="font-medium">Dr. Akhileshwar Reddy</dd>
                    <dd className="text-white/80 text-xs">MBBS, MD (Community Medicine)</dd>
                  </div>
                  <div>
                    <dt className="text-white/70 text-xs">ISSN</dt>
                    <dd className="font-medium">Application in progress</dd>
                  </div>
                  <div>
                    <dt className="text-white/70 text-xs">Frequency</dt>
                    <dd className="font-medium">Quarterly</dd>
                  </div>
                  <div>
                    <dt className="text-white/70 text-xs">Language</dt>
                    <dd className="font-medium">English</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-sm mb-3">Indexing Status</h3>
                <div className="space-y-2">
                  {[
                    { name: "Google Scholar", status: "Applied" },
                    { name: "DOAJ", status: "Planned" },
                    { name: "PubMed / PMC", status: "Planned" },
                    { name: "Scopus", status: "Planned" },
                    { name: "Index Copernicus", status: "Planned" },
                    { name: "CrossRef / DOI", status: "Applied" },
                  ].map((idx) => (
                    <div key={idx.name} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{idx.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {idx.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  Indexing applications will be submitted as the journal publishes its first issues.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-sm mb-3">Institutional Discount</h3>
                <p className="text-sm text-muted-foreground">
                  50% discount on publication fees when the first or corresponding author is from a 
                  partner university or medical college.
                </p>
                <Badge variant="secondary" className="mt-2">Partners welcome</Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
