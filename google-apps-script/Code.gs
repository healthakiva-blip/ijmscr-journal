/**
 * Project Medicine — Google Apps Script back office
 *
 * Handles every form on projectmedicinejournal.com:
 *   submit_manuscript  → "Submissions" sheet + Drive folder per manuscript + editor and author emails
 *   status             → manuscript tracker (reads the Status column; editors update it by hand)
 *   contact            → "Contact Messages" sheet
 *   subscribe          → "Subscribers" sheet (new-article alerts)
 *   editor_application → "Editor Applications" sheet
 *
 * Deploy: Deploy → Manage deployments → New version. Execute as: Me. Who has access: Anyone.
 * Approve the Drive and Gmail permissions when asked. Then set the web-app URL as VITE_APPS_SCRIPT_URL in Netlify.
 */

const SPREADSHEET_ID = "108dQFzqogKIjMWeMB2IlbhvVzKVY26gWH_S5pjz1gBI";
const EDITOR_EMAIL = "support@akivahealth.com";
const JOURNAL = "Project Medicine: Global Health & Surgery";
const SITE = "https://projectmedicinejournal.com";
const UPLOAD_FOLDER_NAME = "Project Medicine Submissions";

// Submissions sheet columns (1-based). The first 17 match the original tracker layout.
const COL = { ID: 1, TITLE: 2, CORR_EMAIL: 5, STATUS: 14, UPDATED: 16 };

// Anti-spam: reject forms filled faster than this, and limit submissions per email per day
const MIN_FILL_MS = 4000;
const MAX_SUBMISSIONS_PER_EMAIL_PER_DAY = 3;

/** Status values editors may type in the Status column; shown to authors on /track */
const STATUSES = ["Submitted", "Editorial screening", "Under review", "Revision requested", "Decision: accepted", "Decision: rejected", "In production", "Published", "Withdrawn"];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const bot = isBot(data);
    switch (data.action) {
      case "submit_manuscript": return bot ? ok({ manuscriptId: "PM-0000-000" }) : handleManuscriptSubmission(data);
      case "contact": return bot ? ok({}) : handleContactMessage(data);
      case "subscribe": return bot ? ok({}) : handleSubscribe(data);
      case "editor_application": return bot ? ok({}) : handleEditorApplication(data);
      case "status": return handleStatus(data);
      default: return fail("Unknown action");
    }
  } catch (err) {
    return fail(err.message);
  }
}

function doGet() {
  return json({ status: "ok", service: JOURNAL });
}

// ── Spam protection ──────────────────────────────────────────────────────────
function isBot(data) {
  if (data.website) return true;                                   // honeypot field filled
  if (Number(data.elapsedMs || 0) < MIN_FILL_MS) return true;      // filled impossibly fast
  return false;
}

function rateLimited(key, max) {
  const cache = CacheService.getScriptCache();
  const k = "rl_" + Utilities.base64EncodeWebSafe(key).slice(0, 200);
  const n = Number(cache.get(k) || 0);
  if (n >= max) return true;
  cache.put(k, String(n + 1), 21600); // 6 hours
  return false;
}

