// Pre-render for AI Radar — runs at Vercel build time (called from build.js).
// Fetches the public Google Sheet via gviz, renders the listings to HTML strings
// that mirror site.js card markup, and injects them into the dist/ HTML files
// in place of the "Loading..." placeholders — so crawlers and AdSense see real
// content in the raw HTML instead of "Loading...".
//
// Safety rules (do not weaken them):
// - This module NEVER throws and NEVER fails the build. Any Sheet fetch/parse
//   error logs a warning and leaves the placeholders untouched, so the site
//   behaves exactly as before (client JS loads the live Sheet on every visit).
// - The client JS (data-loader.js + site.js) still fetches the live Sheet on
//   every page load and re-renders, so visitors always see fresh data and all
//   interactivity (votes, saves, filters, compare, countdowns) keeps working.
//   Pre-rendered HTML is only the first paint. Keep this module in sync with
//   site.js card markup and data-loader.js row builders when they change.
// - Pure Node (https/fs/path only). No dependency on the browser, no eval.
// - Tools are capped at the first 100 in Sheet order: all 1,580 tool cards
//   would be ~900 KB of HTML that the client JS re-renders and throws away
//   on every visit. 100 cards is substantial real content for any crawler
//   (the AdSense failure was an EMPTY page, not a thin one); the full 1,580
//   still load via JS for visitors, and the heading still shows the true total.
// - Logos: brand SVG icons live in logos.js (browser-only). At build time we
//   use the Sheet logo URL when present, else the company monogram — the
//   client JS re-renders with brand icons on load.
"use strict";

const https = require("https");
const fs = require("fs");
const path = require("path");

const SHEET_ID = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A";
const TABS = ["Models", "Tools", "Apps", "Offers", "Picks", "Log", "Benchmarks", "Prompts", "Tricks", "Swaps"];
const FETCH_TIMEOUT_MS = 8000;
const TOOLS_PRERENDER_LIMIT = 100; // first 100 tools in Sheet order (see note above)
const PROMPTS_VISIBLE = 6; // site.js PSHOW: only the first 6 prompts show until "Show more"

/* ---- static config, same values as data-loader.js (keep in sync) ---- */
var CO = {
  Anthropic: ["AN", "#d97757", "#8b5cf6"], OpenAI: ["OA", "#10b981", "#22d3ee"], Google: ["G", "#3b82f6", "#22d3ee"], Moonshot: ["MS", "#6366f1", "#e879f9"],
  Alibaba: ["AL", "#f97316", "#e879f9"], DeepSeek: ["DS", "#2563eb", "#8b5cf6"], xAI: ["xA", "#64748b", "#8b5cf6"], Zhipu: ["Z", "#0ea5e9", "#8b5cf6"],
  Microsoft: ["MS", "#0ea5e9", "#22c55e"], Meta: ["M", "#3b82f6", "#e879f9"], Perplexity: ["P", "#14b8a6", "#22d3ee"], LMArena: ["LM", "#8b5cf6", "#e879f9"],
  Ideogram: ["ID", "#e879f9", "#f97316"], Canva: ["C", "#06b6d4", "#8b5cf6"], Adobe: ["AE", "#ef4444", "#e879f9"], HeyGen: ["HG", "#8b5cf6", "#22d3ee"],
  Cognition: ["CG", "#64748b", "#22d3ee"], "Hugging Face": ["HF", "#f59e0b", "#e879f9"], Kimi: ["K", "#6366f1", "#e879f9"],
  ChatGPT: ["CG", "#10b981", "#22d3ee"], Gemini: ["G", "#3b82f6", "#22d3ee"], Claude: ["CL", "#d97757", "#8b5cf6"],
  "Google AI Studio": ["GA", "#3b82f6", "#22d3ee"], NotebookLM: ["NL", "#3b82f6", "#22d3ee"],
  "Microsoft Copilot": ["MC", "#0ea5e9", "#22c55e"], "Meta AI": ["MA", "#3b82f6", "#e879f9"],
  "Qwen Chat": ["QC", "#f97316", "#e879f9"], "Z.ai": ["Z", "#0ea5e9", "#8b5cf6"],
  "Adobe Express": ["AE", "#ef4444", "#e879f9"], Devin: ["DV", "#64748b", "#22d3ee"],
  Zoom: ["Z", "#2d8cff", "#8b5cf6"], Yandex: ["Y", "#fc3f1d", "#8b5cf6"], "n8n Labs": ["n8", "#ea4b71", "#8b5cf6"]
};
var NF = [["all", "All"], ["agents", "Assistants & Agents"], ["apps", "Apps"], ["browsers", "Browsers"], ["creative", "Creative"], ["study", "Study"], ["dev", "Dev tools"]];
var FILTERS = [["all", "All"], ["llm", "LLM"], ["coding", "Coding"], ["image", "Image"], ["video", "Video"], ["open", "Open-weights"]];
var PCATS = ["All", "ChatGPT", "Gemini", "Claude", "Image", "Video", "Coding", "Study", "Content", "Career", "Business"];
var PH = "https://www.producthunt.com";
/* Offer deadlines + auto-END — copied from data-loader.js (keep in sync).
   OFFER_TIME is rebuilt from the live Sheet in prerender() below. */
var OFFER_TIME = {};
var OFFER_DEADLINES = [
  { match: "Google AI Plus free for 12 months", needs: "31 Dec 2026", end: "2026-12-31T23:59:00+05:30" },
  { match: "ChatGPT for Academic Researchers", needs: "30 Nov 2026", opens: "2026-11-30T00:00:00+05:30" },
  { match: "SWE-2 Flash", needs: "4 Dec 2026", end: "2026-12-04T23:59:00+05:30" },
  { match: "HeyGen Voice Turbo", needs: "30 Nov 2026", end: "2026-11-30T23:59:00+05:30" },
  { match: "Muse Glimmer 30B", needs: "30 Nov 2026", end: "2026-11-30T23:59:00+05:30" },
  { match: "Kiroween", needs: "1 Dec 2026", end: "2026-12-01T12:00:00-08:00" },
  { match: "JetBrains Junie Lite", needs: "31 Dec 2026", end: "2026-12-31T23:59:00+05:30" },
  { match: "Z.ai AutoClaw", needs: "29 Nov 2026", end: "2026-11-29T23:59:00+08:00" },
  { match: "Kimi for Science", needs: "8 Dec 2026", end: "2026-12-08T23:59:00+05:30" },
  { match: "PolyAI", needs: "1 Dec 2026", end: "2026-11-30T23:59:00+05:30" },
  { match: "ZCode Weekend Build", needs: "30 Nov 2026", end: "2026-11-30T08:00:00+05:30" }
];
var RADAR_MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
/* Parse a deadline string to UTC ms. Accepts ISO ("2026-12-31T23:59:00+05:30")
   and the legacy "Thu 2026-12-31 11:59 PM IST (UTC+05:30)" form. */
