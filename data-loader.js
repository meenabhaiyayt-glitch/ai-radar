/* AI Radar data loader — replaces the old static data.js.
   Content now lives in the "AI Radar - Content" Google Sheet and is fetched
   at runtime (gviz JSON), so editing the Sheet updates the live site with
   NO code change and NO redeploy. If the Sheet fetch fails (Sheet not public
   yet, network error, incomplete data), data-fallback.js (the last built-in
   copy of the content) is loaded instead, so the site always renders.
   When the data globals are set, this dispatches "airadar:dataready";
   site.js renders only after that event (or immediately if data is ready). */

/* ---- static config (not content) — same values as the old data.js ---- */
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

/* Offer deadlines (fixed 30 Dec 2026).
   The old table was keyed by row index into the Offers tab, and its dates
   were strings like "Fri 2026-12-04 11:59 PM IST (UTC+05:30)" that
   Date.parse() can't read (NaN in Node/Firefox/Safari, guesswork in
   Chrome) — so ended offers kept a LIVE badge and a bogus countdown, and a
   re-ordered Sheet pinned dates on the wrong offer. Now:
   - OFFER_DEADLINES binds each exact time to an offer by title AND by the
     date phrase copied from that offer's own Sheet text ("needs"); if the
     Sheet text no longer contains it (offer extended/edited), the entry is
     ignored, so the Sheet always wins.
   - Any other LIVE offer whose text says "until / through / by / before /
     ends / expires / to <date>" gets that date as its end (end of the day,
     Pacific time — the latest common zone — so nothing closes early).
   - radarNormalizeOfferTime() rebuilds OFFER_TIME (by current index, ISO
     strings Date.parse can read) and flips the live flag (o[0]) to 0 for
     any offer whose end has passed, so every count, badge, For-You card and
     alert agrees. Runs in the browser (data-loader ready()) and at build
     time (prerender.js keeps a copy — keep the two in sync). */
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
var OFFER_TIME = {};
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

/* General month-name date parser: "Nov 27", "27 Nov", "Dec 1", "2026-11-27" -> UTC ms.
   Plain numbers are legacy Apps days (November). Months Sep-Dec are 2026,
   Jan-Aug are 2027 (site content starts Sep 2026). Used by buildLog/buildApps
   sorting and by site.js (log dates, NEW badge). */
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
  if (/^\d+$/.test(s)) return Date.UTC(2026, 10, +s); /* legacy plain number = Nov day */
  var d = Date.parse(s);
  return isNaN(d) ? NaN : d;
}
function radarDateSort(a, b) { /* descending by parsed date; unparseable sorts last */
  var ma = radarDateMs(a), mb = radarDateMs(b);
  if (isNaN(ma) && isNaN(mb)) return 0;
  if (isNaN(ma)) return 1;
  if (isNaN(mb)) return -1;
  return mb - ma;
}

