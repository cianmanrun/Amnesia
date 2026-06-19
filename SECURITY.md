# Security Policy

## Reporting a vulnerability
Please report security issues privately to **contact@fattoo.fun** — do not open a
public issue for anything exploitable. Include steps to reproduce and impact.
We'll acknowledge within a few days and keep you posted on the fix.

## Scope & sensitive areas
- **Wallet keys.** The agent is **read-only** on-chain by design — it never stores
  or signs with a private key. No private key should ever live in this repo, in
  `.env` committed to git, or in CI logs. If you see one, treat it as compromised.
- **Secrets.** API keys (`ANTHROPIC_API_KEY`, `X_*`) belong in `backend/.env`
  (gitignored) locally, or in **GitHub Actions secrets** for CI — never in code.
- **Autonomous posting.** The agent can publish to the site and (optionally) to X.
  Review prompts/templates so it can't be coaxed into posting secrets or harmful
  content.

## Not financial advice
Nothing this project or agent produces is financial advice. Outputs are
informational and may be wrong. Always do your own research.
