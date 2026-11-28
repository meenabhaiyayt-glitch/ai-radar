/* AI Radar shared data: models, tools, apps, offers, prompts, release log and benchmarks.
   Single source of truth — every page loads this file, no data is duplicated across pages. */

var CO = {
          Anthropic: ["AN", "#d97757", "#8b5cf6"], OpenAI: ["OA", "#10b981", "#22d3ee"], Google: ["G", "#3b82f6", "#22d3ee"], Moonshot: ["MS", "#6366f1", "#e879f9"],
          Alibaba: ["AL", "#f97316", "#e879f9"], DeepSeek: ["DS", "#2563eb", "#8b5cf6"], xAI: ["xA", "#64748b", "#8b5cf6"], Zhipu: ["Z", "#0ea5e9", "#8b5cf6"],
          Microsoft: ["MS", "#0ea5e9", "#22c55e"], Meta: ["M", "#3b82f6", "#e879f9"], Perplexity: ["P", "#14b8a6", "#22d3ee"], LMArena: ["LM", "#8b5cf6", "#e879f9"],
          Ideogram: ["ID", "#e879f9", "#f97316"], Canva: ["C", "#06b6d4", "#8b5cf6"], Adobe: ["AE", "#ef4444", "#e879f9"], HeyGen: ["HG", "#8b5cf6", "#22d3ee"],
          Cognition: ["CG", "#64748b", "#22d3ee"], "Hugging Face": ["HF", "#f59e0b", "#e879f9"], Kimi: ["K", "#6366f1", "#e879f9"],
          ChatGPT: ["CG", "#10b981", "#22d3ee"], Gemini: ["G", "#3b82f6", "#22d3ee"], Claude: ["CL", "#d97757", "#8b5cf6"],
          "Google AI Studio": ["GA", "#3b82f6", "#22d3ee"], NotebookLM: ["NL", "#3b82f6", "#22d3ee"],
          "Microsoft Copilot": ["MC", "#0ea5e9", "#22c55e"], "Meta AI": ["MA", "#3b82f6", "#e879f9"],
          "Qwen Chat": ["QC", "#f97316", "#e879f9"], "Z.ai": ["Z", "#0ea5e9", "#8b5cf6"],
          "Adobe Express": ["AE", "#ef4444", "#e879f9"], Devin: ["DV", "#64748b", "#22d3ee"],
          Zoom: ["Z", "#2d8cff", "#8b5cf6"], Yandex: ["Y", "#fc3f1d", "#8b5cf6"], "n8n Labs": ["n8", "#ea4b71", "#8b5cf6"]
        };

var tick = ["GPT-6.2 Sol is now ChatGPT's default model", "Gemini 4 Neon launched Nov 18", "GLM-5.4 released Nov 23", "Claude Fable 5.2 leads the Intelligence Index", "Meta Muse launches in UK", "Gemini can now make calls and pay bills", "Nod: free open-source personal agent"];

var LOG = [
          ["Nov 24", "OpenAI", "GPT-6.2 Sol", "Becomes ChatGPT's default model", "llm", ""],
          ["Nov 23", "Zhipu AI", "GLM-5.4", "LLM with vision", "llm · vision", ""],
          ["Nov 23", "Edge0", "Edge0-145B", "Open on-device model, runs on 12 GB VRAM", "open", ""],
          ["Nov 22", "OpenAI", "GPT-Live-1.1 API", "Realtime voice", "voice", "idle $0.02/min"],
          ["Nov 20", "Thinking Machines", "Inkling 2 Mini", "", "llm", ""],
          ["Nov 19", "Google", "Genie 4", "World model", "world model", ""],
          ["Nov 19", "Ideogram", "Ideogram 4.6", "", "image", ""],
          ["Nov 18", "Google", "Gemini 4 Neon", "1M context", "frontier", "$3 / $15 per 1M"],
          ["Nov 17", "OpenAI", "GPT-6.2 Astra", "1.05M context", "frontier", "$8 / $40 per 1M"],
          ["Nov 17", "OpenAI", "GPT-6.2 Sol", "", "llm", "$2 / $10 per 1M"],
          ["Nov 17", "Microsoft", "MAI Code 2 & MAI Code 2 Flash", "", "coding", ""],
          ["Nov 17", "HeyGen", "Avatar 6", "", "video", ""],
          ["Nov 16", "Alibaba", "Qwen 4 Max", "1M context, image + video input", "llm", ""],
          ["Nov 16", "Tencent", "Hy4 Flash", "", "llm", ""],
          ["Nov 13", "Ant Group", "Ling 3.2 Flash", "", "llm", ""],
          ["Nov 12", "Google", "Gemini 4 Hydrogen", "", "llm", "$1.50 / $7.50 per 1M"],
          ["Nov 12", "ByteDance", "Seedance 2.5 Flash", "", "video", ""],
          ["Nov 10", "Google", "Gemini 4 Carbon", "", "frontier", "$2 / $10 per 1M"],
          ["Nov 9", "Anthropic", "Claude Fable 5.2", "", "frontier", "$8 / $40 per 1M"],
          ["Nov 9", "Meta", "Muse Ember", "", "llm", ""],
          ["Nov 9", "ByteDance", "Seedream 5.5", "", "image", ""],
          ["Nov 5", "Google", "Gemini Omni 1.2 Flash", "Video up to 15s", "video", "$0.07/sec 720p"],
          ["Nov 5", "OpenAI", "GPT-6 Cyber", "Security model, trusted access", "security", ""],
          ["Nov 4", "OpenAI", "GPT Image 2.6", "SVG + animated GIF output", "image", ""],
          ["Nov 4", "Tencent", "Hy4", "Vision, computer use", "vision", ""],
          ["Nov 4", "Cognition", "SWE-2 Flash", "Free in Devin until Dec 4", "coding", "free"],
          ["Nov 4", "Ricursive", "Ripple-65B Preview", "Open, Apache 2.0", "open", ""]
        ];

var NEWD = { "Nov 24": 1, "Nov 23": 1, "Nov 22": 1 };

var MODELS = [
          ["Claude Fable 5.2", "Anthropic", "Top of the Intelligence Index, and #1 on the WebDev and Agents boards.", "$8 / $40", [["64.6", "AA Index"], ["1823", "WebDev #1"], ["#1", "Agents"]], "Reasoning, coding, agents", "llm coding"],
          ["GPT-6.2 Astra", "OpenAI", "OpenAI's frontier model for long, multistep professional work.", "$8 / $40", [["62.1", "AA Index"], ["95.8%", "ARC-AGI-2"]], "Pro multistep work", "llm"],
          ["Gemini 4 Neon", "Google", "Frontier-level scores at well under half the top price.", "$3 / $15", [["61.4", "AA Index"], ["70.87%", "Vals"]], "Best-value frontier", "llm"],
          ["Gemini 4 Carbon", "Google", "The human voters' favourite, on text and on coding.", "$2 / $10", [["1539", "LMArena Text #1"], ["1567", "Arena coding #1"], ["60.0", "AA Index"]], "Everyday chat", "llm coding"],
          ["Claude Opus 5.5", "Anthropic", "A near tie with Fable 5.2 on web development.", "", [["59.1", "AA Index"], ["1818", "WebDev"]], "Coding, web apps", "llm coding"],
          ["GPT-6.2 Sol", "OpenAI", "ChatGPT's default model since Nov 24.", "$2 / $10", [["57.3", "AA Index"]], "Everyday chat, value API", "llm", 1],
          ["Gemini 4 Hydrogen", "Google", "Google's fast, cheap tier.", "$1.50 / $7.50", [["53.9", "AA Index"]], "Fast & cheap", "llm"],
          ["Kimi K3.1 Pro", "Moonshot", "The #1 open-weights model.", "", [["46.5", "AA Index"], ["#1", "Open-weights"]], "Run locally", "llm open"],
          ["Qwen 4 Max", "Alibaba", "1M context with image and video input.", "", [["42.9", "AA Index"], ["63.20%", "Vals"]], "Long multimodal input", "llm"],
          ["DeepSeek V4.1 Flash", "DeepSeek", "Open weights with a strong Vals score for its size.", "", [["32.6", "AA Index"], ["61.26%", "Vals"]], "Run locally", "llm open"],
          ["Grok 4.7", "xAI", "xAI's current model.", "", [["35.5", "AA Index"]], "General chat", "llm"],
          ["GLM-5.4", "Zhipu", "Zhipu's newest, released Nov 23; GLM-5.3 scored 31.7.", "", [["31.7", "AA (GLM-5.3)"]], "Open vision LLM", "llm open", 1]
        ];

var TOOLS = [
          ["ChatGPT", "chatgpt.com", "Chat", "Freemium", "OpenAI's assistant, now on GPT-6.2 Sol.", "llm", "OpenAI"],
          ["Gemini", "gemini.google.com", "Chat", "Freemium", "Google's assistant across Search, Gmail and Docs.", "llm", "Google"],
          ["Claude", "claude.ai", "Chat", "Freemium", "Anthropic's assistant, strong at writing and code.", "llm coding", "Anthropic"],
          ["Perplexity", "perplexity.ai", "Search", "Freemium", "AI search with citations.", "llm", "Perplexity"],
          ["Google AI Studio", "aistudio.google.com", "Developer", "Free", "Test Gemini models.", "llm coding", "Google"],
          ["NotebookLM", "notebooklm.google.com", "Research", "Free", "Turn notes and PDFs into audio summaries.", "llm", "Google"],
          ["Microsoft Copilot", "copilot.microsoft.com", "Chat", "Free", "Microsoft's free assistant.", "llm", "Microsoft"],
          ["Meta AI", "meta.ai", "Chat", "Free", "Meta's free assistant.", "llm", "Meta"],
          ["DeepSeek", "chat.deepseek.com", "Chat", "Free", "Free chat on DeepSeek's open models.", "llm open", "DeepSeek"],
          ["Kimi", "kimi.com", "Chat", "Free", "Free chat on Moonshot's Kimi models.", "llm open", "Kimi"],
          ["Qwen Chat", "chat.qwen.ai", "Chat", "Free", "Free chat on Alibaba's Qwen models.", "llm open", "Alibaba"],
          ["Z.ai", "z.ai", "Chat", "Free", "Free chat on Zhipu's GLM models.", "llm open", "Zhipu"],
          ["LMArena", "lmarena.ai", "Benchmarks", "Free", "Compare top models side by side.", "llm", "LMArena"],
          ["Ideogram", "ideogram.ai", "Image", "Freemium", "Image generation, good with text in images.", "image", "Ideogram"],
          ["Canva", "canva.com", "Design", "Freemium", "Design with built-in AI tools.", "image", "Canva"],
          ["Adobe Express", "adobe.com/express", "Design", "Freemium", "Quick designs and AI edits from Adobe.", "image", "Adobe"],
          ["HeyGen", "heygen.com", "Video", "Freemium", "Video avatars.", "video", "HeyGen"],
          ["Devin", "devin.ai", "Coding agent", "Paid", "Autonomous coding agent.", "coding", "Cognition"],
          ["Hugging Face", "huggingface.co", "Open models", "Free", "Download and run open models.", "open", "Hugging Face"]
        ];

