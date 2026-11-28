#!/usr/bin/env python3
"""Download Commons files by exact File: title via the API (imageinfo -> url).
Usage: python3 commons_dl.py "File:MANUS logo.svg" manus.svg ... (pairs)"""
import json, sys, urllib.parse, urllib.request, os

def file_url(title):
    params = {
        "action": "query", "format": "json", "titles": title,
        "prop": "imageinfo", "iiprop": "url|size|mime",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "AI-Radar-logo-finder/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.load(r)
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        if "imageinfo" in p:
            ii = p["imageinfo"][0]
            return ii.get("url"), ii.get("width"), ii.get("height"), ii.get("mime")
    return None, None, None, None

def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "AI-Radar-logo-finder/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as f:
        f.write(r.read())

args = sys.argv[1:]
for i in range(0, len(args), 2):
    title, dest = args[i], args[i+1]
    url, w, h, mime = file_url(title)
    if not url:
        print(f"NOT FOUND: {title}")
        continue
    download(url, dest)
    print(f"{dest}: {url} | {w}x{h} | {mime} | {os.path.getsize(dest)} bytes")
