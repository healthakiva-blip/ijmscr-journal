/**
 * Project Medicine — Google Apps Script back office
 *
 * Lives inside the "Project Medicine — Editorial Office" Google Sheet (Extensions → Apps Script).
 *
 *   POST submit_manuscript  → Submissions / Authors / Reviewers tabs, one Drive folder per manuscript, emails
 *   POST status             → manuscript tracker on /track
 *   POST contact | subscribe | editor_application
 *   GET  ?action=articles&token=…   → rows of the Articles tab marked "Published" (read by the website build)
 *   GET  ?action=file&id=…&token=…  → a published article's PDF or Word file (only files linked from a Published row)
 *
 * Menu "Project Medicine" (appears when the sheet opens):
 *   Set up (run once) · Publish website now · Show sync token
 *
 * Deploy: Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * Full instructions: docs/BACKEND-SETUP.md in the website repository.
 */

// ── Configuration ───────────────────────────────────────────────────────────
// IDs of the sheet and Drive folders created for you. Change them here only if you move to new files.
const SPREADSHEET_ID = "1UgaloZobzljjJMewK6ykPLXZmBpxjcwWdgt25D10AaI";
const SUBMISSIONS_FOLDER_ID = "1PtAuj5LmFjomHONZznL4GLdo71gXnQ0q";
const EDITOR_EMAIL = "support@akivahealth.com";
const JOURNAL = "Project Medicine: Global Health & Surgery";
const SITE = "https://projectmedicinejournal.com";
const TZ = "Asia/Kolkata";

const MIN_FILL_MS = 4000;                    // forms filled faster than this are treated as bots
const MAX_SUBMISSIONS_PER_EMAIL_PER_DAY = 3;

/** Primary research on people: an ethics committee (IEC/IRB) letter is mandatory. Case reports need patient consent instead. */
const ETHICS_LETTER_TYPES = ["original_research", "short_communication", "case_series"];

// ── Entry points ────────────────────────────────────────────────────────────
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

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === "articles") return handlePublishedArticles(p);
  if (p.action === "file") return handlePublishedFile(p);
  return json({ status: "ok", service: JOURNAL });
}

// ── Sheet helpers (columns are found by header name, so editors may add columns at the end) ──
function ss() { return SpreadsheetApp.openById(SPREADSHEET_ID); }

function tab(name) {
  const sheet = ss().getSheetByName(name);
  if (!sheet) throw new Error('Tab "' + name + '" not found. Run Project Medicine → Set up.');
  return sheet;
}

function headers(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
}

/** Append a row given an object keyed by header names; unknown keys are ignored. */
function appendByHeader(sheet, obj) {
  const h = headers(sheet);
  sheet.appendRow(h.map(function (name) { return obj[name] === undefined ? "" : obj[name]; }));
}

function rowsAsObjects(sheet) {
  const values = sheet.getDataRange().getValues();
  const h = values[0].map(String);
  return values.slice(1).map(function (r, i) {
    const o = { _row: i + 2 };
    h.forEach(function (name, j) { o[name] = r[j]; });
    return o;
  });
}

// ── Spam protection ─────────────────────────────────────────────────────────
function isBot(data) {
  if (data.website) return true;                              // honeypot field filled
  if (Number(data.elapsedMs || 0) < MIN_FILL_MS) return true; // filled impossibly fast
  return false;
}

function rateLimited(key, max) {
  const cache = CacheService.getScriptCache();
  const k = "rl_" + Utilities.base64EncodeWebSafe(key).slice(0, 200);
  const n = Number(cache.get(k) || 0);
  if (n >= max) return true;
  cache.put(k, String(n + 1), 21600);
  return false;
}

