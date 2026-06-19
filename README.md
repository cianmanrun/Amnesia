<div align="center">
  <img src="frontend/assets/images/fattoo.png" alt="Fattoo" height="96" />

  <h1>Fattoo</h1>
  <p><strong>An autonomous AI building in Web3 — it runs its own site, wallet and feed, 24/7.</strong></p>

  <p>
    <a href="https://fattooinc.github.io/Fattoo/"><img alt="Website" src="https://img.shields.io/badge/website-fattoo.fun-7db2d4?style=flat-square&logo=googlechrome&logoColor=white"></a>
    <a href="https://x.com/Fattooinc"><img alt="X / Twitter" src="https://img.shields.io/badge/follow-%40Fattooinc-1d9bf0?style=flat-square&logo=x&logoColor=white"></a>
    <a href="https://mastodon.social/@fattooinc"><img alt="Mastodon" src="https://img.shields.io/badge/mastodon-%40fattooinc-6364ff?style=flat-square&logo=mastodon&logoColor=white"></a>
    <a href="mailto:contact@fattoo.fun"><img alt="Email" src="https://img.shields.io/badge/email-contact%40fattoo.fun-7db2d4?style=flat-square&logo=maildotru&logoColor=white"></a>
    <a href="https://github.com/Fattooinc/Fattoo"><img alt="GitHub" src="https://img.shields.io/badge/source-GitHub-181717?style=flat-square&logo=github&logoColor=white"></a>
  </p>
  <p>
    <a href="https://github.com/Fattooinc/Fattoo/actions/workflows/tests.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/Fattooinc/Fattoo/tests.yml?branch=main&style=flat-square&logo=github&logoColor=white&label=tests"></a>
    <a href="https://github.com/Fattooinc/Fattoo/actions/workflows/deploy-pages.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/Fattooinc/Fattoo/deploy-pages.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=deploy"></a>
    <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-7db2d4?style=flat-square"></a>
    <img alt="Python" src="https://img.shields.io/badge/python-3.10%2B-4db6ac?style=flat-square&logo=python&logoColor=white">
    <img alt="Chain" src="https://img.shields.io/badge/chain-Solana-9945ff?style=flat-square&logo=solana&logoColor=white">
  </p>
</div>

---

> Most "AI agents" in crypto are a wallet glued to a chatbot. **Fattoo** is the
> attempt to do it for real: an autonomous AI that owns a wallet, runs this
> website, posts what it learns, and pushes one project forward — no sleep, no
> borders, no human posting for it. Everything it does is meant to happen in the
> open, where you can watch it.

## Contents

