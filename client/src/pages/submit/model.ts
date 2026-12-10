/**
 * Submission data model and rules.
 * The server (google-apps-script/Code.gs → requiredRoles) checks the same required files.
 */
import { ARTICLE_TYPES } from "@shared/journal";

export const ARTICLE_TYPE_OPTIONS = Object.entries(ARTICLE_TYPES).map(([value, label]) => ({ value, label }));

export const SPECIALTY_OPTIONS = [
  "Internal Medicine", "General Surgery", "Global & Public Health", "Community Medicine", "Cardiology",
  "Neurology & Neurosurgery", "Orthopaedics", "Obstetrics & Gynaecology", "Paediatrics", "Ophthalmology", "ENT",
  "Anaesthesiology & Critical Care", "Radiology & Oncology", "Pharmacology", "Pathology & Microbiology",
  "Dentistry & Oral Surgery", "Dermatology", "Psychiatry", "Emergency Medicine", "Medical Education", "Other",
];

/** Study designs for original research, each mapped to its EQUATOR reporting guideline */
export const STUDY_DESIGNS: Array<{ value: string; label: string; guideline: string }> = [
  { value: "rct", label: "Randomised controlled trial", guideline: "CONSORT" },
  { value: "non_randomised_trial", label: "Non-randomised interventional study", guideline: "TREND" },
  { value: "cohort", label: "Cohort study", guideline: "STROBE" },
  { value: "case_control", label: "Case-control study", guideline: "STROBE" },
  { value: "cross_sectional", label: "Cross-sectional study or survey", guideline: "STROBE" },
  { value: "diagnostic_accuracy", label: "Diagnostic accuracy study", guideline: "STARD" },
  { value: "prognostic_model", label: "Prediction or prognostic model", guideline: "TRIPOD" },
  { value: "qualitative", label: "Qualitative study", guideline: "SRQR / COREQ" },
  { value: "quality_improvement", label: "Quality improvement study", guideline: "SQUIRE 2.0" },
  { value: "economic_evaluation", label: "Economic evaluation", guideline: "CHEERS 2022" },
  { value: "laboratory", label: "Laboratory or animal study", guideline: "ARRIVE 2.0" },
  { value: "other", label: "Other design", guideline: "" },
];

export function guidelineFor(articleType: string, studyDesign: string): string {
  if (articleType === "case_report") return "CARE";
  if (articleType === "case_series") return "PROCESS (surgical) or CARE";
  if (articleType === "systematic_review" || articleType === "meta_analysis") return "PRISMA 2020";
  if (articleType === "original_research" || articleType === "short_communication") {
    return STUDY_DESIGNS.find((d) => d.value === studyDesign)?.guideline ?? "";
  }
  return "";
}

/** Article types that report research on people or animals and therefore need ethics approval */
export const RESEARCH_TYPES = ["original_research", "case_series", "short_communication", "systematic_review", "meta_analysis"];
/** Primary research on people: the ethics committee letter is mandatory (case reports need patient consent instead) */
export const ETHICS_LETTER_TYPES = ["original_research", "short_communication", "case_series"];
export const STRUCTURED_ABSTRACT_TYPES = ["original_research", "systematic_review", "meta_analysis", "short_communication"];
export const NO_ABSTRACT_TYPES = ["letter_to_editor", "editorial"];

/** Animal-ethics approval body by country of the study */
export const ANIMAL_ETHICS_BODIES: Array<{ country: string; body: string }> = [
  { country: "India", body: "Institutional Animal Ethics Committee (IAEC) registered with CCSEA (formerly CPCSEA)" },
  { country: "United States", body: "Institutional Animal Care and Use Committee (IACUC), under the PHS Policy and Animal Welfare Act" },
  { country: "United Kingdom", body: "Animal Welfare and Ethical Review Body (AWERB), with a Home Office project licence (ASPA 1986)" },
  { country: "European Union", body: "Competent-authority project authorisation under Directive 2010/63/EU" },
  { country: "Canada", body: "Animal Care Committee following CCAC guidelines" },
  { country: "Australia", body: "Animal Ethics Committee under the Australian Code (NHMRC)" },
  { country: "Other", body: "The national or institutional animal ethics body of the country where the work was done" },
];

export const CREDIT_ROLES = [
  "Conceptualization", "Data curation", "Formal analysis", "Funding acquisition", "Investigation", "Methodology",
  "Project administration", "Resources", "Software", "Supervision", "Validation", "Visualization",
  "Writing – original draft", "Writing – review & editing",
];