function radarParseWhen(str) {
  str = String(str == null ? "" : str);
  var iso = Date.parse(str);
  if (!isNaN(iso) && /^\d{4}-\d{2}-\d{2}T/.test(str)) return iso;
  var m = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})\s*(AM|PM)?)?/i);
  if (!m) return NaN;
  var h = m[4] ? +m[4] : 23, mi = m[5] ? +m[5] : 59;
  if (m[6]) { var pm = /pm/i.test(m[6]); if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
  var off = str.match(/UTC\s*([+-])(\d{1,2}):?(\d{2})?/i), offMin = 330; /* default IST */
  if (off) offMin = (off[1] === "-" ? -1 : 1) * (+off[2] * 60 + (off[3] ? +off[3] : 0));
  return Date.UTC(+m[1], +m[2] - 1, +m[3], h, mi) - offMin * 60000;
}
/* Latest "until/through/by/... <date>" in an offer's own text, as UTC ms
   (23:59 at UTC-08:00 that day), or NaN when the text names no end date. */
function radarOfferTextEnd(o) {
  var txt = [o[1], o[2], o[3], (o[4] || []).join(" ")].join(" ");
  var W = "(?:until|till|through|thru|by|before|ends?|ending|expires?|expiring|closes?|closing|deadline|to)";
  var best = NaN, m;
  var a = new RegExp("\\b" + W + "\\s+(?:on\\s+)?(\\d{1,2})\\s+([A-Za-z]{3,9})\\.?,?\\s+(20\\d\\d)", "gi");
  var b = new RegExp("\\b" + W + "\\s+([A-Za-z]{3,9})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)", "gi");
  function add(d, mon, y) { var mo = RADAR_MON[String(mon).slice(0, 3).toLowerCase()]; if (mo === undefined || +d < 1 || +d > 31) return; var ms = Date.UTC(+y, mo, +d, 23, 59) + 8 * 3600000; if (isNaN(best) || ms > best) best = ms; }
  while ((m = a.exec(txt))) add(m[1], m[2], m[3]);
  while ((m = b.exec(txt))) add(m[2], m[1], m[3]);
  return best;
}
function radarNormalizeOfferTime(offers, now) {
  var out = {};
  if (!offers || !offers.length) return out;
  now = now || Date.now();
  offers.forEach(function (o, i) {
    var txt = [o[1], o[2], o[3], (o[4] || []).join(" ")].join(" "), t = null;
    for (var k = 0; k < OFFER_DEADLINES.length; k++) {
      var e = OFFER_DEADLINES[k];
      if (String(o[1]).indexOf(e.match) !== -1 && txt.indexOf(e.needs) !== -1) { t = e.end ? { end: e.end } : { opens: e.opens }; break; }
    }
    if (!t && o[0]) { var ms = radarOfferTextEnd(o); if (!isNaN(ms)) t = { end: new Date(ms).toISOString(), auto: 1 }; }
    if (!t) return;
    out[i] = t;
    if (t.end && o[0] && radarParseWhen(t.end) <= now) o[0] = 0; /* ended: closed everywhere */
  });
  return out;
}
/* Newest dated entry in the release log (YYYY-MM-DD), never in the future:
   drives the "Last updated" / "Data as of" stamps instead of a hardcoded date. */
function radarNewestDataDate(log, now) {
  now = now || Date.now();
  var best = NaN;
  (log || []).forEach(function (r) { var ms = radarDateMs(r[0]); if (!isNaN(ms) && ms <= now + 864e5 && (isNaN(best) || ms > best)) best = ms; });
  return isNaN(best) ? "" : new Date(best).toISOString().slice(0, 10);
}

var NGROUP = { Assistant: "agents", Agent: "agents", App: "apps", Website: "apps", Browser: "browsers", Creative: "creative", Study: "study", Dev: "dev" };
var ALT_CAT = { "Claude Code": "Coding", "Cursor": "Coding", "GitHub Copilot": "Coding", "ElevenLabs": "Voice", "Speechify": "Voice", "Gamma": "Slides", "Granola": "Meeting notes", "Higgsfield": "Images / Video", "Midjourney": "Images / Video", "Skylight Calendar": "Calendar" };
var ALT_CAT_ICON = { "Coding": "logos/gh-cline.webp", "Voice": "logos/gh-resemble-ai.webp", "Slides": "logos/gh-slidevjs.webp", "Meeting notes": "logos/gh-openwhispr.webp", "Images / Video": "logos/gh-comfy-org.webp", "Calendar": "logos/gh-magicmirrororg.webp" };
var ALT_CATS = ["Coding", "Voice", "Slides", "Meeting notes", "Images / Video", "Calendar"];

