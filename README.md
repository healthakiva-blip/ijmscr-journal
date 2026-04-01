# IJMSCR — International Journal of Medical Sciences & Clinical Research

A peer-reviewed, open-access, multidisciplinary medical journal published by **Akiva Health**.

## Features

- **Manuscript Submission System** — Structured form with article type, specialty, ethics declarations, and plagiarism check
- **Google Sheets Integration** — Submissions and contact messages logged to Google Sheets via Google Apps Script
- **Article Archive** — Searchable archive with filters by article type and specialty
- **Author Guidelines** — Comprehensive guidelines with IMRAD structure, Vancouver referencing, article type specifications
- **Publication Ethics** — COPE-compliant ethics policy, peer review process, retraction guidelines
- **Editorial Board** — Editor-in-Chief profile and reviewer recruitment
- **Dark Mode** — Full light/dark theme support
- **Responsive Design** — Optimized for desktop and mobile

## Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS + shadcn/ui
- **Build:** Vite
- **Backend (dev):** Express + SQLite + Drizzle ORM
- **Backend (prod):** Google Apps Script Web App → Google Sheets
- **Hosting:** Netlify (static)

## Local Development

```bash
npm install
npm run dev
```

The dev server starts on port 5000 with Express serving both frontend and backend.

## Production Deployment (Netlify)

### 1. Deploy Google Apps Script

1. Go to [Google Apps Script](https://script.google.com/)
2. Create a new project
3. Copy the contents of `google-apps-script/Code.gs` into the script editor
4. Click **Deploy → New deployment**
5. Select **Web app**, set:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the Web App URL

### 2. Deploy to Netlify

1. Push this repo to GitHub
2. In Netlify, import the GitHub repository
3. Build settings are auto-detected from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist/public`
4. Add environment variable:
   - `VITE_APPS_SCRIPT_URL` = your Google Apps Script Web App URL
5. Trigger a deploy

### 3. Google Sheet

The manuscript tracker spreadsheet is pre-configured with:
- **Submissions** tab — 16 columns for manuscript metadata
- **Contact Messages** tab — 6 columns for contact form entries

Spreadsheet: [IJMSCR Manuscript Tracker](https://docs.google.com/spreadsheets/d/108dQFzqogKIjMWeMB2IlbhvVzKVY26gWH_S5pjz1gBI/edit)

## Contact

- **Editor-in-Chief:** Dr. Akhileshwar Reddy, MBBS, MD (Community Medicine)
- **Email:** support@akivahealth.com
- **WhatsApp:** +91-7801009912
- **Publisher:** [Akiva Health](https://akivahealth.com)

## License

Open Access under CC BY 4.0 License.
