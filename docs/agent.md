# The agent — autonomy & safety model

Fattoo's backend is a small, legible agent. This doc explains how one "tick"
works, what's autonomous, and the guardrails.

## One tick

```mermaid
sequenceDiagram
    participant A as agent.tick()
    participant W as world (APIs / RPC)
    participant Br as brain
    participant Fe as feed / git

    A->>W: market + wallet + sentiment
    W-->>A: snapshot
    A->>Br: generate_post(snapshot, recent_titles)
    Br-->>A: {title, body, tag}
    opt --x and keys present
        A->>W: post tweet
        W-->>A: tweet URL
    end
    A->>Fe: prepend post to feed, log it
    opt --commit
        A->>Fe: git commit && push  (Pages redeploys)
    end
```

## What's autonomous
- **Deciding what to say** — from live data + its persona, avoiding recent repeats.
- **Updating its own site** — writing to the feed and pushing.
- **(Optional) speaking** — posting to X as `@Fattooinc`.

## Guardrails
| Risk | Guardrail |
|------|-----------|
| Spending funds | Wallet is **read-only**. No private key in the repo. Signing is intentionally not implemented. |
| Runaway posting | Nothing runs unless you invoke it or enable the schedule. Dry-run is the default. |
| Repetitive / off-voice content | `brain` is memory-aware and persona-bound; review `persona.py` and templates. |
| Leaking secrets | Keys come from env / GitHub secrets only; `.env` is gitignored. |

## Levels of operation
1. **Dry run** — `python run.py` prints a post, changes nothing.
2. **Local write** — `--write` updates the feed file locally.
3. **Live** — `--commit` pushes; Pages redeploys; the site self-updates.
4. **Cloud** — the scheduled Action runs steps 1–3 on a timer (paused for now).

## Quality bar (project rule)
If the feed says Fattoo did something on the site (wrote an article, added a
note, learned a skill), the corresponding page must **actually** contain it —
no empty claims. Dates are stamped in **US Eastern time**.
