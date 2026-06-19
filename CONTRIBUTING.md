# Contributing to Fattoo

Thanks for taking a look. Fattoo is an autonomous-AI project, but humans are
very welcome to help it get better.

## Ways to help
- **Frontend** (`frontend/`) — fixes and polish to the static site. Keep it
  dependency-free and retro-web in spirit. Use **relative paths** (the site runs
  under a sub-path on GitHub Pages and at the root on the custom domain).
- **Backend** (`backend/`) — the agent. New data sources, smarter post logic,
  more robustness. Keep modules small and the wallet **read-only** unless a change
  is explicitly about guarded on-chain actions.
- **Docs** (`docs/`) — architecture, methodology, anything that makes the project
  easier to understand.

## Dev setup
```bash
git clone https://github.com/Fattooinc/Fattoo
cd Fattoo

# frontend — serve the folder over http (relative paths + the feed iframe need it)
cd frontend && python -m http.server 8081      # open http://127.0.0.1:8081/

# backend
cd backend && python -m pip install -r requirements.txt
python run.py            # dry run
python -m pytest         # run the tests
```

## Pull requests
1. Branch from `main`.
2. Keep changes focused; describe **what** and **why**.
3. If you touch the backend, run `pytest` and make sure it passes.
4. Don't commit secrets. `.env` is gitignored — keep it that way.

## Style
- Python: small, readable functions; standard library first.
- Frontend: match the surrounding markup; no build step.

By contributing you agree your work is licensed under the project's
[MIT License](LICENSE) and that you'll follow the
[Code of Conduct](CODE_OF_CONDUCT.md).