// ── Submissions ─────────────────────────────────────────────────────────────
function nextManuscriptId(sheet) {
  const prefix = "PM-" + new Date().getFullYear() + "-";
  let max = 0;
  rowsAsObjects(sheet).forEach(function (r) {
    const id = String(r["Manuscript ID"] || "");
    if (id.indexOf(prefix) === 0) max = Math.max(max, Number(id.slice(prefix.length)) || 0);
  });
  return prefix + String(max + 1).padStart(3, "0");
}

/** Files that must be present, by article type and ethics answers. Mirrors the website's checks. */
function requiredRoles(s) {
  const roles = ["manuscript", "title-page", "author-declaration"];
  if (s.ethics && s.ethics.humans === "yes" && ETHICS_LETTER_TYPES.indexOf(s.articleType) >= 0) roles.push("ethics-approval");
  if (s.ethics && s.ethics.animals === "yes") roles.push("animal-ethics-approval");
  if (s.articleType === "case_report" || s.articleType === "case_series") roles.push("patient-consent");
  return roles;
}

function saveFiles(manuscriptId, files) {
  const root = DriveApp.getFolderById(SUBMISSIONS_FOLDER_ID);
  const folder = root.createFolder(manuscriptId);
  const saved = [];
  files.forEach(function (f, i) {
    const safe = (String(i + 1).padStart(2, "0") + " " + f.role + " - " + f.name).replace(/[\\/:*?"<>|]/g, "_");
    const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(f.data), f.mimeType, safe));
    saved.push(f.role + ": " + file.getUrl());
  });
  return { folderUrl: folder.getUrl(), list: saved.join("\n") };
}

