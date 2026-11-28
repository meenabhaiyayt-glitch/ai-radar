#!/usr/bin/env python3
"""Search Wikimedia Commons for official brand logo files.
For each brand, tries a few queries and prints candidate File: titles + URLs."""
import json, sys, urllib.parse, urllib.request

BRANDS = [
    ("hark", ["Hark logo", "Hark AI logo"]),
    ("wajo", ["Wajo logo", "Fo by Wajo logo"]),
    ("wabi", ["Wabi logo", "Wabi AI logo"]),
    ("manus", ["Manus logo", "Manus AI logo", "Cue Manus logo"]),
    ("zhipu", ["Zhipu logo", "Zhipu AI logo", "Z.ai logo"]),
    ("lmarena", ["LMArena logo", "LM Arena logo", "LMSYS logo"]),
    ("ideogram", ["Ideogram logo", "Ideogram AI logo"]),
    ("heygen", ["HeyGen logo"]),
    ("devin", ["Devin logo", "Devin AI logo", "Cognition Devin logo"]),
    ("gauth", ["Gauth logo", "Gauth AI logo"]),
    ("superhuman", ["Superhuman logo"]),
    ("fireflies", ["Fireflies logo", "Fireflies.ai logo"]),
    ("site123", ["SITE123 logo"]),
    ("boostspace", ["Boost.space logo", "Boostspace logo"]),
    ("wispr", ["Wispr Flow logo", "Wispr logo"]),
    ("spellar", ["Spellar logo"]),
    ("roomai", ["Room AI logo"]),
    ("orpheus", ["Orpheus logo"]),
    ("hydrilla", ["Hydrilla logo"]),
    ("motionflare", ["Motionflare logo"]),
    ("altercontacts", ["AlterContacts logo"]),
    ("glassmail", ["Glassmail logo"]),
    ("tripmojo", ["Tripmojo logo"]),
    ("aside", ["Aside logo", "Aside Browser logo"]),
    ("sspace", ["S.Space logo"]),
    ("bluephone", ["Blue Phone logo"]),
    ("raven", ["Raven app logo", "Raven Dipole logo"]),
    ("glasshand", ["Glasshand logo"]),
    ("wanaka", ["Wanaka Studio logo"]),
    ("pebs", ["Pebs logo"]),
    ("telo", ["Telo logo"]),
    ("tamekoshi", ["Tamekoshi logo"]),
    ("aicontextflow", ["AI Context Flow logo"]),
]

def commons_search(query, limit=5):
    params = {
        "action": "query", "format": "json", "list": "search",
        "srsearch": query, "srnamespace": "6", "srlimit": str(limit),
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "AI-Radar-logo-finder/1.0 (contact: meenaistd@gmail.com)"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.load(r)
    out = []
    for hit in data.get("query", {}).get("search", []):
        title = hit["title"]
        out.append(title)
    return out

for slug, queries in BRANDS:
    found = []
    seen = set()
    for q in queries:
        try:
            for t in commons_search(q, limit=4):
                if t not in seen:
                    seen.add(t)
                    found.append(t)
        except Exception as e:
            found.append(f"ERROR {q}: {e}")
        if found:
            break
    print(f"== {slug} ==")
    if not found:
        print("  (no results)")
    for t in found[:5]:
        print("  ", t)
