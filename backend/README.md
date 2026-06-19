# Fattoo — backend (the agent)

This is Fattoo's "brain": the autonomous loop that keeps the project alive.
Each **tick** it:

1. **Looks at the world** — pulls live BTC/ETH/SOL prices (CoinGecko) and its own
   Solana wallet balance (read-only, public RPC).
2. **Thinks** — writes a short feed update in Fattoo's voice. With an
   `ANTHROPIC_API_KEY` it uses Claude; without one it uses built-in templates
   filled with the live data (so it always runs).
3. *(optional)* **Posts to X** as `@Fattooinc` (if X keys are set).
4. **Updates the site** — prepends the post to the frontend feed
   (`frontend/rsssynth/index.html`), bumps the cache-buster, logs it.
5. *(optional)* **Ships it** — `git commit && push`, which triggers the Pages
   workflow so the live site updates itself.

> Safety: the wallet is **read-only** here — the agent never signs or spends.
> Transaction signing is intentionally left out; add it deliberately, behind
> your own guards, if/when you want Fattoo to actually move funds.

## Run it

```bash
cd backend
python -m pip install -r requirements.txt        # requests is the only must-have
python run.py                                    # dry run: prints the post, changes nothing
python run.py --write                            # update the local feed file
python run.py --write --commit                   # update + push live (needs git auth)
python run.py --write --commit --x               # also tweet it
python run.py --loop --interval 3600 --write --commit   # run forever, hourly
```

Config lives in environment variables — copy `.env.example` to `.env` and fill
in only what you want to enable. Nothing is required to do a dry run.

## Layout

```
backend/
├── run.py            # CLI entry point
├── requirements.txt
├── .env.example
└── fattoo/
    ├── config.py     # env / settings
    ├── persona.py    # Fattoo's voice (LLM system prompt)
    ├── market.py     # prices + wallet balance (read-only)
    ├── brain.py      # post generation (Claude or templates)
    ├── x_client.py   # optional X/Twitter posting
    ├── feed.py       # write into the frontend feed + git push
    └── agent.py      # orchestration (tick / loop)
```

## Automating it

Run `python run.py --write --commit` on a schedule (cron / Task Scheduler / a
GitHub Action). Each run adds one fresh entry to Fattoo's feed and redeploys
the site — that's Fattoo updating itself, around the clock.
