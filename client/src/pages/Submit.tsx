import { useState, useCallback, useRef } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { submitManuscript, encodeFiles } from "@/lib/api";
import { REPORTING_GUIDELINES } from "@shared/journal";
import {
  Send, Upload, FileText, CheckCircle, AlertCircle, Loader2,
  Plus, Trash2, ChevronUp, ChevronDown, User, Link as LinkIcon,
  ArrowRight, ArrowLeft, BookOpen, Microscope, ClipboardCheck, Users
} from "lucide-react";
import { Link } from "wouter";

// ─── Constants ────────────────────────────────────────────────────────────────

const specialties = [
  "Anatomy", "Physiology", "Biochemistry", "Pathology", "Microbiology",
  "Pharmacology", "Community Medicine", "Forensic Medicine",
  "General Medicine", "General Surgery", "Obstetrics & Gynecology",
  "Pediatrics", "Orthopedics", "Ophthalmology", "ENT",
  "Psychiatry", "Anesthesiology", "Radiology", "Dermatology",
  "Pulmonology", "Cardiology", "Nephrology", "Neurology",
  "Gastroenterology", "Oncology", "Emergency Medicine",
  "Endocrinology", "Rheumatology", "Hematology", "Infectious Diseases",
  "Geriatrics", "Palliative Care", "Rehabilitation Medicine",
  "Sports Medicine", "Occupational Medicine", "Genetics",
  "Immunology", "Neonatology", "Urology", "Vascular Surgery",
  "Plastic Surgery", "Thoracic Surgery", "Neurosurgery",
  "Interventional Radiology", "Nuclear Medicine", "Dentistry",
  "Other"
];

const articleTypes = [
  { value: "original_research", label: "Original Research" },
  { value: "case_report", label: "Case Report" },
  { value: "review_article", label: "Review Article" },
  { value: "short_communication", label: "Short Communication" },
  { value: "meta_analysis", label: "Meta-Analysis / Systematic Review" },
  { value: "letter_to_editor", label: "Letter to the Editor" },
];

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AuthorEntry {
  id: string;
  fullName: string;
  degree: string;
  department: string;
  institution: string;
  city: string;
  country: string;
  email: string;
  orcid: string;
  isCorresponding: boolean;
}

interface Step1Data {
  title: string;
  articleType: string;
  specialty: string;
  keywords: string;
  runningTitle: string;
}

interface Step2Data {
  authors: AuthorEntry[];
}

interface Step3Data {
  abstractBackground: string;
  abstractMethods: string;
  abstractResults: string;
  abstractConclusion: string;
  abstractFreeText: string;
  coverLetter: string;
  manuscriptFile: File | null;
  supplementaryFiles: File[];
}

interface Step4Data {
  ethicsApproval: string;
  iecCertNumber: string;
  iecCommitteeName: string;
  iecFile: File | null;
  conflictOfInterest: string;
  fundingSources: string;
  clinicalTrialReg: string;
  consentToPublish: boolean;
  authorContribution: string;
  aiUsed: string;
  aiDescription: string;
  plagiarismDeclared: boolean;
  allAuthorsApproved: boolean;
  privacyConsent: boolean;
  waiverRequested: boolean;
  usedAuthorServices: boolean;
  reportingGuideline: string;
  checklistFile: File | null;
  website: string; // honeypot: must stay empty
}

// ─── Step Progress Bar ─────────────────────────────────────────────────────────

const STEPS = [
  { number: 1, label: "Article Details", icon: BookOpen },
  { number: 2, label: "Authors", icon: Users },
  { number: 3, label: "Manuscript", icon: Microscope },
  { number: 4, label: "Declarations", icon: ClipboardCheck },
];