var SWAPS = [
  {
    "paid": "Claude Code",
    "price": "$17/mo · $204/yr",
    "plan": "Claude Pro, billed yearly",
    "checked": "28 Oct 2026",
    "shortAnswer": "Claude Code isn't on Claude's Free plan. It comes with the paid Pro, Max, Team and Enterprise plans, or you can pay for API usage through a Claude Console account. If you want a coding agent that reads your repo, edits files and runs commands for $0:\n\n• Open source, free to install: OpenCode, Cline, goose, Aider, Qwen Code and OpenAI's Codex CLI.\n• Free models with no account: OpenCode ships a set of free models (free for a limited time, per OpenCode).\n• Free hosted plan, not open source: Google's Antigravity CLI, through Antigravity's $0 Individual plan.\n\nThe software is free. You either run a local model (for example with Ollama), use a free model or plan, or pay an AI provider for your own API key.",
    "logo": "",
    "alts": [
      {
        "name": "OpenCode",
        "tagline": "The open source coding agent.",
        "description": "OpenCode calls itself \"The open source AI coding agent.\" Its FAQ says \"OpenCode is 100% free to use. It also comes with a set of free models. There might be additional costs if you connect any other provider.\"",
        "bestFor": "No account, free models built in",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "Terminal, desktop app, IDE extension",
        "freeLimit": "Built-in free models, no account needed (free for a limited time); or local models",
        "stars": "222610",
        "lastRelease": "v1.19.5 · 2026-10-28 (GitHub)",
        "repo": "https://github.com/anomalyco/opencode",
        "install": "curl -fsSL https://opencode.ai/v2/install | bash",
        "skipIf": "you need free models you can count on; OpenCode says they're free for a limited time.",
        "category": "Coding",
        "logo": "logos/gh-anomalyco.webp",
        "site": "https://opencode.ai/"
      },
      {
        "name": "Cline",
        "tagline": "Autonomous coding agent as an SDK, IDE extension, or CLI assistant.",
        "description": "Cline is \"The open agent,\" with a VS Code extension, a CLI (installed with npm i -g cline) and a desktop app. Its pricing page says \"Cline is free for individual developers. Pay only for AI inference on a usage basis - no subscriptions.\"",
        "bestFor": "Stay in VS Code",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "VS Code extension, CLI, desktop app",
        "freeLimit": "Local Ollama or LM Studio; or your own API key",
        "stars": "70976",
        "lastRelease": "v4.1.26 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/cline/cline",
        "install": "npm i -g cline",
        "skipIf": "you need the JetBrains extension; the pricing page lists it under Enterprise.",
        "category": "Coding",
        "logo": "logos/gh-cline.webp",
        "site": "https://cline.bot/pricing"
      },
      {
        "name": "goose",
        "tagline": "an open source, extensible AI agent that goes beyond code suggestions - install, execute, edit, and test with any LLM",
        "description": "goose is \"Your native open source AI agent,\" with a desktop app, CLI and API. Its site says it's \"a general-purpose AI agent that runs on your machine. Not just for code.\"",
        "bestFor": "Desktop app on Mac, Windows and Linux",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "Desktop app and CLI for macOS, Linux and Windows",
        "freeLimit": "Ollama (local); or your own API key",
        "stars": "55854",
        "lastRelease": "v1.56.0 · 2026-10-23 (GitHub)",
        "repo": "https://github.com/aaif-goose/goose",
        "install": "curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash",
        "skipIf": "you want a coding-only tool; goose is a general-purpose agent.",
        "category": "Coding",
        "logo": "logos/gh-aaif-goose.webp",
        "site": "https://goose-docs.ai/"
      },
      {
        "name": "Aider",
        "tagline": "aider is AI pair programming in your terminal",
        "description": "Aider is \"AI pair programming in your terminal.\" Its site says it \"can connect to almost any LLM, including local models,\" and it \"automatically commits changes with sensible commit messages.\"",
        "bestFor": "",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "Terminal",
        "freeLimit": "Local Ollama models; or your own API key",
        "stars": "49792",
        "lastRelease": "v0.86.0 · 2025-08-09 (GitHub)",
        "repo": "https://github.com/Aider-AI/aider",
        "install": "python -m pip install aider-install\naider-install",
        "skipIf": "you want frequent updates; its last GitHub release was 2025-08-09.",
        "category": "Coding",
        "logo": "logos/gh-aider-ai.webp",
        "site": "https://aider.chat/"
      },
      {
        "name": "Qwen Code",
        "tagline": "",
        "description": "Qwen Code is \"An open-source AI coding agent that lives in your terminal,\" with IDE plugins, a desktop app and a web UI too. Its README says it works with \"Any third-party provider or local model (Ollama / vLLM).\"",
        "bestFor": "",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "Terminal, IDE plugins, desktop app, web UI",
        "freeLimit": "Local models (Ollama / vLLM); its free Qwen OAuth tier ended on 2026-04-15",
        "stars": "",
        "lastRelease": "v0.26.2 · 2026-10-27 (GitHub, CLI)",
        "repo": "https://github.com/QwenLM/qwen-code",
        "install": "",
        "skipIf": "you wanted the free Qwen OAuth tier; it ended on 2026-04-15.",
        "category": "Coding",
        "logo": "logos/gh-qwenlm.webp",
        "site": "https://github.com/QwenLM/qwen-code"
      },
      {
        "name": "OpenAI Codex CLI",
        "tagline": "Lightweight coding agent that runs in your terminal",
        "description": "Codex CLI is \"a coding agent from OpenAI that runs locally on your computer.\" The code is open source (Apache-2.0), but you need a model:",
        "bestFor": "",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "Terminal on macOS, Linux and Windows",
        "freeLimit": "Local models with --oss (Ollama or LM Studio)",
        "stars": "131393",
        "lastRelease": "rust-v0.165.0 · 2026-10-27 (GitHub)",
        "repo": "https://github.com/openai/codex",
        "install": "npm install -g @openai/codex",
        "skipIf": "you don't want a ChatGPT account, an API key or a local model; it needs one.",
        "category": "Coding",
        "logo": "logos/gh-openai.webp",
        "site": "https://github.com/openai/codex"
      },
      {
        "name": "Antigravity CLI",
        "tagline": "",
        "description": "Antigravity CLI is Google's \"terminal-first surface to work with Antigravity agents.\" Google's pricing page lists an Individual plan at $0 a month, \"without a subscription plan,\" with \"Access to a variety of agent models\" and \"Basic weekly rate limits.\" Antigravity is available on macOS, Windows and Linux. The Google pages we checked don't state a license for it.",
        "bestFor": "",
        "cost": "$0 Individual plan; license not stated",
        "license": "",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Free plan with \"Basic weekly rate limits\"",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need open source; Google doesn't state a license for it.",
        "category": "Coding",
        "logo": "",
        "site": "https://antigravity.google/pricing"
      }
    ]
  },
  {
    "paid": "Cursor",
    "price": "$8/mo · $96/yr",
    "plan": "Plus (X Subscription bundle)",
    "checked": "28 Oct 2026",
    "shortAnswer": "Cursor (the AI code editor) has a $0 Free plan, but its agent and chat use are limited, and Claude, GPT and Gemini aren't available on it. If you want free AI coding help without those limits:\n\n• Open-source coding agents: Cline, Kilo Code and OpenCode. Kilo Code and OpenCode also offer free models; Cline needs your own key or a local model.\n• Free editors: Zed (open source, free with your own keys) and VS Code with GitHub Copilot Free (2,000 completions a month).\n• Hosted AI editor with a free plan: Devin Desktop, formerly Windsurf.\n• Terminal: Aider, open source, but updated less often.\n\nThe open-source tools are free software. The AI model is free only if you use a free model or run one on your own computer. Otherwise you pay your model provider.",
    "logo": "logos/fav-cursor.com.webp",
    "alts": [
      {
        "name": "Cline",
        "tagline": "Autonomous coding agent as an SDK, IDE extension, or CLI assistant.",
        "description": "Cline's pricing page says \"Cline is free for individual developers. Pay only for AI inference on a usage basis - no subscriptions.\" You can bring your own API keys or use the Cline provider.",
        "bestFor": "Open-source agent inside VS Code",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "VS Code extension, CLI, desktop app; JetBrains is listed under Enterprise",
        "freeLimit": "Free for individual developers; you pay for AI use or bring your own key",
        "stars": "70976",
        "lastRelease": "v4.1.26 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/cline/cline",
        "install": "npm i -g cline",
        "skipIf": "you want free AI with nothing to set up; you pay for inference or bring a key or local model.",
        "category": "Coding agent: editor extension, CLI, desktop app",
        "logo": "logos/gh-cline.webp",
        "site": "https://cline.bot/pricing"
      },
      {
        "name": "Kilo Code",
        "tagline": "Kilo is the all-in-one agentic engineering platform. Build, ship, and iterate faster with the most popular open source coding agent.",
        "description": "Kilo Code's pricing page lists a Free plan for individuals: open-source VS Code, JetBrains and CLI extensions, with AI usage billed separately. For $0 AI, it offers \"Auto Free\", which \"routes to free models through Kilo Gateway where available\", plus your own provider keys or local models with Ollama or LM Studio.",
        "bestFor": "",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "VS Code, JetBrains, CLI; desktop app for macOS, Windows, Linux",
        "freeLimit": "Free plan; \"Auto Free\" routes to free models, or bring your own key or a local model",
        "stars": "27775",
        "lastRelease": "v7.8.18 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/Kilo-Org/kilocode",
        "install": "npm install -g @kilocode/cli",
        "skipIf": "your free AI has to avoid a vendor gateway; Auto Free routes through Kilo Gateway, so use your own key or a local model.",
        "category": "Coding agent: editor extension, CLI, desktop app",
        "logo": "logos/gh-kilo-org.webp",
        "site": "https://kilo.ai/pricing"
      },
      {
        "name": "OpenCode",
        "tagline": "The open source coding agent.",
        "description": "OpenCode's FAQ says \"OpenCode is 100% free to use. It also comes with a set of free models\", which \"you can use without creating an account.\" Other providers may cost extra.",
        "bestFor": "Free models with no account",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "\"100% free to use\", with a set of free models you can use without an account",
        "stars": "222610",
        "lastRelease": "v1.19.5 · 2026-10-28 (GitHub)",
        "repo": "https://github.com/anomalyco/opencode",
        "install": "curl -fsSL https://opencode.ai/v2/install | bash",
        "skipIf": "you don't want your data stored; OpenCode says it stores data when you use its free models.",
        "category": "Coding agent: terminal, desktop app, IDE extension",
        "logo": "logos/gh-anomalyco.webp",
        "site": "https://opencode.ai/"
      },
      {
        "name": "Zed",
        "tagline": "Code at the speed of thought – Zed is a high-performance, multiplayer code editor from the creators of Atom and Tree-sitter.",
        "description": "Zed's Personal plan is \"$0 forever\" with \"Unlimited use with your API keys or external agents like Claude Agent, Codex CLI, and more.\" Zed-hosted models and unlimited edit predictions need Pro ($10 a month, with a 14-day free trial and no card needed).",
        "bestFor": "Free editor with your own API keys",
        "cost": "Free, open source (GPL-3.0-or-later, with Apache-2.0 parts)",
        "license": "GPL-3.0-or-later, with Apache-2.0 parts",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Personal: $0 forever, unlimited use with your own API keys or external agents",
        "stars": "92337",
        "lastRelease": "v1.25.3 · 2026-10-23 (GitHub)",
        "repo": "https://github.com/zed-industries/zed",
        "install": "",
        "skipIf": "you want hosted AI included; on Personal you bring your own keys or agents.",
        "category": "Code editor",
        "logo": "",
        "site": "https://zed.dev/pricing"
      },
      {
        "name": "VS Code + Copilot Free",
        "tagline": "",
        "description": "VS Code's setup docs say that if you don't have a Copilot subscription, \"you'll be signed up for the Copilot Free plan.\" Per GitHub's plan docs, Copilot Free has:",
        "bestFor": "",
        "cost": "Editor source is MIT (Code - OSS); Copilot is a hosted service",
        "license": "Code - OSS",
        "runsOn": "Not stated on the plans page",
        "freeLimit": "Copilot Free: 2,000 completions a month, limited chat and agent use",
        "stars": "",
        "lastRelease": "",
        "repo": "https://docs.github.com/en/copilot/get-started/plans",
        "install": "",
        "skipIf": "you need more than 2,000 completions a month or want to pick the model.",
        "category": "Code editor + hosted AI",
        "logo": "",
        "site": "https://docs.github.com/en/copilot/get-started/plans"
      },
      {
        "name": "Devin Desktop (formerly Windsurf)",
        "tagline": "",
        "description": "Cognition renamed Windsurf to Devin Desktop; windsurf.com now shows Devin Desktop. Its Free plan is $0 with:",
        "bestFor": "",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Free: \"Light quota to code with agents\", limited models, unlimited Tab completions and inline edits",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you want open source; it's a hosted product with a light free agent quota.",
        "category": "AI code editor (hosted AI)",
        "logo": "",
        "site": "https://windsurf.com/pricing"
      },
      {
        "name": "Aider",
        "tagline": "aider is AI pair programming in your terminal",
        "description": "Aider is an open-source AI pair programmer for your terminal. It \"can connect to almost any LLM, including local models\", maps your codebase and commits each change to Git with a message.",
        "bestFor": "",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "Terminal (installs with pip)",
        "freeLimit": "Free software; you pay your model provider or run a local model",
        "stars": "49792",
        "lastRelease": "v0.86.0 · 2025-08-09 (GitHub)",
        "repo": "https://github.com/Aider-AI/aider",
        "install": "python -m pip install aider-install\naider-install",
        "skipIf": "you want a tool that's updated often; its last release was 2025-08-09.",
        "category": "Terminal pair programmer",
        "logo": "logos/gh-aider-ai.webp",
        "site": "https://aider.chat/"
      }
    ]
  },
  {
    "paid": "ElevenLabs",
    "price": "$6/mo · $72/yr",
    "plan": "Starter (commercial use)",
    "checked": "23 Oct 2026",
    "shortAnswer": "If you want free text to speech or voice cloning, you have two routes. You can run an open-source model on your own computer (free software, but a decent machine helps), or use a hosted tool's free tier (no install, but with limits and often no commercial use).\n\nOur picks:\n\n• Easiest local app: Voicebox (open source, MIT, desktop app)\n• Local app with dubbing, plus phone previews: VoiceStudio (open source, AGPL-3.0)\n• Open-source models to run yourself: Kokoro-82M, Chatterbox, Qwen3-TTS, Piper\n• Free to run yourself, non-commercial models: F5-TTS (MIT code, non-commercial (CC-BY-NC) models)\n• Free hosted tools: Fish Audio (free tier), TTSMaker (free web tool), Speechify (free reader plan)",
    "logo": "",
    "alts": [
      {
        "name": "Voicebox",
        "tagline": "The open-source AI voice studio. Clone, dictate, create.",
        "description": "Voicebox is a free, open-source desktop app (MIT license) that calls itself \"a free and local alternative to ElevenLabs.\" It bundles several speech engines, including Qwen3-TTS, Chatterbox and Kokoro, behind one interface.",
        "bestFor": "An easy desktop app",
        "cost": "MIT",
        "license": "MIT",
        "runsOn": "macOS, Windows; Linux from source",
        "freeLimit": "",
        "stars": "58854",
        "lastRelease": "v0.5.0 · 2026-04-25 (GitHub)",
        "repo": "https://github.com/jamiepine/voicebox",
        "install": "",
        "skipIf": "you're on Linux and don't want to build from source.",
        "category": "Local open-source app",
        "logo": "",
        "site": "https://voicebox.sh/"
      },
      {
        "name": "VoiceStudio",
        "tagline": "VoiceStudio is the open-source, fully-local ElevenLabs alternative — voice cloning, voice design, video dubbing, dictation, transcription & audiobook creation in 646 languages.",
        "description": "VoiceStudio is a free, open-source voice app (AGPL-3.0) that calls itself \"the open-source, fully-local ElevenLabs alternative.\" Its default engine is powered by k2-fsa/OmniVoice, and a Model Manager lets you pick other engines and download only the models you need. It's a separate project from Voicebox.",
        "bestFor": "One local app for cloning, voice design, dubbing and dictation",
        "cost": "AGPL-3.0",
        "license": "AGPL-3.0",
        "runsOn": "macOS (Apple Silicon), Windows, Linux, Docker; Android and iOS in preview",
        "freeLimit": "",
        "stars": "93845",
        "lastRelease": "v0.5.7 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/debpalash/VoiceStudio",
        "install": "curl -fsSL https://voicestudio.sh/install | sh",
        "skipIf": "you're on an Intel Mac; there it's the app UI only, connected to a remote backend.",
        "category": "Local open-source app",
        "logo": "",
        "site": "https://github.com/debpalash/VoiceStudio"
      },
      {
        "name": "Kokoro-82M",
        "tagline": "",
        "description": "Kokoro is an open-weight text-to-speech model with 82 million parameters, released under Apache-2.0. Its model card says the Apache license lets you deploy it \"anywhere from production environments to personal projects.\" Version 1.0 lists 8 languages and 54 voices.",
        "bestFor": "Apache-2.0 weights you can deploy in production or personal projects",
        "cost": "Apache-2.0",
        "license": "",
        "runsOn": "Python",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "v1.0 · 2025-01-27 (model card)",
        "repo": "",
        "install": "",
        "skipIf": "you need voice cloning; the model card doesn't mention it.",
        "category": "Open-weight model",
        "logo": "logos/fav-huggingface.co.webp",
        "site": "https://huggingface.co/hexgrad/Kokoro-82M"
      },
      {
        "name": "Chatterbox",
        "tagline": "SoTA open-source TTS",
        "description": "Chatterbox is a family of open-source TTS models from Resemble AI, under the MIT license.",
        "bestFor": "MIT license, so commercial use is allowed",
        "cost": "MIT",
        "license": "MIT",
        "runsOn": "Python",
        "freeLimit": "",
        "stars": "27368",
        "lastRelease": "v0.1.2 · 2025-06-13 (GitHub)",
        "repo": "https://github.com/resemble-ai/chatterbox",
        "install": "pip install chatterbox-tts",
        "skipIf": "you want a ready-made app; it's a Python model.",
        "category": "Open-source model",
        "logo": "",
        "site": "https://github.com/resemble-ai/chatterbox"
      },
      {
        "name": "Qwen3-TTS",
        "tagline": "Qwen3-TTS is an open-source series of TTS models developed by the Qwen team at Alibaba Cloud, supporting stable, expressive, and streaming speech generation, free-form voice design, and vivid voice cloning.",
        "description": "Qwen3-TTS is an open-source speech model series from the Qwen team, in 0.6B and 1.7B sizes, under Apache-2.0.",
        "bestFor": "Clones a voice from about 3 seconds of your audio (Base models)",
        "cost": "Apache-2.0",
        "license": "Apache-2.0",
        "runsOn": "Python",
        "freeLimit": "",
        "stars": "14067",
        "lastRelease": "",
        "repo": "https://github.com/QwenLM/Qwen3-TTS",
        "install": "pip install -U qwen-tts",
        "skipIf": "you want a ready-made app; it's a Python model.",
        "category": "Open-source model",
        "logo": "logos/gh-qwenlm.webp",
        "site": "https://github.com/QwenLM/Qwen3-TTS"
      },
      {
        "name": "Piper",
        "tagline": "Fast and local neural text-to-speech engine",
        "description": "Piper is \"a fast and local neural text-to-speech engine\" maintained by the Open Home Foundation. It's used in projects such as Home Assistant and the NVDA screen reader.",
        "bestFor": "Fast and runs locally, good for offline reading",
        "cost": "GPL-3.0",
        "license": "GPL-3.0",
        "runsOn": "Python, C/ C++, CLI, web server",
        "freeLimit": "",
        "stars": "6062",
        "lastRelease": "v1.8.0 · 2026-09-04 (GitHub)",
        "repo": "https://github.com/OHF-Voice/piper1-gpl",
        "install": "pip install piper-tts",
        "skipIf": "you need voice cloning; no cloning feature is listed.",
        "category": "Open-source engine",
        "logo": "",
        "site": "https://github.com/OHF-Voice/piper1-gpl"
      },
      {
        "name": "F5-TTS",
        "tagline": "Official code for \"F5-TTS: A Fairytaler that Fakes Fluent and Faithful Speech with Flow Matching\"",
        "description": "F5-TTS is a voice-cloning TTS project. Its code is MIT-licensed, but the README says the pretrained models are CC-BY-NC \"due to the training data.\"",
        "bestFor": "Clones a voice from reference audio",
        "cost": "Code MIT; pretrained models CC-BY-NC",
        "license": "MIT",
        "runsOn": "Python, Docker",
        "freeLimit": "",
        "stars": "15474",
        "lastRelease": "1.1.22 · 2026-07-23 (GitHub)",
        "repo": "https://github.com/SWivid/F5-TTS",
        "install": "pip install f5-tts",
        "skipIf": "you need commercial use; the pretrained models are non-commercial.",
        "category": "MIT code, non-commercial (CC-BY-NC) models",
        "logo": "",
        "site": "https://github.com/SWivid/F5-TTS"
      },
      {
        "name": "Fish Audio",
        "tagline": "",
        "description": "Fish Audio's Free Tier costs $0 and needs no credit card. Per its plan page:",
        "bestFor": "8,000 credits a month with no credit card",
        "cost": "$0: 8,000 credits a month",
        "license": "",
        "runsOn": "Web",
        "freeLimit": "8,000 credits a month",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need commercial use; Free is personal, non-commercial only.",
        "category": "Hosted free tier",
        "logo": "",
        "site": "https://fish.audio/plan/"
      },
      {
        "name": "TTSMaker",
        "tagline": "",
        "description": "TTSMaker is a free web text-to-speech tool. Its page shows a limit of 20,000 characters per week, and says \"some voices support unlimited free use.\" Each voice also has its own per-conversion character limit.",
        "bestFor": "Commercial use with no install",
        "cost": "Free: 20,000 characters a week",
        "license": "",
        "runsOn": "Web",
        "freeLimit": "20,000 characters a week",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need voice cloning; no cloning feature is listed.",
        "category": "Hosted free tool",
        "logo": "",
        "site": "https://ttsmaker.com/"
      },
      {
        "name": "Speechify",
        "tagline": "",
        "description": "Speechify is mainly a reading app: it reads documents and web pages aloud. It's not a voice generator in the same way ElevenLabs is. The Free plan includes 10 \"robotic sounding voices,\" listening at up to 1.5x speed, and text-to-speech features only. Premium is $29 a month.",
        "bestFor": "Web, mobile, desktop and browser extensions",
        "cost": "Free plan: 10 \"robotic sounding\" voices",
        "license": "",
        "runsOn": "Web, mobile, desktop, browser extensions",
        "freeLimit": "Speeds up to 1.5x; 10 voices (speechify.com/ pricing, checked 2026-10-23)",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need voice cloning; it's not on Free.",
        "category": "Hosted reader app",
        "logo": "",
        "site": "https://speechify.com/pricing/"
      }
    ]
  },
  {
    "paid": "Gamma",
    "price": "$9/mo · $108/yr",
    "plan": "Plus, billed yearly",
    "checked": "23 Oct 2026",
    "shortAnswer": "Gamma (gamma.app) has a Free plan, but it gives 400 AI credits at signup, not a monthly allowance. If you want more free AI slide decks, you have these routes:\n\n• Open source, run it yourself: Presenton or ALLWEONE Presentation AI. The software is free. Use a local model for free, or pay your AI provider for an API key.\n• Free plans with AI credits: Canva Free, Pitch Free, SlidesAI Basic and Presentations.ai Starter. No install, but each has limits.\n• Free plan, AI not confirmed on Free: Zoho Show has a free plan for individuals. Zoho promotes Zia AI in Show, but the pricing page doesn't say if it's included free.\n• Free, no AI deck generation: Slidev and Marp (Markdown slides, open source) are free with no AI limits.\n\nCredits aren't comparable between tools, because each vendor defines a credit differently. We quote each vendor's own wording.",
    "logo": "",
    "alts": [
      {
        "name": "Presenton",
        "tagline": "Open-Source AI Presentation Generator and API (Gamma, Canva, Beautiful AI, Decktopus, Presentations AI Alternative)",
        "description": "Presenton's GitHub README calls it an \"Open-Source AI Presentation Generator and API\" and names Gamma among the tools it's an alternative to. It's licensed Apache-2.0.",
        "bestFor": "Open-source AI decks",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "",
        "freeLimit": "No plan limit; you supply the AI model or key",
        "stars": "11435",
        "lastRelease": "electron-v0.9.11-beta · 2026-09-21 (GitHub)",
        "repo": "https://github.com/presenton/presenton",
        "install": "docker run -it --name presenton -p 5001:80 -v \"./app_data:/app_data\" ghcr.io/presenton/presenton:latest",
        "skipIf": "you don't want to supply your own AI model or API key.",
        "category": "Slides",
        "logo": "",
        "site": "https://github.com/presenton/presenton"
      },
      {
        "name": "ALLWEONE Presentation AI",
        "tagline": "ALLWEONE® Open source AI presentation generator Gamma Alternative. Create professional slides with customizable themes and AI-generated content in minutes.",
        "description": "The README describes it as \"an open-source, AI-powered presentation generator alternative to Gamma.app.\" It's MIT-licensed.",
        "bestFor": "Text generation can run through Ollama or LM Studio, no OpenAI key needed",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "",
        "freeLimit": "No plan limit; you supply the AI model or keys",
        "stars": "3067",
        "lastRelease": "",
        "repo": "https://github.com/allweonedev/presentation-ai",
        "install": "",
        "skipIf": "you need finished PPTX export; the README says it's partially done.",
        "category": "Slides",
        "logo": "",
        "site": "https://github.com/allweonedev/presentation-ai"
      },
      {
        "name": "Canva Free",
        "tagline": "",
        "description": "Canva Free costs US$0 a year for one person. Its pricing page lists \"Up to 20 Standard or Premium AI uses\" on Free, with a note that different AI tools use the allowance at different rates. The page doesn't say whether that allowance resets.",
        "bestFor": "Up to 20 Standard or Premium AI uses at US$0",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "",
        "freeLimit": "Up to 20 Standard or Premium AI uses",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need to know your AI uses renew; the pricing page doesn't say.",
        "category": "Slides",
        "logo": "",
        "site": "https://www.canva.com/pricing/"
      },
      {
        "name": "Pitch Free",
        "tagline": "",
        "description": "Pitch's Free plan is \"$0 forever\" and its FAQ says it \"lets you create unlimited presentations forever.\"",
        "bestFor": "Unlimited presentations, $0 forever",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "",
        "freeLimit": "100 AI credits",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need more than 100 AI credits; they don't renew.",
        "category": "Slides",
        "logo": "",
        "site": "https://pitch.com/pricing"
      },
      {
        "name": "SlidesAI Basic",
        "tagline": "",
        "description": "SlidesAI's Basic plan is $0 with 200 AI credits per month.",
        "bestFor": "Credits that renew monthly",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "",
        "freeLimit": "200 AI credits per month; 2,500 characters per presentation",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "your source text is over 2,500 characters per presentation.",
        "category": "Slides",
        "logo": "",
        "site": "https://www.slidesai.io/pricing"
      },
      {
        "name": "Presentations.ai Starter",
        "tagline": "",
        "description": "The Starter plan is $0 with 200 credits, the \"Starter AI model and agent,\" and up to 20 slides. The page doesn't say whether the credits renew.",
        "bestFor": "200 credits and up to 20 slides at $0",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "",
        "freeLimit": "200 credits; up to 20 slides",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need PowerPoint export; it's listed from Pro.",
        "category": "Slides",
        "logo": "",
        "site": "https://www.presentations.ai/pricing"
      },
      {
        "name": "Zoho Show",
        "tagline": "",
        "description": "Zoho Show has a Free Plan for individuals at US$0. It includes 100+ templates, unlimited cloud storage, uploads up to 500 MB, real-time collaboration, offline mode and mobile apps.",
        "bestFor": "Free plan for individuals with unlimited cloud storage",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "",
        "freeLimit": "Free Plan (for individuals), US$0",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need AI included for sure; the pricing page doesn't say Free has it.",
        "category": "Slides",
        "logo": "",
        "site": "https://www.zoho.com/show/pricing.html"
      },
      {
        "name": "Slidev",
        "tagline": "Presentation Slides for Developers",
        "description": "Slidev is \"Presentation Slides for Developers\": you write slides in Markdown. It's MIT-licensed. The README says you can export to PDF, PNGs or PPTX. There's no AI generation, and it's built for developers.",
        "bestFor": "Markdown slides, no AI limits",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "",
        "freeLimit": "No limit",
        "stars": "49259",
        "lastRelease": "v53.0.0 · 2026-09-16 (GitHub)",
        "repo": "https://github.com/slidevjs/slidev",
        "install": "npm init slidev",
        "skipIf": "you want AI to write the deck; it has no AI generation.",
        "category": "Slides",
        "logo": "",
        "site": "https://sli.dev/"
      },
      {
        "name": "Marp",
        "tagline": "A CLI interface for Marp and Marpit based converters",
        "description": "Marp, the \"Markdown Presentation Ecosystem,\" turns a Markdown document into slides. Its site says Marp can convert Markdown into HTML, PDF and PowerPoint files, and that all its tools are MIT-licensed. Marp for VS Code lets you preview slides as you write.",
        "bestFor": "Turns Markdown into HTML, PDF and PowerPoint",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "",
        "freeLimit": "No limit",
        "stars": "3894",
        "lastRelease": "v4.5.1 · 2026-09-06 (GitHub)",
        "repo": "https://github.com/marp-team/marp-cli",
        "install": "npx @marp-team/marp-cli@latest slide-deck.md",
        "skipIf": "you want AI to write the deck; it has no AI generation.",
        "category": "Slides",
        "logo": "",
        "site": "https://marp.app/"
      }
    ]
  },
  {
    "paid": "GitHub Copilot",
    "price": "$10/mo · $120/yr",
    "plan": "Pro",
    "checked": "28 Oct 2026",
    "shortAnswer": "GitHub Copilot has a $0 plan, Copilot Free, but it stops at 2,000 code completions a month and gives only limited chat and agent use. If you want autocomplete and chat in your editor without that cap:\n\n• Open source, you pick the model: Tabby (self-hosted server), twinny (VS Code with a local model), Kilo Code, Cline and the Zed editor.\n• Hosted, with a real $0 plan: Devin Desktop (formerly Windsurf) and Google Antigravity both list unlimited Tab completions on their free plans. JetBrains AI Free lists unlimited completion inside JetBrains IDEs.\n\nThe open-source tools cost nothing. The AI itself is free only when you run a model on your own machine or pick a free model. With a paid API key, you pay that provider.",
    "logo": "logos/fav-githubcopilot.com.webp",
    "alts": [
      {
        "name": "Tabby",
        "tagline": "Self-hosted AI coding assistant",
        "description": "Tabby's README calls it \"a self-hosted AI coding assistant, offering an open-source and on-premises alternative to GitHub Copilot.\" It needs no database or cloud service and supports consumer-grade GPUs.",
        "bestFor": "Self-hosted on your own server",
        "cost": "Free, open source (Apache-2.0; ee/ folder has its own license)",
        "license": "Apache-2.0; ee/ folder has its own license",
        "runsOn": "Server builds for macOS (Apple Silicon), Linux and Windows; VS Code extension",
        "freeLimit": "Community: free, up to 5 users, runs on your server",
        "stars": "33926",
        "lastRelease": "v0.32.0 · 2026-01-25 (GitHub)",
        "repo": "https://github.com/TabbyML/tabby",
        "install": "docker run -it \\\n  --gpus all -p 8080:8080 -v $HOME/.tabby:/data \\\n  tabbyml/tabby \\\n  serve --model StarCoder-1B --device cuda --chat-model Qwen2-1.5B-Instruct",
        "skipIf": "you don't want to run a server yourself, or you need it for more than 5 users on Community.",
        "category": "Coding",
        "logo": "",
        "site": "https://www.tabbyml.com/pricing"
      },
      {
        "name": "twinny",
        "tagline": "Open-source AI coding assistant for VS Code. Coding agent, code completion, chat, edits and reviews with local or hosted models. Your models, your infrastructure.",
        "description": "twinny is a VS Code extension for code completion, inline edits, chat and code review. Its README says it is \"Free, open source, MIT licensed, no telemetry, no sign-in.\"",
        "bestFor": "Local-model autocomplete in VS Code, no sign-in",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "VS Code 1.93 or newer, with Ollama, LM Studio or llama.cpp",
        "freeLimit": "Free, no sign-in; team gateway free for 5 developers",
        "stars": "3684",
        "lastRelease": "v4.0.20 · 2026-09-22 (GitHub)",
        "repo": "https://github.com/twinnydotdev/twinny",
        "install": "",
        "skipIf": "you don't use VS Code; it's a VS Code extension only.",
        "category": "Coding",
        "logo": "",
        "site": "https://github.com/twinnydotdev/twinny"
      },
      {
        "name": "Kilo Code",
        "tagline": "Kilo is the all-in-one agentic engineering platform. Build, ship, and iterate faster with the most popular open source coding agent.",
        "description": "Kilo Code is an open-source (MIT) coding agent for VS Code, JetBrains and the terminal. Its pricing page lists \"Code completion & generation\" on the free plan.",
        "bestFor": "",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "VS Code, JetBrains, CLI",
        "freeLimit": "Free for individuals; AI billed separately, or use Auto Free, your own key or a local model",
        "stars": "27775",
        "lastRelease": "v7.8.18 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/Kilo-Org/kilocode",
        "install": "npm install -g @kilocode/cli",
        "skipIf": "you need the same free hosted model to stay available; some of Kilo's free models are limited-time offers.",
        "category": "Coding",
        "logo": "logos/gh-kilo-org.webp",
        "site": "https://kilo.ai/pricing"
      },
      {
        "name": "Cline",
        "tagline": "Autonomous coding agent as an SDK, IDE extension, or CLI assistant.",
        "description": "Cline's pricing page says: \"Cline is free for individual developers. Pay only for AI inference on a usage basis.\" It's an agent you chat with, not a tab-completion tool.",
        "bestFor": "",
        "cost": "Free, open source (Apache-2.0)",
        "license": "Apache-2.0",
        "runsOn": "VS Code and VS Code-based editors, CLI; JetBrains (see below)",
        "freeLimit": "Free for individual developers; you pay for AI use or bring your own key",
        "stars": "70976",
        "lastRelease": "v4.1.26 · 2026-10-26 (GitHub)",
        "repo": "https://github.com/cline/cline",
        "install": "npm i -g cline",
        "skipIf": "you mainly want tab autocomplete; Cline is a chat agent, and AI use is paid unless you bring your own setup.",
        "category": "Coding",
        "logo": "logos/gh-cline.webp",
        "site": "https://cline.bot/pricing"
      },
      {
        "name": "Zed",
        "tagline": "Code at the speed of thought – Zed is a high-performance, multiplayer code editor from the creators of Atom and Tree-sitter.",
        "description": "Zed is an open-source code editor. Its Personal plan is \"$0 forever\" with \"Unlimited use with your API keys or external agents\".",
        "bestFor": "",
        "cost": "Free, open source (GPL-3.0-or-later, some parts Apache-2.0)",
        "license": "GPL-3.0-or-later, some parts Apache-2.0",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Personal: $0 forever with your own keys or agents; Zed's own predictions need Pro",
        "stars": "92337",
        "lastRelease": "v1.25.3 · 2026-10-23 (GitHub)",
        "repo": "https://github.com/zed-industries/zed",
        "install": "",
        "skipIf": "you want Zed's own Zeta predictions for free; they need Pro, the Pro trial, Student or Business.",
        "category": "Coding",
        "logo": "",
        "site": "https://zed.dev/pricing"
      },
      {
        "name": "Devin Desktop (formerly Windsurf)",
        "tagline": "",
        "description": "Cognition's download page says \"Devin Desktop is the new name for Windsurf.\" Its pricing FAQ says the Free plan includes \"a light quota to code with agents, limited model availability, unlimited inline edits, and unlimited Tab completions.\"",
        "bestFor": "Unlimited free Tab completions in a hosted editor",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "macOS, Windows 10 (64-bit), Linux; JetBrains plugin",
        "freeLimit": "Free: unlimited Tab completions and inline edits, a \"light quota\" for agents",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you lean on agents a lot; Free has only a \"light quota\" and limited models.",
        "category": "Coding",
        "logo": "",
        "site": "https://devin.ai/pricing"
      },
      {
        "name": "Google Antigravity",
        "tagline": "",
        "description": "Google's Antigravity Individual plan is $0 a month, with \"Unlimited Tab completions\", \"Unlimited Command requests\", access to a variety of agent models and \"Basic weekly rate limits\".",
        "bestFor": "",
        "cost": "Free plan ($0 Individual); license not stated",
        "license": "",
        "runsOn": "macOS 12 or later, Windows, Linux; VS Code and JetBrains extensions",
        "freeLimit": "Individual: $0, unlimited Tab completions, \"Basic weekly rate limits\" on agents",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need predictable agent use; the free plan has \"Basic weekly rate limits\".",
        "category": "Coding",
        "logo": "",
        "site": "https://antigravity.google/pricing"
      },
      {
        "name": "JetBrains AI Free",
        "tagline": "",
        "description": "If you already code in IntelliJ IDEA, PyCharm or another JetBrains IDE, JetBrains AI Free gives \"Unlimited AI completion in JetBrains IDEs\" and 3 AI credits a month. JetBrains also lets you connect your own AI provider or API key; that use is billed by the provider.",
        "bestFor": "",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "JetBrains IDEs",
        "freeLimit": "Unlimited AI completion in JetBrains IDEs, 3 AI credits a month",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you don't code in a JetBrains IDE; the free completion works only there.",
        "category": "Coding",
        "logo": "",
        "site": "https://www.jetbrains.com/ai-ides/buy/"
      }
    ]
  },
  {
    "paid": "Granola",
    "price": "$14/mo · $168/yr",
    "plan": "Business, per user",
    "checked": "23 Oct 2026",
    "shortAnswer": "Granola AI (the meeting-notes app, granola.ai) has a free Basic plan, but it keeps only 30 days of meeting history. If you want free AI meeting notes without that limit:\n\n• Open source, runs on your computer, no bot: anarlog, Meetily Community, OpenWhispr, Conversationaly, and Muesli (Windows, early project).\n• Hosted notetakers with free plans: Fathom, Otter and Fireflies. No setup, but each free plan has limits.\n\nOpen-source apps are free software. Summaries are free with a local model, or you pay your AI provider if you connect a cloud API key.",
    "logo": "",
    "alts": [
      {
        "name": "anarlog",
        "tagline": "Open source Granola AI Alternative",
        "description": "anarlog's GitHub repository describes it as an \"Open source Granola AI Alternative.\" Its README says it \"takes notes in your meetings without sending a bot to join the call.\"",
        "bestFor": "Local notes on Mac, Windows and Linux, no bot",
        "cost": "Free, open source (MIT, community app)",
        "license": "MIT",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Free app; cloud features optional",
        "stars": "9615",
        "lastRelease": "desktop_v1.4.31 · 2026-10-20 (GitHub)",
        "repo": "https://github.com/fastrepl/anarlog",
        "install": "",
        "skipIf": "you want a hosted service with nothing to install.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://github.com/fastrepl/anarlog"
      },
      {
        "name": "Meetily Community",
        "tagline": "Privacy first AI meeting note taker. Download Free and open source granola, otter ai, fireflies alternative. Parakeet / Whisper live transcription, on-device speaker diarization, built on Rust. 100% local processing. Meetily (Meetly Ai - https://meetily.ai) is the #1 Self-hosted, Open-source Ai meeting note taker & Assistant for macOS & Windows",
        "description": "Meetily is a \"Privacy-First AI Meeting Assistant & Note Taker.\" Its site says the Community Edition is free, open source and MIT-licensed, and calls it an alternative to \"paid services like Granola and Otter AI.\"",
        "bestFor": "Transcription and recordings are processed on your device",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "Windows, macOS; Linux from source",
        "freeLimit": "Community Edition is free; Pro from $10/ user/ month billed yearly",
        "stars": "32266",
        "lastRelease": "v0.4.1 · 2026-09-12 (GitHub)",
        "repo": "https://github.com/Zackriya-Solutions/meetily",
        "install": "",
        "skipIf": "you're on Linux and don't want to build from source.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://meetily.ai/"
      },
      {
        "name": "OpenWhispr",
        "tagline": "Voice-to-text dictation app with local (Nvidia Parakeet/Whisper) and cloud models (BYOK). Privacy-first and available cross-platform.",
        "description": "OpenWhispr is an open-source (MIT) dictation and meeting-notes app. Its site says you can \"Take meeting notes without a bot.\"",
        "bestFor": "Also on iPhone",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "macOS, Windows, Linux, iOS",
        "freeLimit": "Free: 5 hours of meeting recordings a month, 2,000 cloud words a week, unlimited local models",
        "stars": "10209",
        "lastRelease": "v1.10.4 · 2026-10-22 (GitHub)",
        "repo": "https://github.com/OpenWhispr/openwhispr",
        "install": "brew install --cask openwhispr",
        "skipIf": "you record more than 5 hours of meetings a month on Free.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://openwhispr.com/pricing"
      },
      {
        "name": "Conversationaly",
        "tagline": "Privacy-first AI meeting assistant. Captures mic + system audio, transcribes live, and writes the summary — entirely on your machine. Tauri/Rust core, transcribe.cpp for STT, bundled llama.cpp. No account, no cloud, no telemetry.",
        "description": "Conversationaly is a desktop app that captures your microphone and system audio, transcribes the meeting live and writes a summary. The README says it's \"fully free — there is no paid tier, no license key, no telemetry.\"",
        "bestFor": "Fully free: no paid tier and no account",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "macOS, Windows, Linux",
        "freeLimit": "Fully free; no paid tier",
        "stars": "7",
        "lastRelease": "v1.4.1 · 2026-08-26 (GitHub)",
        "repo": "https://github.com/bykof/conversationaly",
        "install": "",
        "skipIf": "you need a phone app; it lists macOS, Windows and Linux only.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://github.com/bykof/conversationaly"
      },
      {
        "name": "Muesli",
        "tagline": "",
        "description": "Muesli's README calls it \"A free, open-source alternative to Granola for Windows.\" It records your mic and system audio, transcribes locally with Whisper, and summarizes with Ollama, your own API key or a built-in offline summarizer.",
        "bestFor": "No account, no cloud, no subscription",
        "cost": "Free, open source (MIT)",
        "license": "MIT",
        "runsOn": "Windows 10 and 11",
        "freeLimit": "Free",
        "stars": "",
        "lastRelease": "v0.1.0 · 2026-07-06 (GitHub)",
        "repo": "https://github.com/shivankoctupie/muesli",
        "install": "",
        "skipIf": "you're not on Windows 10 or 11, or you want a mature app (it's an early project).",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://github.com/shivankoctupie/muesli"
      },
      {
        "name": "Fathom",
        "tagline": "",
        "description": "Fathom's Free plan is \"Free forever\" and includes unlimited recordings and transcriptions, instant AI call summaries, and clips and search across calls. You choose \"bot-free (in beta) or bot capture.\"",
        "bestFor": "Hosted, unlimited free recordings",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "Not stated on the pricing page",
        "freeLimit": "Free forever: unlimited recordings and transcriptions",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you want recordings kept on your own computer; it's hosted.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://www.fathom.ai/pricing"
      },
      {
        "name": "Otter",
        "tagline": "",
        "description": "Otter's Basic plan is free. It works with Zoom, Microsoft Teams and Google Meet and includes 300 monthly transcription minutes, 3 lifetime audio or video file imports, live transcription, speaker identification and iOS and Android apps. Pro is $8.33 a user a month on annual billing.",
        "bestFor": "300 transcription minutes a month",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "iOS and Android apps",
        "freeLimit": "Basic: 300 transcription minutes a month, 3 lifetime file imports",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need more than 300 transcription minutes a month.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://otter.ai/pricing"
      },
      {
        "name": "Fireflies",
        "tagline": "",
        "description": "Fireflies' Free plan is $0, \"Free forever,\" with \"unlimited transcription\" (Fireflies adds a footnote mark to it), limited AI summaries, 400 minutes of storage per team and 20 AI credits. It works with Zoom, Google Meet, Teams and more, and has a desktop app, mobile apps for Android and iOS, and a Chrome extension. Pro is $10 a seat a month, billed annually.",
        "bestFor": "\"Unlimited transcription\" on Free (footnoted by Fireflies)",
        "cost": "Free plan; not open source",
        "license": "",
        "runsOn": "Desktop app, Android and iOS apps, Chrome extension",
        "freeLimit": "Free: \"unlimited transcription\" (footnoted), limited AI summaries, 400 mins of storage",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need more than 400 mins of storage.",
        "category": "Meeting notes",
        "logo": "",
        "site": "https://fireflies.ai/pricing"
      }
    ]
  },
  {
    "paid": "Higgsfield",
    "price": "$19/mo · $228/yr",
    "plan": "Starter, billed yearly",
    "checked": "23 Oct 2026",
    "shortAnswer": "The closest look-alikes to Higgsfield's studio are free apps you run with your own API key: the app costs nothing, but each generation is billed by the API provider. open-higgsfield (38 image and video models from one prompt bar) and Open-Generative-AI (MIT licence; image, video, lip-sync and cinema studios) look the most like Higgsfield. For no per-generation fee, run an open model such as Wan 2.2 on your own GPU through ComfyUI or WanGP.\n\nHiggsfield's pricing page lists a Free plan, but marks it \"Limited use\" and doesn't say how many credits it includes. For more free AI video, you have two options:\n\nOur picks:\n\n• Run it yourself: ComfyUI (the app) with Wan 2.2, LTX-Video or HunyuanVideo (the models), or WanGP for lower-memory GPUs\n• Hosted free tier: Krea (100 units a day, with limits on video models and no commercial license on Free)",
    "logo": "",
    "alts": [
      {
        "name": "ComfyUI",
        "tagline": "The most powerful and modular diffusion model GUI, api and backend with a graph/nodes interface. The fastest local inference engine in the world.",
        "description": "ComfyUI is a free, open-source (GPL-3.0) visual app for building image and video generation workflows. It doesn't make videos on its own; you load a model such as Wan 2.2 or LTX-Video into it.",
        "bestFor": "Running open models yourself",
        "cost": "GPL-3.0",
        "license": "GPL-3.0",
        "runsOn": "README: biggest models on as little as 4 GB VRAM + 8 GB RAM using weight streaming",
        "freeLimit": "",
        "stars": "143710",
        "lastRelease": "v0.42.1 · 2026-10-19 (GitHub)",
        "repo": "https://github.com/Comfy-Org/ComfyUI",
        "install": "pip install comfy-cli\ncomfy install",
        "skipIf": "you don't want to load and wire up models yourself; output terms depend on the model.",
        "category": "Local app (node-based UI)",
        "logo": "",
        "site": "https://github.com/Comfy-Org/ComfyUI"
      },
      {
        "name": "Wan 2.2",
        "tagline": "Wan: Open and Advanced Large-Scale Video Generative Models",
        "description": "Wan 2.2 is an open-weight video model family under the Apache-2.0 license. ComfyUI's Wan 2.2 guide says the models \"support commercial use.\"",
        "bestFor": "Apache-2.0, and ComfyUI's guide says commercial use is supported",
        "cost": "Apache-2.0",
        "license": "Apache-2.0",
        "runsOn": "5B model: consumer GPUs like an RTX 4090 (README), about 8 GB VRAM with ComfyUI offloading (ComfyUI docs); 14B single-GPU run: 80 GB VRAM",
        "freeLimit": "",
        "stars": "18232",
        "lastRelease": "",
        "repo": "https://github.com/Wan-Video/Wan2.2",
        "install": "",
        "skipIf": "your GPU has less than about 8 GB of VRAM.",
        "category": "Open model",
        "logo": "",
        "site": "https://github.com/Wan-Video/Wan2.2"
      },
      {
        "name": "LTX-Video",
        "tagline": "Official repository for LTX-Video",
        "description": "LTX-Video is Lightricks' open video model. Its code is Apache-2.0, and it supports text-to-video, image-to-video, keyframe animation and video extension.",
        "bestFor": "Text-to-video, image-to-video, keyframe animation and video extension",
        "cost": "Code Apache-2.0; weights licensed per model",
        "license": "Apache-2.0",
        "runsOn": "13B and lighter 2B models; no single minimum listed",
        "freeLimit": "",
        "stars": "11205",
        "lastRelease": "",
        "repo": "https://github.com/Lightricks/LTX-Video",
        "install": "",
        "skipIf": "you need clear commercial terms up front; weights are licensed per model.",
        "category": "Open model",
        "logo": "",
        "site": "https://github.com/Lightricks/LTX-Video"
      },
      {
        "name": "HunyuanVideo",
        "tagline": "HunyuanVideo: A Systematic Framework For Large Video Generation Model",
        "description": "HunyuanVideo is Tencent's open video model, free to use under the Tencent Hunyuan Community License.",
        "bestFor": "Free to use under the Tencent Hunyuan Community License",
        "cost": "Tencent Hunyuan Community License",
        "license": "",
        "runsOn": "45 GB GPU memory minimum (544p), 60 GB (720p); 80 GB recommended",
        "freeLimit": "",
        "stars": "12679",
        "lastRelease": "",
        "repo": "https://github.com/Tencent-Hunyuan/HunyuanVideo",
        "install": "",
        "skipIf": "you're in the EU, UK or South Korea, or have under 45 GB of GPU memory.",
        "category": "Open model",
        "logo": "",
        "site": "https://github.com/Tencent-Hunyuan/HunyuanVideo"
      },
      {
        "name": "WanGP",
        "tagline": "A fast AI Video Generator for the GPU Poor. Supports Minimax H3, LTX-2.3/2.5, Wan 2.1/2.2, Qwen Image 1/2, Krea 2, Hunyuan Video, LTX Video and Flux.",
        "description": "WanGP is a free app built to run open image, video, 3D, speech and music models on lower-end GPUs. Its README says it can run \"select models with as little as 6 GB of VRAM.\"",
        "bestFor": "Lower-memory GPUs",
        "cost": "WanGP Community License 2.0 (custom)",
        "license": "",
        "runsOn": "Select models on as little as 6 GB VRAM",
        "freeLimit": "",
        "stars": "11158",
        "lastRelease": "",
        "repo": "https://github.com/deepbeepmeep/WanGP",
        "install": "",
        "skipIf": "your GPU has less than 6 GB of VRAM.",
        "category": "Local app",
        "logo": "",
        "site": "https://github.com/deepbeepmeep/WanGP"
      },
      {
        "name": "Krea",
        "tagline": "",
        "description": "Krea's Free plan costs $0, needs no credit card, and gives 100 units a day. Per its pricing page, Free includes:",
        "bestFor": "No GPU",
        "cost": "Free: 100 units a day",
        "license": "",
        "runsOn": "None (web)",
        "freeLimit": "100 units a day",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need commercial use; Free has no commercial license, and \"All video models\" is marked unavailable.",
        "category": "Hosted free tier",
        "logo": "",
        "site": "https://www.krea.ai/pricing"
      }
    ]
  },
  {
    "paid": "Midjourney",
    "price": "$8/mo · $96/yr",
    "plan": "Basic, billed yearly",
    "checked": "2026-10-31",
    "shortAnswer": "Midjourney has no free plan: its plans page says all plans are subscriptions, starting with Basic at $10 a month. The closest free setup is an open image model running on your own computer. Use ComfyUI (GPL-3.0) as the app and load a model such as FLUX.2 [klein] 4B (Apache-2.0, about 8 GB of VRAM per Black Forest Labs). If you want Midjourney's \"just type a prompt\" feel without wiring nodes, Fooocus (GPL-3.0) runs offline on a 4 GB NVIDIA GPU.\n\nRunning locally means no credits, no GPU-hour limits and no public gallery: the images stay on your machine. You pay with hardware instead.\n\nOur picks:\n\n• Run it yourself (the app): ComfyUI for full control, Fooocus for the simplest Midjourney-like screen\n• Run it yourself (the model): FLUX.2 [klein] 4B, Qwen-Image or Z-Image-Turbo (all Apache-2.0), FLUX.1 [schnell] (Apache-2.0)\n• No GPU: Ideogram's Free plan (20 slow prompts a day)",
    "logo": "logos/fav-midjourney.com.webp",
    "alts": [
      {
        "name": "ComfyUI",
        "tagline": "The most powerful and modular diffusion model GUI, api and backend with a graph/nodes interface. The fastest local inference engine in the world.",
        "description": "ComfyUI is a free, open-source (GPL-3.0) visual app for image, video, audio and 3D generation. It doesn't make images on its own; you load a model into it, and its README lists native support for Flux.1, Flux.2, Qwen Image, Z-Image, SDXL, SD3.5, HiDream and many more.",
        "bestFor": "",
        "cost": "GPL-3.0",
        "license": "GPL-3.0",
        "runsOn": "README: biggest open models on as little as 4 GB VRAM + 8 GB RAM using weight streaming",
        "freeLimit": "",
        "stars": "143710",
        "lastRelease": "v0.42.1 · 2026-10-19 (GitHub)",
        "repo": "https://github.com/Comfy-Org/ComfyUI",
        "install": "pip install comfy-cli\ncomfy install",
        "skipIf": "you don't want to load and wire up models yourself; output terms depend on the model.",
        "category": "Local app (node-based UI)",
        "logo": "",
        "site": "https://github.com/Comfy-Org/ComfyUI"
      },
      {
        "name": "Fooocus",
        "tagline": "",
        "description": "Fooocus is the closest thing to Midjourney's screen: you type a prompt and get images, without tuning settings. Its README describes it as \"offline, open source, and free\" and maps Midjourney's buttons to its own (V1-V4 = Vary, U1-U4 = Upscale).",
        "bestFor": "Simplest Midjourney-like screen",
        "cost": "GPL-3.0",
        "license": "",
        "runsOn": "Minimum 4 GB NVIDIA VRAM + 8 GB RAM (README)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "v2.5.5 · 2024-08-12 (GitHub)",
        "repo": "https://github.com/lllyasviel/Fooocus",
        "install": "",
        "skipIf": "you want Flux or newer models; Fooocus gets bug fixes only and stays on SDXL.",
        "category": "Local app (prompt-only UI)",
        "logo": "",
        "site": "https://github.com/lllyasviel/Fooocus"
      },
      {
        "name": "FLUX.2 [klein] 4B",
        "tagline": "",
        "description": "FLUX.2 [klein] is Black Forest Labs' fast open model family, released on 15 January 2026. Only the 4B models are Apache-2.0; the 9B models and FLUX.2 [dev] use the FLUX Non-Commercial License.",
        "bestFor": "Consumer GPU, commercial use",
        "cost": "Apache-2.0",
        "license": "",
        "runsOn": "About 8 GB VRAM, RTX 3090/ 4070 and up (README)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "https://github.com/black-forest-labs/flux2",
        "install": "",
        "skipIf": "your GPU has less than about 8 GB of VRAM.",
        "category": "Open model",
        "logo": "",
        "site": "https://github.com/black-forest-labs/flux2"
      },
      {
        "name": "FLUX.1 [schnell]",
        "tagline": "",
        "description": "FLUX.1 [schnell] is a 12B-parameter text-to-image model that makes an image in 1 to 4 steps. Its model card says it is released under Apache-2.0 and \"can be used for personal, scientific, and commercial purposes.\" It runs in ComfyUI.",
        "bestFor": "",
        "cost": "Apache-2.0",
        "license": "",
        "runsOn": "Not stated on the model card",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need a stated minimum GPU; the model card doesn't give one.",
        "category": "Open model",
        "logo": "logos/fav-huggingface.co.webp",
        "site": "https://huggingface.co/black-forest-labs/FLUX.1-schnell"
      },
      {
        "name": "Qwen-Image",
        "tagline": "",
        "description": "Qwen-Image is the Qwen series' image model (20B parameters, released 4 August 2025), licensed under Apache-2.0. Its model card highlights text rendering inside images, in English and especially Chinese, plus editing such as style transfer and adding or removing objects. The card doesn't list a minimum GPU.",
        "bestFor": "",
        "cost": "Apache-2.0",
        "license": "",
        "runsOn": "Not stated on the model card (20B parameters)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need a stated minimum GPU; the 20B model card doesn't give one.",
        "category": "Open model",
        "logo": "logos/hf-qwen.webp",
        "site": "https://huggingface.co/Qwen/Qwen-Image"
      },
      {
        "name": "Z-Image-Turbo",
        "tagline": "",
        "description": "Z-Image-Turbo is a 6B-parameter model from Tongyi-MAI, licensed under Apache-2.0 (per Hugging Face). Its model card says it \"fits comfortably within 16G VRAM consumer devices,\" makes an image in 8 steps and focuses on photorealism and English/Chinese text.",
        "bestFor": "",
        "cost": "Apache-2.0",
        "license": "",
        "runsOn": "Fits within 16 GB VRAM consumer devices (model card)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "your GPU has much less than 16 GB of VRAM.",
        "category": "Open model",
        "logo": "logos/fav-huggingface.co.webp",
        "site": "https://huggingface.co/Tongyi-MAI/Z-Image-Turbo"
      },
      {
        "name": "Ideogram",
        "tagline": "",
        "description": "Ideogram's Free plan costs $0 and includes 20 slow prompts a day, Describe (image to text), the community gallery and compressed JPG downloads. Slow prompts wait \"several minutes\" depending on capacity. Private generation and image deletion are on Plus and Pro only, so Free images are public. The pricing page doesn't state commercial terms for Free. Paid plans start with Basic at $7 a month billed yearly.",
        "bestFor": "No GPU",
        "cost": "Free: 20 slow prompts a day",
        "license": "",
        "runsOn": "None (web)",
        "freeLimit": "20 slow prompts a day",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need private images or clear commercial terms; private generation is Plus and Pro only.",
        "category": "Hosted free tier",
        "logo": "",
        "site": "https://ideogram.ai/pricing"
      }
    ]
  },
  {
    "paid": "Skylight Calendar",
    "price": "$6.58/mo · $79/yr",
    "plan": "Plus, yearly",
    "checked": "23 Oct 2026",
    "shortAnswer": "The free alternative to a Skylight calendar is a screen you already own (an old tablet, a spare monitor or a Raspberry Pi with a screen) running free family calendar software. You skip the device price and the Plus subscription, but you do the setup yourself.\n\n• Easiest, no install: an old tablet with DinkyDash's self-hosted dashboard or HomeGlow open in a browser, or a free DAKboard account (1 screen, up to 2 calendars).\n• Free, open source, no sign-up: HomeGlow, Mantel and DinkyDash (self-hosted). MagicMirror² is the long-running Raspberry Pi option.\n• Free app on your phones: Cozi (shared family calendar, lists and meal planner).\n• Free with caveats: OpenSkyLight (no license file, Windows only) and Prism (personal use only).",
    "logo": "",
    "alts": [
      {
        "name": "HomeGlow",
        "tagline": "Self hosted home display project. Setup your own smart board without any subscriptions!",
        "description": "HomeGlow is an open-source (AGPL-3.0) family dashboard. Its site says its widgets \"turn any old tablet or monitor into a high-end family dashboard.\" The site promises \"No 'Premium' tier. No locked features.\"",
        "bestFor": "Open source, no sign-up",
        "cost": "$0, \"No 'Premium' tier\"",
        "license": "AGPL-3.0",
        "runsOn": "Any old tablet or monitor; a server for Docker or Proxmox",
        "freeLimit": "",
        "stars": "76",
        "lastRelease": "v1.9.1 · 2026-10-05 (GitHub)",
        "repo": "https://github.com/jherforth/HomeGlow",
        "install": "",
        "skipIf": "you don't have a server for Docker or Proxmox.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://homeglow.dev/"
      },
      {
        "name": "MagicMirror²",
        "tagline": "MagicMirror² is an open source modular smart mirror platform. With a growing list of installable modules, the MagicMirror² allows you to convert your hallway or bathroom mirror into your personal assistant.",
        "description": "MagicMirror² is a free, open-source (MIT) \"modular smart mirror platform\" with a large community. It's often used for wall displays, not just mirrors.",
        "bestFor": "Raspberry Pi",
        "cost": "$0",
        "license": "MIT",
        "runsOn": "Raspberry Pi 2, 3, 4 or 5 plus a screen",
        "freeLimit": "",
        "stars": "24158",
        "lastRelease": "v2.38.0 · 2026-10-01 (GitHub)",
        "repo": "https://github.com/MagicMirrorOrg/MagicMirror",
        "install": "",
        "skipIf": "you need chores or meals; they're not in the default modules.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://magicmirror.builders/"
      },
      {
        "name": "DinkyDash (self-hosted)",
        "tagline": "",
        "description": "DinkyDash describes itself as \"a family calendar for the wall, on a screen you already own.\" The hosted version costs $39 a year or $6 a month after a 14-day free trial. The self-hosted version is free and MIT-licensed, and the site says it's the same code.",
        "bestFor": "Self-hosted version is free and MIT-licensed",
        "cost": "$0; optional AI headline under $1/ month (your Anthropic key)",
        "license": "",
        "runsOn": "Any screen with a browser; a machine to host it",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you won't host it yourself and don't want to give an email (the hosted version asks for one).",
        "category": "Family calendar",
        "logo": "",
        "site": "https://dinkydash.co/"
      },
      {
        "name": "Mantel",
        "tagline": "Self-hosted family calendar for a wall-mounted touchscreen, with real two-way Google Calendar sync. Open-source alternative to Skylight, Hearth and Cozi. One Docker container, no login, no subscription.",
        "description": "Mantel is an open-source (MIT) family calendar for a kitchen wall. It runs in one Docker container with \"no account, no subscription and no cloud,\" so there's no sign-up.",
        "bestFor": "No account, no subscription and no cloud",
        "cost": "$0",
        "license": "MIT",
        "runsOn": "A Docker host (amd64 or arm64, Raspberry Pi ready) plus a screen",
        "freeLimit": "",
        "stars": "4",
        "lastRelease": "",
        "repo": "https://github.com/heyitsmiike101/mantel",
        "install": "",
        "skipIf": "you need chores or meal planning; they're not built yet.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://github.com/heyitsmiike101/mantel"
      },
      {
        "name": "DAKboard free plan",
        "tagline": "",
        "description": "DAKboard is a web dashboard for wall displays. Its pricing page lists a Free plan that needs a free account. It includes:",
        "bestFor": "1 screen and up to 2 calendars at $0",
        "cost": "$0 (1 screen, up to 2 calendars)",
        "license": "",
        "runsOn": "A screen with a browser",
        "freeLimit": "1 screen, up to 2 calendars",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need more than 1 screen or 2 calendars.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://dakboard.com/pricing"
      },
      {
        "name": "Cozi",
        "tagline": "",
        "description": "Cozi is a free family organizer app for iPhone, Android and the web. It isn't a wall display, but it covers much of what families use Skylight for.",
        "bestFor": "Free app on your phones",
        "cost": "$0 (Gold is $39/ year)",
        "license": "",
        "runsOn": "Phone, tablet or computer (iPhone, Android, web)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you don't want an account; Cozi needs a free one.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://www.cozi.com/"
      },
      {
        "name": "OpenSkyLight",
        "tagline": "An open-source, fully standalone family calendar display — a Skylight Calendar alternative with no subscription, no cloud account, and no Home Assistant.",
        "description": "OpenSkyLight calls itself \"an open-source, fully standalone family calendar display\" and a Skylight alternative with no subscription. It's free to download, but the GitHub repository has no license file, so in legal terms it isn't open source; the code is visible, but reuse rights aren't granted.",
        "bestFor": "Chores, star rewards, lists, meals and a photo screensaver",
        "cost": "$0",
        "license": "",
        "runsOn": "A Windows touchscreen PC",
        "freeLimit": "",
        "stars": "25",
        "lastRelease": "v0.8.0 · 2026-06-25 (GitHub)",
        "repo": "https://github.com/lowerygt/OpenSkyLight",
        "install": "",
        "skipIf": "you need a clear license or don't have a Windows touchscreen PC.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://github.com/lowerygt/OpenSkyLight"
      },
      {
        "name": "Prism",
        "tagline": "Prism is a subscription-free, self-hosted family dashboard that integrates with the tools you already use without becoming yet another system of record.",
        "description": "Prism is a self-hosted family dashboard for wall screens and tablets. It's free for personal and non-commercial use under the PolyForm Noncommercial 1.0.0 license. That license isn't a standard open-source license, so a business can't use it for free.",
        "bestFor": "Runs on Docker (including Raspberry Pi) or as a Home Assistant add-on",
        "cost": "$0 for personal, non-commercial use",
        "license": "",
        "runsOn": "Docker host (amd64 or arm64, incl. Raspberry Pi) plus a screen",
        "freeLimit": "",
        "stars": "126",
        "lastRelease": "v1.30.1 · 2026-10-20 (GitHub)",
        "repo": "https://github.com/sandydargoport/prism",
        "install": "",
        "skipIf": "you'd use it commercially; it's for personal, non-commercial use.",
        "category": "Family calendar",
        "logo": "",
        "site": "https://github.com/sandydargoport/prism"
      }
    ]
  },
  {
    "paid": "Speechify",
    "price": "$29/mo · $348/yr",
    "plan": "Premium, billed monthly",
    "checked": "23 Oct 2026",
    "shortAnswer": "Your phone or computer can probably already read text aloud for free: Microsoft Edge has Read Aloud, a Mac has Speak selection, an iPhone has Speak Screen and Android has Select to Speak. For a free browser extension, use Read Aloud. These built-in readers are free but basic, so they are not the same as Speechify Premium.\n\nOur picks:\n\n• Already on your device: Edge Read Aloud, Mac Speak selection, iPhone Speak Screen, Android Select to Speak, Windows Narrator\n• Free browser extension: Read Aloud (Chrome, Firefox, Edge)\n• Free website: TTSMaker\n• Open source, for tech users: Piper, Kokoro-82M\n\nWant to make voiceovers or clone a voice rather than listen to text? See our free ElevenLabs alternatives.",
    "logo": "",
    "alts": [
      {
        "name": "Edge Read Aloud",
        "tagline": "",
        "description": "Edge can read a web page aloud in \"a variety of natural-sounding voices and accents\". Open it from Settings and more, then More tools, then Read aloud, or select text, right-click and choose Read aloud selection. Microsoft says it works online and offline, \"however, only a few voice options are available while offline\". Source: Microsoft Edge Read Aloud.",
        "bestFor": "Built into Edge, with natural-sounding voices",
        "cost": "Built into Edge",
        "license": "",
        "runsOn": "Microsoft Edge browser",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you don't use Microsoft Edge.",
        "category": "Voice",
        "logo": "",
        "site": "https://www.microsoft.com/en-us/edge/features/read-aloud"
      },
      {
        "name": "Read Aloud",
        "tagline": "",
        "description": "Read Aloud is a browser extension for Chrome, Firefox and Edge that reads the current page \"with one click\". Its store listings say it can read PDF, Google Docs and more. It can use your browser's own voices, and its Firefox listing says some cloud voices \"may require additional in-app purchase\". The code is open source: GitHub lists the MIT license, while the Firefox listing says GPL-3.0. Sources: readaloud.app, GitHub.",
        "bestFor": "A free Chrome extension",
        "cost": "Free with browser voices; some cloud voices \"may require additional in-app purchase\"",
        "license": "",
        "runsOn": "Browser extension for Chrome, Firefox and Edge",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you want premium cloud voices free; some may need an in-app purchase.",
        "category": "Voice",
        "logo": "",
        "site": "https://readaloud.app/"
      },
      {
        "name": "Mac Speak selection",
        "tagline": "",
        "description": "On a Mac, go to System Settings, Accessibility, Read & Speak, and turn on \"Speak selection\". Then select text and press Option-Esc (the default shortcut). An optional controller lets you change the speaking rate and skip forward or back. Source: Apple Support (Mac).",
        "bestFor": "Built into macOS, with a controller to change the speaking rate",
        "cost": "Built into macOS",
        "license": "",
        "runsOn": "macOS (Accessibility, Read & Speak)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you're not on a Mac.",
        "category": "Voice",
        "logo": "",
        "site": "https://support.apple.com/guide/mac-help/have-your-mac-speak-text-thats-on-the-screen-mh27448/mac"
      },
      {
        "name": "iPhone Speak Screen",
        "tagline": "",
        "description": "On an iPhone, go to Settings, Accessibility, Read & Speak, and turn on Speak Screen or Speak Selection. Swipe down with two fingers from the top of the screen to hear everything on it, or select text and tap Speak. Source: Apple Support (iPhone).",
        "bestFor": "An iPhone",
        "cost": "Built into iOS",
        "license": "",
        "runsOn": "iPhone (Accessibility, Read & Speak)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you're on Android; use Select to Speak instead.",
        "category": "Voice",
        "logo": "",
        "site": "https://support.apple.com/guide/iphone/hear-whats-on-the-screen-or-typed-iph96b214f0/ios"
      },
      {
        "name": "Android Select to Speak",
        "tagline": "",
        "description": "On Android, go to Settings, Accessibility, Select to Speak, and turn on the shortcut. Tap items to hear them, or tap Play to hear everything. Google says that if you don't see Select to Speak, you can download Android Accessibility Suite from Google Play. Source: Google Support.",
        "bestFor": "Built into Android, or free with Android Accessibility Suite",
        "cost": "Built in; if missing, get Android Accessibility Suite on Google Play",
        "license": "",
        "runsOn": "Android",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you're on iPhone; use Speak Screen instead.",
        "category": "Voice",
        "logo": "",
        "site": "https://support.google.com/accessibility/android/answer/7349565"
      },
      {
        "name": "Windows Narrator",
        "tagline": "",
        "description": "Narrator is a screen reader built into Windows 11 and Windows 10, so \"there's nothing you need to download or install\". It is made for navigating the whole computer, so it does more than a \"read this page\" button and takes more learning. Microsoft says its natural voices, once downloaded, \"do not require an internet connection\". Source: Microsoft Support.",
        "bestFor": "Built into Windows 11 and 10, nothing to install",
        "cost": "Built in (\"nothing you need to download or install\")",
        "license": "",
        "runsOn": "Windows 11 and Windows 10",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you only want a page read aloud; it's a full screen reader.",
        "category": "Voice",
        "logo": "",
        "site": "https://support.microsoft.com/en-us/accessibility/windows/narrator/complete-guide-to-narrator"
      },
      {
        "name": "TTSMaker",
        "tagline": "",
        "description": "TTSMaker is a free web tool: paste text, pick a voice and play or download the audio. Its site says the free limit is 20,000 characters a week and that \"some voices support unlimited free use\". It also says you can use the audio commercially at no charge. That is the site's own claim, so read its terms before you rely on it. Source: ttsmaker.com.",
        "bestFor": "20,000 characters a week, and some voices are unlimited",
        "cost": "Free: 20,000 characters a week (some voices unlimited)",
        "license": "",
        "runsOn": "Web",
        "freeLimit": "20,000 characters a week (some voices unlimited)",
        "stars": "",
        "lastRelease": "",
        "repo": "",
        "install": "",
        "skipIf": "you need more than 20,000 characters a week on voices that have a limit.",
        "category": "Voice",
        "logo": "",
        "site": "https://ttsmaker.com/"
      },
      {
        "name": "Piper",
        "tagline": "Fast and local neural text-to-speech engine",
        "description": "Piper is \"a fast and local neural text-to-speech engine\" (README). It installs with pip and has a command-line tool, a web server and Python and C/C++ APIs. License: GPL-3.0. Source: GitHub.",
        "bestFor": "Running it on your own computer",
        "cost": "Free (GPL-3.0)",
        "license": "GPL-3.0",
        "runsOn": "Your computer: Python, C/ C++, command line, web server",
        "freeLimit": "",
        "stars": "6062",
        "lastRelease": "v1.8.0 · 2026-09-04 (GitHub)",
        "repo": "https://github.com/OHF-Voice/piper1-gpl",
        "install": "pip install piper-tts",
        "skipIf": "you're not comfortable with pip or the command line.",
        "category": "Voice",
        "logo": "",
        "site": "https://github.com/OHF-Voice/piper1-gpl"
      },
      {
        "name": "Kokoro-82M",
        "tagline": "",
        "description": "Kokoro is an open-weight text-to-speech model with 82 million parameters. Its model card says its Apache-licensed weights can be deployed \"anywhere from production environments to personal projects\". Source: Model card.",
        "bestFor": "Apache-licensed weights you can deploy in production or personal projects",
        "cost": "Free (Apache-2.0 weights)",
        "license": "Apache-2.0 weights",
        "runsOn": "Your computer or server (open-weight model)",
        "freeLimit": "",
        "stars": "",
        "lastRelease": "v1.0 · 2025-01-27 (model card)",
        "repo": "",
        "install": "",
        "skipIf": "you want an app; it's a model you deploy yourself.",
        "category": "Voice",
        "logo": "logos/fav-huggingface.co.webp",
        "site": "https://huggingface.co/hexgrad/Kokoro-82M"
      }
    ]
  }
];

