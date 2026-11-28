#!/usr/bin/env python3
"""Make AI Radar headings fully automatic: no hardcoded/dummy numbers anywhere.
Headings and 'See all' links get empty <span> slots that site.js fills from the
live Sheet data (MODELS/TOOLS/OFFERS arrays) at render time. Meta descriptions
lose their numbers entirely (crawlers read them before JS runs, so a number
there can never be automatic)."""
import re, sys

def sub(path, old, new, count=0):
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
    print(f"  ok {path}: {n}x replaced: {old[:60]!r} -> {new[:60]!r}")
    return True

ok = True

# ---- models.html ----
ok &= sub("models.html",
          "The twelve AI models worth knowing right now, with live benchmark scores and prices.",
          "The AI models worth knowing right now, with live benchmark scores and prices.", count=4)
ok &= sub("models.html",
          '<h2>The twelve models worth knowing right now.</h2>',
          '<h2>The <span id="model-hn"></span> models worth knowing right now.</h2>', count=1)

# ---- tools.html ----
ok &= sub("tools.html",
          "Nineteen AI tools to open today, most of them free to start.",
          "AI tools to open today, most of them free to start.", count=4)
ok &= sub("tools.html",
          '<h2>Nineteen tools to open today, most of them free to start.</h2>',
          '<h2><span id="tool-hn"></span> tools to open today, most of them free to start.</h2>', count=1)

# ---- offers.html ----
ok &= sub("offers.html",
          '<h2>Five offers live now, three already closed.</h2>',
          '<h2><span id="offer-live-n"></span> offers live now, <span id="offer-ended-n"></span> already closed.</h2>', count=1)

# ---- index.html (home) ----
ok &= sub("index.html",
          '<h2>The models worth knowing right now.</h2>',
          '<h2>The <span id="model-hn"></span> models worth knowing right now.</h2>', count=1)
ok &= sub("index.html",
          '<h2>Nineteen tools to open today, most of them free to start.</h2>',
          '<h2><span id="tool-hn"></span> tools to open today, most of them free to start.</h2>', count=1)
ok &= sub("index.html",
          '<h2>Five offers live now, three already closed.</h2>',
          '<h2><span id="offer-live-n"></span> offers live now, <span id="offer-ended-n"></span> already closed.</h2>', count=1)
ok &= sub("index.html",
          'See all 12 models →',
          'See all <span id="see-models-n"></span> models →', count=1)
ok &= sub("index.html",
          'See all 19 tools →',
          'See all <span id="see-tools-n"></span> tools →', count=1)
ok &= sub("index.html",
          'See all 8 offers →',
          'See all <span id="see-offers-n"></span> offers →', count=1)

# ---- site.js: fill every heading/count span from the live data arrays ----
JS_ANCHOR = '        if ($("#offer-grid")) { tickOffers(); setInterval(tickOffers, 60000); }'
JS_ADD = JS_ANCHOR + '''

        /* dynamic heading numbers — filled from the live data, never hardcoded.
           Spans are empty in the HTML on purpose (no dummy numbers); the counts
           below always match the Sheet data, so headings can never go stale. */
        (function () {
          function setN(id, n) { var el = $(id); if (el) el.textContent = n; }
          setN("#model-hn", MODELS.length);
          setN("#tool-hn", TOOLS.length);
          var live = OFFERS.filter(function (o) { return o[0]; }).length;
          setN("#offer-live-n", live);
          setN("#offer-ended-n", OFFERS.length - live);
          setN("#see-models-n", MODELS.length);
          setN("#see-tools-n", TOOLS.length);
          setN("#see-offers-n", OFFERS.length);
        })();'''
ok &= sub("site.js", JS_ANCHOR, JS_ADD, count=1)

print("ALL OK" if ok else "SOME REPLACEMENTS FAILED")
sys.exit(0 if ok else 1)