// ── Submissions ─────────────────────────────────────────────────────────────
function saveFiles(manuscriptId, filesJson) {
  if (!filesJson) return "";
  const files = JSON.parse(filesJson);
  if (!files.length) return "";
  const roots = DriveApp.getFoldersByName(UPLOAD_FOLDER_NAME);
  const root = roots.hasNext() ? roots.next() : DriveApp.createFolder(UPLOAD_FOLDER_NAME);
  const folder = root.createFolder(manuscriptId);
  files.forEach(function (f) {
    const bytes = Utilities.base64Decode(f.data);
    const safeName = (f.role + " - " + f.name).replace(/[\\/:*?"<>|]/g, "_");
    folder.createFile(Utilities.newBlob(bytes, f.mimeType, safeName));
  });
  return folder.getUrl();
}

function nextManuscriptId(sheet) {
  const year = new Date().getFullYear();
  const prefix = "PM-" + year + "-";
  const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, COL.ID, sheet.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  let max = 0;
  ids.forEach(function (id) { if (id.indexOf(prefix) === 0) max = Math.max(max, Number(id.slice(prefix.length)) || 0); });
  return prefix + String(max + 1).padStart(3, "0");
}

function handleManuscriptSubmission(data) {
  const email = String(data.correspondingEmail || "").trim().toLowerCase();
  if (!email || !data.title) return fail("Title and corresponding author email are required.");
  if (data.privacyConsent !== "true") return fail("Privacy consent is required.");
  if (rateLimited("sub_" + email, MAX_SUBMISSIONS_PER_EMAIL_PER_DAY)) return fail("Too many submissions from this email today. Please contact the editorial office.");

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let manuscriptId, filesUrl = "";
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("Submissions");
    if (!sheet) return fail("Submissions sheet not found");
    manuscriptId = nextManuscriptId(sheet);
    try { filesUrl = saveFiles(manuscriptId, data.files); } catch (fileErr) { filesUrl = "UPLOAD FAILED: " + fileErr.message; }
    const now = new Date();
    sheet.appendRow([
      manuscriptId, data.title || "", data.authors || "", data.correspondingAuthor || "", email,
      data.affiliation || "", data.articleType || "", data.specialty || "", data.keywords || "",
      (data.abstract || "").substring(0, 3000), data.ethicsApproval || "", data.conflictOfInterest || "",
      (data.coverLetter || "").substring(0, 1000), "Submitted", now, now, filesUrl,
      // extra columns (R onwards)
      data.waiverRequested === "true" ? "Waiver requested" : "", data.usedAuthorServices === "true" ? "Used publisher author services" : "",
      data.reportingGuideline || "", data.fundingSources || "", data.clinicalTrialReg || "", data.aiUsed || "", data.authorsJson || "",
    ]);
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: EDITOR_EMAIL,
      subject: "[Project Medicine] New submission " + manuscriptId + ": " + data.title,
      htmlBody: "<h2>New submission " + manuscriptId + "</h2>" +
        "<p><b>Title:</b> " + esc(data.title) + "</p><p><b>Type / specialty:</b> " + esc(data.articleType) + " / " + esc(data.specialty) + "</p>" +
        "<p><b>Corresponding:</b> " + esc(data.correspondingAuthor) + " &lt;" + esc(email) + "&gt;</p>" +
        "<p><b>Reporting guideline:</b> " + esc(data.reportingGuideline || "—") + "</p>" +
        "<p><b>Waiver requested:</b> " + (data.waiverRequested === "true" ? "YES (publisher office only — do not forward to handling editor)" : "no") + "</p>" +
        "<p><b>Files:</b> " + (filesUrl ? '<a href="' + filesUrl + '">' + filesUrl + "</a>" : "none") + "</p>",
    });
    MailApp.sendEmail({
      to: email,
      replyTo: EDITOR_EMAIL,
      subject: "Submission received: " + manuscriptId + " — " + JOURNAL,
      htmlBody: "<p>Dear " + esc(data.correspondingAuthor || "author") + ",</p>" +
        "<p>Thank you for submitting your manuscript <b>“" + esc(data.title) + "”</b> to <i>" + JOURNAL + "</i>.</p>" +
        "<p>Your manuscript ID is <b>" + manuscriptId + "</b>. Please quote it in all correspondence. " +
        'You can follow its progress at <a href="' + SITE + '/track">' + SITE + "/track</a> using this ID and your email address.</p>" +
        "<p>The editorial office will screen the submission for scope, ethics and completeness before peer review. " +
        "There is no charge to submit; an article processing charge applies only after acceptance (" + SITE + "/fees).</p>" +
        "<p>Kind regards,<br>Editorial Office<br>" + JOURNAL + "</p>",
    });
  } catch (mailErr) {
    Logger.log("Email failed: " + mailErr.message);
  }

  return ok({ manuscriptId: manuscriptId, message: "Manuscript submitted. A confirmation email is on its way." });
}

