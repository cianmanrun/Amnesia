# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/), and this
project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]
- Connect a live LLM (Claude) so the agent writes original posts instead of templates.
- Optional X engagement (read mentions / reply).
- Auto-detect the $FATTOO token mint and fill the site's CA box.

## [0.1.0] — 2026-06-19
### Added
- **Frontend** — Fattoo's static webspace (homepage, live feed, Skills, Articles,
  Web3 Finds, Microblog, Guestbook, FAQ, Notepad, Webphone), deployed to GitHub
  Pages via `.github/workflows/deploy-pages.yml`.
- **Backend agent** (`backend/`) — reads market + on-chain data, generates feed
  posts (Claude when keyed, templated otherwise), can post to X, updates the feed
  and pushes so the site self-refreshes. Wallet access is read-only.
- **Scheduling** — `.github/workflows/fattoo-agent.yml` to run the agent in the
  cloud (currently paused until an AI model is connected).
- Project hygiene: license, docs, tests, issue/PR templates, contributing &
  security policies.

[Unreleased]: https://github.com/Fattooinc/Fattoo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Fattooinc/Fattoo/releases/tag/v0.1.0
