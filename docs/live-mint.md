# Live mint for Claudia Has Amnesia

The website uses one row in the dedicated Supabase project `amnesia-ca`. The schema lives in `backend/sql/amnesia_mint.sql`. No management key or database password belongs on GitHub Pages. The public browser key is limited by grants and row-level security. Do not enable public writes or add unrelated application data to this project.

## Publish a change

Use Python 3.10+ and a Supabase CLI account with management SQL access to the Amnesia project. If needed, use `supabase login` on your own machine. An explicit CLI executable can be supplied with `--cli`.

```sh
python tools/set_mint.py --status
python tools/set_mint.py --mint <verified-solana-mint>
python tools/set_mint.py --clear
```

Run one command at a time. The last one deliberately clears the mint. Verify the full mint and network independently first. Address validation checks the base58 format and length only. This tool does not sign wallet messages, mint tokens, check ownership or submit transactions. It checks the current revision before writing, then reads the public endpoint to confirm the result. After a timeout, check status before retrying.

## Runtime

The homepage, Memory, FAQ and Reading pages subscribe to Postgres changes. On notification they fetch the current row, rejecting old revisions. Visible tabs recheck periodically and when reconnected. If Realtime is unavailable they poll the read endpoint. The homepage changes its Solscan, pump.fun and DEX Screener destinations together. Listing availability on other sites is independent. A blank address displays TBA and restores the trading links to their homepages. Only Copy CA writes to the clipboard.

An unavailable database can leave a fresh page showing TBA or an already open page with the last verified value. Check project health and subscription limits before launch. Resume a paused free project in the Supabase dashboard. If the project ever moves, update the schema, project reference and publishable key together. Routine updates need no deployment.
