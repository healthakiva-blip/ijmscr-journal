import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { submitManuscript } from "@/lib/api";
import { Send, Upload, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Link } from "wouter";

const specialties = [
  "Anatomy", "Physiology", "Biochemistry", "Pathology", "Microbiology",
  "Pharmacology", "Community Medicine", "Forensic Medicine",
  "General Medicine", "General Surgery", "Obstetrics & Gynecology",
  "Pediatrics", "Orthopedics", "Ophthalmology", "ENT",
  "Psychiatry", "Anesthesiology", "Radiology", "Dermatology",
  "Pulmonology", "Cardiology", "Nephrology", "Neurology",
  "Gastroenterology", "Oncology", "Emergency Medicine", "Other"
];

const articleTypes = [
  { value: "original_research", label: "Original Research" },
  { value: "case_report", label: "Case Report" },
  { value: "review_article", label: "Review Article" },
  { value: "short_communication", label: "Short Communication" },
  { value: "meta_analysis", label: "Meta-Analysis / Systematic Review" },
  { value: "letter_to_editor", label: "Letter to the Editor" },
];

export default function Submit() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [manuscriptId, setManuscriptId] = useState("");
  const [plagiarismDeclared, setPlagiarismDeclared] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const submitMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return submitManuscript(Object.fromEntries(formData) as Record<string, string>);
    },
    onSuccess: (data) => {
      setManuscriptId(data.manuscriptId || "IJMSCR-2026-XXX");
      setSubmitted(true);
      toast({ title: "Manuscript submitted successfully", description: `ID: ${data.manuscriptId}` });
    },
    onError: (err: Error) => {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (!plagiarismDeclared) {
      toast({ title: "Please declare plagiarism-free status", variant: "destructive" });
      return;
    }
    formData.set("plagiarismDeclaration", "true");
    submitMutation.mutate(formData);
  };

  if (submitted) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-6">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-2xl font-bold mb-3" data-testid="text-submission-success">Manuscript Submitted Successfully</h1>
          <p className="text-muted-foreground mb-2">Your Manuscript ID is:</p>
          <Badge className="text-lg px-4 py-2 mb-6">{manuscriptId}</Badge>
          <p className="text-sm text-muted-foreground mb-6">
            You will receive an acknowledgment email at the provided address within 48 hours. 
            Please save your Manuscript ID for future correspondence.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/">
              <Button variant="outline">Return Home</Button>
            </Link>
            <Button onClick={() => { setSubmitted(false); setPlagiarismDeclared(false); }}>
              Submit Another
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">Submit Manuscript</h1>
          <p className="text-white/80">Complete the form below to submit your manuscript for peer review</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Instructions */}
        <Card className="mb-8 bg-primary/5 border-primary/20">
          <CardContent className="p-5">
            <h2 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" />
              Before You Submit
            </h2>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Ensure your manuscript follows the <Link href="/guidelines"><span className="text-primary cursor-pointer hover:underline">Author Guidelines</span></Link></li>
              <li>• Prepare manuscript in MS Word (.doc/.docx) format, Vancouver referencing style</li>
              <li>• Include a separate title page with author details</li>
              <li>• Ensure ethics committee approval (where applicable)</li>
              <li>• Run plagiarism check — similarity index must be below 15%</li>
            </ul>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Article details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Article Details</CardTitle>
              <CardDescription>Basic information about your manuscript</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Manuscript Title *</Label>
                <Input id="title" name="title" required placeholder="Full title of your manuscript" data-testid="input-title" className="mt-1" />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="articleType">Article Type *</Label>
                  <Select name="articleType" required>
                    <SelectTrigger className="mt-1" data-testid="select-article-type">
                      <SelectValue placeholder="Select article type" />
                    </SelectTrigger>
                    <SelectContent>
                      {articleTypes.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="specialty">Specialty / Subject *</Label>
                  <Select name="specialty" required>
                    <SelectTrigger className="mt-1" data-testid="select-specialty">
                      <SelectValue placeholder="Select specialty" />
                    </SelectTrigger>
                    <SelectContent>
                      {specialties.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="keywords">Keywords * (comma-separated, use MeSH terms)</Label>
                <Input id="keywords" name="keywords" required placeholder="e.g., Diabetes Mellitus, HbA1c, Cross-sectional study" data-testid="input-keywords" className="mt-1" />
              </div>
            </CardContent>
          </Card>

          {/* Authors */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Author Information</CardTitle>
              <CardDescription>Details of all contributing authors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="authors">All Authors * (in order of authorship)</Label>
                <Textarea id="authors" name="authors" required
                  placeholder="Enter each author on a new line: Name, Degree, Department, Institution&#10;e.g., Dr. Amit Sharma, MD, Dept. of Community Medicine, ABC Medical College"
                  rows={4} data-testid="input-authors" className="mt-1" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="correspondingAuthor">Corresponding Author Name *</Label>
                  <Input id="correspondingAuthor" name="correspondingAuthor" required placeholder="Full name" data-testid="input-corresponding-author" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="correspondingEmail">Corresponding Author Email *</Label>
                  <Input id="correspondingEmail" name="correspondingEmail" type="email" required placeholder="email@institution.edu" data-testid="input-corresponding-email" className="mt-1" />
                </div>
              </div>
              <div>
                <Label htmlFor="affiliation">Institutional Affiliation *</Label>
                <Input id="affiliation" name="affiliation" required placeholder="Department, Institution, City, State" data-testid="input-affiliation" className="mt-1" />
              </div>
            </CardContent>
          </Card>

          {/* Abstract */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Abstract & Manuscript</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="abstract">Abstract * (100–250 words, structured for original research)</Label>
                <Textarea id="abstract" name="abstract" required rows={8}
                  placeholder="Background: ...&#10;Methods: ...&#10;Results: ...&#10;Conclusion: ..."
                  data-testid="input-abstract" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="coverLetter">Cover Letter (optional)</Label>
                <Textarea id="coverLetter" name="coverLetter" rows={4}
                  placeholder="Brief cover letter to the Editor-in-Chief"
                  data-testid="input-cover-letter" className="mt-1" />
              </div>
              <div>
                <Label>Manuscript File Upload</Label>
                <div className="mt-1 border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload your manuscript (.doc, .docx, .pdf)
                  </p>
                  <Input
                    type="file"
                    accept=".doc,.docx,.pdf"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="max-w-xs mx-auto"
                    data-testid="input-file-upload"
                  />
                  {selectedFile && (
                    <p className="text-sm text-primary mt-2 flex items-center justify-center gap-1">
                      <FileText className="h-4 w-4" /> {selectedFile.name}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    Alternative: Email your manuscript to <a href="mailto:support@akivahealth.com" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">support@akivahealth.com</a> with subject line "IJMSCR Submission"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ethics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Declarations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ethicsApproval">Ethics Committee Approval *</Label>
                <Select name="ethicsApproval" required>
                  <SelectTrigger className="mt-1" data-testid="select-ethics">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes — IEC/IRB approval obtained</SelectItem>
                    <SelectItem value="no">No — approval pending</SelectItem>
                    <SelectItem value="not_applicable">Not applicable (review/letter)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="conflictOfInterest">Conflict of Interest Statement *</Label>
                <Input id="conflictOfInterest" name="conflictOfInterest" required defaultValue="None declared" data-testid="input-coi" className="mt-1" />
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <Checkbox
                  id="plagiarism"
                  checked={plagiarismDeclared}
                  onCheckedChange={(c) => setPlagiarismDeclared(c as boolean)}
                  data-testid="checkbox-plagiarism"
                />
                <Label htmlFor="plagiarism" className="text-sm leading-relaxed cursor-pointer">
                  I/We declare that this manuscript is original, has not been published previously, is not under 
                  consideration for publication elsewhere, and has been checked for plagiarism. All authors have 
                  read and approved the final manuscript and agree to IJMSCR's publication ethics policy.
                </Label>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" className="gap-2" disabled={submitMutation.isPending || !plagiarismDeclared} data-testid="button-submit-manuscript">
              {submitMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
              ) : (
                <><Send className="h-4 w-4" /> Submit Manuscript</>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
