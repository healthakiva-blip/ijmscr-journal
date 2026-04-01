import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { execSync } from "child_process";

const SPREADSHEET_ID = "108dQFzqogKIjMWeMB2IlbhvVzKVY26gWH_S5pjz1gBI";

function callGoogleSheets(toolName: string, args: Record<string, any>) {
  try {
    const params = JSON.stringify({
      source_id: "google_sheets__pipedream",
      tool_name: toolName,
      arguments: args,
    });
    const result = execSync(`external-tool call '${params}'`, { timeout: 15000 }).toString();
    return JSON.parse(result);
  } catch (err: any) {
    console.error("Google Sheets API error:", err.message);
    return null;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Submit manuscript
  app.post("/api/manuscripts/submit", async (req, res) => {
    try {
      const body = req.body;

      // Generate manuscript ID
      const nextNum = await storage.getNextManuscriptNumber();
      const year = new Date().getFullYear();
      const manuscriptId = `IJMSCR-${year}-${String(nextNum).padStart(3, "0")}`;

      const now = new Date().toISOString();

      const manuscript = await storage.createManuscript({
        manuscriptId,
        title: body.title || "",
        authors: body.authors || "",
        correspondingAuthor: body.correspondingAuthor || "",
        correspondingEmail: body.correspondingEmail || "",
        affiliation: body.affiliation || "",
        articleType: body.articleType || "original_research",
        specialty: body.specialty || "",
        abstract: body.abstract || "",
        keywords: body.keywords || "",
        status: "submitted",
        submittedAt: now,
        updatedAt: now,
        ethicsApproval: body.ethicsApproval || "yes",
        conflictOfInterest: body.conflictOfInterest || "None declared",
        plagiarismDeclaration: 1,
        coverLetter: body.coverLetter || "",
        driveFileId: "",
        driveLink: "",
        reviewerComments: "[]",
        editorDecision: "",
        volume: 0,
        issue: 0,
        pages: "",
        doi: "",
      });

      // Write to Google Sheet (async, don't block response)
      setTimeout(() => {
        callGoogleSheets("google_sheets-add-single-row", {
          spreadsheetId: SPREADSHEET_ID,
          sheetName: "Submissions",
          values: [
            manuscriptId,
            body.title || "",
            body.authors || "",
            body.correspondingAuthor || "",
            body.correspondingEmail || "",
            body.affiliation || "",
            body.articleType || "",
            body.specialty || "",
            body.keywords || "",
            (body.abstract || "").substring(0, 500),
            body.ethicsApproval || "",
            body.conflictOfInterest || "",
            (body.coverLetter || "").substring(0, 300),
            "Submitted",
            new Date().toLocaleDateString('en-IN'),
            new Date().toLocaleDateString('en-IN'),
          ],
        });
      }, 100);

      res.json({
        success: true,
        manuscriptId: manuscript.manuscriptId,
        message: "Manuscript submitted successfully. You will receive an acknowledgment within 48 hours.",
      });
    } catch (err: any) {
      console.error("Submission error:", err);
      res.status(500).json({ success: false, message: err.message || "Submission failed" });
    }
  });

  // Get all manuscripts (for editorial dashboard)
  app.get("/api/manuscripts", async (_req, res) => {
    try {
      const all = await storage.getAllManuscripts();
      res.json(all);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get single manuscript by ID
  app.get("/api/manuscripts/:id", async (req, res) => {
    try {
      const manuscript = await storage.getManuscriptByMsId(req.params.id);
      if (!manuscript) {
        return res.status(404).json({ error: "Manuscript not found" });
      }
      res.json(manuscript);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update manuscript status
  app.patch("/api/manuscripts/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      await storage.updateManuscriptStatus(id, status);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get published articles
  app.get("/api/articles", async (_req, res) => {
    try {
      const all = await storage.getAllArticles();
      res.json(all);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Search articles
  app.get("/api/articles/search", async (req, res) => {
    try {
      const q = (req.query.q as string) || "";
      const results = await storage.searchArticles(q);
      res.json(results);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get editorial board
  app.get("/api/editorial-board", async (_req, res) => {
    try {
      const board = await storage.getEditorialBoard();
      res.json(board);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get announcements
  app.get("/api/announcements", async (_req, res) => {
    try {
      const ann = await storage.getActiveAnnouncements();
      res.json(ann);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Contact form
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, subject, message, manuscriptId } = req.body;
      
      console.log("Contact form submission:", { name, email, subject, message, manuscriptId });
      
      // Write to Google Sheet
      setTimeout(() => {
        callGoogleSheets("google_sheets-add-single-row", {
          spreadsheetId: SPREADSHEET_ID,
          sheetName: "Contact Messages",
          values: [
            new Date().toLocaleDateString('en-IN'),
            name || "",
            email || "",
            subject || "",
            manuscriptId || "",
            (message || "").substring(0, 1000),
          ],
        });
      }, 100);
      
      res.json({
        success: true,
        message: "Your message has been received. We will respond within 48 hours.",
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  return httpServer;
}
