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

const skip = new Set(["build.js", "vercel.json", "dist", "extract-data.js", "append-to-sheet.js", "data-extract", "logo-source"]);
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
console.log("Build OK: dist/ ready, Supabase keys injected from env vars.");
