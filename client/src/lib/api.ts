/**
 * All forms post to the Google Apps Script web app (google-apps-script/Code.gs).
 * Set VITE_APPS_SCRIPT_URL in Netlify (and in a local .env for testing forms in development).
 */
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";

/** Time the page was loaded; the server rejects forms submitted implausibly fast (bots). */
const LOADED_AT = Date.now();

export interface ApiResult { success: boolean; message: string; [k: string]: unknown }

async function call(action: string, data: Record<string, string>): Promise<ApiResult> {
  if (!APPS_SCRIPT_URL) {
    throw new Error("The form service is not configured on this site yet. Please email support@akivahealth.com.");
  }
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain" }, // text/plain avoids a CORS preflight, which Apps Script cannot answer
    body: JSON.stringify({ action, elapsedMs: String(Date.now() - LOADED_AT), ...data }),
  });
  if (!res.ok) throw new Error(`The server returned ${res.status}. Please try again.`);
  const json = (await res.json()) as ApiResult;
  if (!json.success) throw new Error(json.message || "Request failed");
  return json;
}

export const submitManuscript = (data: Record<string, string>) =>
  call("submit_manuscript", data) as Promise<ApiResult & { manuscriptId?: string }>;

export const submitContactForm = (data: Record<string, string>) => call("contact", data);

export const subscribeAlerts = (email: string, specialties: string, website = "") =>
  call("subscribe", { email, specialties, website });

export const applyToBoard = (data: Record<string, string>) => call("editor_application", data);

export async function checkManuscriptStatus(manuscriptId: string, email: string) {
  try {
    const r = await call("status", { manuscriptId, email });
    return { ok: true, status: String(r.status), title: String(r.title), updated: r.updated ? String(r.updated) : undefined };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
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