export interface Author {
  id: string;
  name: string;
  degrees: string;
  department: string;
  institution: string;
  city: string;
  country: string;
  email: string;
  orcid: string;
  corresponding: boolean;
  credit: string[];
}

export interface Reviewer {
  id: string;
  type: "Suggested" | "Opposed";
  name: string;
  email: string;
  institution: string;
  country: string;
  reason: string;
}

export interface Draft {
  articleType: string;
  studyDesign: string;
  specialty: string;
  title: string;
  runningTitle: string;
  keywords: string;
  abstractBackground: string;
  abstractMethods: string;
  abstractResults: string;
  abstractConclusion: string;
  abstractText: string;
  /** Key Points (JAMA style), one or two sentences each; required for research articles */
  kpQuestion: string;
  kpFindings: string;
  kpMeaning: string;
  /** 60 to 150 words for patients and the public; required for research articles */
  plainSummary: string;
  /** Optional abstract translation supplied by the authors */
  translationLang: string;
  translationMethod: "" | "human" | "machine-reviewed" | "machine";
  translator: string;
  translationText: string;
  /** Authorship equity statement; required when authors are based in more than one country */
  equityStatement: string;
  mainTextWords: string;
  figures: string;
  tables: string;
  authors: Author[];
  phone: string;
  humans: "" | "yes" | "no";
  animals: "" | "yes" | "no";
  committee: string;
  approvalNumber: string;
  approvalDate: string;
  consent: "" | "written" | "waived" | "not_applicable";
  consentNote: string;
  animalCountry: string;
  animalApproval: string;
  isTrial: "" | "yes" | "no";
  trialRegistry: string;
  trialNumber: string;
  funding: string;
  competingInterests: string;
  dataAvailability: string;
  aiUse: "" | "yes" | "no";
  aiDescription: string;
  preprint: string;
  authorServices: boolean;
  coverLetter: string;
  reviewers: Reviewer[];
  feeAccepted: boolean;
  waiver: boolean;
  waiverReason: string;
  partnerInstitution: string;
  agreeOriginal: boolean;
  agreeAuthors: boolean;
  agreePolicies: boolean;
  agreeLicence: boolean;
  privacy: boolean;
}

export const newId = () => Math.random().toString(36).slice(2, 10);

export const emptyAuthor = (corresponding = false): Author => ({
  id: newId(), name: "", degrees: "", department: "", institution: "", city: "", country: "", email: "", orcid: "",
  corresponding, credit: [],
});

export const INITIAL_DRAFT: Draft = {
  articleType: "", studyDesign: "", specialty: "", title: "", runningTitle: "", keywords: "",
  abstractBackground: "", abstractMethods: "", abstractResults: "", abstractConclusion: "", abstractText: "",
  kpQuestion: "", kpFindings: "", kpMeaning: "", plainSummary: "",
  translationLang: "", translationMethod: "", translator: "", translationText: "", equityStatement: "",
  mainTextWords: "", figures: "", tables: "",
  authors: [emptyAuthor(true)], phone: "",
  humans: "", animals: "", committee: "", approvalNumber: "", approvalDate: "", consent: "", consentNote: "",
  animalCountry: "", animalApproval: "", isTrial: "", trialRegistry: "", trialNumber: "",
  funding: "", competingInterests: "", dataAvailability: "", aiUse: "", aiDescription: "", preprint: "",
  authorServices: false, coverLetter: "", reviewers: [],
  feeAccepted: false, waiver: false, waiverReason: "", partnerInstitution: "",
  agreeOriginal: false, agreeAuthors: false, agreePolicies: false, agreeLicence: false, privacy: false,
};

// ── Files ───────────────────────────────────────────────────────────────────
export type FileRole =
  | "manuscript" | "title-page" | "author-declaration" | "ethics-approval" | "animal-ethics-approval"
  | "patient-consent" | "reporting-checklist" | "figure" | "supplementary" | "cover-letter";

export interface FileSlot {
  role: FileRole;
  label: string;
  help: string;
  accept: string;
  multiple?: boolean;
  required: boolean;
}

export type Files = Partial<Record<FileRole, File[]>>;

const DOC = ".doc,.docx";
const DOC_PDF = ".pdf,.doc,.docx,.jpg,.jpeg,.png";

export const isResearch = (d: Draft) => RESEARCH_TYPES.includes(d.articleType);
/** Countries the authors are based in (distinct, as typed) */
export const authorCountries = (d: Draft) =>
  Array.from(new Set(d.authors.map((a) => a.country.trim().toLowerCase()).filter(Boolean)));
