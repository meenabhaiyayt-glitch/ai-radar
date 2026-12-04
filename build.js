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

const skip = new Set(["build.js", "vercel.json", "dist", "extract-data.js", "append-to-sheet.js", "data-extract", "logo-source", "prerender.js", "content-updated.txt"]);
for (const name of fs.readdirSync(root)) {
  if (skip.has(name)) continue;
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
// SEO (v51): absolute canonical/og URLs, sitemap.xml and robots.txt Sitemap line.
const SITE = String(process.env.SITE_URL || "https://ai.meenai.in").replace(/\/+$/, "");
const pages = ["index", "releases", "models", "benchmarks", "tools", "apps", "offers", "alternatives", "prompts", "about", "contact", "privacy", "terms", "preferences"];
const today = new Date().toISOString().slice(0, 10);
for (const p of pages) {
  const f = path.join(out, p + ".html");
  if (!fs.existsSync(f)) continue;
  const loc = SITE + (p === "index" ? "/" : "/" + p);
  let h = fs.readFileSync(f, "utf8");
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, "$1" + loc + "$2")
       .replace(/(<meta property="og:url" content=")[^"]*(")/, "$1" + loc + "$2")
       .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(?!https?:)\/?([^"]*")/g, "$1" + SITE + "/$2")
       .split("__SITE__").join(SITE);
  fs.writeFileSync(f, h);
}
const indexed = pages.filter((p) => p !== "preferences");
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  indexed.map((p) => "  <url><loc>" + SITE + (p === "index" ? "/" : "/" + p) + "</loc><lastmod>" + today + "</lastmod><changefreq>daily</changefreq><priority>" + (p === "index" ? "1.0" : "0.8") + "</priority></url>").join("\n") +
  "\n</urlset>\n";
fs.writeFileSync(path.join(out, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(out, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + SITE + "/sitemap.xml\n");
// Pre-render (v55): bake the Sheet listings into dist/ HTML at build time so
// crawlers/AdSense see real content in the raw HTML. prerender() never throws
// and never fails the build — on any Sheet error it logs a warning and leaves
// the "Loading..." placeholders, so the site works exactly as before.
(async function () {
  try {
    var summary = await require("./prerender.js").prerender(out);
    console.log("Pre-render: " + summary + ".");
  } catch (e) {
    console.warn("Pre-render skipped: " + (e && e.message));
  }
  console.log("Build OK: dist/ ready, Supabase keys injected from env vars, sitemap.xml for " + SITE + ".");
})();
