#!/usr/bin/env python3
"""Host the official logos on the website itself (no Drive) and point the Sheet
Logo columns at them. The Drive files are private (user declined the share
approval), so Drive thumbnail URLs would not render. Site-hosted logos need no
Drive permission at all.

Steps:
1. Copy logo image files from logo-source/ to logos/ (deployed by build.js).
2. Add 'logo-source' to build.js skip list (working files stay out of dist/).
3. Write the Logo column in the Sheet (Tools=H, Models=I, Apps=I) with the
   relative path /logos/<file> for brands missing a Simple Icons logo.
   Brands already covered by Simple Icons keep an empty Logo cell.
"""
import json, os, shutil, subprocess

SHEET = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A"
CLI = "/opt/hatch/bin/hatch_gws_cli"
ROOT = os.path.expanduser("~/workspace/ai-radar")
SRC = os.path.join(ROOT, "logo-source")
DST = os.path.join(ROOT, "logos")

def cli_get(rng):
    out = subprocess.run([CLI, "sheets", "spreadsheets", "values", "get",
                          "--params", json.dumps({"spreadsheetId": SHEET, "range": rng})],
                         capture_output=True, text=True, check=True)
    return json.loads(out.stdout).get("values", [])

def cli_update(rng, values):
    subprocess.run([CLI, "sheets", "spreadsheets", "values", "update",
                    "--params", json.dumps({"spreadsheetId": SHEET, "range": rng,
                                            "valueInputOption": "RAW"}),
                    "--json", json.dumps({"values": values})],
                   capture_output=True, text=True, check=True)

# ---- 1. copy logo image files to logos/ ----
os.makedirs(DST, exist_ok=True)
imgs = [f for f in os.listdir(SRC) if f.lower().endswith((".svg", ".png", ".jpg", ".jpeg"))]
for f in imgs:
    shutil.copy2(os.path.join(SRC, f), os.path.join(DST, f))
print("copied", len(imgs), "logo files to logos/")

# ---- 2. add logo-source to build.js skip list ----
bj = os.path.join(ROOT, "build.js")
s = open(bj, encoding="utf-8").read()
old = 'const skip = new Set(["build.js", "vercel.json", "dist", "extract-data.js", "append-to-sheet.js", "data-extract"]);'
new = 'const skip = new Set(["build.js", "vercel.json", "dist", "extract-data.js", "append-to-sheet.js", "data-extract", "logo-source"]);'
assert old in s, "build.js skip line not found"
s = s.replace(old, new)
open(bj, "w", encoding="utf-8").write(s)
print("build.js skip list updated (logo-source excluded)")

# ---- 3. map brand -> logo file ----
# Tools: key = tool Name. Models: key = model Name. Apps: key = app Name.
LOGO = {
    # Tools (9)
    "Hark Pro": "hark.svg", "Fo by Wajo": "wajo.svg", "Wabi 2.0": "wabi.png",
    "Cue by Manus": "manus.svg", "Z.ai": "zai.svg", "LMArena": "lmarena.png",
    "Ideogram": "ideogram.svg", "HeyGen": "heygen.svg", "Devin": "devin.svg",
    # Models (1)
    "GLM-5.4": "zhipu.png",
    # Apps (28) — agent names overlap with Tools keys, same files
    "Gauth Personal Study Agent": "gauth.svg", "Orpheus": "orpheus.svg",
    "Hydrilla": "hydrilla.svg", "Motionflare": "motionflare.png",
    "AlterContacts": "altercontacts.svg", "AI Context Flow MCP": "aicontextflow.png",
    "Glassmail": "glassmail.png", "Tripmojo": "tripmojo.svg", "Telo": "telo.svg",
    "Wispr Flow Notetaker for iPhone": "wispr.png", "Spellar for Chrome": "spellar.png",
    "Room AI": "roomai.svg", "Tamekoshi": "tamekoshi.svg",
    "Superhuman Go assistant": "superhuman.svg", "Aside Browser": "aside.png",
    "S.Space": "sspace.png", "Boost.space AgentOS": "boostspace.svg",
    "Blue Phone": "bluephone.svg", "Fireflies Fred": "fireflies.svg",
    "Raven app": "raven.png", "SITE123 AI App Builder": "site123.svg",
    "Glasshand": "glasshand.svg", "Wanaka Studio": "wanaka.png", "Pebs": "pebs.png",
}
# sanity: every mapped file exists in logos/
missing = [f for f in set(LOGO.values()) if not os.path.exists(os.path.join(DST, f))]
assert not missing, f"missing logo files: {missing}"
print("all mapped logo files exist in logos/")

def write_logo_column(tab, name_col_range, logo_col, key_name):
    rows = cli_get(name_col_range)
    vals = []
    filled = 0
    for r in rows:
        name = r[0] if r else ""
        f = LOGO.get(name, "")
        if f:
            vals.append(["/logos/" + f])
            filled += 1
        else:
            vals.append([""])
    cli_update(f"{tab}!{logo_col}2:{logo_col}{1 + len(rows)}", vals)
    print(f"{tab}: wrote {len(vals)} Logo cells, {filled} filled")
    return filled

# Tools: names in A2:A24, Logo in H
write_logo_column("Tools", "Tools!A2:A24", "H", "tool")
# Models: names in A2:A16, Logo in I
write_logo_column("Models", "Models!A2:A16", "I", "model")
# Apps: names in A2:A39, Logo in I
write_logo_column("Apps", "Apps!A2:A39", "I", "app")
print("OK — logos hosted on-site, Sheet Logo columns written")