// ── Manuscript tracker ──────────────────────────────────────────────────────
function handleStatus(data) {
  const id = String(data.manuscriptId || "").trim().toUpperCase();
  const email = String(data.email || "").trim().toLowerCase();
  if (!/^PM-\d{4}-\d{3,}$/.test(id) || !email) return fail("Enter a manuscript ID such as PM-2027-001 and the corresponding author's email.");
  if (rateLimited("status_" + email, 30)) return fail("Too many lookups. Please try again later.");
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("Submissions");
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][COL.ID - 1]).toUpperCase() === id && String(rows[i][COL.CORR_EMAIL - 1]).toLowerCase() === email) {
      const updated = rows[i][COL.UPDATED - 1];
      return ok({
        status: String(rows[i][COL.STATUS - 1] || "Submitted"),
        title: String(rows[i][COL.TITLE - 1]),
        updated: updated instanceof Date ? Utilities.formatDate(updated, "Asia/Kolkata", "d MMM yyyy") : String(updated || ""),
      });
    }
  }
  return fail("No manuscript matches that ID and email.");
}

/** Keeps the "last updated" column current when editors change a status. Add as an installable On edit trigger. */
function onStatusEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== "Submissions" || e.range.getColumn() !== COL.STATUS || e.range.getRow() < 2) return;
  sheet.getRange(e.range.getRow(), COL.UPDATED).setValue(new Date());
}

/** Run once from the editor: adds a dropdown of allowed statuses to the Status column. */
function setupStatusDropdown() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("Submissions");
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sheet.getRange(2, COL.STATUS, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

// ── Other forms ─────────────────────────────────────────────────────────────
function getOrCreateSheet(name, header) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) { sheet = ss.insertSheet(name); sheet.appendRow(header); sheet.setFrozenRows(1); }
  return sheet;
}

function handleContactMessage(data) {
  if (rateLimited("contact_" + (data.email || ""), 10)) return fail("Too many messages. Please email us directly.");
  const sheet = getOrCreateSheet("Contact Messages", ["Date", "Name", "Email", "Subject", "Manuscript ID", "Message"]);
  sheet.appendRow([new Date(), data.name || data.contactPerson || "", data.email || "", data.subject || "", data.manuscriptId || "", (data.message || "").substring(0, 3000)]);
  try {
    MailApp.sendEmail({ to: EDITOR_EMAIL, replyTo: data.email || EDITOR_EMAIL, subject: "[Project Medicine] Contact: " + (data.subject || "message"), body: JSON.stringify(data, null, 2) });
  } catch (e) { Logger.log(e.message); }
  return ok({ message: "Your message has been received. We will respond within 2 working days." });
}

function handleSubscribe(data) {
  const email = String(data.email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("Enter a valid email address.");
  const sheet = getOrCreateSheet("Subscribers", ["Date", "Email", "Specialties", "Status"]);
  const existing = sheet.getDataRange().getValues().some(function (r) { return String(r[1]).toLowerCase() === email; });
  if (!existing) {
    sheet.appendRow([new Date(), email, data.specialties || "all", "active"]);
    try {
      MailApp.sendEmail({ to: email, subject: "Subscribed to " + JOURNAL + " alerts", body: "You will receive an email when new articles are published. To unsubscribe at any time, reply with UNSUBSCRIBE." });
    } catch (e) { Logger.log(e.message); }
  }
  return ok({ message: "Subscribed" });
}

function handleEditorApplication(data) {
  if (rateLimited("apply_" + (data.email || ""), 3)) return fail("Application already received.");
  const sheet = getOrCreateSheet("Editor Applications", ["Date", "Name", "Email", "Degrees", "ORCID", "Institution", "Country", "Role", "Specialty", "Publications", "Message", "Verified"]);
  sheet.appendRow([new Date(), data.name, data.email, data.degrees, data.orcid, data.institution, data.country, data.role, data.specialty, data.publications, data.message, ""]);
  try {
    MailApp.sendEmail({ to: EDITOR_EMAIL, subject: "[Project Medicine] Board application: " + data.name + " (" + data.role + ")", body: JSON.stringify(data, null, 2) });
  } catch (e) { Logger.log(e.message); }
  return ok({ message: "Application received" });
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function json(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function ok(extra) { const o = { success: true, message: "OK" }; for (const k in extra) o[k] = extra[k]; return json(o); }
function fail(message) { return json({ success: false, message: message }); }
