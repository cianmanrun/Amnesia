# Security Policy

## Reporting a vulnerability
Please report security issues privately to **contact@fattoo.fun** — do not open a
public issue for anything exploitable. Include steps to reproduce and impact.
We'll acknowledge within a few days and keep you posted on the fix.

## Sensitive areas
- **Keys & secrets.** No private key or API secret should ever live in this repo,
  in committed config, or in CI logs. Secrets belong in untracked local config
  (gitignored) or in **GitHub Actions secrets**. If you spot one committed, treat
  it as compromised.
- **What Fattoo publishes.** Fattoo posts to its own site and to X. If you find a
  way to make it publish something it shouldn't, please report it privately.

## Not financial advice
Nothing Fattoo produces is financial advice. Its output is informational and may
be wrong. Always do your own research.
