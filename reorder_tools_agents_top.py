#!/usr/bin/env python3
"""Move the 4 agent tools (Hark Pro, Fo by Wajo, Wabi 2.0, Cue by Manus) to the
top of the AI Radar Tools tab so they show on the home-page preview (first 6)
and at the top of the Tools page. Sheet-only reorder, no code change."""
import json, subprocess, sys

SHEET = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A"
CLI = "/opt/hatch/bin/hatch_gws_cli"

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

rows = cli_get("Tools!A2:G24")
print("read", len(rows), "tool rows")
agents = [r for r in rows if len(r) > 2 and r[2] == "Agent"]
others = [r for r in rows if not (len(r) > 2 and r[2] == "Agent")]
print("agents:", [r[0] for r in agents])
print("others:", len(others))
new = agents + others
assert len(new) == len(rows) == 23, "row count mismatch"
cli_update("Tools!A2:G24", new)
# verify
after = cli_get("Tools!A2:G24")
print("new top 6:", [r[0] for r in after[:6]])
print("new last 2:", [r[0] for r in after[-2:]])
assert [r[0] for r in after[:4]] == ["Hark Pro", "Fo by Wajo", "Wabi 2.0", "Cue by Manus"], "agents not on top"
print("OK — agents moved to top, all 23 rows preserved")