var PH = "https://www.producthunt.com";

var APPS = [
          ["Hark Pro", "Hark", "Oct 6", "", "Assistant", "Proactive personal AI assistant by Figure founder Brett Adcock; computer-use model plus Handoff cloud computer books travel, pays bills, handles email.", "Freemium", "https://hark.com"],
          ["Fo by Wajo", "Wajo", "Sep 28", "", "Assistant", "Personal action agent that calls, emails, texts, books and pays with single-use cards, backed by human executive assistants. Fo Mini free, 1,000 tasks a day.", "Free", "https://wajo.ai"],
          ["Wabi 2.0", "Wabi", "Oct 19", "", "Assistant", "Messenger-style personal agent from Replika founder Eugenia Kuyda; shared threads with family and friends, builds mini-apps inside chats. Free on iOS, Android and Mac.", "Free", "https://wabi.ai"],
          ["Cue by Manus", "Manus", "Sep 28", "", "Assistant", "Standalone personal-agent app from Manus; each agent gets its own email, phone number, wallet and computer. Early access, invite code MEETCUE.", "Free", "https://cue.im"],
          ["Meta Muse", "Meta", 24, "UK launch; already top free app in US", "Assistant", "Personal AI agent you name and style; works in its own app and inside WhatsApp. Sends emails, books travel, shops, and asks before buying or sending.", "Free", "https://www.meta.ai"],
          ["Gauth Personal Study Agent", "Gauth", 23, "", "Study", "AI study agent that remembers where you struggle; step-by-step solving and tutoring.", "Freemium", "https://www.gauth.com"],
          ["Orpheus", "", 23, "", "Dev", "Run all your Claude subscriptions from one place.", "", PH],
          ["Hydrilla", "", 23, "", "Creative", "Generate production-ready 3D assets with AI.", "", PH],
          ["Motionflare", "", 23, "", "Creative", "Turn your website into a launch video in minutes.", "", PH],
          ["Google Personal Intelligence apps", "Google", 23, "", "Assistant", "Connect Google Wallet to AI Mode in Search for spending insights; Drive and Gemini app coming.", "Free", "https://blog.google"],
          ["AlterContacts", "", 21, "#1 Product Hunt Nov 21", "Assistant", "AI client relationship assistant that thinks and acts ahead.", "", PH],
          ["AI Context Flow MCP", "", 21, "", "Dev", "One memory you control, synced to every AI agent and tool.", "", PH],
          ["Glassmail", "", 21, "", "App", "Fast Mac email app with AI that never leaves your Mac.", "", PH],
          ["Tripmojo", "", 21, "", "App", "Agentic travel app that plans, books and runs your trip.", "", PH],
          ["Telo", "", 21, "", "App", "Brings Apple Health data into ChatGPT and Claude.", "", PH],
          ["Gemini on Mac computer use", "Google", 20, "", "Agent", "The Gemini app for Mac can now do repetitive computer chores for you.", "Free", "https://gemini.google.com"],
          ["Google Connected Apps", "Google", 20, "US", "Assistant", "Search and Gemini build grocery orders (Target, Safeway), check credit with Experian and estimate taxes with H&R Block.", "Free", "https://blog.google"],
          ["Wispr Flow Notetaker for iPhone", "", 20, "", "App", "Free AI meeting notes anywhere.", "Free", "https://wisprflow.ai"],
          ["Spellar for Chrome", "", 20, "", "App", "Free no-bot meeting notes with memory, in your browser.", "Free", PH],
          ["Room AI", "", 20, "", "Creative", "Talk to it like a designer and change your room step by step.", "", PH],
          ["Tamekoshi", "", 20, "", "Assistant", "Tamagotchi-style AI companion that does real work.", "", PH],
          ["Superhuman Go assistant", "", 19, "", "Assistant", "Personal AI assistant you can name, inside Superhuman.", "Paid", "https://superhuman.com"],
          ["Aside Browser", "Aside Computer, YC", 19, "", "Browser", "AI browser that finishes multi-step jobs on sites you're logged into; built-in Vault signs in without agents seeing passwords.", "", PH],
          ["S.Space", "AutoGen team", 18, "#1 Product Hunt Nov 18", "Agent", "One workspace for your team and everyone's AI agents (Claude Code, Codex…), with shared memory.", "Free to start", "https://s.space"],
          ["Gemini Tasks", "Google", 17, "", "Assistant", "Gemini can make calls, pay bills and finish tasks. Free in the US, Japan, Korea, Canada, Australia and India on Gemini 4 Hydrogen.", "Free", "https://gemini.google.com"],
          ["Zoom Slides", "Zoom", 16, "#1 Product Hunt of the week", "App", "Turns Zoom meetings into ready-to-present slides.", "", "https://zoom.us"],
          ["Boost.space AgentOS", "", 16, "", "Agent", "One operating system for all your AI agents.", "", PH],
          ["Alice AI “Do it!”", "Yandex", 13, "", "Agent", "Personal agent that phones to book appointments and tables and organises email confirmations; asks approval first.", "Paid (Alice Plus)", "https://yandex.com"],
          ["Claude Whiteboards & Sheets", "Anthropic", 12, "", "App", "Whiteboards and Sheets in beta inside Claude; Claude Data now GA with Snowflake, BigQuery and Databricks connectors.", "Freemium", "https://claude.ai"],
          ["Grok Bot 1.0", "xAI", 12, "", "Agent", "Shared team bots for Slack and Teams that join Meet, Zoom and Teams calls.", "", "https://x.ai"],
          ["Blue Phone", "Blue, YC", 11, "Public beta", "App", "A Pixel 10 Pro running Blue OS, with an AI chief of staff across your apps.", "", PH],
          ["Fireflies Fred", "Fireflies", 11, "", "Assistant", "The meeting notetaker becomes an AI teammate: sorts email, summarises Slack, preps calls.", "Freemium", "https://fireflies.ai"],
          ["Raven app", "Dipole ML", 11, "", "Browser", "A real browser inside chat: web research with sources, image Studio, projects and routines.", "", "https://raven.dipoleml.com"],
          ["Nod", "n8n Labs", 10, "Open source, Apache 2.0", "Agent", "Free personal agent for Mac and Windows with its own sandboxed computer and browser; works in Gmail, Calendar, Drive and Slack.", "Free", "https://blog.n8n.io/meet-nod/"],
          ["SITE123 AI App Builder", "SITE123", 9, "", "Website", "Build websites, stores and web apps by chatting with AI.", "Freemium", "https://www.site123.com"],
          ["Glasshand", "", 5, "", "Agent", "Rents your AI agent a real iPhone or Mac in a data centre to post, book rides or test apps.", "", PH],
          ["Wanaka Studio", "", 4, "#1 Product Hunt of the month", "Creative", "AI game engine: an agent builds a 3D game you edit visually, no code.", "", "https://wanaka.app"],
          ["Pebs", "Nox", 1, "", "Agent", "Daily helper agent on Nox's own GHI-1 model; results as text, Markdown, CSV or JSON.", "", "https://pebs.ai"]
        ];

