import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BASE_PATH = "/devanshu-3d-atrium-portfolio";
const OUT = path.join(ROOT, "_site");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if ([".git", ".github", "_site", "node_modules"].includes(entry.name)) continue;
  fs.cpSync(path.join(ROOT, entry.name), path.join(OUT, entry.name), { recursive: true });
}

const rewriteRoots = (value) => value
  .replaceAll("/assets/", BASE_PATH + "/assets/")
  .replaceAll("/fonts/", BASE_PATH + "/fonts/")
  .replaceAll("/models/", BASE_PATH + "/models/")
  .replaceAll("/media/", BASE_PATH + "/media/")
  .replaceAll("/favicon.svg", BASE_PATH + "/favicon.svg")
  .replaceAll("/apple-touch-icon.png", BASE_PATH + "/apple-touch-icon.png");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(html|js|css|svg|xml|txt|json)$/i.test(entry.name)) {
      const original = fs.readFileSync(full, "utf8");
      const rewritten = rewriteRoots(original);
      if (rewritten !== original) fs.writeFileSync(full, rewritten);
    }
  }
}
walk(OUT);

const site = "https://devanshudwivedi619.github.io" + BASE_PATH;
fs.writeFileSync(path.join(OUT, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  '<url><loc>' + site + '/</loc></url></urlset>\n');
fs.writeFileSync(path.join(OUT, "robots.txt"),
  "User-agent: *\nAllow: " + BASE_PATH + "/\nSitemap: " + site + "/sitemap.xml\n");

// GitHub Pages project sites need a fallback for client-side routes.
fs.copyFileSync(path.join(OUT, "index.html"), path.join(OUT, "404.html"));
console.log("Prepared GitHub Pages output at " + OUT);