/* ---- date helpers (same as data-loader.js) ---- */
var RADAR_MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function radarDateMs(s) {
  s = String(s == null ? "" : s).trim();
  if (!s) return NaN;
  var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/([A-Za-z]{3,9})\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?/);
  if (m) { var mo = RADAR_MONTHS[m[1].slice(0, 3).toLowerCase()]; if (mo === undefined) return NaN; return Date.UTC(m[3] ? +m[3] : (mo >= 8 ? 2026 : 2027), mo, +m[2]); }
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3,9})(?:\s*,?\s*(\d{4}))?/);
  if (m) { var mo2 = RADAR_MONTHS[m[2].slice(0, 3).toLowerCase()]; if (mo2 === undefined) return NaN; return Date.UTC(m[3] ? +m[3] : (mo2 >= 8 ? 2026 : 2027), mo2, +m[1]); }
  if (/^\d+$/.test(s)) return Date.UTC(2026, 10, +s);
  var d = Date.parse(s);
  return isNaN(d) ? NaN : d;
}
function radarDateSort(a, b) {
  var ma = radarDateMs(a), mb = radarDateMs(b);
  if (isNaN(ma) && isNaN(mb)) return 0;
  if (isNaN(ma)) return 1;
  if (isNaN(mb)) return -1;
  return mb - ma;
}
function rdm(s) { try { return radarDateMs(s); } catch (e) { return NaN; } }
function logTime(s) { var ms = rdm(s); if (isNaN(ms)) return esc(s); var dt = new Date(ms); return ("0" + (dt.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + dt.getUTCDate()).slice(-2); }
function left(ms) { var m = Math.floor(ms / 60000), dd = Math.floor(ms / 864e5); return ms < 864e5 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : dd + (dd === 1 ? " day" : " days"); }

/* ---- string helpers (same as site.js) ---- */
function s(v) { return v === undefined || v === null ? "" : String(v); }
function num(v, dflt) { var n = parseFloat(v); return isNaN(n) ? dflt : n; }
function esc(str) { return String(str).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function slug(str) { return String(str).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item"; }
function radarSlug(str) {
  return String(str == null ? "" : str).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";
}
function logo(co, txt, img) {
  var c = CO[co] || [co.slice(0, 2).toUpperCase(), "#8b5cf6", "#22d3ee"];
  var inner = img ? '<img src="' + esc(img) + '" alt="' + esc(co) + ' logo" width="24" height="24" loading="lazy" decoding="async">' : esc(txt || c[0]);
  return '<span class="x-logo" style="--a:' + c[1] + ";--b:" + c[2] + '" aria-hidden="true">' + inner + "</span>";
}
function saveBtn(type, name) { return '<button type="button" class="x-bookmark" data-save-type="' + type + '" data-save-id="' + esc(radarSlug(name)) + '" data-save-name="' + esc(name) + '" aria-pressed="false">☆ Save</button>'; }
function uvoteBtn(type, id, name) { return '<button type="button" class="x-uvote" data-uvote-type="' + type + '" data-uvote-id="' + esc(id) + '" data-uvote-name="' + esc(name) + '" aria-pressed="false">▲ Upvote</button>'; }
function followBtn(type, id, name) { return '<button type="button" class="x-follow" data-follow-type="' + type + '" data-follow-id="' + esc(id) + '" data-follow-name="' + esc(name) + '" aria-pressed="false">+ Follow</button>'; }
function claimBtn(name, hidden) { return '<button type="button" class="x-claim" data-claim-id="' + esc(radarSlug(name)) + '" data-claim-name="' + esc(name) + '" aria-pressed="false"' + (hidden ? " hidden" : "") + '>Claim</button>'; }
function priceUnit(m) { var t = String(m[6] || ""); return /\bimage\b/.test(t) ? "/ image" : /\bvideo\b/.test(t) ? "/ min" : "/ 1M"; }
function priceVal(m) { var v = String(m[3] || ""), t = String(m[6] || ""); if (/\bimage\b/.test(t)) v = v.replace(/\s*\/\s*image\s*$/i, ""); else if (/\bvideo\b/.test(t)) v = v.replace(/\s*\/\s*min\s*$/i, ""); return v; }
function fmtStars(n) { var v = parseFloat(n); if (isNaN(v) || v <= 0) return ""; if (v >= 1000) { var k = v / 1000; return (k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")) + "k"; } return String(Math.round(v)); }
function appDate(d) { d = String(d); return /^\d+$/.test(d) ? "Nov " + d : d; }
function appIsNew(d, now) { var ms = rdm(d); if (isNaN(ms)) return false; var age = now - ms; return age >= 0 && age <= 14 * 864e5; }
function tier(p) { return /^free$/i.test(p) ? "free" : /paid/i.test(p) ? "paid" : "freemium"; }
function host(u) { var h = u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, ""); return h === "producthunt.com" ? "Product Hunt" : h; }
function offerLive(o, i, now) { var t = OFFER_TIME[i]; return !!o[0] && !(t && t.end && Date.parse(t.end) <= now); }
/* Countdown text for one offer, mirroring site.js tickOffers() at build time. */
function offerCountdown(i, now) {
  var t = OFFER_TIME[i];
  if (!t) return null;
  if (t.opens) { var ms = Date.parse(t.opens) - now; if (ms > 0) return { txt: "Opens in " + left(ms), cls: "" }; return { txt: "Open now", cls: "open" }; }
  var ms2 = Date.parse(t.end) - now;
  if (ms2 <= 0) return { txt: "Ended", cls: "ended" };
  return { txt: left(ms2) + " left", cls: ms2 < 7 * 864e5 ? "urgent" : ms2 < 30 * 864e5 ? "amber" : "" };
}

/* ---- gviz fetch + parse (same as data-loader.js) ---- */
function gvizUrl(tab) {
  return "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/gviz/tq?tqx=out:json&headers=1&sheet=" + encodeURIComponent(tab);
}
function fetchText(url) {
  return new Promise(function (resolve, reject) {
    var req = https.get(url, { timeout: FETCH_TIMEOUT_MS }, function (res) {
      if (res.statusCode < 200 || res.statusCode >= 300) { reject(new Error("HTTP " + res.statusCode + " for " + url)); res.resume(); return; }
      var chunks = [];
      res.on("data", function (c) { chunks.push(c); });
      res.on("end", function () { resolve(Buffer.concat(chunks).toString("utf8")); });
      res.on("error", reject);
    });
    req.on("timeout", function () { req.destroy(new Error("fetch timeout for " + url)); });
    req.on("error", reject);
  });
}
function parseGviz(text) {
  var start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("bad gviz response");
  var json = text.slice(start, end + 1);
  var resp;
  try { resp = JSON.parse(json); }
  catch (e) {
    json = json.replace(/([:\[,]\s*)Date\(([^)]*)\)/g, '$1"Date($2)"');
    resp = JSON.parse(json);
  }
  if (!resp || resp.status !== "ok" || !resp.table || !Array.isArray(resp.table.rows)) throw new Error("gviz status " + (resp && resp.status));
  return resp.table.rows.map(function (r) {
    return (r.c || []).map(function (c) {
      if (!c || c.v === undefined || c.v === null) return "";
      if (typeof c.v === "string" && c.v.indexOf("Date(") === 0 && c.f) return c.f;
      return c.v;
    });
  });
}

/* ---- row builders: Sheet rows -> the exact arrays site.js expects (same as data-loader.js) ---- */
function buildModels(rows) {
  return rows.map(function (r) {
    var scores = s(r[4]).split(";").map(function (part) {
      var p = part.split("|");
      return [s(p[0]).trim(), s(p[1] || "").trim()];
    }).filter(function (x) { return x[0] !== ""; });
    return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), scores, s(r[5]), s(r[6]), s(r[7]).trim() === "1" ? 1 : 0, s(r[8])];
  }).filter(function (m) { return m[0] !== ""; });
}
function buildTools(rows) {
  return rows.map(function (r) { return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7])]; })
    .filter(function (t) { return t[0] !== ""; });
}
function buildApps(rows) {
  var apps = rows.map(function (r) {
    return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7]) || PH, s(r[8])];
  }).filter(function (a) { return a[0] !== ""; });
  apps.sort(function (a, b) { return radarDateSort(a[2], b[2]); });
  return apps;
}
function buildOffers(rows) {
  return rows.map(function (r) {
    var steps = s(r[4]).split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x !== ""; });
    return [parseInt(r[0], 10) || 0, s(r[1]), s(r[2]), s(r[3]), steps, s(r[5]), s(r[6]) || "Global"];
  }).filter(function (o) { return o[1] !== ""; });
}
function buildPicks(rows) {
  return rows.map(function (r) { return [s(r[0]), s(r[1])]; }).filter(function (p) { return p[0] !== "" && p[1] !== ""; });
}
function buildLog(rows) {
  var log = rows.map(function (r) { return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5])]; })
    .filter(function (l) { return l[0] !== "" && l[2] !== ""; });
  log.sort(function (a, b) { return radarDateSort(a[0], b[0]); });
  return log;
}
function buildPrompts(rows) {
  return rows.map(function (r) { return [s(r[0]), s(r[1]), s(r[2]), s(r[3])]; })
    .filter(function (p) { return p[0] !== "" && p[1] !== ""; });
}
function buildTricks(rows) {
  return rows.map(function (r) { return [s(r[0]), s(r[1])]; }).filter(function (t) { return t[0] !== ""; });
}
function buildSwaps(rows) {
  var groups = [], byPaid = {};
  rows.forEach(function (r) {
    var paid = s(r[0]);
    if (!paid || !s(r[5])) return;
    var g = byPaid[paid];
    if (!g) {
      g = { paid: paid, price: s(r[1]), plan: s(r[2]), checked: s(r[3]), shortAnswer: s(r[4]), logo: s(r[21]), alts: [] };
      byPaid[paid] = g; groups.push(g);
    }
    g.alts.push({ name: s(r[5]), tagline: s(r[6]), description: s(r[7]), bestFor: s(r[8]), cost: s(r[9]),
      license: s(r[10]), runsOn: s(r[11]), freeLimit: s(r[12]), stars: s(r[13]), lastRelease: s(r[14]),
      repo: s(r[15]), install: s(r[16]), skipIf: s(r[17]), category: s(r[18]), logo: s(r[19]), site: s(r[20]) });
  });
  return groups;
}
function deriveNewd(log) {
  var n = {}, seen = 0;
  for (var i = 0; i < log.length && seen < 3; i++) {
    var d = log[i][0];
    if (d && !n[d]) { n[d] = 1; seen++; }
  }
  return n;
}

