import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for editorial board / admin
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("author"), // author, reviewer, editor, admin
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  affiliation: text("affiliation").default(""),
});

// Manuscripts / submissions
export const manuscripts = sqliteTable("manuscripts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  manuscriptId: text("manuscript_id").notNull().unique(), // Project Medicine-2026-001 format
  title: text("title").notNull(),
  authors: text("authors").notNull(), // JSON string array
  correspondingAuthor: text("corresponding_author").notNull(),
  correspondingEmail: text("corresponding_email").notNull(),
  affiliation: text("affiliation").notNull(),
  articleType: text("article_type").notNull(), // original_research, case_report, review, short_communication, meta_analysis, letter
  specialty: text("specialty").notNull(),
  abstract: text("abstract").notNull(),
  keywords: text("keywords").notNull(),
  status: text("status").notNull().default("submitted"), // submitted, under_review, revision_required, accepted, rejected, published
  submittedAt: text("submitted_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  driveFileId: text("drive_file_id").default(""), // Google Drive file ID
  driveLink: text("drive_link").default(""),
  ethicsApproval: text("ethics_approval").default("yes"),
  conflictOfInterest: text("conflict_of_interest").default("none"),
  plagiarismDeclaration: integer("plagiarism_declaration").default(1), // 1=declared
  coverLetter: text("cover_letter").default(""),
  reviewerComments: text("reviewer_comments").default(""), // JSON array
  editorDecision: text("editor_decision").default(""),
  volume: integer("volume").default(0),
  issue: integer("issue").default(0),
  pages: text("pages").default(""),
  doi: text("doi").default(""),
});

// Published articles
export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  manuscriptId: text("manuscript_id").notNull(),
  title: text("title").notNull(),
  authors: text("authors").notNull(),
  correspondingAuthor: text("corresponding_author").notNull(),
  correspondingEmail: text("corresponding_email").notNull(),
  affiliation: text("affiliation").notNull(),
  articleType: text("article_type").notNull(),
  specialty: text("specialty").notNull(),
  abstract: text("abstract").notNull(),
  keywords: text("keywords").notNull(),
  volume: integer("volume").notNull(),
  issue: integer("issue").notNull(),
  year: integer("year").notNull(),
  pages: text("pages").notNull(),
  doi: text("doi").default(""),
  pdfLink: text("pdf_link").default(""),
  publishedAt: text("published_at").notNull(),
  citations: integer("citations").default(0),
  downloads: integer("downloads").default(0),
});

// Editorial board members
export const editorialBoard = sqliteTable("editorial_board", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  affiliation: text("affiliation").notNull(),
  specialty: text("specialty").notNull(),
  role: text("role").notNull(), // editor_in_chief, associate_editor, section_editor, reviewer
  email: text("email").default(""),
  orcid: text("orcid").default(""),
  photoUrl: text("photo_url").default(""),
  sortOrder: integer("sort_order").default(0),
});

// Announcements
export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull().default("general"), // general, call_for_papers, deadline, indexing
  isActive: integer("is_active").notNull().default(1),
  createdAt: text("created_at").notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  name: true,
  email: true,
  affiliation: true,
});

export const insertManuscriptSchema = createInsertSchema(manuscripts).omit({
  id: true,
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
});

export const insertEditorialBoardSchema = createInsertSchema(editorialBoard).omit({
  id: true,
});

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
});

// Submission form schema (for the frontend form)
export const submissionFormSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  authors: z.string().min(3, "Please enter author names"),
  correspondingAuthor: z.string().min(3, "Corresponding author is required"),
  correspondingEmail: z.string().email("Valid email required"),
  affiliation: z.string().min(5, "Affiliation is required"),
  articleType: z.enum(["original_research", "case_report", "review_article", "short_communication", "meta_analysis", "letter_to_editor"]),
  specialty: z.string().min(2, "Specialty is required"),
  abstract: z.string().min(100, "Abstract must be at least 100 characters").max(3000, "Abstract must not exceed 3000 characters"),
  keywords: z.string().min(3, "Please enter keywords"),
  ethicsApproval: z.enum(["yes", "no", "not_applicable"]),
  conflictOfInterest: z.string().default("None declared"),
  plagiarismDeclaration: z.boolean(),
  coverLetter: z.string().optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Manuscript = typeof manuscripts.$inferSelect;
export type InsertManuscript = z.infer<typeof insertManuscriptSchema>;
export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type EditorialBoardMember = typeof editorialBoard.$inferSelect;
export type InsertEditorialBoardMember = z.infer<typeof insertEditorialBoardSchema>;
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type SubmissionForm = z.infer<typeof submissionFormSchema>;