function StepProgressBar({ current }: { current: number }) {
  return (
    <div className="mb-8" data-testid="step-progress-bar">
      <div className="flex items-center justify-between relative">
        {/* Connector line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border z-0" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-primary z-0 transition-all duration-500"
          style={{ width: `${((current - 1) / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step) => {
          const Icon = step.icon;
          const isComplete = current > step.number;
          const isCurrent = current === step.number;
          return (
            <div
              key={step.number}
              className="flex flex-col items-center z-10"
              data-testid={`step-indicator-${step.number}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isComplete
                    ? "bg-primary border-primary text-primary-foreground"
                    : isCurrent
                    ? "bg-background border-primary text-primary shadow-md"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                {isComplete ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={`mt-2 text-xs font-medium hidden sm:block text-center ${
                  isCurrent ? "text-primary" : isComplete ? "text-primary/70" : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
              <span
                className={`mt-1 text-[10px] sm:hidden ${
                  isCurrent ? "text-primary font-bold" : "text-muted-foreground"
                }`}
              >
                {step.number}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-center text-sm text-muted-foreground mt-4 sm:hidden">
        Step {current} of {STEPS.length}: {STEPS[current - 1].label}
      </p>
    </div>
  );
}

// ─── Step 1: Article Details ────────────────────────────────────────────────────

function Step1({
  data,
  onChange,
  onNext,
}: {
  data: Step1Data;
  onChange: (d: Partial<Step1Data>) => void;
  onNext: () => void;
}) {
  const { toast } = useToast();

  const validate = () => {
    if (!data.title.trim() || data.title.length < 10) {
      toast({ title: "Title required", description: "Manuscript title must be at least 10 characters.", variant: "destructive" });
      return false;
    }
    if (!data.articleType) {
      toast({ title: "Article type required", variant: "destructive" });
      return false;
    }
    if (!data.specialty) {
      toast({ title: "Specialty required", variant: "destructive" });
      return false;
    }
    if (!data.keywords.trim()) {
      toast({ title: "Keywords required", variant: "destructive" });
      return false;
    }
    if (data.runningTitle && data.runningTitle.length > 50) {
      toast({ title: "Running title too long", description: "Maximum 50 characters.", variant: "destructive" });
      return false;
    }
    return true;
  };

  return (
    <div className="space-y-6" data-testid="step-1-article-details">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Article Details
          </CardTitle>
          <CardDescription>Basic information about your manuscript</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label htmlFor="title">
              Manuscript Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              value={data.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Full title of your manuscript"
              data-testid="input-title"
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Use sentence case. Do not use abbreviations in the title.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="articleType">
                Article Type <span className="text-destructive">*</span>
              </Label>
              <Select value={data.articleType} onValueChange={(v) => onChange({ articleType: v })}>
                <SelectTrigger className="mt-1" aria-label="Article type" data-testid="select-article-type">
                  <SelectValue placeholder="Select article type" />
                </SelectTrigger>
                <SelectContent>
                  {articleTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="specialty">
                Specialty / Subject Area <span className="text-destructive">*</span>
              </Label>
              <Select value={data.specialty} onValueChange={(v) => onChange({ specialty: v })}>
                <SelectTrigger className="mt-1" aria-label="Specialty" data-testid="select-specialty">
                  <SelectValue placeholder="Select specialty" />
                </SelectTrigger>
                <SelectContent className="max-h-64 overflow-y-auto">
                  {specialties.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="keywords">
              Keywords <span className="text-destructive">*</span>
            </Label>
            <Input
              id="keywords"
              value={data.keywords}
              onChange={(e) => onChange({ keywords: e.target.value })}
              placeholder="e.g., Diabetes Mellitus, HbA1c, Cross-sectional study"
              data-testid="input-keywords"
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Comma-separated. Use{" "}
              <a
                href="https://meshb.nlm.nih.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                MeSH terms
              </a>{" "}
              where applicable. Minimum 3, maximum 10 keywords.
            </p>
          </div>

          <div>
            <Label htmlFor="runningTitle">
              Running Title / Short Title{" "}
              <span className="text-muted-foreground text-xs">(optional, max 50 characters)</span>
            </Label>
            <Input
              id="runningTitle"
              value={data.runningTitle}
              onChange={(e) => onChange({ runningTitle: e.target.value })}
              placeholder="Abbreviated title for page headers"
              maxLength={50}
              data-testid="input-running-title"
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {data.runningTitle.length}/50 characters
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => { if (validate()) onNext(); }} data-testid="button-next-step-1" className="gap-2">
          Next: Authors & Affiliations <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Step 2: Authors & Affiliations ───────────────────────────────────────────

function Step2({
  data,
  onChange,
  onNext,
  onPrev,
}: {
  data: Step2Data;
  onChange: (d: Partial<Step2Data>) => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const { toast } = useToast();

  const addAuthor = () => {
    const newAuthor: AuthorEntry = {
      id: crypto.randomUUID(),
      fullName: "",
      degree: "",
      department: "",
      institution: "",
      city: "",
      country: "",
      email: "",
      orcid: "",
      isCorresponding: data.authors.length === 0,
    };
    onChange({ authors: [...data.authors, newAuthor] });
  };

  const updateAuthor = (id: string, fields: Partial<AuthorEntry>) => {
    onChange({
      authors: data.authors.map((a) => (a.id === id ? { ...a, ...fields } : a)),
    });
  };

  const removeAuthor = (id: string) => {
    const remaining = data.authors.filter((a) => a.id !== id);
    // If removed author was corresponding, make first remaining the corresponding
    if (remaining.length > 0 && data.authors.find((a) => a.id === id)?.isCorresponding) {
      remaining[0].isCorresponding = true;
    }
    onChange({ authors: remaining });
  };

  const moveAuthor = (index: number, direction: "up" | "down") => {
    const newAuthors = [...data.authors];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newAuthors.length) return;
    [newAuthors[index], newAuthors[targetIndex]] = [newAuthors[targetIndex], newAuthors[index]];
    onChange({ authors: newAuthors });
  };

  const setCorresponding = (id: string) => {
    onChange({
      authors: data.authors.map((a) => ({ ...a, isCorresponding: a.id === id })),
    });
  };

  const validate = () => {
    if (data.authors.length === 0) {
      toast({ title: "At least one author required", variant: "destructive" });
      return false;
    }
    for (let i = 0; i < data.authors.length; i++) {
      const a = data.authors[i];
      if (!a.fullName.trim()) {
        toast({ title: `Author ${i + 1}: Full name required`, variant: "destructive" });
        return false;
      }
    }
    const hasCorresponding = data.authors.some((a) => a.isCorresponding);
    if (!hasCorresponding) {
      toast({ title: "One corresponding author must be designated", variant: "destructive" });
      return false;
    }
    const corrAuthor = data.authors.find((a) => a.isCorresponding);
    if (corrAuthor && !corrAuthor.email.trim()) {
      toast({ title: "Corresponding author email required", variant: "destructive" });
      return false;
    }
    // Validate ORCID pattern if provided
    const orcidPattern = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
    for (let i = 0; i < data.authors.length; i++) {
      const a = data.authors[i];
      if (a.orcid && !orcidPattern.test(a.orcid)) {
        toast({
          title: `Author ${i + 1}: Invalid ORCID format`,
          description: "Format: 0000-0000-0000-0000",
          variant: "destructive",
        });
        return false;
      }
    }
    return true;
  };

  return (
    <div className="space-y-6" data-testid="step-2-authors">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Authors & Affiliations
              </CardTitle>
              <CardDescription className="mt-1">
                Add all contributing authors in order of authorship. Mark one as corresponding author.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAuthor}
              data-testid="button-add-author"
              className="gap-1.5 shrink-0"
            >
              <Plus className="h-4 w-4" /> Add Author
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {data.authors.length === 0 && (
            <div className="text-center py-10 border-2 border-dashed rounded-lg text-muted-foreground">
              <User className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No authors added yet.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addAuthor}
                className="mt-3 gap-1.5"
                data-testid="button-add-first-author"
              >
                <Plus className="h-4 w-4" /> Add First Author
              </Button>
            </div>
          )}

          {data.authors.map((author, index) => (
            <div
              key={author.id}
              className={`relative border rounded-xl p-5 space-y-4 transition-colors ${
                author.isCorresponding
                  ? "border-primary/40 bg-primary/5"
                  : "border-border bg-muted/20"
              }`}
              data-testid={`author-entry-${index}`}
            >
              {/* Author header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-muted-foreground">
                    {ordinal(index + 1)} Author
                  </span>
                  {author.isCorresponding && (
                    <Badge variant="default" className="text-xs px-2 py-0" data-testid={`badge-corresponding-${index}`}>
                      Corresponding
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => moveAuthor(index, "up")}
                    disabled={index === 0}
                    data-testid={`button-move-up-${index}`}
                    title="Move up"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => moveAuthor(index, "down")}
                    disabled={index === data.authors.length - 1}
                    data-testid={`button-move-down-${index}`}
                    title="Move down"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => removeAuthor(author.id)}
                    data-testid={`button-remove-author-${index}`}
                    title="Remove author"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Row 1: Name + Degree */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Label htmlFor={`author-name-${index}`}>
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`author-name-${index}`}
                    value={author.fullName}
                    onChange={(e) => updateAuthor(author.id, { fullName: e.target.value })}
                    placeholder="e.g., Dr. Amit Sharma"
                    data-testid={`input-author-name-${index}`}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor={`author-degree-${index}`}>Degree / Qualification</Label>
                  <Input
                    id={`author-degree-${index}`}
                    value={author.degree}
                    onChange={(e) => updateAuthor(author.id, { degree: e.target.value })}
                    placeholder="MD, MBBS, PhD…"
                    data-testid={`input-author-degree-${index}`}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Row 2: Department + Institution */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor={`author-dept-${index}`}>Department</Label>
                  <Input
                    id={`author-dept-${index}`}
                    value={author.department}
                    onChange={(e) => updateAuthor(author.id, { department: e.target.value })}
                    placeholder="Department of Medicine"
                    data-testid={`input-author-dept-${index}`}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor={`author-institution-${index}`}>Institution</Label>
                  <Input
                    id={`author-institution-${index}`}
                    value={author.institution}
                    onChange={(e) => updateAuthor(author.id, { institution: e.target.value })}
                    placeholder="ABC Medical College"
                    data-testid={`input-author-institution-${index}`}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Row 3: City + Country + Email */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <Label htmlFor={`author-city-${index}`}>City</Label>
                  <Input
                    id={`author-city-${index}`}
                    value={author.city}
                    onChange={(e) => updateAuthor(author.id, { city: e.target.value })}
                    placeholder="Jaipur"
                    data-testid={`input-author-city-${index}`}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor={`author-country-${index}`}>Country</Label>
                  <Input
                    id={`author-country-${index}`}
                    value={author.country}
                    onChange={(e) => updateAuthor(author.id, { country: e.target.value })}
                    placeholder="India"
                    data-testid={`input-author-country-${index}`}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor={`author-email-${index}`}>
                    Email{author.isCorresponding && <span className="text-destructive"> *</span>}
                  </Label>
                  <Input
                    id={`author-email-${index}`}
                    type="email"
                    value={author.email}
                    onChange={(e) => updateAuthor(author.id, { email: e.target.value })}
                    placeholder="author@institution.edu"
                    data-testid={`input-author-email-${index}`}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Row 4: ORCID + Corresponding checkbox */}
              <div className="grid sm:grid-cols-2 gap-3 items-end">
                <div>
                  <Label htmlFor={`author-orcid-${index}`} className="flex items-center gap-1.5">
                    <LinkIcon className="h-3.5 w-3.5" />
                    ORCID iD
                    <span className="text-xs text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id={`author-orcid-${index}`}
                    value={author.orcid}
                    onChange={(e) => updateAuthor(author.id, { orcid: e.target.value })}
                    placeholder="0000-0000-0000-0000"
                    pattern="^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$"
                    data-testid={`input-author-orcid-${index}`}
                    className="mt-1 font-mono text-sm"
                  />
                  {author.orcid && (
                    <a
                      href={`https://orcid.org/${author.orcid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline mt-0.5 inline-block"
                    >
                      View ORCID profile ↗
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 pb-1">
                  <Checkbox
                    id={`author-corr-${index}`}
                    checked={author.isCorresponding}
                    onCheckedChange={(checked) => {
                      if (checked) setCorresponding(author.id);
                    }}
                    data-testid={`checkbox-corresponding-${index}`}
                  />
                  <Label
                    htmlFor={`author-corr-${index}`}
                    className="text-sm cursor-pointer"
                  >
                    Corresponding Author
                  </Label>
                </div>
              </div>
            </div>
          ))}

          {data.authors.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAuthor}
              className="gap-1.5 w-full border-dashed"
              data-testid="button-add-another-author"
            >
              <Plus className="h-4 w-4" /> Add Another Author
            </Button>
          )}

          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              <strong>Authorship criteria:</strong> All authors must meet ICMJE criteria for authorship. Guest or
              honorary authorship is not permitted. Changes to authorship after submission require written approval
              from all authors.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev} data-testid="button-prev-step-2" className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <Button onClick={() => { if (validate()) onNext(); }} data-testid="button-next-step-2" className="gap-2">
          Next: Manuscript Content <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Step 3: Manuscript Content ────────────────────────────────────────────────

function Step3({
  data,
  step1Data,
  onChange,
  onNext,
  onPrev,
}: {
  data: Step3Data;
  step1Data: Step1Data;
  onChange: (d: Partial<Step3Data>) => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const { toast } = useToast();
  const manuscriptFileRef = useRef<HTMLInputElement>(null);
  const suppFileRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isFreeTextAbstract = ["case_report", "letter_to_editor"].includes(step1Data.articleType);

  const abstractPreview = isFreeTextAbstract
    ? data.abstractFreeText
    : [
        data.abstractBackground && `Background: ${data.abstractBackground}`,
        data.abstractMethods && `Methods: ${data.abstractMethods}`,
        data.abstractResults && `Results: ${data.abstractResults}`,
        data.abstractConclusion && `Conclusion: ${data.abstractConclusion}`,
      ]
        .filter(Boolean)
        .join("\n\n");

  const wordCount = abstractPreview.trim().split(/\s+/).filter(Boolean).length;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const allowed = [".doc", ".docx", ".pdf"];
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (!allowed.includes(ext)) {
        toast({ title: "Invalid file type", description: "Only .doc, .docx, .pdf allowed", variant: "destructive" });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "File too large", description: "Maximum 10MB", variant: "destructive" });
        return;
      }
      onChange({ manuscriptFile: file });
    },
    [onChange, toast]
  );

  const handleSuppFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    onChange({ supplementaryFiles: [...data.supplementaryFiles, ...files] });
  };

  const removeSuppFile = (index: number) => {
    onChange({ supplementaryFiles: data.supplementaryFiles.filter((_, i) => i !== index) });
  };

  const validate = () => {
    const abstract = isFreeTextAbstract
      ? data.abstractFreeText
      : [data.abstractBackground, data.abstractMethods, data.abstractResults, data.abstractConclusion]
          .join(" ")
          .trim();

    if (!abstract || abstract.length < 80) {
      toast({
        title: "Abstract required",
        description: "Please complete all abstract sections (minimum 100 words).",
        variant: "destructive",
      });
      return false;
    }
    if (wordCount > 350) {
      toast({ title: "Abstract too long", description: "Maximum 350 words.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="space-y-6" data-testid="step-3-manuscript">
      {/* Abstract */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Microscope className="h-5 w-5 text-primary" />
            Structured Abstract
          </CardTitle>
          <CardDescription>
            {isFreeTextAbstract
              ? "Provide a concise abstract (100–250 words)."
              : "Complete each section separately (total 150–350 words). Use MeSH terms."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isFreeTextAbstract ? (
            <div>
              <Label htmlFor="abstract-free">
                Abstract <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="abstract-free"
                value={data.abstractFreeText}
                onChange={(e) => onChange({ abstractFreeText: e.target.value })}
                rows={8}
                placeholder="Write your abstract here..."
                data-testid="input-abstract-free"
                className="mt-1 resize-none"
              />
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="abstract-bg">
                  Background / Introduction <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="abstract-bg"
                  value={data.abstractBackground}
                  onChange={(e) => onChange({ abstractBackground: e.target.value })}
                  rows={3}
                  placeholder="What is already known? What is the problem being studied?"
                  data-testid="input-abstract-background"
                  className="mt-1 resize-none"
                />
              </div>
              <div>
                <Label htmlFor="abstract-methods">
                  Methods / Materials <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="abstract-methods"
                  value={data.abstractMethods}
                  onChange={(e) => onChange({ abstractMethods: e.target.value })}
                  rows={3}
                  placeholder="Study design, setting, participants, interventions, outcome measures…"
                  data-testid="input-abstract-methods"
                  className="mt-1 resize-none"
                />
              </div>
              <div>
                <Label htmlFor="abstract-results">
                  Results <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="abstract-results"
                  value={data.abstractResults}
                  onChange={(e) => onChange({ abstractResults: e.target.value })}
                  rows={3}
                  placeholder="Key findings with data (p-values, confidence intervals where applicable)…"
                  data-testid="input-abstract-results"
                  className="mt-1 resize-none"
                />
              </div>
              <div>
                <Label htmlFor="abstract-conclusion">
                  Conclusion <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="abstract-conclusion"
                  value={data.abstractConclusion}
                  onChange={(e) => onChange({ abstractConclusion: e.target.value })}
                  rows={3}
                  placeholder="Main conclusions and clinical implications…"
                  data-testid="input-abstract-conclusion"
                  className="mt-1 resize-none"
                />
              </div>
            </>
          )}

          {/* Abstract Preview */}
          {abstractPreview && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-muted-foreground">Abstract Preview</Label>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    wordCount > 350
                      ? "bg-destructive/15 text-destructive"
                      : wordCount < 100
                      ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                      : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                  }`}
                  data-testid="text-word-count"
                >
                  {wordCount} words
                </span>
              </div>
              <div
                className="bg-muted/40 border rounded-lg p-4 text-sm leading-relaxed whitespace-pre-line font-serif"
                data-testid="abstract-preview"
              >
                {abstractPreview}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cover Letter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cover Letter</CardTitle>
          <CardDescription>Optional. A brief note to the Editor-in-Chief.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={data.coverLetter}
            onChange={(e) => onChange({ coverLetter: e.target.value })}
            rows={5}
            placeholder="Dear Editor-in-Chief,&#10;&#10;We submit our manuscript titled '...' for consideration in Project Medicine. This study..."
            data-testid="input-cover-letter"
            className="resize-none"
          />
        </CardContent>
      </Card>

      {/* Manuscript Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="h-4 w-4 text-primary" />
            Manuscript File Upload
          </CardTitle>
          <CardDescription>.doc, .docx, or .pdf — max 10 MB</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Drag & drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => manuscriptFileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? "border-primary bg-primary/10 scale-[1.01]"
                : data.manuscriptFile
                ? "border-green-400 bg-green-50 dark:bg-green-950/30"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
            data-testid="dropzone-manuscript"
          >
            {data.manuscriptFile ? (
              <div className="flex items-center justify-center gap-3 text-green-700 dark:text-green-400">
                <FileText className="h-6 w-6 shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-semibold">{data.manuscriptFile.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(data.manuscriptFile.size)}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive ml-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange({ manuscriptFile: null });
                  }}
                  data-testid="button-remove-manuscript"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium mb-1">
                  {isDragging ? "Drop your file here" : "Drag & drop your manuscript here"}
                </p>
                <p className="text-xs text-muted-foreground">or click to browse</p>
              </>
            )}
          </div>
          <input
            ref={manuscriptFileRef}
            type="file"
            accept=".doc,.docx,.pdf"
            className="hidden"
            data-testid="input-manuscript-file"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              if (file && file.size > 10 * 1024 * 1024) {
                toast({ title: "File too large", description: "Maximum 10MB", variant: "destructive" });
                return;
              }
              onChange({ manuscriptFile: file });
            }}
          />

          {/* Supplementary files */}
          <div>
            <Label className="text-sm font-medium">
              Supplementary Files{" "}
              <span className="text-muted-foreground text-xs">(optional, multiple allowed)</span>
            </Label>
            <div
              className="mt-1.5 border border-dashed rounded-lg p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => suppFileRef.current?.click()}
              data-testid="dropzone-supplementary"
            >
              <Plus className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm text-muted-foreground">
                Add supplementary files (figures, tables, datasets…)
              </span>
            </div>
            <input
              ref={suppFileRef}
              type="file"
              multiple
              className="hidden"
              data-testid="input-supplementary-files"
              onChange={handleSuppFiles}
            />
            {data.supplementaryFiles.length > 0 && (
              <ul className="mt-2 space-y-1">
                {data.supplementaryFiles.map((file, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm bg-muted/30 px-3 py-1.5 rounded"
                    data-testid={`supplementary-file-${i}`}
                  >
                    <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="flex-1 truncate">{file.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{formatBytes(file.size)}</span>
                    <button
                      type="button"
                      onClick={() => removeSuppFile(i)}
                      className="text-destructive hover:text-destructive/80"
                      data-testid={`button-remove-supp-${i}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Alternatively, email your manuscript to{" "}
            <a href="mailto:support@akivahealth.com" className="text-primary hover:underline">
              support@akivahealth.com
            </a>{" "}
            with subject line <strong>"Project Medicine Submission"</strong>.
          </p>
        </CardContent>
      </Card>

      {/* Manuscript prep tips */}
      <Accordion type="single" collapsible>
        <AccordionItem value="prep-tips" className="border rounded-xl px-4">
          <AccordionTrigger
            className="text-sm font-medium py-4 hover:no-underline"
            data-testid="accordion-prep-tips"
          >
            How to prepare your manuscript
          </AccordionTrigger>
          <AccordionContent className="pb-4">
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "Use MS Word (.docx) in Times New Roman 12pt, double-spaced",
                "Title page must include: title, all authors with degrees, affiliations, corresponding author contact",
                "Abstract: structured for Original Research; unstructured for Case Reports & Letters",
                "Keywords: 3–10 MeSH terms, comma-separated",
                "References: Vancouver style (numbered, superscript in text)",
                "Tables and figures should be embedded in the manuscript and also submitted separately",
                "Statistical analysis: specify software used and version",
                "Abbreviations: define at first use; list all abbreviations used",
                "Plagiarism similarity index: must be below 15% (excluding references)",
                "File size limit: 10 MB for manuscript; 20 MB per supplementary file",
              ].map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                  {tip}
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev} data-testid="button-prev-step-3" className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <Button onClick={() => { if (validate()) onNext(); }} data-testid="button-next-step-3" className="gap-2">
          Next: Declarations & Ethics <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Step 4: Declarations & Ethics ─────────────────────────────────────────────

function Step4({
  data,
  step1Data,
  onChange,
  onPrev,
  onNext,
}: {
  data: Step4Data;
  step1Data: Step1Data;
  onChange: (d: Partial<Step4Data>) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { toast } = useToast();
  const iecFileRef = useRef<HTMLInputElement>(null);
  const isCaseReport = step1Data.articleType === "case_report";

  const validate = () => {
    if (!data.ethicsApproval) {
      toast({ title: "Ethics committee approval status required", variant: "destructive" });
      return false;
    }
    if (!data.conflictOfInterest.trim()) {
      toast({ title: "Conflict of interest statement required", variant: "destructive" });
      return false;
    }
    if (!data.authorContribution.trim()) {
      toast({ title: "Author contribution statement required", variant: "destructive" });
      return false;
    }
    if (!data.plagiarismDeclared) {
      toast({ title: "Plagiarism declaration required", variant: "destructive" });
      return false;
    }
    if (!data.allAuthorsApproved) {
      toast({ title: "All-authors approval declaration required", variant: "destructive" });
      return false;
    }
    if (!data.privacyConsent) {
      toast({ title: "Please agree to the privacy policy", description: "We need your consent to process the personal data in this submission.", variant: "destructive" });
      return false;
    }
    return true;
  };

  return (
    <div className="space-y-6" data-testid="step-4-declarations">
      {/* Ethics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            Ethics Committee Approval
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={data.ethicsApproval}
            onValueChange={(v) => onChange({ ethicsApproval: v })}
            data-testid="radio-ethics-approval"
          >
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 cursor-pointer">
              <RadioGroupItem value="yes" id="ethics-yes" className="mt-0.5" data-testid="radio-ethics-yes" />
              <Label htmlFor="ethics-yes" className="cursor-pointer">
                <span className="font-medium">Yes</span> — IEC / IRB approval obtained
              </Label>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 cursor-pointer">
              <RadioGroupItem value="no" id="ethics-no" className="mt-0.5" data-testid="radio-ethics-no" />
              <Label htmlFor="ethics-no" className="cursor-pointer">
                <span className="font-medium">No</span> — Approval pending
              </Label>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 cursor-pointer">
              <RadioGroupItem
                value="not_applicable"
                id="ethics-na"
                className="mt-0.5"
                data-testid="radio-ethics-na"
              />
              <Label htmlFor="ethics-na" className="cursor-pointer">
                <span className="font-medium">Not applicable</span> — Review article / Letter to Editor / Secondary analysis
              </Label>
            </div>
          </RadioGroup>

          {data.ethicsApproval === "yes" && (
            <div className="border rounded-xl p-4 space-y-4 bg-muted/20">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="iec-cert">IEC / IRB Certificate Number</Label>
                  <Input
                    id="iec-cert"
                    value={data.iecCertNumber}
                    onChange={(e) => onChange({ iecCertNumber: e.target.value })}
                    placeholder="e.g., IEC/2024/123"
                    data-testid="input-iec-cert"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="iec-committee">Name of Ethics Committee</Label>
                  <Input
                    id="iec-committee"
                    value={data.iecCommitteeName}
                    onChange={(e) => onChange({ iecCommitteeName: e.target.value })}
                    placeholder="Institutional Ethics Committee, XYZ Hospital"
                    data-testid="input-iec-committee"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label>Upload IEC Approval Letter</Label>
                <div
                  className="mt-1.5 flex items-center gap-3 border border-dashed rounded-lg p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => iecFileRef.current?.click()}
                  data-testid="dropzone-iec"
                >
                  <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                  {data.iecFile ? (
                    <span className="text-sm text-primary font-medium">{data.iecFile.name}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Upload approval letter (.pdf, .jpg, .png)
                    </span>
                  )}
                </div>
                <input
                  ref={iecFileRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  data-testid="input-iec-file"
                  onChange={(e) => onChange({ iecFile: e.target.files?.[0] || null })}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* COI, Funding, Trial Registration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Financial & Competing Interests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="coi">
              Conflict of Interest Statement <span className="text-destructive">*</span>
            </Label>
            <Input
              id="coi"
              value={data.conflictOfInterest}
              onChange={(e) => onChange({ conflictOfInterest: e.target.value })}
              placeholder="None declared"
              data-testid="input-coi"
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Disclose any financial relationships, affiliations, or involvements with any organization with direct interest in the subject matter.
            </p>
          </div>

          <div>
            <Label htmlFor="funding">
              Funding Sources / Grant Information
            </Label>
            <Input
              id="funding"
              value={data.fundingSources}
              onChange={(e) => onChange({ fundingSources: e.target.value })}
              placeholder="None / ICMR Grant No. ... / DST Grant No. ..."
              data-testid="input-funding"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="clinical-trial">
              Clinical Trial Registration Number{" "}
              <span className="text-muted-foreground text-xs">(if applicable)</span>
            </Label>
            <Input
              id="clinical-trial"
              value={data.clinicalTrialReg}
              onChange={(e) => onChange({ clinicalTrialReg: e.target.value })}
              placeholder="CTRI/2024/01/000000 or NCT000000000"
              data-testid="input-clinical-trial"
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Patient Consent (case reports) */}
      {isCaseReport && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="text-base">Patient Informed Consent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <Checkbox
                id="consent-publish"
                checked={data.consentToPublish}
                onCheckedChange={(c) => onChange({ consentToPublish: c as boolean })}
                data-testid="checkbox-consent-publish"
              />
              <Label htmlFor="consent-publish" className="text-sm leading-relaxed cursor-pointer">
                Written informed consent was obtained from the patient (or guardian) for publication of this case
                report and any accompanying images. A copy of the written consent is available for review by the
                Editor-in-Chief.
              </Label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Author Contributions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Author Contribution Statement</CardTitle>
          <CardDescription>
            Describe each author's specific contribution (CRediT taxonomy recommended).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={data.authorContribution}
            onChange={(e) => onChange({ authorContribution: e.target.value })}
            rows={4}
            placeholder="e.g., AS: Conceptualization, Methodology, Writing (original draft). RK: Data collection, Formal analysis. SP: Review & Editing, Supervision."
            data-testid="input-author-contribution"
            className="resize-none"
          />
        </CardContent>
      </Card>

      {/* AI Disclosure */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI / LLM Disclosure</CardTitle>
          <CardDescription>
            Per ICMJE guidelines, AI tools cannot be listed as authors. Disclose any use in manuscript preparation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={data.aiUsed}
            onValueChange={(v) => onChange({ aiUsed: v })}
            className="flex gap-6"
            data-testid="radio-ai-used"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="no" id="ai-no" data-testid="radio-ai-no" />
              <Label htmlFor="ai-no" className="cursor-pointer font-medium">No AI tools used</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="yes" id="ai-yes" data-testid="radio-ai-yes" />
              <Label htmlFor="ai-yes" className="cursor-pointer font-medium">Yes, AI tools were used</Label>
            </div>
          </RadioGroup>

          {data.aiUsed === "yes" && (
            <div>
              <Label htmlFor="ai-desc">
                Describe how AI tools were used <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="ai-desc"
                value={data.aiDescription}
                onChange={(e) => onChange({ aiDescription: e.target.value })}
                rows={3}
                placeholder="e.g., ChatGPT (GPT-4) was used for grammar checking and language editing of the final draft. The AI did not generate any original scientific content."
                data-testid="input-ai-description"
                className="mt-1 resize-none"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Final Declarations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Final Declarations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/40 border">
            <Checkbox
              id="plagiarism"
              checked={data.plagiarismDeclared}
              onCheckedChange={(c) => onChange({ plagiarismDeclared: c as boolean })}
              data-testid="checkbox-plagiarism"
              className="mt-0.5"
            />
            <Label htmlFor="plagiarism" className="text-sm leading-relaxed cursor-pointer">
              <span className="font-semibold">Originality Declaration:</span> I/We declare that this manuscript is
              original, has not been published previously, is not under consideration for publication elsewhere
              (in whole or part), and has been checked for plagiarism (similarity index &lt;15%).
            </Label>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/40 border">
            <Checkbox
              id="all-authors-approved"
              checked={data.allAuthorsApproved}
              onCheckedChange={(c) => onChange({ allAuthorsApproved: c as boolean })}
              data-testid="checkbox-all-authors-approved"
              className="mt-0.5"
            />
            <Label htmlFor="all-authors-approved" className="text-sm leading-relaxed cursor-pointer">
              <span className="font-semibold">Authors' Approval:</span> All named authors have read and approved the
              final manuscript and agree to Project Medicine's publication ethics policy, open-access license (CC BY 4.0),
              and the article processing charge described on the <a href="/fees" target="_blank" className="text-primary underline">Fees page</a> (payable only after acceptance).
            </Label>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/40 border">
            <Checkbox id="privacy-consent" checked={data.privacyConsent} onCheckedChange={(c) => onChange({ privacyConsent: c as boolean })} className="mt-0.5" />
            <Label htmlFor="privacy-consent" className="text-sm leading-relaxed cursor-pointer">
              <span className="font-semibold">Privacy:</span> I consent to the processing of the personal data in this submission as described in the{" "}
              <a href="/privacy" target="_blank" className="text-primary underline">privacy policy</a>, and confirm that all co-authors agreed to share their details.
            </Label>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-lg border">
            <Checkbox id="author-services" checked={data.usedAuthorServices} onCheckedChange={(c) => onChange({ usedAuthorServices: c as boolean })} className="mt-0.5" />
            <Label htmlFor="author-services" className="text-sm leading-relaxed cursor-pointer">
              We received paid author services (e.g. editing) from the publisher, Akiva Health, for this manuscript. <span className="text-muted-foreground">(Declaration only; it does not affect the editorial decision.)</span>
            </Label>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-lg border">
            <Checkbox id="waiver" checked={data.waiverRequested} onCheckedChange={(c) => onChange({ waiverRequested: c as boolean })} className="mt-0.5" />
            <Label htmlFor="waiver" className="text-sm leading-relaxed cursor-pointer">
              Request an APC waiver or discount. <span className="text-muted-foreground">Handled by the publisher's office; editors and reviewers are not told.</span>
            </Label>
          </div>

          {/* Honeypot for bots: hidden from people and screen readers */}
          <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
            <label htmlFor="website">Website</label>
            <input id="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => onChange({ website: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reporting guideline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Research articles must follow the matching EQUATOR reporting guideline. Select it and upload the completed checklist
            (with page numbers). Case reports use CARE; systematic reviews use PRISMA.
          </p>
          <select
            className="w-full h-10 rounded-md border bg-background px-3 text-sm"
            value={data.reportingGuideline}
            onChange={(e) => onChange({ reportingGuideline: e.target.value })}
            aria-label="Reporting guideline"
          >
            <option value="">Select a guideline (or "Not applicable")</option>
            {REPORTING_GUIDELINES.map((g) => <option key={g.name} value={g.name}>{g.name} — {g.design}</option>)}
            <option value="Not applicable">Not applicable (editorial, letter, narrative review)</option>
          </select>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => onChange({ checklistFile: e.target.files?.[0] || null })}
            className="block text-sm file:mr-3 file:rounded-md file:border file:bg-muted file:px-3 file:py-1.5 file:text-sm"
            aria-label="Upload completed reporting checklist"
          />
          {data.checklistFile && <p className="text-xs text-muted-foreground">Attached: {data.checklistFile.name}</p>}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev} data-testid="button-prev-step-4" className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <Button
          onClick={() => { if (validate()) onNext(); }}
          data-testid="button-next-step-4"
          className="gap-2"
        >
          Review & Submit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Review Screen ─────────────────────────────────────────────────────────────

function ReviewScreen({
  step1,
  step2,
  step3,
  step4,
  isPending,
  onPrev,
  onSubmit,
}: {
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  step4: Step4Data;
  isPending: boolean;
  onPrev: () => void;
  onSubmit: () => void;
}) {
  const isFreeTextAbstract = ["case_report", "letter_to_editor"].includes(step1.articleType);
  const abstractText = isFreeTextAbstract
    ? step3.abstractFreeText
    : [
        step3.abstractBackground && `Background: ${step3.abstractBackground}`,
        step3.abstractMethods && `Methods: ${step3.abstractMethods}`,
        step3.abstractResults && `Results: ${step3.abstractResults}`,
        step3.abstractConclusion && `Conclusion: ${step3.abstractConclusion}`,
      ]
        .filter(Boolean)
        .join("\n\n");

  const correspondingAuthor = step2.authors.find((a) => a.isCorresponding);
  const articleTypeLabel =
    articleTypes.find((t) => t.value === step1.articleType)?.label || step1.articleType;

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
        <span className="flex-1 h-px bg-border" />
        {title}
        <span className="flex-1 h-px bg-border" />
      </h3>
      {children}
    </div>
  );

  const Field = ({ label, value }: { label: string; value?: string | null }) =>
    value ? (
      <div className="mb-2">
        <span className="text-xs text-muted-foreground">{label}: </span>
        <span className="text-sm">{value}</span>
      </div>
    ) : null;

  return (
    <div className="space-y-6" data-testid="review-screen">
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Please review all details carefully before submitting.</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Once submitted, changes require a written request to the editorial office.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <Section title="Article Details">
            <Field label="Title" value={step1.title} />
            <Field label="Article Type" value={articleTypeLabel} />
            <Field label="Specialty" value={step1.specialty} />
            <Field label="Keywords" value={step1.keywords} />
            {step1.runningTitle && <Field label="Running Title" value={step1.runningTitle} />}
          </Section>

          <Section title="Authors">
            {step2.authors.map((author, i) => (
              <div key={author.id} className="mb-3 p-3 bg-muted/30 rounded-lg" data-testid={`review-author-${i}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">
                    {ordinal(i + 1)}. {author.fullName}
                    {author.degree && `, ${author.degree}`}
                  </span>
                  {author.isCorresponding && (
                    <Badge variant="outline" className="text-xs py-0">Corresponding</Badge>
                  )}
                </div>
                {(author.department || author.institution) && (
                  <p className="text-xs text-muted-foreground">
                    {[author.department, author.institution, author.city, author.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                {author.email && (
                  <p className="text-xs text-muted-foreground">{author.email}</p>
                )}
                {author.orcid && (
                  <p className="text-xs text-muted-foreground font-mono">ORCID: {author.orcid}</p>
                )}
              </div>
            ))}
          </Section>

          <Section title="Abstract">
            <div className="bg-muted/30 rounded-lg p-4 text-sm leading-relaxed whitespace-pre-line font-serif" data-testid="review-abstract">
              {abstractText || <span className="text-muted-foreground italic">No abstract entered</span>}
            </div>
          </Section>

          <Section title="Files">
            <Field
              label="Manuscript"
              value={step3.manuscriptFile ? step3.manuscriptFile.name : "Not uploaded (email submission)"}
            />
            {step3.supplementaryFiles.length > 0 && (
              <Field
                label="Supplementary"
                value={step3.supplementaryFiles.map((f) => f.name).join(", ")}
              />
            )}
          </Section>

          <Section title="Declarations">
            <Field
              label="Ethics Approval"
              value={
                step4.ethicsApproval === "yes"
                  ? `Yes — IEC/IRB Approved${step4.iecCertNumber ? ` (Cert: ${step4.iecCertNumber})` : ""}`
                  : step4.ethicsApproval === "no"
                  ? "Pending"
                  : "Not Applicable"
              }
            />
            <Field label="Conflict of Interest" value={step4.conflictOfInterest} />
            <Field label="Funding" value={step4.fundingSources} />
            {step4.clinicalTrialReg && (
              <Field label="Clinical Trial Reg." value={step4.clinicalTrialReg} />
            )}
            {step4.aiUsed === "yes" && (
              <Field label="AI Use" value={step4.aiDescription} />
            )}
            <Field label="Plagiarism Declared" value={step4.plagiarismDeclared ? "Yes" : "No"} />
            <Field label="All Authors Approved" value={step4.allAuthorsApproved ? "Yes" : "No"} />
          </Section>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev} data-testid="button-prev-review" className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isPending}
          size="lg"
          className="gap-2 px-8"
          data-testid="button-submit-manuscript"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" /> Submit Manuscript
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── Success Screen ────────────────────────────────────────────────────────────

function SuccessScreen({
  manuscriptId,
  correspondingEmail,
  onReset,
}: {
  manuscriptId: string;
  correspondingEmail: string;
  onReset: () => void;
}) {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-16 text-center" data-testid="submission-success-screen">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-6">
          <CheckCircle className="h-10 w-10" />
        </div>
        <h1 className="font-serif text-2xl font-semibold mb-3" data-testid="text-submission-success">
          Manuscript Submitted Successfully
        </h1>
        <p className="text-muted-foreground mb-3">Your Manuscript ID is:</p>
        <Badge className="text-lg px-5 py-2.5 mb-6 font-mono" data-testid="text-manuscript-id">
          {manuscriptId}
        </Badge>
        <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
          A confirmation email will be sent to <strong>{correspondingEmail || "your email"}</strong> within 48 hours.
          Please save your Manuscript ID for all future correspondence.
        </p>

        <Card className="text-left mb-8">
          <CardContent className="p-5">
            <h2 className="font-semibold text-sm mb-4 text-primary">Next Steps & Timeline</h2>
            <ol className="space-y-3">
              {[
                { step: "Acknowledgment", desc: "You will receive an acknowledgment within 48 hours of submission.", days: "0–2 days" },
                { step: "Initial Screening", desc: "Editor checks manuscript for scope, plagiarism, and formatting compliance.", days: "3–7 days" },
                { step: "Peer Review", desc: "Manuscript is sent to 2–3 independent reviewers.", days: "4–8 weeks" },
                { step: "Editorial Decision", desc: "Accept / Minor revision / Major revision / Reject.", days: "8–12 weeks" },
                { step: "Publication", desc: "Accepted manuscripts are published online within 2–4 weeks of final acceptance.", days: "After acceptance" },
              ].map((item, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold">{item.step}</span>
                      <Badge variant="outline" className="text-xs py-0 px-1.5">{item.days}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <div className="flex justify-center gap-3">
          <Link href="/">
            <Button variant="outline" data-testid="button-return-home">Return Home</Button>
          </Link>
          <Button onClick={onReset} data-testid="button-submit-another">
            Submit Another Manuscript
          </Button>
        </div>
      </div>
    </Layout>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

const INITIAL_STEP1: Step1Data = {
  title: "",
  articleType: "",
  specialty: "",
  keywords: "",
  runningTitle: "",
};

const INITIAL_STEP2: Step2Data = {
  authors: [],
};

const INITIAL_STEP3: Step3Data = {
  abstractBackground: "",
  abstractMethods: "",
  abstractResults: "",
  abstractConclusion: "",
  abstractFreeText: "",
  coverLetter: "",
  manuscriptFile: null,
  supplementaryFiles: [],
};

const INITIAL_STEP4: Step4Data = {
  ethicsApproval: "",
  iecCertNumber: "",
  iecCommitteeName: "",
  iecFile: null,
  conflictOfInterest: "None declared",
  fundingSources: "None",
  clinicalTrialReg: "",
  consentToPublish: false,
  authorContribution: "",
  aiUsed: "no",
  aiDescription: "",
  plagiarismDeclared: false,
  allAuthorsApproved: false,
  privacyConsent: false,
  waiverRequested: false,
  usedAuthorServices: false,
  reportingGuideline: "",
  checklistFile: null,
  website: "",
};

export default function Submit() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [manuscriptId, setManuscriptId] = useState("");

  const [step1, setStep1] = useState<Step1Data>(INITIAL_STEP1);
  const [step2, setStep2] = useState<Step2Data>(INITIAL_STEP2);
  const [step3, setStep3] = useState<Step3Data>(INITIAL_STEP3);
  const [step4, setStep4] = useState<Step4Data>(INITIAL_STEP4);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goNext = () => {
    setCurrentStep((s) => s + 1);
    scrollToTop();
  };

  const goPrev = () => {
    setCurrentStep((s) => s - 1);
    scrollToTop();
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      const correspondingAuthor = step2.authors.find((a) => a.isCorresponding);
      const authorsString = step2.authors
        .map((a) => `${a.fullName}${a.degree ? ` (${a.degree})` : ""}${a.institution ? `, ${a.institution}` : ""}`)
        .join("; ");

      const isFreeTextAbstract = ["case_report", "letter_to_editor"].includes(step1.articleType);
      const abstractText = isFreeTextAbstract
        ? step3.abstractFreeText
        : [
            step3.abstractBackground && `Background: ${step3.abstractBackground}`,
            step3.abstractMethods && `Methods: ${step3.abstractMethods}`,
            step3.abstractResults && `Results: ${step3.abstractResults}`,
            step3.abstractConclusion && `Conclusion: ${step3.abstractConclusion}`,
          ]
            .filter(Boolean)
            .join("\n\n");

      const payload: Record<string, string> = {
        // Core fields (flat format for Google Sheets / existing API)
        title: step1.title,
        articleType: step1.articleType,
        specialty: step1.specialty,
        keywords: step1.keywords,
        runningTitle: step1.runningTitle,

        // Authors — flat string for sheet, full JSON for rich data
        authors: authorsString,
        authorsJson: JSON.stringify(step2.authors),
        correspondingAuthor: correspondingAuthor?.fullName || "",
        correspondingEmail: correspondingAuthor?.email || "",
        affiliation: [
          correspondingAuthor?.department,
          correspondingAuthor?.institution,
          correspondingAuthor?.city,
          correspondingAuthor?.country,
        ]
          .filter(Boolean)
          .join(", "),

        // Abstract
        abstract: abstractText,
        coverLetter: step3.coverLetter,
        manuscriptFileName: step3.manuscriptFile?.name || "",
        files: JSON.stringify(
          await encodeFiles([
            step3.manuscriptFile && { role: "manuscript", file: step3.manuscriptFile },
            ...step3.supplementaryFiles.map((f) => ({ role: "supplementary", file: f })),
            step4.iecFile && { role: "ethics-approval", file: step4.iecFile },
            step4.checklistFile && { role: "reporting-checklist", file: step4.checklistFile },
          ]),
        ),

        // Ethics & Declarations
        ethicsApproval: step4.ethicsApproval,
        iecCertNumber: step4.iecCertNumber,
        iecCommitteeName: step4.iecCommitteeName,
        conflictOfInterest: step4.conflictOfInterest,
        fundingSources: step4.fundingSources,
        clinicalTrialReg: step4.clinicalTrialReg,
        consentToPublish: step4.consentToPublish ? "true" : "false",
        authorContribution: step4.authorContribution,
        aiUsed: step4.aiUsed,
        aiDescription: step4.aiDescription,
        plagiarismDeclaration: step4.plagiarismDeclared ? "true" : "false",
        allAuthorsApproved: step4.allAuthorsApproved ? "true" : "false",
        privacyConsent: step4.privacyConsent ? "true" : "false",
        waiverRequested: step4.waiverRequested ? "true" : "false",
        usedAuthorServices: step4.usedAuthorServices ? "true" : "false",
        reportingGuideline: step4.reportingGuideline,
        website: step4.website,
      };

      return submitManuscript(payload);
    },
    onSuccess: (data) => {
      if (!data.manuscriptId) {
        toast({ title: "Submission failed", description: "No manuscript ID was returned. Please try again or email the editorial office.", variant: "destructive" });
        return;
      }
      setManuscriptId(data.manuscriptId);
      setSubmitted(true);
      toast({ title: "Manuscript submitted successfully!", description: `ID: ${data.manuscriptId}` });
    },
    onError: (err: Error) => {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" });
    },
  });

  const handleReset = () => {
    setSubmitted(false);
    setManuscriptId("");
    setCurrentStep(1);
    setStep1(INITIAL_STEP1);
    setStep2(INITIAL_STEP2);
    setStep3(INITIAL_STEP3);
    setStep4(INITIAL_STEP4);
    scrollToTop();
  };

  const correspondingAuthor = step2.authors.find((a) => a.isCorresponding);

  if (submitted) {
    return (
      <SuccessScreen
        manuscriptId={manuscriptId}
        correspondingEmail={correspondingAuthor?.email || ""}
        onReset={handleReset}
      />
    );
  }

  return (
    <Layout>
      {/* Hero / Header */}
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-semibold mb-2 text-white">Submit Manuscript</h1>
          <p className="text-white/80">
            Complete all steps below to submit your manuscript for peer review at Project Medicine.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs">
              Open Access
            </Badge>
            <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs">
              Double-Blind Peer Review
            </Badge>
            <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs">
              Vancouver Referencing
            </Badge>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Before You Submit notice */}
        <Card className="mb-8 bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <h2 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" />
              Before You Submit
            </h2>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                • Ensure your manuscript follows the{" "}
                <Link href="/guidelines">
                  <span className="text-primary cursor-pointer hover:underline">Author Guidelines</span>
                </Link>
              </li>
              <li>• Prepare manuscript in MS Word (.doc/.docx) format, Vancouver referencing style</li>
              <li>• Run plagiarism check — similarity index must be below 15%</li>
              <li>• Ensure ethics committee approval documentation is ready (where applicable)</li>
            </ul>
          </CardContent>
        </Card>

        {/* Step Progress */}
        <StepProgressBar current={currentStep} />

        {/* Step content */}
        {currentStep === 1 && (
          <Step1
            data={step1}
            onChange={(d) => setStep1((prev) => ({ ...prev, ...d }))}
            onNext={goNext}
          />
        )}
        {currentStep === 2 && (
          <Step2
            data={step2}
            onChange={(d) => setStep2((prev) => ({ ...prev, ...d }))}
            onNext={goNext}
            onPrev={goPrev}
          />
        )}
        {currentStep === 3 && (
          <Step3
            data={step3}
            step1Data={step1}
            onChange={(d) => setStep3((prev) => ({ ...prev, ...d }))}
            onNext={goNext}
            onPrev={goPrev}
          />
        )}
        {currentStep === 4 && (
          <Step4
            data={step4}
            step1Data={step1}
            onChange={(d) => setStep4((prev) => ({ ...prev, ...d }))}
            onNext={goNext}
            onPrev={goPrev}
          />
        )}
        {currentStep === 5 && (
          <ReviewScreen
            step1={step1}
            step2={step2}
            step3={step3}
            step4={step4}
            isPending={submitMutation.isPending}
            onPrev={goPrev}
            onSubmit={() => submitMutation.mutate()}
          />
        )}
      </div>
    </Layout>
  );
}
