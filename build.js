// Build script for AI Radar (Vercel).
// Copies the static site into dist/ and injects the Supabase keys from
// environment variables (Vercel secrets) into config.js, so the keys
// never live in the source code. Run by Vercel at deploy time.
const fs = require("fs");
const path = require("path");

const url = process.env.SUPABASE_URL || "";
const key = process.env.SUPABASE_ANON_KEY || "";
if (!url || !key) {
  console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY env var — build aborted.");
  process.exit(1);
}

const root = __dirname;
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Internal files that must not be published (build tooling, data scripts, notes).
const skip = new Set(["build.js", "vercel.json", "dist", "extract-data.js", "append-to-sheet.js", "data-extract", "logo-source", "prerender.js",
  "content-updated.txt", "tools-batch", "README.md", "free-offers-sources.md", "node_modules", ".git", ".vercel", ".gitignore"]);
for (const name of fs.readdirSync(root)) {
  if (skip.has(name) || /\.py$/.test(name)) continue;
  const src = path.join(root, name);
  const dst = path.join(out, name);
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.cpSync(src, dst, { recursive: true });
  } else {
    fs.copyFileSync(src, dst);
  }
}

const cfgPath = path.join(out, "config.js");
let cfg = fs.readFileSync(cfgPath, "utf8");
if (!cfg.includes("__SUPABASE_URL__") || !cfg.includes("__SUPABASE_ANON_KEY__")) {
  console.error("config.js is missing the __SUPABASE_URL__ / __SUPABASE_ANON_KEY__ placeholders — build aborted.");
  process.exit(1);
}
cfg = cfg.split("__SUPABASE_URL__").join(url).split("__SUPABASE_ANON_KEY__").join(key);
fs.writeFileSync(cfgPath, cfg);

// SEO: absolute canonical/og URLs on the production domain (www.airadar.cv,
// moved 30 Dec 2026 — airadar.cv redirects to www at the domain level).
// A SITE_URL env var still overrides, except a stale old domain
// (ai.meenai.in now 404s; *.vercel.app must never be canonical).
const DEFAULT_SITE = "https://www.airadar.cv";
const envSite = String(process.env.SITE_URL || "").replace(/\/+$/, "");
const SITE = envSite && !/meenai\.in|vercel\.app/i.test(envSite) ? envSite : DEFAULT_SITE;
if (envSite && SITE !== envSite) console.warn("Ignoring stale SITE_URL env (" + envSite + "); using " + SITE + ".");

// Every published HTML page: root *.html plus blog/**.html (404 excluded).
function htmlPages(dir, rel) {
  let list = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name), r = rel ? rel + "/" + name : name;
    if (fs.statSync(full).isDirectory()) { if (r === "blog" || r.startsWith("blog/")) list = list.concat(htmlPages(full, r)); continue; }
    if (/\.html$/.test(name) && r !== "404.html") list.push(r);
  }
  return list;
}
function locFor(rel) { // cleanUrls: /about, /blog, /blog/post; home is "/"
  const p = rel.replace(/\.html$/, "").replace(/(^|\/)index$/, "");
  return SITE + "/" + p;
}
const pages = htmlPages(out, "");

function istDate(d) { return new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10); }
const today = istDate(new Date());

(async function () {
  // Pre-render (v55): bake the Sheet listings into dist/ HTML at build time so
  // crawlers/AdSense see real content in the raw HTML. prerender() never throws
  // and never fails the build — on any Sheet error it logs a warning and leaves
  // the "Loading..." placeholders, so the site works exactly as before.
  let dataDate = "";
  try {
    const pr = require("./prerender.js");
    const summary = await pr.prerender(out);
    console.log("Pre-render: " + summary + ".");
    dataDate = pr.dataDate || "";
  } catch (e) {
    console.warn("Pre-render skipped: " + (e && e.message));
  }
  // "Last updated" / "Data as of" stamps: newest release-log date from the
  // Sheet; else the date in content-updated.txt (touched by the content cron);
  // else the build date. Never a hard-coded day.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataDate)) {
    try { dataDate = (fs.readFileSync(path.join(root, "content-updated.txt"), "utf8").match(/\d{4}-\d{2}-\d{2}/) || [""])[0]; } catch (e) { dataDate = ""; }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataDate)) dataDate = today;
  const dd = new Date(dataDate + "T12:00:00Z");
  const dayLabel = dd.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
  const monLabel = dd.toLocaleDateString("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });

  const lastmods = {};
  for (const rel of pages) {
    const f = path.join(out, rel);
    const loc = locFor(rel);
    let h = fs.readFileSync(f, "utf8");
    h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, "$1" + loc + "$2")
         .replace(/(<meta property="og:url" content=")[^"]*(")/, "$1" + loc + "$2")
         .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(?!https?:)\/?([^"]*")/g, "$1" + SITE + "/$2")
         .split("__SITE__").join(SITE)
         .replace(/(Last updated:|Data as of) \d{1,2} [A-Z][a-z]{2} \d{4}/g, "$1 " + dayLabel)
         .replace(/Checked [A-Z][a-z]{2} \d{4}/g, "Checked " + monLabel);
    if (/<meta name="x-data-date"/.test(h)) h = h.replace(/(<meta name="x-data-date" content=")[^"]*(")/, "$1" + dataDate + "$2");
    else h = h.replace("</head>", '  <meta name="x-data-date" content="' + dataDate + '" />\n  </head>');
    fs.writeFileSync(f, h);
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(h);
    if (!noindex) {
      // Pages with hand-written content declare their own x-lastmod; data-driven
      // pages are rebuilt from the Sheet on every deploy, so they change today.
      const lm = (h.match(/<meta name="x-lastmod" content="(\d{4}-\d{2}-\d{2})"/) || [])[1];
      lastmods[loc] = lm || today;
    }
  }

  const prio = (loc) => loc === SITE + "/" ? "1.0" : /\/blog\/./.test(loc) ? "0.7" : "0.8";
  const freq = (loc) => /\/(about|contact|privacy|terms)$/.test(loc) ? "monthly" : /\/blog\/./.test(loc) ? "weekly" : "daily";
  const locs = Object.keys(lastmods).sort((a, b) => (a === SITE + "/" ? -1 : b === SITE + "/" ? 1 : a.localeCompare(b)));
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    locs.map((loc) => "  <url><loc>" + loc + "</loc><lastmod>" + lastmods[loc] + "</lastmod><changefreq>" + freq(loc) + "</changefreq><priority>" + prio(loc) + "</priority></url>").join("\n") +
    "\n</urlset>\n";
  fs.writeFileSync(path.join(out, "sitemap.xml"), sitemap);

  // robots.txt / llms.txt come from the repo; point their absolute URLs at SITE.
  for (const name of ["robots.txt", "llms.txt"]) {
    const f = path.join(out, name);
    if (!fs.existsSync(f)) continue;
    let t = fs.readFileSync(f, "utf8").split(DEFAULT_SITE).join(SITE);
    if (name === "robots.txt") t = /^Sitemap:/m.test(t) ? t.replace(/^Sitemap:.*$/m, "Sitemap: " + SITE + "/sitemap.xml") : t + "\nSitemap: " + SITE + "/sitemap.xml\n";
    fs.writeFileSync(f, t);
  }
  console.log("Build OK: dist/ ready, Supabase keys injected from env vars, " + locs.length + " URLs in sitemap.xml for " + SITE + ", data date " + dataDate + ".");
})();
