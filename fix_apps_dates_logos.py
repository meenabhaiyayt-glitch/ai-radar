#!/usr/bin/env python3
"""One-time infrastructure: (1) Apps/New dates support real months (Oct/Sep) instead
of hardcoding 'Nov '; (2) logos can come from the Sheet via a Logo URL column
(Drive thumbnail URL), rendered as <img>, falling back to Simple Icons SVG then
letter tile. After this, adding a logo = paste a URL in the Sheet, no code change.
Also drops 'Nov 2026' from the New Apps heading (now covers Sep-Nov) and adds the
4 agents to the fallback APPS array."""
import sys

def sub(path, old, new, count=1):
    with open(path, encoding="utf-8") as f:
        txt = f.read()
    n = txt.count(old)
    if n == 0:
        print(f"  !! NOT FOUND in {path}: {old[:80]!r}")
        return False
    if count and n != count:
        print(f"  !! expected {count}x but found {n}x in {path}: {old[:80]!r}")
        return False
    txt = txt.replace(old, new)
    with open(path, "w", encoding="utf-8") as f:
        f.write(txt)
    print(f"  ok {path}: {n}x")
    return True

ok = True

# ---- data-loader.js: keep Day as string; read Logo column ----
ok &= sub("data-loader.js",
    '      var m = [s(r[0]), s(r[1]), s(r[2]), s(r[3]), scores, s(r[5]), s(r[6])];\n      if (s(r[7]).trim() === "1") m.push(1); /* New column */\n      return m;',
    '      var m = [s(r[0]), s(r[1]), s(r[2]), s(r[3]), scores, s(r[5]), s(r[6]), s(r[7]).trim() === "1" ? 1 : 0, s(r[8])]; /* New flag, Logo URL */\n      return m;')
ok &= sub("data-loader.js",
    '      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6])];',
    '      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7])]; /* Logo URL */')
ok &= sub("data-loader.js",
    '      return [s(r[0]), s(r[1]), parseInt(r[2], 10) || 0, s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7]) || PH];',
    '      return [s(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]), s(r[5]), s(r[6]), s(r[7]) || PH, s(r[8])]; /* Day is a date string (e.g. "Oct 6"); Logo URL */')

# ---- site.js: logo() accepts an image URL; models/tools/apps pass it ----
ok &= sub("site.js",
    '        function logo(co, txt) {\n          var c = CO[co] || [co.slice(0, 2).toUpperCase(), "#8b5cf6", "#22d3ee"];\n          var svg = (typeof LOGO_SVG !== "undefined" && LOGO_SVG[co]) ? LOGO_SVG[co] : "";\n          var inner = svg || esc(txt || c[0]);',
    '        function logo(co, txt, img) {\n          var c = CO[co] || [co.slice(0, 2).toUpperCase(), "#8b5cf6", "#22d3ee"];\n          var svg = (typeof LOGO_SVG !== "undefined" && LOGO_SVG[co]) ? LOGO_SVG[co] : "";\n          var inner = img ? \'<img src="\' + esc(img) + \'" alt="" loading="lazy">\' : (svg || esc(txt || c[0]));')
ok &= sub("site.js",
    "'<div class=\"x-top\">' + logo(m[1]) + \"<div><h3>\"",
    "'<div class=\"x-top\">' + logo(m[1], null, m[8]) + \"<div><h3>\"")
ok &= sub("site.js",
    "data-q=\\\"' + esc((t.join(\\\" \\\")).toLowerCase()) + '\\\">' + \"<div class=\\\"x-top\\\">' + logo(t[0], t[0] === \\\"Kimi\\\" ? \\\"K\\\" : t[0].replace(/[^A-Z]/g, \\\"\\\").slice(0, 2) || t[0][0]) +",
    "data-q=\\\"' + esc((t.slice(0, 7).join(\\\" \\\")).toLowerCase()) + '\\\">' + \"<div class=\\\"x-top\\\">' + logo(t[0], t[0] === \\\"Kimi\\\" ? \\\"K\\\" : t[0].replace(/[^A-Z]/g, \\\"\\\").slice(0, 2) || t[0][0], t[7]) +")