(function () {
  "use strict";
  var SHEET_ID = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A";
  var TABS = ["Models", "Tools", "Apps", "Offers", "Picks", "Log", "Benchmarks", "Prompts", "Tricks", "Swaps"];
  var SHEET_TIMEOUT_MS = 6000; /* give up on the Sheet after 6s and use the built-in data */

  window.__radarDataReady = false;
  function ready() {
    if (window.__radarDataReady) return;
    window.__radarDataReady = true;
    /* offer deadlines + auto-END (see OFFER_DEADLINES above); the fallback
       file may have replaced OFFER_TIME with its legacy table, rebuild it. */
    try { window.OFFER_TIME = OFFER_TIME = radarNormalizeOfferTime(window.OFFERS); } catch (e) {}
    document.dispatchEvent(new CustomEvent("airadar:dataready"));
  }

  function s(v) { return v === undefined || v === null ? "" : String(v); }
  function num(v, dflt) { var n = parseFloat(v); return isNaN(n) ? dflt : n; }

  /* ---- gviz fetch + parse ---- */
  function gvizUrl(tab) {
    return "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/gviz/tq?tqx=out:json&headers=1&sheet=" + encodeURIComponent(tab);
  }
  function parseGviz(text) {
    /* gviz wraps the JSON in google.visualization.Query.setResponse({...}); */
    var start = text.indexOf("{"), end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("bad gviz response");
    var json = text.slice(start, end + 1);
    var resp;
    try {
      resp = JSON.parse(json);
    } catch (e) {
      /* bare Date(...) literals are not valid JSON — quote them (value position only) and retry */
      json = json.replace(/([:\[,]\s*)Date\(([^)]*)\)/g, '$1"Date($2)"');
      resp = JSON.parse(json);
    }
    if (!resp || resp.status !== "ok" || !resp.table || !Array.isArray(resp.table.rows)) throw new Error("gviz status " + (resp && resp.status));
    return resp.table.rows.map(function (r) {
      return (r.c || []).map(function (c) {
        if (!c || c.v === undefined || c.v === null) return "";
        /* date cells: gviz gives v="Date(2026,10,24)" with f="Nov 24" — use the display value */
        if (typeof c.v === "string" && c.v.indexOf("Date(") === 0 && c.f) return c.f;
        return c.v;
      });
    });
  }

  /* ---- row builders: Sheet rows -> the exact arrays site.js expects ---- */
  function buildModels(rows) {
    return rows.map(function (r) {
      var scores = s(r[4]).split(";").map(function (part) {
        var p = part.split("|");
        return [s(p[0]).trim(), s(p[1] || "").trim()];
      }).filter(function (x) { return x[0] !== ""; });
      var m = [s(r[0]), s(r[1]), s(r[2]), s(r[3]), scores, s(r[5]), s(r[6]), s(r[7]).trim() === "1" ? 1 : 0, s(r[8])]; /* New flag, Logo URL */
      return m;
    }).filter(function (m) { return m[0] !== ""; });
  }
  function buildTools(rows) {
    return rows.map(function (r) {
      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7])]; /* Logo URL */
    }).filter(function (t) { return t[0] !== ""; });
  }
  function buildApps(rows) {
    var apps = rows.map(function (r) {
      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7]) || PH, s(r[8])]; /* Day is a date string (e.g. "Oct 6"); Logo URL */
    }).filter(function (a) { return a[0] !== ""; });
    /* Newest launch first by parsed Day (the Sheet is not in date order — Nov 23 "Claude Ship" sat last). */
    apps.sort(function (a, b) { return radarDateSort(a[2], b[2]); });
    return apps;
  }
  function buildOffers(rows) {
    return rows.map(function (r) {
      var steps = s(r[4]).split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x !== ""; });
      /* fixed slots: [live, title, audience, desc, steps, link, region] — link is ""
         when absent (closed offers) so the region slot never shifts. */
      var o = [parseInt(r[0], 10) || 0, s(r[1]), s(r[2]), s(r[3]), steps, s(r[5]), s(r[6]) || "Global"];
      return o;
    }).filter(function (o) { return o[1] !== ""; });
  }
  function buildPicks(rows) {
    return rows.map(function (r) { return [s(r[0]), s(r[1])]; })
      .filter(function (p) { return p[0] !== "" && p[1] !== ""; });
  }
  function buildLog(rows) {
    var log = rows.map(function (r) {
      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5])];
    }).filter(function (l) { return l[0] !== "" && l[2] !== ""; });
    /* Release Log is newest-first: the Sheet is not in date order (Nov 27 rows sit after Nov 20). */
    log.sort(function (a, b) { return radarDateSort(a[0], b[0]); });
    return log;
  }
  function buildBench(rows) {
    /* rows: [source, label, meta, chartTitle, unit, tall, model, score] */
    var bySource = {}, order = [];
    rows.forEach(function (r) {
      var src = s(r[0]), label = s(r[1]), meta = s(r[2]), title = s(r[3]),
          unit = s(r[4]), tall = s(r[5]).toLowerCase() === "yes",
          model = s(r[6]), score = num(r[7], NaN);
      if (!src || !title || !model || isNaN(score)) return;
      if (!bySource[src]) { bySource[src] = { id: src, label: label, meta: meta, charts: [], _map: {} }; order.push(bySource[src]); }
      var b = bySource[src];
      if (!b._map[title]) { b._map[title] = { title: title, unit: unit, tall: tall, rows: [], label: label, meta: meta }; b.charts.push(b._map[title]); }
      b._map[title].rows.push([model, score]);
    });
    order.forEach(function (b) {
      delete b._map;
      b.charts.forEach(function (c) {
        /* zoomed x-axis for high-score charts (reproduces the old "min") */
        var min = Math.min.apply(null, c.rows.map(function (r) { return r[1]; }));
        if (min > 100) c.min = Math.floor((min - 50) / 50) * 50;
        if (!c.tall) delete c.tall;
      });
    });
    return order;
  }
  function buildPrompts(rows) {
    return rows.map(function (r) { return [s(r[0]), s(r[1]), s(r[2]), s(r[3])]; })
      .filter(function (p) { return p[0] !== "" && p[1] !== ""; });
  }
  function buildTricks(rows) {
    return rows.map(function (r) { return [s(r[0]), s(r[1])]; })
      .filter(function (t) { return t[0] !== ""; });
  }
  function buildSwaps(rows) {
    /* rows: [paid, paidPrice, paidPlan, paidChecked, shortAnswer, alt, tagline, description,
       bestFor, cost, license, runsOn, freeLimit, stars, lastRelease, repo, install, skipIf,
       category, logo, site, paidLogo] — grouped by paid tool, in Sheet order */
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

  /* ---- derived data ---- */
  function deriveTick(log) {
    return log.slice(0, 7).map(function (r) {
      return r[3] ? r[2] + " — " + r[3] : r[2];
    }).filter(function (t) { return t !== ""; });
  }
  function deriveNewd(log) {
    var n = {}, seen = 0;
    for (var i = 0; i < log.length && seen < 3; i++) {
      var d = log[i][0];
      if (d && !n[d]) { n[d] = 1; seen++; }
    }
    return n;
  }

  /* ---- load ---- */
  var HEADERS = { Models: "Name", Tools: "Name", Apps: "Name", Offers: "ID", Picks: "Category", Log: "Date", Benchmarks: "Source", Prompts: "Category", Tricks: "Title", Swaps: "Paid" };
  function buildFromSheet(tables) {
    var byTab = {};
    TABS.forEach(function (t, i) { byTab[t] = tables[i]; });
    function rows(tab) {
      var r = byTab[tab] || [];
      if (r.length && s(r[0][0]) === HEADERS[tab]) r = r.slice(1); /* drop the header row */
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
      BENCH: buildBench(rows("Benchmarks")),
      PROMPTS: buildPrompts(rows("Prompts")),
      TRICKS: buildTricks(rows("Tricks")),
      SWAPS: buildSwaps(rows("Swaps")),
      tick: deriveTick(log),
      NEWD: deriveNewd(log)
    };
    /* every section must have content — a half-empty Sheet means fall back */
    var ok = d.MODELS.length && d.TOOLS.length && d.APPS.length && d.OFFERS.length &&
             d.PICKS.length && d.LOG.length && d.BENCH.length && d.PROMPTS.length && d.TRICKS.length && d.SWAPS.length;
    if (!ok) throw new Error("sheet data incomplete");
    return d;
  }
  function applyData(d) {
    window.MODELS = d.MODELS; window.TOOLS = d.TOOLS; window.APPS = d.APPS;
    window.OFFERS = d.OFFERS; window.PICKS = d.PICKS; window.LOG = d.LOG;
    window.BENCH = d.BENCH; window.PROMPTS = d.PROMPTS; window.TRICKS = d.TRICKS;
    window.SWAPS = d.SWAPS;
    window.tick = d.tick; window.NEWD = d.NEWD;
    ready();
  }
  function loadFallback() {
    if (window.__radarFallbackLoaded) { ready(); return; }
    var sc = document.createElement("script");
    sc.src = "/data-fallback.js"; /* absolute: pages under /blog/ must not resolve it to /blog/data-fallback.js */
    sc.onload = function () { window.__radarFallbackLoaded = true; ready(); };
    sc.onerror = function () { ready(); }; /* nothing else to try */
    document.head.appendChild(sc);
  }
  function fetchSheet() {
    var timeout = new Promise(function (_, rej) {
      setTimeout(function () { rej(new Error("sheet timeout")); }, SHEET_TIMEOUT_MS);
    });
    /* Sheet data is fetched fresh on every load (the SW is network-first too,
       but a first visit has no SW yet, so the browser HTTP cache must not
       serve a stale Sheet either). */
    var all = Promise.all(TABS.map(function (tab) {
      return fetch(gvizUrl(tab), { cache: "no-store" }).then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status + " for " + tab);
        return resp.text();
      }).then(parseGviz);
    }));
    return Promise.race([all, timeout]);
  }
  fetchSheet().then(buildFromSheet).then(applyData).catch(function (err) {
    if (window.console) console.warn("[ai-radar] sheet load failed, using built-in data:", err && err.message);
    loadFallback();
  });

  /* test handle (harmless in production): lets a unit test drive the parser/builders */
  window.__radarLoaderTest = { parseGviz: parseGviz, buildFromSheet: buildFromSheet, deriveTick: deriveTick, deriveNewd: deriveNewd };
})();
