/**
 * Project Medicine Google Apps Script Web App
 * Handles manuscript submissions and contact form messages.
 * Deploy as Web App: Execute as "Me", Access "Anyone".
 * 
 * After deploying, copy the Web App URL and set it as VITE_APPS_SCRIPT_URL
 * in your Netlify environment variables.
 */

const SPREADSHEET_ID = "108dQFzqogKIjMWeMB2IlbhvVzKVY26gWH_S5pjz1gBI";
// Uploaded manuscripts are stored in this Drive folder (created automatically on first use).
const UPLOAD_FOLDER_NAME = "Project Medicine Submissions";

/** Save base64 files sent by the website into a per-manuscript Drive folder. Returns the folder URL or "". */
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

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === "submit_manuscript") {
      return handleManuscriptSubmission(data);
    } else if (action === "contact") {
      return handleContactMessage(data);
    } else {
      return jsonResponse({ success: false, message: "Unknown action" }, 400);
    }
  } catch (err) {
    return jsonResponse({ success: false, message: err.message }, 500);
  }
}

function doGet(e) {
  // Health check / CORS preflight
  return jsonResponse({ status: "ok", service: "Project Medicine API" });
}

function handleManuscriptSubmission(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName("Submissions");
  
  if (!sheet) {
    return jsonResponse({ success: false, message: "Submissions sheet not found" }, 500);
  }
  
  // Generate manuscript ID
  const lastRow = sheet.getLastRow();
  const nextNum = lastRow; // row 1 is header, so lastRow = number of submissions
  const year = new Date().getFullYear();
  const manuscriptId = "PM-" + year + "-" + String(nextNum).padStart(3, "0");
  const dateStr = new Date().toLocaleDateString("en-IN");

  // Store uploaded files first; a failure here should not lose the submission record
  let filesUrl = "";
  try {
    filesUrl = saveFiles(manuscriptId, data.files);
  } catch (fileErr) {
    filesUrl = "UPLOAD FAILED: " + fileErr.message;
  }

  // Append row: the original 16 columns, then column 17 = Drive folder with uploaded files
  sheet.appendRow([
    manuscriptId,
    data.title || "",
    data.authors || "",
    data.correspondingAuthor || "",
    data.correspondingEmail || "",
    data.affiliation || "",
    data.articleType || "",
    data.specialty || "",
    data.keywords || "",
    (data.abstract || "").substring(0, 500),
    data.ethicsApproval || "",
    data.conflictOfInterest || "",
    (data.coverLetter || "").substring(0, 300),
    "Submitted",
    dateStr,
    dateStr,
    filesUrl
  ]);
  
  // Send email notification to editor
  try {
    MailApp.sendEmail({
      to: "support@akivahealth.com",
      subject: "New Project Medicine Submission: " + manuscriptId,
      htmlBody: "<h2>New Manuscript Submission</h2>" +
        "<p><strong>ID:</strong> " + manuscriptId + "</p>" +
        "<p><strong>Title:</strong> " + (data.title || "N/A") + "</p>" +
        "<p><strong>Authors:</strong> " + (data.authors || "N/A") + "</p>" +
        "<p><strong>Corresponding Author:</strong> " + (data.correspondingAuthor || "N/A") + 
        " (" + (data.correspondingEmail || "N/A") + ")</p>" +
        "<p><strong>Type:</strong> " + (data.articleType || "N/A") + "</p>" +
        "<p><strong>Specialty:</strong> " + (data.specialty || "N/A") + "</p>" +
        "<p><strong>Submitted:</strong> " + dateStr + "</p>" +
        "<p><strong>Files:</strong> " + (filesUrl || "none uploaded") + "</p>"
    });
  } catch (emailErr) {
    // Don't fail the submission if email fails
    Logger.log("Email notification failed: " + emailErr.message);
  }
  
  return jsonResponse({
    success: true,
    manuscriptId: manuscriptId,
    message: "Manuscript submitted successfully. You will receive an acknowledgment within 48 hours."
  });
}

function handleContactMessage(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName("Contact Messages");
  
  if (!sheet) {
    return jsonResponse({ success: false, message: "Contact Messages sheet not found" }, 500);
  }
  
  const dateStr = new Date().toLocaleDateString("en-IN");
  
  sheet.appendRow([
    dateStr,
    data.name || "",
    data.email || "",
    data.subject || "",
    data.manuscriptId || "",
    (data.message || "").substring(0, 1000)
  ]);
  
  return jsonResponse({
    success: true,
    message: "Your message has been received. We will respond within 48 hours."
  });
}

function jsonResponse(data, statusCode) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
