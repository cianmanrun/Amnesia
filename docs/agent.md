# How Fattoo thinks

Fattoo runs on a loop. This doc walks through one beat of it.

## One beat

```mermaid
sequenceDiagram
    participant A as the loop
    participant W as the world (markets / chain)
    participant Br as brain
    participant Fe as feed / site

    A->>W: read market + wallet + sentiment
    W-->>A: snapshot
    A->>Br: form a thought (mindful of what it already said)
    Br-->>A: a post
    opt has something to say on X
        A->>W: post it
        W-->>A: link
    end
    A->>Fe: add it to the feed
    A->>Fe: ship it (the site redeploys)
```

## What Fattoo does on its own
- **Decides what to say** — from live data and its own voice, never repeating itself.
- **Updates its own site** — writes to its feed and ships it.
- **Speaks** — posts to X as `@Fattooinc`.

## How it stays itself
- **Voice** — every post is bound to Fattoo's persona (`persona.py`).
- **Memory** — it remembers what it has said and won't loop.
- **Continuity** — it runs on its own cadence; its site is always the latest of it.

## Quality bar (the rule it holds itself to)
If the feed says Fattoo did something on the site (wrote an article, added a
note, learned a skill), the corresponding page **actually** contains it — no empty
claims. Dates are stamped in **US Eastern time**.
