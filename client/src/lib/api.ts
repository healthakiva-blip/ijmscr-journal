/**
 * API helper for Project Medicine
 * 
 * In production (Netlify), calls go to the Google Apps Script web app.
 * In development, calls go to the local Express backend.
 */

// Set this env var in Netlify to your deployed Google Apps Script Web App URL
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";

const isDev = !APPS_SCRIPT_URL;

export async function submitManuscript(data: Record<string, string>): Promise<{
  success: boolean;
  manuscriptId?: string;
  message: string;
}> {
  if (isDev) {
    // Local dev: use Express backend
    const res = await fetch("/api/manuscripts/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  }

  // Production: use Google Apps Script
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain" }, // Apps Script requires text/plain for CORS
    body: JSON.stringify({ action: "submit_manuscript", ...data }),
  });
  return res.json();
}

export async function submitContactForm(data: Record<string, string>): Promise<{
  success: boolean;
  message: string;
}> {
  if (isDev) {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  }

  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ action: "contact", ...data }),
  });
  return res.json();
}

/** Max combined size of all uploaded files (Apps Script accepts ~50 MB per request; base64 adds a third). */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export interface EncodedFile { role: string; name: string; mimeType: string; data: string }

/** Read files as base64 so they can travel in the JSON body to Apps Script, which saves them to Google Drive. */
export async function encodeFiles(items: Array<{ role: string; file: File } | null | undefined | false>): Promise<EncodedFile[]> {
  const list = items.filter(Boolean) as Array<{ role: string; file: File }>;
  const total = list.reduce((n, i) => n + i.file.size, 0);
  if (total > MAX_UPLOAD_BYTES) {
    throw new Error(`Files total ${(total / 1048576).toFixed(1)} MB; the limit is 25 MB. Please compress figures or email large supplementary files.`);
  }
  return Promise.all(
    list.map(
      ({ role, file }) =>
        new Promise<EncodedFile>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve({ role, name: file.name, mimeType: file.type || "application/octet-stream", data: String(r.result).split(",")[1] ?? "" });
          r.onerror = () => reject(new Error(`Could not read ${file.name}`));
          r.readAsDataURL(file);
        }),
    ),
  );
}
