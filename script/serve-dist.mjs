// Local preview of the production build, mimicking Netlify: static files, folder index.html, 404.html for unknown URLs.
import http from "http";
import fs from "fs";
import path from "path";

const root = path.resolve("dist/public");
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".xml": "application/xml", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".txt": "text/plain", ".csv": "text/csv", ".webp": "image/webp", ".gz": "application/gzip", ".webmanifest": "application/manifest+json" };

http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  let status = 200;
  if (!fs.existsSync(f)) { f = path.join(root, "404.html"); status = 404; }
  res.writeHead(status, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`Preview: http://localhost:${port}`));
