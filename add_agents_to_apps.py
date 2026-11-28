#!/usr/bin/env python3
"""Add the 4 agent tools to the TOP of the AI Radar Apps (New) tab so they show
in the New Apps section under the Assistant category (personal AI agents).
Sheet-only for the data; the date rendering code change (data-loader/site.js)
lets the Day hold a real month (Oct/Sep) instead of assuming Nov.
Existing Nov rows keep their numeric Day (code prepends 'Nov ' for plain numbers)."""
import json, subprocess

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

# Name | Company | Day | Note | Category | Description | Pricing | URL
AGENTS = [
    ["Hark Pro", "Hark", "Oct 6", "", "Assistant",
     "Proactive personal AI assistant by Figure founder Brett Adcock; computer-use model plus Handoff cloud computer books travel, pays bills, handles email.",
     "Freemium", "https://hark.com"],
    ["Fo by Wajo", "Wajo", "Sep 28", "", "Assistant",
     "Personal action agent that calls, emails, texts, books and pays with single-use cards, backed by human executive assistants. Fo Mini free, 1,000 tasks a day.",
     "Free", "https://wajo.ai"],
    ["Wabi 2.0", "Wabi", "Oct 19", "", "Assistant",
     "Messenger-style personal agent from Replika founder Eugenia Kuyda; shared threads with family and friends, builds mini-apps inside chats. Free on iOS, Android and Mac.",
     "Free", "https://wabi.ai"],
    ["Cue by Manus", "Manus", "Sep 28", "", "Assistant",
     "Standalone personal-agent app from Manus; each agent gets its own email, phone number, wallet and computer. Early access, invite code MEETCUE.",
     "Free", "https://cue.im"],
]

rows = cli_get("Apps!A2:H35")
print("existing apps:", len(rows))
names = [r[0] for r in rows]
assert "Hark Pro" not in names, "agents already in Apps tab"
new = AGENTS + rows
print("new total:", len(new))
cli_update("Apps!A2:H39", new)
after = cli_get("Apps!A2:H39")
print("top 6 now:", [r[0] for r in after[:6]])
print("total after:", len(after))
assert [r[0] for r in after[:4]] == ["Hark Pro", "Fo by Wajo", "Wabi 2.0", "Cue by Manus"]
assert len(after) == 38
print("OK — 4 agents added to top of Apps tab, all 34 existing apps preserved")
