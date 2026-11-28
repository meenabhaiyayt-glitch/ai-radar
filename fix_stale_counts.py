#!/usr/bin/env python3
"""Fix the remaining stale hardcoded counts the verification caught:
- apps.html eyebrow '34 launches' (now 38) -> dynamic span from APPS.length
- apps.html meta descriptions '34 ... November 2026' -> number-free, month-free
- index.html + releases.html Log h2 '27 launches this month' (now 32) -> dynamic
  span from LOG.length, drop 'this month' (Log spans Sep-Nov)
- releases.html meta descriptions '27 launches ... November 2026' -> number-free
- 'Release log · Nov 2026' eyebrows -> 'Release log' (Log spans Sep-Nov now)"""
import sys

def sub(path, old, new, count=1):
    with open(path, encoding="utf-8") as f:
        txt = f.read()
    n = txt.count(old)
    if n == 0:
        print(f"  !! NOT FOUND in {path}: {old[:70]!r}")
        return False
    if count and n != count:
        print(f"  !! expected {count}x but found {n}x in {path}: {old[:70]!r}")
        return False
    txt = txt.replace(old, new)
    with open(path, "w", encoding="utf-8") as f:
        f.write(txt)
    print(f"  ok {path}: {n}x")
    return True

ok = True

# ---- apps.html ----
ok &= sub("apps.html",
    '<p class="head__eyebrow">34 launches · newest first</p>',
    '<p class="head__eyebrow"><span id="new-hn"></span> launches · newest first</p>')
ok &= sub("apps.html",
    '34 new AI assistants, apps and websites launched in November 2026, newest first.',
    'New AI assistants, apps and websites, newest first.', count=4)

# ---- index.html + releases.html: Log h2 + eyebrow ----
for path in ("index.html", "releases.html"):
    ok &= sub(path,
        '<h2>27 launches this month, newest first.</h2>',
        '<h2><span id="log-hn"></span> launches, newest first.</h2>')
    ok &= sub(path,
        '<p class="head__eyebrow">Release log · Nov 2026</p>',
        '<p class="head__eyebrow">Release log</p>')

# ---- releases.html meta descriptions ----
ok &= sub("releases.html",
    'Every AI launch in November 2026, newest first — 27 launches logged.',
    'Every AI launch, newest first.', count=4)

# ---- site.js: fill the new spans from live data (same IIFE as the heading fix) ----
# find the IIFE that fills #model-hn etc. and add #new-hn / #log-hn
with open("site.js", encoding="utf-8") as f:
    s = f.read()
anchor = 'var mhn = $("#model-hn"); if (mhn) mhn.textContent = MODELS.length;'
if anchor not in s:
    print("  !! heading IIFE anchor not found in site.js")
    ok = False
else:
    add = anchor + '\n          var nhn = $("#new-hn"); if (nhn) nhn.textContent = APPS.length;\n          var lhn = $("#log-hn"); if (lhn) lhn.textContent = LOG.length;'
    s = s.replace(anchor, add, 1)
    with open("site.js", "w", encoding="utf-8") as f:
        f.write(s)
    print("  ok site.js: added #new-hn / #log-hn fills")

# ---- sw.js cache bump ----
ok &= sub("sw.js", "const C='ai-radar-v11';", "const C='ai-radar-v12';")

print("ALL OK" if ok else "SOME REPLACEMENTS FAILED")
sys.exit(0 if ok else 1)