/* ---- card renderers: mirror site.js markup exactly ---- */
function modelCard(m, canCmp) {
  return '<article class="x-card x-rv" data-tags="' + m[6] + '" data-q="' + esc((m[0] + " " + m[1] + " " + m[2] + " " + m[5] + " " + m[6]).toLowerCase()) + '">' +
    '<div class="x-top">' + logo(m[1], null, m[8]) + "<div><h3>" + esc(m[0]) + '</h3><p class="x-co">' + esc(m[1]) + (/open/.test(m[6]) ? " · Open-weights" : "") + "</p></div>" + (m[7] ? '<span class="x-new">NEW</span>' : "") + "</div>" +
    "<p>" + esc(m[2]) + '</p><ul class="x-scores">' + m[4].map(function (x) { return "<li><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</li>"; }).join("") + "</ul>" +
    '<dl class="x-meta">' + (m[3] ? "<dt>Price " + priceUnit(m) + "</dt><dd>" + esc(priceVal(m)) + "</dd>" : "") + "<dt>Best for</dt><dd>" + esc(m[5]) + "</dd></dl>" +
    (canCmp ? '<button type="button" class="x-cmp-btn" data-cmp="' + esc(m[0]) + '" aria-pressed="false">+ Compare</button>' : "") + uvoteBtn("model", slug(m[0]), m[0]) + saveBtn("model", m[0]) + followBtn("model", slug(m[0]), m[0]) + "</article>";
}
function toolCard(t) {
  return '<article class="x-card x-rv" data-tags="' + t[5] + '" data-q="' + esc((t.slice(0, 7).join(" ")).toLowerCase()) + '"><div class="x-top">' + logo(t[0], t[0] === "Kimi" ? "K" : t[0].replace(/[^A-Z]/g, "").slice(0, 2) || t[0][0], t[7]) +
    "<div><h3>" + esc(t[0]) + '</h3><p class="x-co">' + esc(t[2]) + '</p></div><span class="x-badge x-badge--' + t[3].toLowerCase() + '">' + t[3] + "</span></div><p>" + esc(t[4]) +
    '</p><a class="x-open" href="https://' + t[1] + '" target="_blank" rel="noopener">Open ' + esc(t[1]) + " ↗</a>" + saveBtn("tool", t[0]) + followBtn("tool", slug(t[0]), t[0]) + "</article>";
}
function appCard(a, now) {
  var by = a[1] || "";
  return '<article class="x-card x-rv" data-g="' + NGROUP[a[4]] + '" data-q="' + esc((a.slice(0, 7).join(" ")).toLowerCase()) + '"><div class="x-top">' + logo(a[1] && CO[a[1]] ? a[1] : a[0], null, a[8]) +
    "<div><h3>" + esc(a[0]) + '</h3><p class="x-co">' + esc(by ? by + " · " : "") + esc(appDate(a[2])) + (a[3] ? " · " + esc(a[3]) : "") + "</p></div>" + (appIsNew(a[2], now) ? '<span class="x-new">NEW</span>' : "") + "</div>" +
    '<div class="x-tags"><span class="x-cat">' + a[4] + "</span>" + (a[6] ? '<span class="x-badge x-badge--' + tier(a[6]) + '">' + esc(a[6]) + "</span>" : "") + "</div>" +
    "<p>" + esc(a[5]) + '</p><a class="x-open" href="' + a[7] + '" target="_blank" rel="noopener" aria-label="Open ' + esc(a[0]) + " on " + esc(host(a[7])) + '">Open ' + esc(host(a[7])) + " ↗</a></article>";
}
function offerCard(x, now) {
  var o = x.o, i = x.i;
  var _ot = OFFER_TIME[i] || {};
  var _live = offerLive(o, i, now);
  var _notOpen = !!(_ot.opens && Date.parse(_ot.opens) > now);
  var cd = offerCountdown(i, now);
  return '<article class="x-card x-offer x-rv' + (_live ? "" : " is-ended") + (_notOpen ? " is-not-open" : "") + '" data-o="' + i + '"><div class="x-top"><div><h3>' + esc(o[1]) + '</h3><p class="x-co">' + esc(o[2]) + '</p></div><span class="x-state' + (_live ? "" : " x-state--ended") + '"><span class="x-pulse"></span>' + (_live ? "LIVE" : "ENDED") + "</span>" + (o[6] && o[6] !== "Global" ? '<span class="x-badge">' + esc(o[6]) + " only</span>" : "") + "</div>" +
    (OFFER_TIME[i] ? '<p><span class="x-cd' + (cd && cd.cls ? " x-cd--" + cd.cls : "") + '">' + (cd ? esc(cd.txt) : "") + "</span></p>" : "") + "<p>" + esc(o[3]) + "</p>" +
    (o[4].length ? "<details><summary>How to claim</summary><ol>" + o[4].map(function (str) { return "<li>" + esc(str) + "</li>"; }).join("") + "</ol>" + (o[5] ? '<a class="link" href="https://' + o[5] + '" target="_blank" rel="noopener">' + o[5] + "</a>" : "") + "</details>" : "") + saveBtn("offer", o[1]) + claimBtn(o[1], !_live || _notOpen) + "</article>";
}
function logItem(r, i, newd) {
  return '<li class="' + (i >= 10 ? "is-more" : "") + '"><time>' + logTime(r[0]) + "</time><div><span class=\"lab\">" + esc(r[1]) + "</span> <span class=\"mdl\">" + esc(r[2]) + "</span>" +
    (newd[r[0]] ? ' <span class="x-new">NEW</span>' : "") + (r[3] ? '<span class="note">' + esc(r[3]) + "</span>" : "") + '</div><div class="side"><span class="tag">#' + esc(r[4]) + "</span>" +
    (r[5] ? '<span class="price">' + esc(r[5]) + "</span>" : "") + "</div></li>";
}
function pickItem(p) {
  return '<li class="x-rv"><span>' + esc(p[0]) + " →</span><b>" + esc(p[1]) + "</b></li>";
}
function swapCard(a, i) {
  var body = a.tagline || a.description;
  var meta = "";
  if (a.bestFor) meta += "<dt>Best for</dt><dd>" + esc(a.bestFor) + "</dd>";
  if (a.runsOn) meta += "<dt>Runs on</dt><dd>" + esc(a.runsOn) + "</dd>";
  if (a.freeLimit) meta += "<dt>Free limit</dt><dd>" + esc(a.freeLimit) + "</dd>";
  if (a.license) meta += "<dt>License</dt><dd>" + esc(a.license) + "</dd>";
  if (a.stars) meta += "<dt>GitHub</dt><dd>" + esc(fmtStars(a.stars)) + " stars" + (a.lastRelease ? " · " + esc(a.lastRelease) : "") + "</dd>";
  else if (a.lastRelease) meta += "<dt>Last release</dt><dd>" + esc(a.lastRelease) + "</dd>";
  var links = "";
  if (a.site) links += '<a class="x-open" href="' + esc(a.site) + '" target="_blank" rel="noopener">Open site ↗</a>';
  if (a.repo) links += '<a class="x-open" href="' + esc(a.repo) + '" target="_blank" rel="noopener">Open repo ↗</a>';
  var install = "";
  if (a.install) install = '<div class="x-install"><pre id="sw' + i + '">' + esc(a.install) + '</pre><button class="x-copy" type="button" data-copy="sw' + i + '">Copy install</button></div>';
  var extra = "";
  if (a.tagline && a.description) extra += '<details><summary>Full write-up</summary><p>' + esc(a.description) + '</p></details>';
  if (a.skipIf) extra += '<p class="x-skip"><b>Skip it if:</b> ' + esc(a.skipIf) + '</p>';
  return '<details class="x-card x-alt" data-q="' + esc((a.name + " " + (a.tagline || "") + " " + (a.description || "") + " " + (a.category || "")).toLowerCase()) + '">' +
    '<summary class="x-alt-sum">' + logo(a.name, a.name.replace(/[^A-Z]/g, "").slice(0, 2) || a.name[0], a.logo) +
    "<div><h3>" + esc(a.name) + '</h3><p class="x-co">' + esc(a.category || "Free alternative") + "</p></div>" +
    '<span class="x-badge x-badge--free">' + (a.license ? "Open source" : "Free") + "</span></summary>" +
    '<div class="x-alt-body">' +
    (body ? "<p>" + esc(body) + "</p>" : "") +
    (meta ? '<dl class="x-meta">' + meta + "</dl>" : "") + install + extra + links + saveBtn("alt", a.name) + "</div></details>";
}
function swapGroup(g, gi) {
  var yr = (g.price.split("·")[1] || "").trim();
  var head = '<div class="x-swap-head"><div class="x-top">' + logo(g.paid, g.paid.replace(/[^A-Z]/g, "").slice(0, 2) || g.paid[0], g.logo) +
    "<div><h3>" + esc(g.paid) + '</h3><p class="x-co">' + esc([g.price, g.plan, g.checked ? "Price checked " + g.checked : ""].filter(function (x) { return x; }).join(" · ")) + "</p></div>" +
    (yr ? '<span class="x-save">You save ' + esc(yr) + "</span>" : "") + "</div>" +
    (g.shortAnswer ? '<p class="x-swap-short">' + esc(g.shortAnswer).replace(/\n/g, "<br>") + "</p>" : "") + "</div>";
  return '<section class="x-swap-group" data-paid="' + esc(g.paid) + '" data-cat="' + esc(ALT_CAT[g.paid] || "") + '" data-q="' + esc(g.paid.toLowerCase()) + '">' + head +
    '<div class="x-grid">' + g.alts.map(function (a, j) { return swapCard(a, gi * 100 + j); }).join("") + "</div></section>";
}
function promptCard(p, i) {
  return '<article class="x-card x-prompt x-rv"' + (i >= PROMPTS_VISIBLE ? " hidden" : "") + ' data-c="' + p[0] + '" data-q="' + esc(p.join(" ").toLowerCase()) + '"><div class="x-tags"><p class="x-tagline">' + p[0] + '</p><span class="x-badge">Best in ' + esc(p[2]) + "</span></div><h3>" + esc(p[1]) +
    "</h3><blockquote id=\"pr" + i + '">' + esc(p[3]) + '</blockquote><button class="x-copy" type="button" data-copy="pr' + i + '">Copy prompt</button></article>';
}
function trickCard(t, i) {
  return '<div class="x-card x-rv"><div class="x-top"><span class="x-num">0' + (i + 1) + "</span><div><h3>" + esc(t[0]) + "</h3></div></div><p>" + esc(t[1]) + "</p></div>";
}