# ---- site.js: Apps date helper + NEW badge + logo URL ----
ok &= sub("site.js",
    '        function tier(p) { return /^free$/i.test(p) ? "free" : /paid/i.test(p) ? "paid" : "freemium"; }',
    '        function appDate(d) { d = String(d); return /^\\d+$/.test(d) ? "Nov " + d : d; } /* plain number = Nov day (legacy/fallback); otherwise a full date like "Oct 6" */\n        function appIsNew(d) { d = String(d); var m = d.match(/(\\d+)/); var n = m ? +m[1] : 0; var isNov = d.indexOf("Nov") > -1 || /^\\d+$/.test(d); return isNov && n >= 17 && n <= 24; }\n        function tier(p) { return /^free$/i.test(p) ? "free" : /paid/i.test(p) ? "paid" : "freemium"; }')
ok &= sub("site.js",
    "\"<div><h3>\" + esc(a[0]) + '</h3><p class=\\\"x-co\\\">' + esc(by ? by + \\\" · \\\" : \\\"\\\") + \\\"Nov \\\" + a[2] + (a[3] ? \\\" · \\\" + esc(a[3]) : \\\"\\\") + \\\"</p></div>\\\" + (a[2] >= 17 && a[2] <= 24 ? '<span class=\\\"x-new\\\">NEW</span>' : \\\"\\\") + \\\"</div>\\\" +",
    "\"<div><h3>\" + esc(a[0]) + '</h3><p class=\\\"x-co\\\">' + esc(by ? by + \\\" · \\\" : \\\"\\\") + esc(appDate(a[2])) + (a[3] ? \\\" · \\\" + esc(a[3]) : \\\"\\\") + \\\"</p></div>\\\" + (appIsNew(a[2]) ? '<span class=\\\"x-new\\\">NEW</span>' : \\\"\\\") + \\\"</div>\\\" +")
ok &= sub("site.js",
    "\"<div class=\\\"x-top\\\">' + logo(a[1] && CO[a[1]] ? a[1] : a[0]) +",
    "\"<div class=\\\"x-top\\\">' + logo(a[1] && CO[a[1]] ? a[1] : a[0], null, a[8]) +")

# ---- site.css: size for <img> logos in the badge ----
ok &= sub("site.css",
    "      .x-logo svg { width: 22px; height: 22px; display: block; }",
    "      .x-logo svg { width: 22px; height: 22px; display: block; }\n      .x-logo img { width: 24px; height: 24px; object-fit: contain; display: block; }")

# ---- apps.html: drop the Nov-only month from the heading ----
ok &= sub("apps.html",
    "<h2>New AI Assistants, Apps &amp; Websites — Nov 2026</h2>",
    "<h2>New AI Assistants, Apps &amp; Websites</h2>")

# ---- data-fallback.js: add the 4 agents to the top of APPS (string dates) ----
ok &= sub("data-fallback.js",
    "var APPS = [\n          [\"Meta Muse\", \"Meta\", 24,",
    "var APPS = [\n          [\"Hark Pro\", \"Hark\", \"Oct 6\", \"\", \"Assistant\", \"Proactive personal AI assistant by Figure founder Brett Adcock; computer-use model plus Handoff cloud computer books travel, pays bills, handles email.\", \"Freemium\", \"https://hark.com\"],\n          [\"Fo by Wajo\", \"Wajo\", \"Sep 28\", \"\", \"Assistant\", \"Personal action agent that calls, emails, texts, books and pays with single-use cards, backed by human executive assistants. Fo Mini free, 1,000 tasks a day.\", \"Free\", \"https://wajo.ai\"],\n          [\"Wabi 2.0\", \"Wabi\", \"Oct 19\", \"\", \"Assistant\", \"Messenger-style personal agent from Replika founder Eugenia Kuyda; shared threads with family and friends, builds mini-apps inside chats. Free on iOS, Android and Mac.\", \"Free\", \"https://wabi.ai\"],\n          [\"Cue by Manus\", \"Manus\", \"Sep 28\", \"\", \"Assistant\", \"Standalone personal-agent app from Manus; each agent gets its own email, phone number, wallet and computer. Early access, invite code MEETCUE.\", \"Free\", \"https://cue.im\"],\n          [\"Meta Muse\", \"Meta\", 24,")

# ---- sw.js: bump cache so the new code reaches visitors ----
ok &= sub("sw.js", "const C='ai-radar-v10';", "const C='ai-radar-v11';")

print("ALL OK" if ok else "SOME REPLACEMENTS FAILED")
sys.exit(0 if ok else 1)