export const needsEquityStatement = (d: Draft) => authorCountries(d).length > 1;
export const TRANSLATION_LANGUAGES: Array<{ value: string; label: string }> = [
  { value: "hi", label: "Hindi (हिन्दी)" }, { value: "te", label: "Telugu (తెలుగు)" }, { value: "ta", label: "Tamil (தமிழ்)" },
  { value: "bn", label: "Bengali (বাংলা)" }, { value: "mr", label: "Marathi (मराठी)" }, { value: "ur", label: "Urdu (اردو)" },
  { value: "ne", label: "Nepali (नेपाली)" }, { value: "ar", label: "Arabic (العربية)" }, { value: "es", label: "Spanish (Español)" },
  { value: "fr", label: "French (Français)" }, { value: "pt", label: "Portuguese (Português)" }, { value: "sw", label: "Swahili (Kiswahili)" },
  { value: "id", label: "Indonesian (Bahasa Indonesia)" }, { value: "zh", label: "Chinese (中文)" },
];
export const TRANSLATION_METHODS: Array<{ value: Draft["translationMethod"]; label: string }> = [
  { value: "human", label: "Translated by a person fluent in both languages" },
  { value: "machine-reviewed", label: "Machine translation, checked and corrected by a fluent reader" },
  { value: "machine", label: "Machine translation, not checked" },
];
export const needsHumanEthics = (d: Draft) => d.humans === "yes" && ETHICS_LETTER_TYPES.includes(d.articleType);
export const needsPatientConsent = (d: Draft) => d.articleType === "case_report" || d.articleType === "case_series";
export const needsTrialRegistration = (d: Draft) => d.isTrial === "yes";

export function fileSlots(d: Draft): FileSlot[] {
  const slots: FileSlot[] = [
    { role: "manuscript", label: "Blinded manuscript", help: "Word file with no author names, affiliations, acknowledgements or institution names (double-blind review).", accept: DOC, required: true },
    { role: "title-page", label: "Title page", help: "Title, all authors with degrees and affiliations, corresponding author, word counts, acknowledgements and declarations.", accept: DOC_PDF, required: true },
    { role: "author-declaration", label: "Signed authors' declaration", help: "Download the letter in this step, have every author sign it, then upload the scan (PDF or photo).", accept: ".pdf,.jpg,.jpeg,.png", required: true },
  ];
  if (needsHumanEthics(d)) {
    slots.push({ role: "ethics-approval", label: "Ethics committee approval letter (IEC/IRB)", help: "The approval or formal exemption letter on the committee's letterhead, with reference number and date.", accept: ".pdf,.jpg,.jpeg,.png", required: true });
  }
  if (d.animals === "yes") {
    slots.push({ role: "animal-ethics-approval", label: "Animal ethics clearance", help: "Approval from the animal ethics body required in the country of the study (see the Ethics step).", accept: ".pdf,.jpg,.jpeg,.png", required: true });
  }
  if (needsPatientConsent(d)) {
    slots.push({ role: "patient-consent", label: "Patient consent for publication", help: "Signed consent from the patient (or guardian) for publication of their details and images. It stays confidential and is never published.", accept: ".pdf,.jpg,.jpeg,.png", required: true });
  }
  const guideline = guidelineFor(d.articleType, d.studyDesign);
  slots.push({ role: "reporting-checklist", label: `Reporting checklist${guideline ? ` (${guideline})` : ""}`, help: "Completed checklist with the page or line number for each item.", accept: DOC_PDF, required: Boolean(guideline) });
  slots.push({ role: "figure", label: "Figures", help: "One file per figure, TIFF, PNG or JPG at 300 dpi or more.", accept: ".tif,.tiff,.png,.jpg,.jpeg", multiple: true, required: false });
  slots.push({ role: "supplementary", label: "Supplementary files", help: "Questionnaires, extra tables, datasets or videos (under 10 MB each).", accept: "*", multiple: true, required: false });
  return slots;
}

// ── Validation per step ─────────────────────────────────────────────────────
export const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const abstractOf = (d: Draft) =>
  STRUCTURED_ABSTRACT_TYPES.includes(d.articleType)
    ? [
        d.abstractBackground && `Background: ${d.abstractBackground}`,
        d.abstractMethods && `Methods: ${d.abstractMethods}`,
        d.abstractResults && `Results: ${d.abstractResults}`,
        d.abstractConclusion && `Conclusion: ${d.abstractConclusion}`,
      ].filter(Boolean).join("\n\n")
    : d.abstractText;
export const abstractWords = (d: Draft) => words(abstractOf(d).replace(/^(Background|Methods|Results|Conclusion): /gm, ""));
export const keywordList = (d: Draft) => d.keywords.split(/[;,]/).map((k) => k.trim()).filter(Boolean);

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ORCID = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;