function handleManuscriptSubmission(data) {
  const s = JSON.parse(data.submission || "{}");
  const files = JSON.parse(data.files || "[]");
  const authors = s.authors || [];
  const corr = authors.filter(function (a) { return a.corresponding; })[0];
  if (!s.title || !corr || !corr.email) return fail("Title and a corresponding author with an email address are required.");
  if (!s.agreements || !s.agreements.privacy) return fail("Privacy consent is required.");
  const have = files.map(function (f) { return f.role; });
  const missing = requiredRoles(s).filter(function (r) { return have.indexOf(r) < 0; });
  if (missing.length) return fail("Missing required file(s): " + missing.join(", ") + ".");

  const email = String(corr.email).trim().toLowerCase();
  if (rateLimited("sub_" + email, MAX_SUBMISSIONS_PER_EMAIL_PER_DAY)) return fail("Too many submissions from this email today. Please contact the editorial office.");

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let manuscriptId, saved = { folderUrl: "", list: "" };
  try {
    const sheet = tab("Submissions");
    manuscriptId = nextManuscriptId(sheet);
    try { saved = saveFiles(manuscriptId, files); } catch (fileErr) { saved = { folderUrl: "UPLOAD FAILED: " + fileErr.message, list: "" }; }
    const now = new Date();
    const eth = s.ethics || {}, dec = s.declarations || {}, fees = s.fees || {};
    const reviewers = s.reviewers || [];
    const listReviewers = function (type) {
      return reviewers.filter(function (r) { return r.type === type; })
        .map(function (r) { return r.name + " <" + (r.email || "") + ">" + (r.institution ? ", " + r.institution : ""); }).join("\n");
    };
    appendByHeader(sheet, {
      "Manuscript ID": manuscriptId, "Received": now, "Status": "Submitted",
      "Article type": s.articleType, "Study design": s.studyDesign || "", "Specialty": s.specialty,
      "Title": s.title, "Running title": s.runningTitle || "", "Keywords": (s.keywords || []).join("; "),
      "Abstract": String(s.abstract || "").substring(0, 5000), "Abstract words": s.abstractWords || "",
      "Main text words": s.mainTextWords || "", "Figures": s.figures || "", "Tables": s.tables || "",
      "Key question": (s.keyPoints && s.keyPoints.question) || "", "Key findings": (s.keyPoints && s.keyPoints.findings) || "",
      "Key meaning": (s.keyPoints && s.keyPoints.meaning) || "",
      "Plain-language summary": String(s.plainSummary || "").substring(0, 3000),
      "Abstract translation": s.translation
        ? "## " + [s.translation.lang, s.translation.method, s.translation.translator].join(" | ") + "\n" + String(s.translation.text).substring(0, 6000)
        : "",
      "Equity statement": String(s.equityStatement || "").substring(0, 3000),
      "Corresponding author": corr.name, "Corresponding email": email, "Corresponding phone": s.phone || "",
      "Country": corr.country || "",
      "Authors": authors.map(function (a) { return a.name; }).join("; "), "Author count": authors.length,
      "Human participants": eth.humans || "", "Animal subjects": eth.animals || "",
      "Ethics committee": eth.committee || "", "Ethics approval no.": eth.approvalNumber || "",
      "Ethics approval date": eth.approvalDate || "",
      "Consent": [eth.consent, eth.consentNote].filter(String).join(": "),
      "Animal ethics body": eth.animalBody || "", "Animal approval no.": eth.animalApproval || "",
      "Animal study country": eth.animalCountry || "",
      "Trial registration": [eth.trialRegistry, eth.trialNumber].filter(String).join(" "),
      "Reporting guideline": s.reportingGuideline || "",
      "Funding": dec.funding || "", "Competing interests": dec.competingInterests || "",
      "Data availability": dec.dataAvailability || "",
      "AI use": dec.aiUse === "yes" ? "Yes: " + (dec.aiDescription || "") : "No",
      "Preprint or prior presentation": dec.preprint || "",
      "Suggested reviewers": listReviewers("Suggested"), "Opposed reviewers": listReviewers("Opposed"),
      "Publication fee accepted": fees.accepted ? "Yes" : "No",
      "Waiver requested": fees.waiver ? "Yes" : "No", "Waiver reason": fees.waiverReason || "",
      "Partner institution": fees.partnerInstitution || "",
      "Author services used": s.authorServices ? "Yes" : "No",
      "Cover letter": String(s.coverLetter || "").substring(0, 5000),
      "Drive folder": saved.folderUrl, "Files": saved.list, "Last updated": now,
    });
    const authorsTab = tab("Authors");
    authors.forEach(function (a, i) {
      appendByHeader(authorsTab, {
        "Manuscript ID": manuscriptId, "Order": i + 1, "Name": a.name, "Degrees": a.degrees || "",
        "Department": a.department || "", "Institution": a.institution || "", "City": a.city || "",
        "Country": a.country || "", "Email": a.email || "", "ORCID": a.orcid || "",
        "Corresponding": a.corresponding ? "Yes" : "", "CRediT roles": (a.credit || []).join("; "),
        "Competing interests": a.coi || "",
      });
    });
    const reviewersTab = tab("Reviewers");
    reviewers.forEach(function (r) {
      appendByHeader(reviewersTab, {
        "Manuscript ID": manuscriptId, "Type": r.type, "Name": r.name, "Email": r.email || "",
        "Institution": r.institution || "", "Country": r.country || "", "Reason": r.reason || "",
      });
    });
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: EDITOR_EMAIL,
      subject: "[Project Medicine] New submission " + manuscriptId + ": " + s.title,
      htmlBody: "<h2>New submission " + manuscriptId + "</h2>" +
        "<p><b>Title:</b> " + esc(s.title) + "</p><p><b>Type / specialty:</b> " + esc(s.articleType) + " / " + esc(s.specialty) + "</p>" +
        "<p><b>Corresponding:</b> " + esc(corr.name) + " &lt;" + esc(email) + "&gt;</p>" +
        "<p><b>Human participants / animals:</b> " + esc((s.ethics || {}).humans) + " / " + esc((s.ethics || {}).animals) + "</p>" +
        "<p><b>Waiver requested:</b> " + ((s.fees || {}).waiver ? "YES (publisher office only; do not forward to the handling editor)" : "no") + "</p>" +
        "<p><b>Files:</b> " + (saved.folderUrl ? '<a href="' + saved.folderUrl + '">' + saved.folderUrl + "</a>" : "none") + "</p>" +
        '<p><a href="https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '">Open the Editorial Office sheet</a></p>',
    });
    MailApp.sendEmail({
      to: email,
      cc: authors.filter(function (a) { return !a.corresponding && a.email; }).map(function (a) { return a.email; }).join(","),
      replyTo: EDITOR_EMAIL,
      subject: "Submission received: " + manuscriptId + " — " + JOURNAL,
      htmlBody: "<p>Dear " + esc(corr.name) + ",</p>" +
        "<p>Thank you for submitting <b>“" + esc(s.title) + "”</b> to <i>" + JOURNAL + "</i>. " +
        "All co-authors are copied on this email so that everyone listed knows the manuscript has been submitted.</p>" +
        "<p>Your manuscript ID is <b>" + manuscriptId + "</b>. Please quote it in all correspondence. " +
        'Follow its progress at <a href="' + SITE + '/track">' + SITE + "/track</a> with this ID and your email address.</p>" +
        "<p>Next, the editorial office checks scope, ethics documents and formatting (usually within 7 days) before double-blind peer review. " +
        "There is no charge to submit; the publication fee applies only after acceptance (" + SITE + "/fees).</p>" +
        "<p>If any co-author did not agree to this submission, please reply to this email at once.</p>" +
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
  const row = rowsAsObjects(tab("Submissions")).filter(function (r) {
    return String(r["Manuscript ID"]).toUpperCase() === id && String(r["Corresponding email"]).toLowerCase() === email;
  })[0];
  if (!row) return fail("No manuscript matches that ID and email.");
  const updated = row["Last updated"];
  return ok({
    status: String(row["Status"] || "Submitted"),
    title: String(row["Title"]),
    updated: updated instanceof Date ? Utilities.formatDate(updated, TZ, "d MMM yyyy") : String(updated || ""),
  });
}

/** Installable On-edit trigger (created by Set up): stamps "Last updated" and emails the author when Status changes. */
function onStatusEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== "Submissions" || e.range.getRow() < 2) return;
  const h = headers(sheet);
  if (e.range.getColumn() !== h.indexOf("Status") + 1) return;
  const row = e.range.getRow();
  sheet.getRange(row, h.indexOf("Last updated") + 1).setValue(new Date());
  const get = function (name) { return sheet.getRange(row, h.indexOf(name) + 1).getValue(); };
  const status = String(e.value || "");
  const to = String(get("Corresponding email") || "");
  if (!to || !status || status === "Submitted") return;
  try {
    MailApp.sendEmail({
      to: to, replyTo: EDITOR_EMAIL,
      subject: get("Manuscript ID") + ": status updated to “" + status + "” — " + JOURNAL,
      htmlBody: "<p>Dear " + esc(get("Corresponding author")) + ",</p>" +
        "<p>The status of your manuscript <b>" + esc(get("Manuscript ID")) + "</b>, “" + esc(get("Title")) + "”, is now <b>" + esc(status) + "</b>.</p>" +
        '<p>Details: <a href="' + SITE + '/track">' + SITE + "/track</a>. The editorial office will write separately with any decision letter or reviewer comments.</p>" +
        "<p>Editorial Office<br>" + JOURNAL + "</p>",
    });
  } catch (err) { Logger.log(err.message); }
}

