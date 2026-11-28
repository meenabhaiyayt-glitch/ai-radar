#!/usr/bin/env python3
"""Fix the last stale hardcoded count: the Release log 'Show all 27' button.
Total Log is now 32 (was 27). Make it dynamic from LOG.length so it never
goes stale again."""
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
# HTML: drop the hardcoded number; JS fills it on load
for path in ("index.html", "releases.html"):
    ok &= sub(path, ">Show all 27</button>", ">Show all</button>")
# site.js: set the button text from LOG.length on init, and in the toggle handler
ok &= sub("site.js",
    '        if ($("#log-more")) $("#log-more").addEventListener("click", function () {',
    '        if ($("#log-more")) $("#log-more").textContent = "Show all " + LOG.length;\n        if ($("#log-more")) $("#log-more").addEventListener("click", function () {')
ok &= sub("site.js",
    '          this.textContent = open ? "Show latest 10" : "Show all 27";',
    '          this.textContent = open ? "Show latest 10" : "Show all " + LOG.length;')
# cache bump
ok &= sub("sw.js", "const C='ai-radar-v12';", "const C='ai-radar-v13';")

print("ALL OK" if ok else "SOME REPLACEMENTS FAILED")
sys.exit(0 if ok else 1)
