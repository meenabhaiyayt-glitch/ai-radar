#!/usr/bin/env python3
"""Append AI Radar content (Nov 24 update): Models (Argon + Krypton/Xenon coming soon),
Tools (Hark, Fo, Wabi, Cue), Log (5 launch rows), Offers (10 free offers with category).
Uses hatch_gws_cli sheets values update. Run once."""
import json, subprocess, sys

SID = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A"
CLI = "/opt/hatch/bin/hatch_gws_cli"

UPDATES = [
    ("Models!A14:H16", [
        ["Gemini 4 Argon", "Google",
         "Google's released Gemini 4 tier, GA 13 Oct 2026; 1M output tokens. Price $2/$10 per 1M thru 30 Nov, then $4/$20.",
         "$2 / $10", "50.4|AA Index; 77.9%|DeepSWE v1.1; 91.9%|Vibe Code; 68.9%|Vals Index",
         "Coding, agents", "llm coding", "1"],
        ["Gemini 4 Krypton", "Google",
         "Coming soon - rumored Gemini 4 tier. Not officially announced by Google; no verified benchmarks yet.",
         "", "", "Coming soon", "llm", "1"],
        ["Gemini 4 Xenon", "Google",
         "Coming soon - rumored Gemini 4 tier. Not officially announced by Google; no verified benchmarks yet.",
         "", "", "Coming soon", "llm", "1"],
    ]),
    ("Tools!A21:G24", [
        ["Hark Pro", "hark.com", "Agent", "Freemium",
         "Proactive personal AI assistant by Figure founder Brett Adcock; computer-use model plus Handoff cloud computer books travel, pays bills, handles email.",
         "llm agent", "Hark"],
        ["Fo by Wajo", "wajo.ai", "Agent", "Free",
         "Personal action agent that calls, emails, texts, books and pays with single-use cards, backed by human executive assistants. Fo Mini free, 1,000 tasks a day.",
         "llm agent", "Wajo"],
        ["Wabi 2.0", "wabi.ai", "Agent", "Free",
         "Messenger-style personal agent from Replika founder Eugenia Kuyda; shared threads with family and friends, builds mini-apps inside chats. Free on iOS, Android and Mac.",
         "llm agent", "Wabi"],
        ["Cue by Manus", "cue.im", "Agent", "Free",
         "Standalone personal-agent app from Manus; each agent gets its own email, phone number, wallet and computer. Early access, invite code MEETCUE.",
         "llm agent", "Manus"],
    ]),
    ("Log!A29:F33", [
        ["Oct 19", "Wabi", "Wabi 2.0", "Public launch - multiplayer personal agent, builds mini-apps in shared threads", "agent", "Free"],
        ["Oct 13", "Google", "Gemini 4 Argon", "GA - released Gemini 4 tier, 1M output tokens", "llm", "$2 / $10 per 1M"],
        ["Oct 6", "Hark", "Hark Pro", "Proactive personal assistant plus Handoff cloud computer", "agent", "Free; paid from $20/mo"],
        ["Sep 28", "Wajo", "Fo", "Personal action agent - calls, books, pays; human assistants", "agent", "Free"],
        ["Sep 28", "Manus", "Cue", "Standalone personal-agent app, own email, phone, wallet and computer", "agent", "Free"],
    ]),
    ("Offers!A10:G19", [
        [1, "HeyGen Voice Turbo Free", "Voice · Anyone with a HeyGen API key",
         "#1-ranked text-to-speech model (Artificial Analysis) free via API - $0, no card, no credit balance. Ends 30 Nov 2026; then $4 per 1M characters. Shared capacity, may return 429 when busy.",
         "Create a HeyGen account and API key.\nUse model heygen-voice-1-turbo-free in the TTS API.\nPick a public voice or an instant voice clone.",
         "heygen.com/blog/heygen-voice-turbo"],
        [1, "Muse Glimmer 30B SFT free on Fireworks", "Models · Anyone, no card",
         "Muse Glimmer 30B SFT free on Fireworks (UI + Serverless Training API) through 30 Nov 2026.",
         "Open Fireworks AI.\nPick Muse Glimmer 30B SFT.\nUse it before 30 Nov 2026.",
         "fireworks.ai"],
        [1, "You.com $10 free Web Search API credit", "Search · Anyone",
         "$10 free Web Search API credit (2,000 searches), plus 100 free Web Search API queries a day via MCP with no API key.",
         "Create a You.com account for the $10 API credit.\nOr use the keyless MCP tier for 100 free queries a day.",
         "you.com"],
        [1, "NVIDIA free model prototyping", "Models · Anyone with an NVIDIA developer account",
         "All models on build.nvidia.com free to prototype, up to 40 requests a minute for most models, no per-token billing.",
         "Create an NVIDIA developer account.\nOpen build.nvidia.com and pick a model.\nPrototype free, up to 40 requests a minute.",
         "build.nvidia.com"],
        [1, "Inception 100M free tokens", "Models · Anyone who creates a new API key",
         "Every new Inception API key comes with 100 million free tokens for the Mercury models.",
         "Create an Inception account.\nCreate a new API key to get 100M free tokens.\nUse them on the Mercury models.",
         "inceptionlabs.ai"],
        [1, "Kiro Free plan", "Coding · Anyone, new users",
         "Kiro Free plan ($0/month): 50 credits a month with open-weight models and Claude Sonnet 4.5.",
         "Download Kiro and sign in.\nThe Free plan gives 50 credits a month.",
         "kiro.dev"],
        [1, "Rime $50 free every month", "Voice · Anyone, no card",
         "$50 of free usage every month across every Rime model, no card required.",
         "Create a Rime account.\n$50 free usage applies every month.",
         "rime.ai"],
        [1, "Fish Audio S2.1-Pro Free TTS", "Voice · Fish Audio API users, dev and testing",
         "The S2.1-Pro voice model at $0 for development and testing, under fair-use limits.",
         "Create a Fish Audio API key.\nUse the S2.1-Pro Free model for dev and testing.",
         "fish.audio"],
        [1, "Hetzner Inference API free", "Models · Hetzner customers",
         "Hetzner's OpenAI-compatible Inference API is free of charge while it is in experimental status.",
         "Create a Hetzner account.\nUse the Inference API free while it stays experimental.",
         "hetzner.com"],
        [1, "Nebius AI Builder Program", "Credits · Anyone who joins",
         "Free membership: $25 Token Factory credit, plus partner credits ($25 Tavily, $100 LangSmith, $100 Toloka).",
         "Join the free Nebius AI Builder Program.\nClaim the $25 Token Factory credit and partner credits.",
         "nebius.com"],
    ]),
]

for rng, values in UPDATES:
    params = {"spreadsheetId": SID, "range": rng, "valueInputOption": "RAW"}
    body = {"values": values}
    cmd = [CLI, "sheets", "spreadsheets", "values", "update",
           "--params", json.dumps(params), "--json", json.dumps(body)]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    print("==", rng, "rc=", r.returncode)
    out = (r.stdout or "")[:600]
    err = (r.stderr or "")[:600]
    print(out)
    if err:
        print("STDERR:", err)
    if r.returncode != 0:
        print("FAILED at", rng)
        sys.exit(1)
print("ALL UPDATES DONE")