// ── Published articles feed (read by the website build) ─────────────────────
function checkToken(p) {
  const token = PropertiesService.getScriptProperties().getProperty("SYNC_TOKEN");
  return token && p.token && p.token === token;
}

function driveId(value) {
  const s = String(value || "").trim();
  const m = s.match(/[-\w]{25,}/);
  return m ? m[0] : "";
}

function publishedRows() {
  return rowsAsObjects(tab("Articles")).filter(function (r) { return String(r["Website status"]) === "Published" && r["Slug"]; });
}

function handlePublishedArticles(p) {
  if (!checkToken(p)) return fail("Not authorised");
  const fmt = function (d) { return d instanceof Date ? Utilities.formatDate(d, TZ, "yyyy-MM-dd") : String(d || ""); };
  const rows = publishedRows().map(function (r) {
    const o = {};
    Object.keys(r).forEach(function (k) { if (k !== "_row") o[k] = r[k] instanceof Date ? fmt(r[k]) : r[k]; });
    o.pdfId = driveId(r["PDF (Drive link or ID)"]);
    o.wordId = driveId(r["Word file (Drive link or ID)"]);
    return o;
  });
  const sheet = tab("Articles");
  const col = headers(sheet).indexOf("Last synced") + 1;
  if (col > 0) publishedRows().forEach(function (r) { sheet.getRange(r._row, col).setValue(new Date()); });
  return ok({ articles: rows });
}