/* ---- chips (same as site.js builds them) ---- */
function modelChips() {
  return FILTERS.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>"; }).join("");
}
function toolChips(tools) {
  var seen = {}, cats = [];
  tools.forEach(function (t) { var c = String(t[2] || "").trim(); if (c && !seen[c]) { seen[c] = 1; cats.push(c); } });
  return ['<button type="button" data-f="all" aria-pressed="true">All</button>'].concat(cats.map(function (c) { return '<button type="button" data-f="' + esc(c) + '" aria-pressed="false">' + esc(c) + "</button>"; })).join("");
}
function appChips() {
  return NF.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>"; }).join("");
}
function promptChips() {
  return PCATS.map(function (c) { return '<button type="button" data-f="' + c + '" aria-pressed="' + (c === "All") + '">' + c + "</button>"; }).join("");
}
function altChips() {
  return ['<button type="button" data-f="all" aria-pressed="true">All</button>'].concat(ALT_CATS.map(function (c) { return '<button type="button" data-f="' + esc(c) + '" aria-pressed="false">' + (ALT_CAT_ICON[c] ? '<img src="' + ALT_CAT_ICON[c] + '" alt="">' : "") + esc(c) + "</button>"; })).join("");
}

/* ---- "Ending soonest" banner (mirrors site.js tickOffers) ---- */
function offerSoonHtml(offers, now) {
  var soon = null;
  Object.keys(OFFER_TIME).forEach(function (k) {
    var t = OFFER_TIME[k];
    if (!t || !t.end) return;
    if (!offers[+k]) return; /* OFFER_TIME index beyond the current Sheet */
    var ms = Date.parse(t.end) - now;
    if (ms <= 0) return;
    if (!soon || ms < soon.ms) soon = { ms: ms, name: offers[+k][1], cls: ms < 7 * 864e5 ? "urgent" : ms < 30 * 864e5 ? "amber" : "", txt: left(ms) + " left" };
  });
  if (!soon) return null;
  return '<span>Ending soonest:</span> <b>' + esc(soon.name) + '</b> <span aria-hidden="true">·</span> <span class="x-cd' + (soon.cls ? " x-cd--" + soon.cls : "") + '">' + soon.txt + "</span>";
}

