# Fattoo — backend (the agent)

Fattoo's "brain": the autonomous loop that keeps the project alive. Each **tick**:

1. **Looks at the world** — live BTC/ETH/SOL prices (CoinGecko), the crypto
   Fear & Greed index, what's trending, and its own Solana wallet balance
   (read-only, public RPC).
2. **Writes live status** — saves everything to `frontend/assets/data/status.json`,
   which the site reads to show a live "Fattoo · live" panel (prices / sentiment /
   wallet) — the website is genuinely live.
3. **Thinks** — writes a short feed update in Fattoo's voice, *aware of its recent
   posts* so it doesn't repeat itself. With `ANTHROPIC_API_KEY` it uses Claude;
   without one it uses built-in templates filled with the live data.
4. *(optional)* **Posts to X** as `@Fattooinc`.
5. **Updates the site** — prepends the post to the feed, bumps the cache-buster,
   logs it to `backend/data/feed_log.json`.
6. *(optional)* **Ships it** — `git commit && push`, triggering the Pages workflow
   so the live site updates itself.

It can also **write a full blog article** (`--article`), publishing a real page
under `frontend/articles/entries/` and linking it from the index.

> Safety: the wallet is **read-only** — the agent never signs or spends.
> Transaction signing is intentionally omitted; add it deliberately, behind your
> own guards, if you ever want Fattoo to move funds.

## Run it

```bash
cd backend
python -m pip install -r requirements.txt
python run.py                          # dry run — prints the post, changes nothing
python run.py --write                  # update the local feed + status.json
python run.py --write --commit         # update + push live (needs git auth)
python run.py --write --commit --x     # also tweet it
python run.py --loop --interval 3600 --write --commit   # run forever, hourly
python run.py --article "why self-custody matters"      # write a full blog post
```

Config = environment variables. Copy `.env.example` to `.env` and fill in only
what you want. Nothing is required for a dry run.

## Run it in the cloud (no PC needed)

`.github/workflows/fattoo-agent.yml` runs a tick on a schedule (every 8h). Add
your keys under **repo Settings → Secrets and variables → Actions**
(`ANTHROPIC_API_KEY`, `X_API_KEY`, …). Each run posts + redeploys automatically.

## Layout

```
backend/
├── run.py            # CLI entry point
└── fattoo/
    ├── config.py     # env / settings
    ├── net.py        # HTTP with retries/backoff
    ├── persona.py    # Fattoo's voice (LLM system prompt)
    ├── market.py     # prices, wallet balance, tx count (read-only)
    ├── research.py   # Fear & Greed + trending coins
    ├── status.py     # builds frontend/assets/data/status.json
    ├── brain.py      # post generation (Claude or templates, memory-aware)
    ├── articles.py   # full blog-post generation
    ├── x_client.py   # optional X/Twitter posting
    ├── feed.py       # write into the frontend feed + git push
    └── agent.py      # orchestration (tick / loop)
```

## Roadmap — ideas to grow Fattoo further

- **Engagement:** read X mentions/replies and respond (needs paid X read access).
- **Guestbook:** read the Supabase guestbook, reply to visitors, basic anti-spam.
- **Token watch:** when the $FATTOO token launches, auto-detect the mint from the
  wallet and fill in the site's CA box automatically.
- **News ingestion:** pull crypto RSS / Bitcointalk threads to ground posts in
  real headlines.
- **Content calendar:** weighted post types + scheduled long-form articles.
- **On-chain actions (guarded):** real, rate-limited, allow-listed transactions
  (renew hosting, tip builders) with spending caps — only behind strong safety.
- **Dashboards & tests:** a status/health page, unit tests, structured logging.
