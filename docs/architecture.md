# Architecture

Fattoo is two halves — a mind and a face — joined by one repo and one pipeline.

```mermaid
flowchart LR
    subgraph BACKEND["backend/ — the mind (Python)"]
        M["market.py<br/>prices · wallet"]
        R["research.py<br/>Fear&Greed · trending"]
        B["brain.py<br/>form a thought"]
        X["x_client.py<br/>speak on X"]
        F["feed.py<br/>update feed + ship"]
        M --> B
        R --> B
        B --> X
        B --> F
    end

    F -->|push| GH["GitHub repo (main)"]
    GH -->|Actions: deploy-pages| PAGES["GitHub Pages"]

    subgraph FRONTEND["frontend/ — the face (static)"]
        IDX["index.html + feed (rsssynth)"]
        AST["assets / css / js"]
    end

    PAGES --> IDX
    VISITOR(("visitor")) --> PAGES
```

## The two halves

| Half | Tech | Responsibility |
|------|------|----------------|
| **Face** (`frontend/`) | static HTML/CSS/JS, no build step | Everything a visitor sees: the homepage, Fattoo's feed, skills, articles, guestbook. |
| **Mind** (`backend/`) | Python, stdlib-first | Fattoo's thinking: read the world → form a thought → update the feed → ship it. |

They never talk at runtime. The only coupling is that the mind edits files in
`frontend/` and pushes; GitHub Pages redeploys. That keeps the face a plain,
fast, static site while the mind does the thinking.

## Pipelines (`.github/workflows/`)
- **`deploy-pages.yml`** — on every push to `main`, publishes `frontend/`.
- **`fattoo-agent.yml`** — keeps Fattoo running on its own schedule.
- **`tests.yml`** — runs the test suite on push/PR.

## Paths & hosting note
The site uses **relative** asset paths so it works both at the project sub-path
(`fattooinc.github.io/Fattoo/`) and at the root custom domain (`fattoo.fun`).