var NF = [["all", "All"], ["agents", "Assistants & Agents"], ["apps", "Apps"], ["browsers", "Browsers"], ["creative", "Creative"], ["study", "Study"], ["dev", "Dev tools"]];

var FILTERS = [["all", "All"], ["llm", "LLM"], ["coding", "Coding"], ["image", "Image"], ["video", "Video"], ["open", "Open-weights"]];

var PICKS = [["Coding / web apps", "Claude Fable 5.2"], ["Everyday chat", "Gemini 4 Carbon"], ["Best-value API", "Gemini 4 Neon or GPT-6.2 Sol"], ["Run locally", "Kimi K3.1 Pro / DeepSeek V4.1 Flash"], ["Cheapest fast", "Gemini 4 Hydrogen"]];

var OFFERS = [
          [1, "Google AI Plus free for 12 months", "College students 18+ · 140+ markets", "2x Gemini limits, 400 GB storage and Gemini Omni. Not in the US, Canada, Hong Kong, Macau, Bolivia, Albania or Tunisia. Redeem by 31 Dec 2026.", ["Go to one.google.com/ai-student.", "Verify your student status via SheerID.", "Redeem before 31 Dec 2026.", "It renews at about $4.99/mo: cancel before the 12 months end if you don't want to pay."], "one.google.com/ai-student"],
          [1, "ChatGPT for Academic Researchers", "Eligible faculty & postdocs · worldwide", "Free ChatGPT Plus for 12 months, 3 seats. 50,000 grants worldwide.", ["Applications open 30 Nov 2026.", "Apply as an eligible faculty member or postdoc.", "Grants are first-come, first-served, so apply on day one."]],
          [1, "SWE-2 Flash free in Devin", "Devin users", "Cognition's new coding model costs nothing in Devin until 4 Dec 2026.", ["Open Devin at devin.ai.", "Pick SWE-2 Flash as the model.", "Use it before 4 Dec 2026."], "devin.ai"],
          [1, "Google AI Pro for 3 months", "Coursera learners", "Comes with the Google AI Professional Certificate on Coursera. Enrolment is paid.", ["Enrol in the Google AI Professional Certificate on Coursera.", "Claim the 3 months of Google AI Pro offered with it."]],
          [1, "ChatGPT Plus 1-month free trial", "Some accounts · unconfirmed by OpenAI", "Shows up on some accounts only; OpenAI hasn't confirmed it.", ["Open ChatGPT and check the upgrade screen for a trial.", "If you start it, set a reminder 2 days before it renews."]],
          [0, "ChatGPT Go free year", "India", "Closed 21 Jan 2026.", []],
          [0, "Jio Google AI Pro", "Jio users", "Closed 29 Oct 2026.", []],
          [0, "Airtel Perplexity Pro", "Airtel users", "Closed 16 Jan 2026.", []]
        ];

