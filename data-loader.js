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

/* Offer countdown deadlines, by offer index (0-based, same order as the Offers tab). Config, not content. */
var OFFER_TIME = { 0: { end: "2026-12-31T23:59:59+05:30" }, 1: { opens: "2026-11-30T00:00:00+05:30" }, 2: { end: "2026-12-04T23:59:59+05:30" } };

(function () {
  "use strict";
  var SHEET_ID = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A";
  var TABS = ["Models", "Tools", "Apps", "Offers", "Picks", "Log", "Benchmarks", "Prompts", "Tricks", "Swaps"];
  var SHEET_TIMEOUT_MS = 6000; /* give up on the Sheet after 6s and use the built-in data */

  window.__radarDataReady = false;
  function ready() {
    if (window.__radarDataReady) return;
    window.__radarDataReady = true;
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
    return rows.map(function (r) {
      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7]) || PH, s(r[8])]; /* Day is a date string (e.g. "Oct 6"); Logo URL */
    }).filter(function (a) { return a[0] !== ""; });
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
    return rows.map(function (r) {
      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5])];
    }).filter(function (l) { return l[0] !== "" && l[2] !== ""; });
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
      if (!b._map[title]) { b._map[title] = { title: title, unit: unit, tall: tall, rows: [] }; b.charts.push(b._map[title]); }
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
    sc.src = "data-fallback.js";
    sc.onload = function () { window.__radarFallbackLoaded = true; ready(); };
    sc.onerror = function () { ready(); }; /* nothing else to try */
    document.head.appendChild(sc);
  }
  function fetchSheet() {
    var timeout = new Promise(function (_, rej) {
      setTimeout(function () { rej(new Error("sheet timeout")); }, SHEET_TIMEOUT_MS);
    });
    var all = Promise.all(TABS.map(function (tab) {
      return fetch(gvizUrl(tab), { cache: "default" }).then(function (resp) {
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