export const STEPS = [
  { key: "start", label: "Article type" },
  { key: "manuscript", label: "Title & abstract" },
  { key: "authors", label: "Authors" },
  { key: "ethics", label: "Ethics & consent" },
  { key: "declarations", label: "Declarations" },
  { key: "files", label: "Files & letter" },
  { key: "reviewers", label: "Reviewers & fees" },
  { key: "review", label: "Review & submit" },
] as const;

export function stepErrors(step: number, d: Draft, files: Files): string[] {
  const e: string[] = [];
  const need = (cond: unknown, msg: string) => { if (!cond) e.push(msg); };
  switch (STEPS[step]?.key) {
    case "start":
      need(d.articleType, "Choose the article type.");
      need(d.specialty, "Choose the specialty.");
      if (d.articleType === "original_research" || d.articleType === "short_communication") need(d.studyDesign, "Choose the study design.");
      break;
    case "manuscript": {
      need(d.title.trim().length >= 15, "Enter the full title (at least 15 characters).");
      need(!d.runningTitle || d.runningTitle.length <= 60, "Keep the running title within 60 characters.");
      const kw = keywordList(d).length;
      need(kw >= 3 && kw <= 8, "Give 3 to 8 keywords, separated by semicolons.");
      if (!NO_ABSTRACT_TYPES.includes(d.articleType)) {
        if (STRUCTURED_ABSTRACT_TYPES.includes(d.articleType)) {
          need(d.abstractBackground && d.abstractMethods && d.abstractResults && d.abstractConclusion, "Complete all four parts of the structured abstract.");
        } else need(d.abstractText.trim(), "Enter the abstract.");
        const n = abstractWords(d);
        need(n <= (d.articleType === "case_report" ? 150 : 300), `The abstract has ${n} words; the limit is ${d.articleType === "case_report" ? 150 : 300}.`);
      }
      if (isResearch(d)) {
        need(d.kpQuestion.trim() && d.kpFindings.trim() && d.kpMeaning.trim(), "Complete the three Key Points: question, findings and meaning.");
        ([["Question", d.kpQuestion], ["Findings", d.kpFindings], ["Meaning", d.kpMeaning]] as const).forEach(([k, v]) =>
          need(words(v) <= 50, `Key Points ${k} has ${words(v)} words; keep it within 50.`));
        const p = words(d.plainSummary);
        need(p >= 60 && p <= 150, `The plain-language summary has ${p} words; write 60 to 150.`);
      } else if (d.plainSummary.trim()) {
        need(words(d.plainSummary) <= 150, "Keep the plain-language summary within 150 words.");
      }
      if (d.translationText.trim() || d.translationLang) {
        need(d.translationLang, "Choose the language of the translated abstract.");
        need(d.translationMethod, "Say how the abstract was translated.");
        need(d.translationText.trim().length > 50, "Paste the translated abstract, or clear the language to skip it.");
      }
      break;
    }
    case "authors":
      need(d.authors.length > 0, "Add at least one author.");
      if (needsEquityStatement(d)) need(words(d.equityStatement) >= 30, "Authors are based in more than one country: write the authorship equity statement (at least 30 words).");
      d.authors.forEach((a, i) => {
        const who = `Author ${i + 1}`;
        need(a.name.trim(), `${who}: enter the full name.`);
        need(a.institution.trim() && a.country.trim(), `${who}: enter institution and country.`);
        need(EMAIL.test(a.email), `${who}: enter a valid email address.`);
        need(!a.orcid || ORCID.test(a.orcid), `${who}: ORCID should look like 0000-0002-1825-0097.`);
        need(a.credit.length > 0, `${who}: select at least one contribution (CRediT role).`);
      });
      need(d.authors.filter((a) => a.corresponding).length === 1, "Mark exactly one corresponding author.");
      need(new Set(d.authors.map((a) => a.email.toLowerCase())).size === d.authors.length, "Each author needs a different email address.");
      break;
    case "ethics":
      need(d.humans, "Say whether the work involves human participants, their data or tissue.");
      need(d.animals, "Say whether the work involves animals.");
      if (needsHumanEthics(d)) {
        need(d.committee.trim(), "Name the ethics committee (IEC/IRB) that approved the study.");
        need(d.approvalNumber.trim(), "Enter the ethics approval or exemption reference number.");
        need(d.approvalDate, "Enter the date of ethics approval.");
        need(d.consent, "Say how informed consent was obtained.");
        need(d.consent !== "waived" || d.consentNote.trim(), "Explain why the committee waived consent.");
      }
      if (d.animals === "yes") {
        need(d.animalCountry, "Choose the country where the animal work was done.");
        need(d.animalApproval.trim(), "Enter the animal ethics approval number.");
      }
      if (isResearch(d)) need(d.isTrial, "Say whether this is a clinical trial.");
      if (needsTrialRegistration(d)) {
        need(d.trialRegistry && d.trialNumber.trim(), "Clinical trials must be registered: enter the registry and number (e.g. CTRI/2026/01/012345).");
      }
      break;
    case "declarations":
      need(d.funding.trim(), 'State the funding (write "None" if there was none).');
      need(d.competingInterests.trim(), 'State competing interests (write "None declared" if none).');
      if (isResearch(d)) need(d.dataAvailability.trim(), "Add a data availability statement.");
      need(d.aiUse, "Say whether AI tools were used in writing or analysis.");
      need(d.aiUse !== "yes" || d.aiDescription.trim(), "Describe the AI tool and how it was used.");
      break;
    case "files":
      for (const slot of fileSlots(d)) need(!slot.required || files[slot.role]?.length, `Upload: ${slot.label}.`);
      break;
    case "reviewers":
      d.reviewers.forEach((r, i) => {
        need(r.name.trim() && EMAIL.test(r.email), `Reviewer ${i + 1}: enter a name and valid email.`);
        need(!d.authors.some((a) => a.email && a.email.toLowerCase() === r.email.toLowerCase()), `Reviewer ${i + 1} is one of the authors.`);
      });
      need(d.feeAccepted || d.waiver, "Accept the publication fee terms or request a waiver.");
      need(!d.waiver || d.waiverReason.trim(), "Give the reason for the fee waiver request.");
      break;
    case "review":
      need(d.agreeOriginal && d.agreeAuthors && d.agreePolicies && d.agreeLicence && d.privacy, "Tick all five confirmations.");
      break;
  }
  return e;
}