/* ---- injection: replace each placeholder once; warn (never throw) if missing ---- */
function injectAll(outDir, d, now) {
  var warnings = [];
  function replace(file, placeholder, replacement, label) {
    var p = path.join(outDir, file);
    if (!fs.existsSync(p)) { warnings.push(file + ": missing file, skipped " + label); return; }
    var h = fs.readFileSync(p, "utf8");
    if (h.indexOf(placeholder) === -1) { warnings.push(file + ": placeholder not found, skipped " + label); return; }
    fs.writeFileSync(p, h.split(placeholder).join(replacement));
  }
  function count(file, id, value) {
    replace(file, '<span id="' + id + '"></span>', '<span id="' + id + '">' + value + "</span>", "count " + id);
  }
  var models = d.MODELS, tools = d.TOOLS, apps = d.APPS, offers = d.OFFERS, picks = d.PICKS,
      log = d.LOG, prompts = d.PROMPTS, tricks = d.TRICKS, swaps = d.SWAPS, newd = d.NEWD;
  /* Heading counts match site.js: Sheet live flag only (offerLive's auto-END
     applies to the grid sort, not the heading counts). */
  var liveSheet = offers.filter(function (o) { return o[0]; }).length;
  var swapTotal = swaps.reduce(function (n, g) { return n + g.alts.length; }, 0);
  var sortedOffers = offers.map(function (o, i) { return { o: o, i: i }; }).sort(function (a, b) {
    var live = (offerLive(b.o, b.i, now) ? 1 : 0) - (offerLive(a.o, a.i, now) ? 1 : 0);
    if (live) return live;
    return a.i - b.i;
  });
  var logHtml = log.map(function (r, i) { return logItem(r, i, newd); }).join("");
  var soon = offerSoonHtml(offers, now);
  var soonHtml = soon ? '<p class="x-soon" id="offer-soon">' + soon + "</p>" : '<p class="x-soon" id="offer-soon" hidden></p>';

  /* index.html (home: limited previews) */
  replace("index.html", '<ol id="log-list"><li class="x-loading"><span class="x-pulse"></span>Loading releases…</li></ol>',
    '<ol id="log-list">' + logHtml + "</ol>", "home log");
  replace("index.html", '<ul class="x-pick" id="picks"></ul>',
    '<ul class="x-pick" id="picks">' + picks.map(pickItem).join("") + "</ul>", "home picks");
  replace("index.html", '<div class="x-grid" id="model-grid" data-limit="6"><p class="x-loading"><span class="x-pulse"></span>Loading models…</p></div>',
    '<div class="x-grid" id="model-grid" data-limit="6">' + models.slice(0, 6).map(function (m) { return modelCard(m, false); }).join("") + '<p class="x-empty" hidden>No models match. Try another filter.</p></div>', "home models");
  replace("index.html", '<div class="x-grid" id="tool-grid" data-limit="6"><p class="x-loading"><span class="x-pulse"></span>Loading tools…</p></div>',
    '<div class="x-grid" id="tool-grid" data-limit="6">' + tools.slice(0, 6).map(toolCard).join("") + '<p class="x-empty" hidden>No tools match. Try another filter.</p></div>', "home tools");
  replace("index.html", '<div class="x-grid" id="offer-grid" data-limit="4"><p class="x-loading"><span class="x-pulse"></span>Loading offers…</p></div>',
    '<div class="x-grid" id="offer-grid" data-limit="4">' + sortedOffers.slice(0, 4).map(function (x) { return offerCard(x, now); }).join("") + "</div>", "home offers");
  replace("index.html", '<p class="x-soon" id="offer-soon" hidden></p>', soonHtml, "home offer-soon");
  count("index.html", "log-hn", log.length);
  count("index.html", "model-hn", models.length);
  count("index.html", "tool-hn", tools.length);
  count("index.html", "offer-live-n", liveSheet);
  count("index.html", "offer-ended-n", offers.length - liveSheet);
  count("index.html", "see-models-n", models.length);
  count("index.html", "see-tools-n", tools.length);
  count("index.html", "see-offers-n", offers.length);
  replace("index.html", 'id="log-more" aria-expanded="false" style="padding:0 18px">Show all</button>',
    'id="log-more" aria-expanded="false" style="padding:0 18px">Show all ' + log.length + "</button>", "home log-more");

  /* models.html (all models, compare tray present) */
  replace("models.html", '<div class="x-grid" id="model-grid"><p class="x-loading"><span class="x-pulse"></span>Loading models…</p></div>',
    '<div class="x-grid" id="model-grid">' + models.map(function (m) { return modelCard(m, true); }).join("") + '<p class="x-empty" hidden>No models match. Try another filter.</p></div>', "models grid");
  count("models.html", "model-hn", models.length);
  replace("models.html", '<p class="x-count" id="model-count" aria-live="polite"></p>',
    '<p class="x-count" id="model-count" aria-live="polite">' + models.length + " models</p>", "models count");
  replace("models.html", '<div class="x-chips" id="chips" aria-label="Filter"></div>',
    '<div class="x-chips" id="chips" aria-label="Filter">' + modelChips() + "</div>", "models chips");

  /* tools.html (first 100 tools; full set still loads via JS) */
  replace("tools.html", '<div class="x-grid" id="tool-grid"><p class="x-loading"><span class="x-pulse"></span>Loading tools…</p></div>',
    '<div class="x-grid" id="tool-grid">' + tools.slice(0, TOOLS_PRERENDER_LIMIT).map(toolCard).join("") + '<p class="x-empty" hidden>No tools match. Try another filter.</p></div>', "tools grid");
  count("tools.html", "tool-hn", tools.length);
  replace("tools.html", '<p class="x-count" id="tool-count" aria-live="polite"></p>',
    '<p class="x-count" id="tool-count" aria-live="polite">' + tools.length + " tools</p>", "tools count");
  replace("tools.html", '<div class="x-chips" id="tool-chips"></div>',
    '<div class="x-chips" id="tool-chips">' + toolChips(tools) + "</div>", "tools chips");

  /* apps.html (all apps, newest first) */
  replace("apps.html", '<div class="x-grid" id="new-grid"><p class="x-loading"><span class="x-pulse"></span>Loading new apps…</p></div>',
    '<div class="x-grid" id="new-grid">' + apps.map(function (a) { return appCard(a, now); }).join("") + '<p class="x-empty" hidden>Nothing new matches. Try another filter.</p></div>', "apps grid");
  count("apps.html", "new-hn", apps.length);
  replace("apps.html", '<p class="x-count" id="new-count" aria-live="polite"></p>',
    '<p class="x-count" id="new-count" aria-live="polite">' + apps.length + " launches</p>", "apps count");
  replace("apps.html", '<div class="x-chips" id="new-chips" aria-label="Filter new apps"></div>',
    '<div class="x-chips" id="new-chips" aria-label="Filter new apps">' + appChips() + "</div>", "apps chips");

  /* offers.html (all offers, LIVE first) */
  replace("offers.html", '<div class="x-grid" id="offer-grid"><p class="x-loading"><span class="x-pulse"></span>Loading offers…</p></div>',
    '<div class="x-grid" id="offer-grid">' + sortedOffers.map(function (x) { return offerCard(x, now); }).join("") + "</div>", "offers grid");
  count("offers.html", "offer-live-n", liveSheet);
  count("offers.html", "offer-ended-n", offers.length - liveSheet);
  replace("offers.html", '<p class="x-soon" id="offer-soon" hidden></p>', soonHtml, "offers offer-soon");

  /* alternatives.html (all swap groups) */
  replace("alternatives.html", '<div id="alt-list"><p class="x-loading"><span class="x-pulse"></span>Loading free alternatives…</p></div>',
    '<div id="alt-list">' + swaps.map(swapGroup).join("") + "</div>", "swaps list");
  count("alternatives.html", "alt-hn", swapTotal);
  replace("alternatives.html", '<p class="x-count" id="alt-count" aria-live="polite"></p>',
    '<p class="x-count" id="alt-count" aria-live="polite">' + swapTotal + " free alternatives</p>", "alts count");
  replace("alternatives.html", '<div class="x-chips" id="alt-chips"></div>',
    '<div class="x-chips" id="alt-chips">' + altChips() + "</div>", "alts chips");

  /* releases.html (full log) */
  replace("releases.html", '<ol id="log-list"><li class="x-loading"><span class="x-pulse"></span>Loading releases…</li></ol>',
    '<ol id="log-list">' + logHtml + "</ol>", "releases log");
  count("releases.html", "log-hn", log.length);
  replace("releases.html", 'id="log-more" aria-expanded="false" style="padding:0 18px">Show all</button>',
    'id="log-more" aria-expanded="false" style="padding:0 18px">Show all ' + log.length + "</button>", "releases log-more");

  /* prompts.html (all prompts + tricks) */
  replace("prompts.html", '<div class="x-grid" id="prompt-grid"><p class="x-loading"><span class="x-pulse"></span>Loading prompts…</p></div>',
    '<div class="x-grid" id="prompt-grid">' + prompts.map(promptCard).join("") + '<p class="x-empty" hidden>No prompts match. Try another category.</p></div>', "prompts grid");
  replace("prompts.html", '<p class="x-count" id="prompt-count" aria-live="polite"></p>',
    '<p class="x-count" id="prompt-count" aria-live="polite">' + prompts.length + " prompts</p>", "prompts count");
  replace("prompts.html", '<div class="x-chips" id="prompt-chips" aria-label="Filter prompts by category"></div>',
    '<div class="x-chips" id="prompt-chips" aria-label="Filter prompts by category">' + promptChips() + "</div>", "prompts chips");
  replace("prompts.html", '<div class="x-grid" id="tricks"></div>',
    '<div class="x-grid" id="tricks">' + tricks.map(trickCard).join("") + "</div>", "tricks");
  replace("prompts.html", 'id="prompt-more" aria-expanded="false" aria-controls="prompt-grid">Show more</button>',
    'id="prompt-more" aria-expanded="false" aria-controls="prompt-grid">Show more (' + (prompts.length - PROMPTS_VISIBLE) + ")</button>", "prompts more");

  return warnings;
}


