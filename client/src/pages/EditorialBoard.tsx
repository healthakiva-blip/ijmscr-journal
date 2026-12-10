import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, User, Mail } from "lucide-react";

const boardMembers = [
  {
    name: "Dr. Akhileshwar Reddy",
    designation: "MBBS, MD (Community Medicine)",
    affiliation: "Founder, Akiva Health, Jaipur, India",
    role: "Editor-in-Chief & Publisher",
    specialty: "Community Medicine & Public Health",
    email: "support@akivahealth.com",
  },
];

const reviewerCallout = true;

export default function EditorialBoard() {
  return (
    <Layout>
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">Editorial Board</h1>
          <p className="text-white/80">Meet the editorial leadership of Project Medicine</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Editor-in-Chief */}
        <section className="mb-12">
          <h2 className="font-serif text-xl font-bold mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Editor-in-Chief
          </h2>
          {boardMembers.filter(m => m.role.includes("Editor-in-Chief")).map((member) => (
            <Card key={member.name} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <div className="sm:w-48 bg-primary/5 flex items-center justify-center p-8">
                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-12 w-12 text-primary/60" />
                    </div>
                  </div>
                  <div className="flex-1 p-6">
                    <Badge className="mb-2">{member.role}</Badge>
                    <h3 className="font-serif text-xl font-bold">{member.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{member.designation}</p>
                    <p className="text-sm text-muted-foreground">{member.affiliation}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Specialty: {member.specialty}
                    </p>
                    {member.email && (
                      <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-2" target="_blank" rel="noopener noreferrer">
                        <Mail className="h-3 w-3" /> {member.email}
                      </a>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Future sections */}
        <section className="mb-12">
          <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Associate Editors
          </h2>
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                Associate Editors will be appointed as the journal grows. 
                Interested faculty members may express their interest via email.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mb-12">
          <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Section Editors
          </h2>
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                Section Editors for various specialties will be listed here as they join.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Reviewer call */}
        {reviewerCallout && (
          <Card className="bg-primary text-white">
            <CardContent className="p-8 text-center">
              <h2 className="font-serif text-xl font-bold mb-3 text-white">Join Our Reviewer Panel</h2>
              <p className="text-white/85 mb-4 max-w-xl mx-auto text-sm">
                Project Medicine invites experienced medical professionals and researchers to join our peer 
                reviewer panel. Reviewers play a critical role in maintaining the quality and integrity 
                of published research.
              </p>
              <div className="space-y-2 text-sm text-white/80 max-w-lg mx-auto text-left">
                <p className="font-semibold text-white">Requirements:</p>
                <ul className="space-y-1">
                  <li>• MD/MS/DNB/PhD or equivalent postgraduate degree</li>
                  <li>• At least 2 publications in indexed journals</li>
                  <li>• Experience in peer review (preferred but not mandatory)</li>
                </ul>
              </div>
              <p className="text-white/85 mt-4 text-sm">
                Send your CV and expression of interest to{" "}
                <a href="mailto:support@akivahealth.com" className="underline text-white" target="_blank" rel="noopener noreferrer">
                  support@akivahealth.com
                </a>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