var OFFER_TIME = { 0: { end: "2026-12-31T23:59:59+05:30" }, 1: { opens: "2026-11-30T00:00:00+05:30" }, 2: { end: "2026-12-04T23:59:59+05:30" } };

var TRICKS = [
          ["Use frontier models free", "LMArena lets you use frontier models free, side by side."],
          ["Test Gemini for free", "Google AI Studio lets you try Gemini models at no cost."],
          ["Rotate free tiers", "Hit a limit? Switch between ChatGPT, Gemini, Claude, Copilot, Meta AI, DeepSeek, Qwen and Kimi."],
          ["PDFs to audio", "NotebookLM is free for PDFs and audio summaries."],
          ["Run open models locally", "Get Kimi, DeepSeek, Qwen or GLM from Hugging Face and run them on your own machine."],
          ["Students: claim before 31 Dec", "Google AI Plus is free for 12 months if you redeem in time."],
          ["Beat the renewal", "Set a reminder 2 days before any trial renews."]
        ];

var PROMPTS = [
          ["Study", "Explain simply", "Gemini", "Explain [topic] like I'm 15, with one real-life example and 3 quiz questions."],
          ["Coding", "Build an app", "Claude", "Act as a senior developer. Build a mobile-friendly [app] in HTML/CSS/JS. Explain each file, then give the full code."],
          ["Content", "Video hooks", "ChatGPT", "Write 5 short-video hooks about [topic], each under 12 words, plus a caption and 10 hashtags."],
          ["Content", "YouTube script", "ChatGPT", "Outline a YouTube script on [topic]: hook (0–15s), 5 sections, CTA, 3 title ideas, thumbnail text."],
          ["Image", "Realistic photo", "ChatGPT", "Ultra-realistic photo of [subject], natural window light, 50mm lens, shallow depth of field, no text."],
          ["Career", "Resume review", "Claude", "Review my resume for a [role] job. List 5 fixes and rewrite my summary in 3 lines."],
          ["Business", "Side hustles", "ChatGPT", "Give 10 low-budget AI side-hustle ideas, with the first step and tools for each."],
          ["ChatGPT", "Brainstorm", "ChatGPT", "Act as my thinking partner. Ask me 5 sharp questions about [goal], then give a 7-day action plan based on my answers."],
          ["ChatGPT", "Email", "ChatGPT", "Rewrite this email to sound polite but firm, under 120 words: [paste email]."],
          ["Gemini", "Research", "Gemini", "Search the latest news on [topic] from the past 7 days. Give 5 bullet points with the source and date for each."],
          ["Gemini", "YouTube summary", "Gemini", "Summarise this YouTube video in 10 bullet points with timestamps: [link]."],
          ["Claude", "Long docs", "Claude", "Read this document and give me: a 5-line summary, the 3 key decisions, and any risks or deadlines: [paste]."],
          ["Claude", "Writing", "Claude", "Edit my draft for clarity and flow. Keep my voice. Show changes as a list, then the clean version: [paste]."],
          ["Image", "Logo", "Ideogram", "Minimal flat vector logo for [brand], [colour] and white, simple geometric icon, clean background, no extra text."],
          ["Image", "Thumbnail", "Ideogram", "YouTube thumbnail, shocked face close-up on the left, bold 3-word text '[text]' on the right, high contrast, 16:9."],
          ["Video", "Short clip", "Gemini Omni", "8-second cinematic shot of [scene], slow dolly-in, golden hour light, realistic, 9:16 vertical."],
          ["Video", "Product ad", "Gemini Omni", "15-second product ad for [product]: 3 shots, close-up, in-use, logo end card, upbeat mood."],
          ["Coding", "Debug", "Claude", "Here is my code and the error. Explain the cause in simple words, then give the fixed code only: [paste]."],
          ["Coding", "Website", "Claude", "Build a one-page portfolio site for a [profession] with hero, projects, contact form. Single HTML file, mobile-first."],
          ["Study", "Exam prep", "ChatGPT", "Make a 14-day study plan for [exam] with 2 hours a day, daily topics, and a revision day each week."],
          ["Study", "Flashcards", "NotebookLM", "Turn these notes into 20 flashcards (question | answer): [paste notes]."],
          ["Content", "Instagram", "ChatGPT", "Write 10 Instagram captions for a [niche] page, each with an emoji, a question to boost comments, and 5 hashtags."],
          ["Career", "Interview", "ChatGPT", "Act as an interviewer for a [role]. Ask me one question at a time, wait for my answer, then score it out of 10 and suggest a better answer."],
          ["Business", "Startup pitch", "Claude", "Write a 1-minute pitch for my idea: [idea]. Cover problem, solution, market, and why now."]
        ];