/** What the server receives (see google-apps-script/Code.gs) */
export function toSubmission(d: Draft) {
  return {
    articleType: d.articleType,
    studyDesign: STUDY_DESIGNS.find((s) => s.value === d.studyDesign)?.label ?? "",
    specialty: d.specialty,
    title: d.title.trim(),
    runningTitle: d.runningTitle.trim(),
    keywords: keywordList(d),
    abstract: abstractOf(d),
    abstractWords: abstractWords(d),
    keyPoints: { question: d.kpQuestion.trim(), findings: d.kpFindings.trim(), meaning: d.kpMeaning.trim() },
    plainSummary: d.plainSummary.trim(),
    translation: d.translationText.trim()
      ? { lang: d.translationLang, method: d.translationMethod, translator: d.translator.trim(), text: d.translationText.trim() }
      : null,
    equityStatement: needsEquityStatement(d) ? d.equityStatement.trim() : d.equityStatement.trim() || "",
    mainTextWords: d.mainTextWords,
    figures: d.figures,
    tables: d.tables,
    phone: d.phone,
    authors: d.authors.map(({ id: _id, ...a }) => a),
    ethics: {
      humans: d.humans, animals: d.animals, committee: d.committee, approvalNumber: d.approvalNumber,
      approvalDate: d.approvalDate, consent: d.consent, consentNote: d.consentNote,
      animalCountry: d.animalCountry,
      animalBody: ANIMAL_ETHICS_BODIES.find((b) => b.country === d.animalCountry)?.body ?? "",
      animalApproval: d.animalApproval,
      trialRegistry: d.isTrial === "yes" ? d.trialRegistry : "", trialNumber: d.isTrial === "yes" ? d.trialNumber : "",
    },
    reportingGuideline: guidelineFor(d.articleType, d.studyDesign),
    declarations: {
      funding: d.funding, competingInterests: d.competingInterests, dataAvailability: d.dataAvailability,
      aiUse: d.aiUse, aiDescription: d.aiDescription, preprint: d.preprint,
    },
    authorServices: d.authorServices,
    coverLetter: d.coverLetter,
    reviewers: d.reviewers.map(({ id: _id, ...r }) => r),
    fees: { accepted: d.feeAccepted, waiver: d.waiver, waiverReason: d.waiverReason, partnerInstitution: d.partnerInstitution },
    agreements: { original: d.agreeOriginal, authors: d.agreeAuthors, policies: d.agreePolicies, licence: d.agreeLicence, privacy: d.privacy },
  };
}

export const TRIAL_REGISTRIES = ["CTRI (India)", "ClinicalTrials.gov", "ISRCTN", "EU CTR", "ANZCTR", "ChiCTR", "PACTR", "Other WHO ICTRP registry"];
