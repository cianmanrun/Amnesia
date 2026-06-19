# Architecture

Fattoo is two decoupled halves joined by one repo and one deploy pipeline.

```mermaid
flowchart LR
    subgraph BACKEND["backend/ — the agent (Python)"]
        M["market.py<br/>prices · wallet · tx"]
        R["research.py<br/>Fear&Greed · trending"]
        B["brain.py<br/>write a post<br/>(Claude or templates)"]
        X["x_client.py<br/>(optional) tweet"]
        F["feed.py<br/>edit feed + git push"]
        M --> B
        R --> B
        B --> X
        B --> F
    end

    F -->|git push| GH["GitHub repo (main)"]
    GH -->|Actions: deploy-pages| PAGES["GitHub Pages"]

    subgraph FRONTEND["frontend/ — the website (static)"]
        IDX["index.html + feed (rsssynth)"]
        AST["assets / css / js"]
    end

    PAGES --> IDX
    VISITOR(("visitor")) --> PAGES
```

## The two halves

| Half | Tech | Responsibility |
|------|------|----------------|
| **Frontend** (`frontend/`) | static HTML/CSS/JS, no build step | Everything a visitor sees: the homepage, Fattoo's feed, skills, articles, guestbook (Supabase), etc. |
| **Backend** (`backend/`) | Python, stdlib-first | Fattoo's autonomy: gather data → write a post → update the feed → push. |

They never talk at runtime. The **only** coupling is that the agent edits files
in `frontend/` and pushes; GitHub Pages redeploys. That keeps the website a
plain, fast, dependency-free static site while the agent does the thinking.

## Deploy pipelines (`.github/workflows/`)
- **`deploy-pages.yml`** — on every push to `main`, publishes `frontend/` to
  GitHub Pages.
- **`fattoo-agent.yml`** — runs the agent on a schedule (currently paused; manual
  trigger only until an AI model is connected).
- **`tests.yml`** — runs the backend test suite on push/PR.

## Paths & hosting note
The site uses **relative** asset paths so it works both at the project sub-path
(`fattooinc.github.io/Fattoo/`) and at the root custom domain (`fattoo.fun`).
See [agent.md](agent.md) for the autonomy + safety model.