/* Benchmarks H1: leader of the newest Artificial Analysis Intelligence Index
   version in the Benchmarks tab (same rule as site.js). Returns "" if none. */
function benchLead(rows) {
  var best = null, ver = -1;
  (rows || []).forEach(function (r) {
    var lab = s(r[1]) + " " + s(r[2]), model = s(r[6]), score = num(r[7], NaN);
    if (!model || isNaN(score) || !/Intelligence Index/i.test(lab) || /Decision|Health|Coding|Speech/i.test(lab)) return;
    var vm = lab.match(/v(\d+(?:\.\d+)*)/), v = vm ? vm[1].split(".").reduce(function (a, n, k) { return a + (+n) / Math.pow(100, k); }, 0) : 0;
    if (v > ver) { ver = v; best = null; }
    if (v === ver && (!best || score > best[1])) best = [model, score];
  });
  return best ? best[0].replace(/\s*\((?:max|xhigh|high|medium)\)/ig, "").replace(/\s+AA v[\d.]+$/i, "").trim() + " leads the Intelligence Index" : "";
}
/* ---- main entry: fetch Sheet, build data, inject. Never throws. ---- */
async function prerender(outDir) {
  var now = Date.now();
  try {
    var tables = await Promise.all(TABS.map(function (tab) {
      return fetchText(gvizUrl(tab)).then(parseGviz);
    }));
    var byTab = {};
    TABS.forEach(function (t, i) { byTab[t] = tables[i]; });
    var HEADERS = { Models: "Name", Tools: "Name", Apps: "Name", Offers: "ID", Picks: "Category", Log: "Date", Benchmarks: "Source", Prompts: "Category", Tricks: "Title", Swaps: "Paid" };
    function rows(tab) {
      var r = byTab[tab] || [];
      if (r.length && s(r[0][0]) === HEADERS[tab]) r = r.slice(1);
      return r;
    }
    var log = buildLog(rows("Log"));
    var d = {
      MODELS: buildModels(rows("Models")),
      TOOLS: buildTools(rows("Tools")),
      APPS: buildApps(rows("Apps")),
      OFFERS: buildOffers(rows("Offers")),
      PICKS: buildPicks(rows("Picks")),
      LOG: log,
      PROMPTS: buildPrompts(rows("Prompts")),
      TRICKS: buildTricks(rows("Tricks")),
      SWAPS: buildSwaps(rows("Swaps")),
      NEWD: deriveNewd(log)
    };
    /* every section must have content — a half-empty Sheet means skip the
       pre-render entirely (placeholders stay, site works as before). */
    var ok = d.MODELS.length && d.TOOLS.length && d.APPS.length && d.OFFERS.length &&
             d.PICKS.length && d.LOG.length && d.PROMPTS.length && d.TRICKS.length && d.SWAPS.length;
    if (!ok) throw new Error("sheet data incomplete");
    /* deadlines by title + text dates; flips ended offers to not-live */
    OFFER_TIME = radarNormalizeOfferTime(d.OFFERS, now);
    module.exports.dataDate = radarNewestDataDate(d.LOG, now);
    var warnings = injectAll(outDir, d, now);
    var lead = benchLead(rows("Benchmarks"));
    if (lead) {
      var bp = path.join(outDir, "benchmarks.html");
      try { var bh = fs.readFileSync(bp, "utf8"); fs.writeFileSync(bp, bh.replace(/(<span id="bench-lead">)[^<]*(<\/span>)/, "$1" + esc(lead) + "$2")); } catch (e) { warnings.push("benchmarks.html: bench-lead not updated"); }
    }
    var summary = "pre-rendered " + d.MODELS.length + " models, " + Math.min(d.TOOLS.length, TOOLS_PRERENDER_LIMIT) + "/" + d.TOOLS.length + " tools, " +
      d.APPS.length + " apps, " + d.OFFERS.length + " offers, " + d.LOG.length + " log entries, " +
      d.SWAPS.reduce(function (n, g) { return n + g.alts.length; }, 0) + " alternatives, " + d.PROMPTS.length + " prompts, " +
      d.TRICKS.length + " tricks into dist/ HTML" + (warnings.length ? " (" + warnings.length + " warnings: " + warnings.join("; ") + ")" : "");
    return summary;
  } catch (e) {
    console.warn("Pre-render skipped (site keeps loading from the Sheet live): " + (e && e.message));
    return "pre-render skipped: " + (e && e.message);
  }
}

module.exports = { prerender: prerender, dataDate: "" };
