/**
 * API helper for IJMSCR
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
