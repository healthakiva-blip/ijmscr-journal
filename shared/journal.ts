/**
 * Single source of truth for journal identity and policy values.
 * Used by the website, the build scripts (prerender, Crossref, DOAJ), the OAI-PMH endpoint and tests.
 */
export const JOURNAL = {
  /** Full title exactly as it should appear in ISSN, Crossref and indexers */
  title: "Project Medicine: Global Health & Surgery",
  shortName: "Project Medicine",
  subtitle: "Global Health & Surgery",
  /** Provisional citation abbreviation (ISO 4 style). Confirm once the ISSN is assigned. */
  abbreviation: "Proj Med",
  /** Permanent public address. No trailing slash. */
  siteUrl: "https://projectmedicinejournal.com",
  /** Online ISSN, e.g. "1234-5678". Leave null until the ISSN centre assigns one. */
  eissn: null as string | null,
  /** Crossref DOI prefix, e.g. "10.12345". Leave null until Crossref membership is active. */
  doiPrefix: null as string | null,
  /** Prefix for manuscript and article IDs, e.g. PM-2027-001 */
  idPrefix: "PM",

  /** Publishing brand shown on the site and in metadata */
  publisher: "Triyugnarayan Group",
  publisherLegal: {
    name: "Triyugnarayan Group LLP",
    registration: "LLPIN ADA-9603",
    /** TODO: add the full registered street address (DOAJ and COPE require a full postal address). */
    address: "Hyderabad, Telangana, India",
    url: "https://triyugnarayangroup.com",
    managingPartner: "Dr. Akhileshwar Reddy Vangala",
  },
  publisherLocation: "Hyderabad, India",
  publisherUrl: "https://triyugnarayangroup.com",
  editorInChief: "Dr. Akhileshwar Reddy",
  editorialEmail: "support@akivahealth.com",
  whatsapp: "+91-7801009912",
  language: "en",
  license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  publicationModel: "Continuous publication (one volume per calendar year)",
  firstYear: 2027,
  peerReview: "Double-blind peer review by at least two independent reviewers",
  scope:
    "A peer-reviewed, open-access journal publishing original research, case reports, reviews and clinical studies across all medical and surgical specialties, with a global health perspective.",

  /** Article processing charges. Shown on /fees and in DOAJ/Scopus-relevant metadata. */
  fees: {
    currency: "USD",
    standard: 1000,
    partnerInstitution: 200,
    /** Charged only after acceptance; no submission or page charges */
    chargedOnAcceptance: true,
    submissionFee: 0,
    waiverBasis: "World Bank country income classification",
  },
} as const;

export const ARTICLE_TYPES: Record<string, string> = {
  original_research: "Original Research",
  case_report: "Case Report",
  case_series: "Case Series",
  review_article: "Review Article",
  systematic_review: "Systematic Review",
  meta_analysis: "Meta-Analysis",
  short_communication: "Short Communication",
  letter_to_editor: "Letter to the Editor",
  editorial: "Editorial",
};

/** Reporting guidelines authors must follow (EQUATOR Network), by study design */
export const REPORTING_GUIDELINES: Array<{ design: string; name: string; url: string }> = [
  { design: "Randomised trials", name: "CONSORT", url: "https://www.equator-network.org/reporting-guidelines/consort/" },
  { design: "Observational studies", name: "STROBE", url: "https://www.equator-network.org/reporting-guidelines/strobe/" },
  { design: "Systematic reviews & meta-analyses", name: "PRISMA 2020", url: "https://www.equator-network.org/reporting-guidelines/prisma/" },
  { design: "Case reports", name: "CARE", url: "https://www.equator-network.org/reporting-guidelines/care/" },
  { design: "Diagnostic accuracy studies", name: "STARD", url: "https://www.equator-network.org/reporting-guidelines/stard/" },
  { design: "Qualitative research", name: "SRQR / COREQ", url: "https://www.equator-network.org/reporting-guidelines/srqr/" },
  { design: "Surgical case series", name: "PROCESS", url: "https://www.equator-network.org/reporting-guidelines/process/" },
  { design: "Quality improvement", name: "SQUIRE 2.0", url: "https://www.equator-network.org/reporting-guidelines/squire/" },
  { design: "Economic evaluations", name: "CHEERS 2022", url: "https://www.equator-network.org/reporting-guidelines/cheers/" },
];