var PCATS = ["All", "ChatGPT", "Gemini", "Claude", "Image", "Video", "Coding", "Study", "Content", "Career", "Business"];

var BENCH = [
  {
    "id": "aa",
    "label": "Intelligence Index",
    "meta": "Artificial Analysis Intelligence Index v5 \u00b7 22 Nov",
    "charts": [
      {
        "title": "Claude Fable 5.2 leads by 2.5 points",
        "unit": "",
        "tall": true,
        "rows": [
          [
            "Claude Fable 5.2",
            64.6
          ],
          [
            "GPT-6.2 Astra",
            62.1
          ],
          [
            "Gemini 4 Neon",
            61.4
          ],
          [
            "Gemini 4 Carbon",
            60.0
          ],
          [
            "Claude Opus 5.5",
            59.1
          ],
          [
            "GPT-6.2 Sol",
            57.3
          ],
          [
            "Claude Sonnet 5.5",
            54.5
          ],
          [
            "Gemini 4 Hydrogen",
            53.9
          ],
          [
            "GPT-6.1 Terra",
            51.3
          ],
          [
            "Gemini 4 Argon",
            50.4
          ],
          [
            "Muse Wonder Full",
            50.1
          ],
          [
            "Kimi K3.1 Pro",
            46.5
          ],
          [
            "Qwen4 Max",
            42.9
          ],
          [
            "Claude Haiku 5.5",
            36.5
          ],
          [
            "Muse Ember",
            36.0
          ],
          [
            "Grok 4.7",
            35.5
          ],
          [
            "Tencent Hy4",
            34.6
          ],
          [
            "DeepSeek V4.1 Flash",
            32.6
          ],
          [
            "GLM-5.3",
            31.7
          ]
        ]
      }
    ]
  },
  {
    "id": "arena",
    "label": "LMArena Text",
    "meta": "LMArena Text \u00b7 human votes \u00b7 Elo",
    "charts": [
      {
        "title": "Gemini 4 Carbon tops the human vote",
        "unit": "",
        "min": 1450,
        "rows": [
          [
            "Gemini 4 Carbon",
            1539
          ],
          [
            "Gemini 4 Argon",
            1528
          ],
          [
            "Gemini 4 Neon",
            1523
          ],
          [
            "Claude Opus 5.5",
            1514
          ],
          [
            "Claude Fable 5.1",
            1512
          ],
          [
            "Claude Opus 5",
            1506
          ],
          [
            "Muse Wonder",
            1504
          ],
          [
            "Gemini 4 Hydrogen",
            1502
          ],
          [
            "MiMo-V2.6-Pro",
            1493
          ]
        ]
      }
    ]
  },
  {
    "id": "vals",
    "label": "Vals Index",
    "meta": "Vals Index \u00b7 19 Nov \u00b7 %",
    "charts": [
      {
        "title": "Fable 5.2 and Gemini 4 Neon within half a point",
        "unit": "%",
        "rows": [
          [
            "Claude Fable 5.2",
            71.31
          ],
          [
            "Gemini 4 Neon",
            70.87
          ],
          [
            "GPT-6.2 Astra",
            67.66
          ],
          [
            "Muse Wonder Full",
            66.79
          ],
          [
            "Qwen 4 Max",
            63.2
          ],
          [
            "Kimi K3.1 Pro",
            62.52
          ],
          [
            "DeepSeek V4.1 Flash",
            61.26
          ],
          [
            "GLM 5.3",
            59.85
          ],
          [
            "Hy4",
            59.35
          ],
          [
            "Grok 4.7",
            58.62
          ],
          [
            "Mistral Large 4",
            56.53
          ]
        ]
      }
    ]
  },
  {
    "id": "code",
    "label": "Coding & Agents",
    "meta": "WebDev Elo \u00b7 Agents, Terminal-Bench 4.0, FrontierCode 2.0 in %",
    "charts": [
      {
        "title": "WebDev",
        "unit": "",
        "min": 1700,
        "rows": [
          [
            "Claude Fable 5.2",
            1823
          ],
          [
            "Claude Opus 5.5",
            1818
          ],
          [
            "Gemini 4 Carbon",
            1769
          ]
        ]
      },
      {
        "title": "Agents",
        "unit": "%",
        "rows": [
          [
            "Claude Fable 5.2",
            30.48
          ],
          [
            "Claude Opus 5.5",
            19.51
          ],
          [
            "Gemini 4 Carbon",
            16.9
          ],
          [
            "Claude Sonnet 5.5",
            16.07
          ],
          [
            "Gemini 4 Hydrogen",
            14.8
          ]
        ]
      },
      {
        "title": "Terminal-Bench 4.0",
        "unit": "%",
        "rows": [
          [
            "Claude Opus 5.5",
            59.6
          ],
          [
            "Qwen4-Max",
            48.5
          ]
        ]
      },
      {
        "title": "FrontierCode 2.0",
        "unit": "%",
        "rows": [
          [
            "Claude Fable 5.2",
            49.1
          ],
          [
            "Claude Opus 5.5",
            46.4
          ],
          [
            "Qwen4 Max",
            26.5
          ]
        ]
      }
    ]
  }
];