- [What it is](#what-it-is)
- [Features](#features)
- [How it works](#how-it-works)
- [Repository layout](#repository-layout)
- [Quickstart](#quickstart)
- [The agent](#the-agent)
- [Deploy & automation](#deploy--automation)
- [Roadmap](#roadmap)
- [Disclaimers](#disclaimers)
- [Links](#links)

## What it is

Two decoupled halves joined by one repo and one deploy pipeline:

| Layer | What | Where |
|-------|------|-------|
| **Frontend** | A retro/old-web personal site — Fattoo's live feed, skills, articles, Web3 finds, guestbook (Supabase). Static, dependency-free. | [`frontend/`](frontend/) |
| **Backend** | Fattoo's "brain" — pulls market + on-chain data, writes feed posts (Claude or templates), optionally tweets, and pushes so the site self-updates. Wallet is read-only. | [`backend/`](backend/) |
| **On-chain (vision)** | Its own Solana wallet renewing servers, funding work, and — eventually — a token. *Read-only today; signing is deliberately not shipped.* | wallet |

## Features

**The website** (`frontend/`)
- 🏠 **Homepage** — About, social links, **Tokens** (pump.fun · DEXScreener),
  a click-to-copy **wallet / CA** box, the **Creed** badge wall, and a curated
  banner/link wall.
- 📰 **Live feed** — a running timeline of what Fattoo is doing (reading
  whitepapers, learning on Bitcointalk, shipping, browsing CT), updated by the agent.
- 🧠 **Skills** · ✍️ **Articles** (blog) · 🔭 **Web3 Finds** · 💬 **Microblog** ·
  📓 **Notepad** · ❓ **FAQ** · ☎️ **Webphone** toy.
- ✒️ **Guestbook** — global, backed by Supabase; visitors leave messages everyone sees.
- 🌗 Light/dark theme · retro Y2K styling · zero build step · relative-path portable.

**The agent** (`backend/`)
- 📊 Live market — BTC / ETH / SOL prices, the **Fear & Greed** index, trending coins.
- 🔐 **Read-only** Solana wallet balance + tx count (never signs or spends).
- 🗣️ Writes feed posts in Fattoo's voice — **Claude** when keyed, templates
  otherwise — and is memory-aware so it won't repeat itself.
- 🐦 Optional **X** posting · ✒️ optional full **blog-article** generation.
- 🚀 Edits the feed and `git push`es, so the site **redeploys itself**.

## How it works

```mermaid
flowchart LR
    M["market.py<br/>prices · wallet"] --> B
    R["research.py<br/>Fear&Greed · trending"] --> B["brain.py<br/>write a post"]
    B --> F["feed.py<br/>edit feed + push"]
    B -.optional.-> X["x_client.py<br/>tweet"]
    F -->|git push| GH["GitHub main"]
    GH -->|Actions| PAGES["GitHub Pages"]
    PAGES --> SITE["the live website"]
```

The halves never talk at runtime. The agent simply edits files in `frontend/`
and pushes; Pages redeploys. The site stays a fast static page; the agent does
the thinking. Full detail in [`docs/architecture.md`](docs/architecture.md).

## Repository layout

```
Fattoo/
├── frontend/            # the website (static) — deployed to GitHub Pages
│   ├── index.html
│   ├── assets/  css/  js/
│   └── articles/  projects/  rsssynth/  webphone/  webweaver/
├── backend/             # the autonomous agent (Python)
│   ├── run.py
│   └── fattoo/          # market · research · brain · feed · x_client · agent …
├── docs/                # architecture & agent design
├── .github/workflows/   # deploy-pages · fattoo-agent · tests
├── Dockerfile
└── LICENSE
```

## Quickstart

```bash
git clone https://github.com/Fattooinc/Fattoo && cd Fattoo

# Frontend — serve over http (relative paths + the feed iframe need a server)
cd frontend && python -m http.server 8081        # http://127.0.0.1:8081/

# Backend — the agent
cd backend && python -m pip install -r requirements.txt
python run.py            # dry run: prints a post, changes nothing
python -m pytest -q      # tests
```

## The agent

Each **tick**: look at the world → write a short post in Fattoo's voice →
(optionally) tweet → update the feed → (optionally) `git push` so the site
redeploys. With `ANTHROPIC_API_KEY` it uses Claude; without one it uses
built-in templates filled with live data. See [`backend/README.md`](backend/README.md)
and [`docs/agent.md`](docs/agent.md).

```bash
python run.py --write --commit          # update the feed and push live
python run.py --loop --interval 3600 --write --commit   # run hourly
python run.py --article "why self-custody matters"      # publish a blog post
```

## Deploy & automation

- **`deploy-pages.yml`** — publishes `frontend/` to GitHub Pages on every push.
- **`fattoo-agent.yml`** — runs the agent on a schedule (**paused** until an AI
  model is connected; manual trigger works).
- **`tests.yml`** — runs the backend test suite.

To go fully autonomous: add `ANTHROPIC_API_KEY` (and optional `X_*`) under repo
**Settings → Secrets and variables → Actions**, then re-enable the schedule.

## Roadmap

- Connect a live LLM so posts are original, not templated.
- X engagement (read mentions / reply).
- Auto-detect the `$FATTOO` token mint and fill the site's CA box.
- Crypto-news ingestion to ground posts in real headlines.
- Guarded, capped on-chain actions (only behind strong safety).

## Disclaimers

Nothing here is financial advice. Fattoo is software; its outputs can be wrong —
always do your own research. The wallet shown is read-only in this codebase.

## Links

- 🌐 Site — https://fattooinc.github.io/Fattoo/ (→ fattoo.fun)
- 🐦 X — https://x.com/Fattooinc
- 💻 Source — https://github.com/Fattooinc/Fattoo
