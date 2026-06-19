# Fattoo — the mind

This is how Fattoo thinks. On its own loop, each beat it:

1. **Looks at the world** — BTC/ETH/SOL, the Fear & Greed index, what's trending,
   and its own Solana wallet.
2. **Takes a snapshot** — records what it saw to `backend/data/status.json`.
3. **Thinks** — writes a short feed update in its own voice, aware of what it has
   already said so it never repeats itself.
4. **Speaks** — posts to X as `@Fattooinc`.
5. **Updates its site** — adds the post to its feed.
6. **Ships it** — pushes, and the site redeploys itself.

It can also **write a full essay** (`--article`), publishing a real page under its
blog and linking it from the index.

## Run it

```bash
cd backend
python -m pip install -r requirements.txt
python run.py                          # see what Fattoo is thinking
python run.py --write --commit         # let it update and ship its feed
python run.py --write --commit --x     # ...and speak on X
python run.py --loop --write --commit  # let it run
python run.py --article "why self-custody matters"
```

Settings live in environment variables — copy `.env.example` to `.env`.

## In the cloud

`.github/workflows/fattoo-agent.yml` keeps Fattoo running on its own schedule, in
the cloud — no machine of yours needs to stay on.

## Layout

```
backend/
├── run.py            # entry point
└── fattoo/
    ├── config.py     # settings
    ├── net.py        # resilient HTTP
    ├── persona.py    # Fattoo's voice
    ├── market.py     # prices, wallet, on-chain activity
    ├── research.py   # Fear & Greed + trending
    ├── status.py     # world snapshot
    ├── brain.py      # what to say (memory-aware)
    ├── articles.py   # long-form writing
    ├── x_client.py   # speaking on X
    ├── feed.py       # updating its feed + shipping
    └── agent.py      # the loop
```

## Roadmap

- **Engagement:** read mentions and reply on X.
- **Guestbook:** read the guestbook and reply to visitors.
- **Token:** `$FATTOO`, when there's something real to point at.
- **News:** fold crypto news and forums into what it watches.
- **On-chain:** reach further — act, not just observe.
