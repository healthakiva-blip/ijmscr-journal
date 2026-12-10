/**
 * Single source of truth for journal identity.
 * Used by the React site, the prerender/sitemap script, the Crossref XML
 * generator and the OAI-PMH endpoint. Change values here, nowhere else.
 */
export const JOURNAL = {
  /** Full title exactly as it should appear in ISSN, Crossref and indexers */
  title: "Project Medicine: Global Health & Surgery",
  /** Short brand name used in the header and running text */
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
  publisher: "Akiva Health",
  publisherLocation: "Jaipur, India",
  publisherUrl: "https://akivahealth.com",
  editorInChief: "Dr. Akhileshwar Reddy",
  editorialEmail: "support@akivahealth.com",
  whatsapp: "+91-7801009912",
  language: "en",
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
  },
  /** Continuous publication: articles go online as soon as they are ready, one volume per calendar year. */
  publicationModel: "Continuous publication (one volume per calendar year)",
  /** First year of publication: volume number = year - firstYear + 1 */
  firstYear: 2027,
  scope:
    "A peer-reviewed, open-access journal publishing original research, case reports, reviews and clinical studies across all medical and surgical specialties, with a global health perspective.",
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