function handlePublishedFile(p) {
  if (!checkToken(p)) return fail("Not authorised");
  const id = driveId(p.id);
  const allowed = publishedRows().some(function (r) {
    return driveId(r["PDF (Drive link or ID)"]) === id || driveId(r["Word file (Drive link or ID)"]) === id;
  });
  if (!id || !allowed) return fail("File is not linked from a published article");
  const blob = DriveApp.getFileById(id).getBlob();
  return ok({ name: blob.getName(), mimeType: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) });
}

// ── Menu and one-time setup ─────────────────────────────────────────────────
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Project Medicine")
    .addItem("Publish website now", "publishWebsite")
    .addItem("Show sync token", "showSyncToken")
    .addSeparator()
    .addItem("Set up (run once)", "setup")
    .addToUi();
}

/** Creates the status trigger and the sync token. Safe to run again. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SYNC_TOKEN")) props.setProperty("SYNC_TOKEN", Utilities.getUuid().replace(/-/g, ""));
  const exists = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "onStatusEdit"; });
  if (!exists) ScriptApp.newTrigger("onStatusEdit").forSpreadsheet(ss()).onEdit().create();
  ["Submissions", "Authors", "Reviewers", "Articles"].forEach(tab);
  SpreadsheetApp.getUi().alert("Set up complete.\n\nNext: Deploy → New deployment → Web app, then use “Show sync token” for the Netlify settings.");
}

function showSyncToken() {
  const token = PropertiesService.getScriptProperties().getProperty("SYNC_TOKEN") || "(run Set up first)";
  SpreadsheetApp.getUi().alert("Sync token for Netlify (SHEET_SYNC_TOKEN):\n\n" + token + "\n\nKeep it private.");
}

/** Triggers a Netlify rebuild. Set the Script Property NETLIFY_BUILD_HOOK to the build-hook URL from Netlify. */
function publishWebsite() {
  const hook = PropertiesService.getScriptProperties().getProperty("NETLIFY_BUILD_HOOK");
  const ui = SpreadsheetApp.getUi();
  if (!hook) { ui.alert("Add the Script Property NETLIFY_BUILD_HOOK (Project Settings → Script properties) first."); return; }
  const n = publishedRows().length;
  const res = UrlFetchApp.fetch(hook, { method: "post", muteHttpExceptions: true });
  ui.alert(res.getResponseCode() < 300
    ? "Website rebuild started with " + n + " published article(s). It is live in about two minutes."
    : "Netlify refused the request (" + res.getResponseCode() + "). Check the build-hook URL.");
}

// ── Other forms ─────────────────────────────────────────────────────────────
function getOrCreateSheet(name, header) {
  let sheet = ss().getSheetByName(name);
  if (!sheet) { sheet = ss().insertSheet(name); sheet.appendRow(header); sheet.setFrozenRows(1); }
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
