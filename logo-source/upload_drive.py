#!/usr/bin/env python3
"""Upload all AI Radar logo files to the 'AI Radar Logos' Drive folder,
share each publicly (anyone, reader), and save a manifest JSON with
{slug: {file_id, thumbnail_url}}.
Skips heygen.svg (already uploaded). Run in background; takes ~10-20 min."""
import json, subprocess, time, os

FOLDER = "1W69dsCtouQkttQaVLFbB7Cdg_5DBlxMe"
SRC = "/home/hatch/workspace/ai-radar/logo-source"
CLI = "/opt/hatch/bin/hatch_gws_cli"
MANIFEST = "/home/hatch/workspace/ai-radar/logo-source/drive_manifest.json"

FILES = [
    ("hark.svg", "image/svg+xml"),
    ("wajo.svg", "image/svg+xml"),
    ("wabi.png", "image/png"),
    ("manus.svg", "image/svg+xml"),
    ("zai.svg", "image/svg+xml"),
    ("lmarena.png", "image/png"),
    ("ideogram.svg", "image/svg+xml"),
    ("devin.svg", "image/svg+xml"),
    ("zhipu.png", "image/png"),
    ("gauth.svg", "image/svg+xml"),
    ("orpheus.svg", "image/svg+xml"),
    ("hydrilla.svg", "image/svg+xml"),
    ("motionflare.png", "image/png"),
    ("altercontacts.svg", "image/svg+xml"),
    ("aicontextflow.png", "image/png"),
    ("glassmail.png", "image/png"),
    ("tripmojo.svg", "image/svg+xml"),
    ("telo.svg", "image/svg+xml"),
    ("wispr.png", "image/png"),
    ("spellar.png", "image/png"),
    ("roomai.svg", "image/svg+xml"),
    ("tamekoshi.svg", "image/svg+xml"),
    ("superhuman.svg", "image/svg+xml"),
    ("aside.png", "image/png"),
    ("sspace.png", "image/png"),
    ("boostspace.svg", "image/svg+xml"),
    ("bluephone.svg", "image/svg+xml"),
    ("fireflies.svg", "image/svg+xml"),
    ("raven.png", "image/png"),
    ("site123.svg", "image/svg+xml"),
    ("glasshand.svg", "image/svg+xml"),
    ("wanaka.png", "image/png"),
    ("pebs.png", "image/png"),
]

def run(args):
    out = subprocess.run([CLI] + args, capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise RuntimeError(f"CLI failed: {' '.join(args)}\n{out.stdout}\n{out.stderr}")
    return json.loads(out.stdout)

# resume from existing manifest (heygen already done)
manifest = {}
if os.path.exists(MANIFEST):
    manifest = json.load(open(MANIFEST))
if "heygen" not in manifest:
    manifest["heygen"] = {
        "file_id": "1CpuRw8DPKkQ4Oh6XblD_YziKGg0mpKPn",
        "thumbnail_url": "https://drive.google.com/thumbnail?id=1CpuRw8DPKkQ4Oh6XblD_YziKGg0mpKPn&sz=w200",
        "source": "Wikimedia Commons File:HeyGen logo.svg",
    }

for fname, mime in FILES:
    slug = fname.rsplit(".", 1)[0]
    if slug in manifest:
        print(f"skip {slug} (already in manifest)", flush=True)
        continue
    path = os.path.join(SRC, fname)
    # upload
    res = run(["drive", "files", "create",
               "--json", json.dumps({"name": fname, "mimeType": mime, "parents": [FOLDER]}),
               "--upload", path])
    fid = res["id"]
    # share publicly
    run(["drive", "permissions", "create",
         "--params", json.dumps({"fileId": fid}),
         "--json", json.dumps({"type": "anyone", "role": "reader"})])
    manifest[slug] = {
        "file_id": fid,
        "thumbnail_url": f"https://drive.google.com/thumbnail?id={fid}&sz=w200",
    }
    with open(MANIFEST, "w") as f:
        json.dump(manifest, f, indent=2)
    print(f"done {slug}: {fid}", flush=True)
    time.sleep(1)

print(f"ALL DONE: {len(manifest)} logos in manifest")
