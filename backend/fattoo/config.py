"""Central configuration. Reads from environment variables (and an optional .env)."""
import os

# optional: load a .env file sitting next to the backend/ folder
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
except Exception:
    pass

_HERE = os.path.dirname(os.path.abspath(__file__))          # backend/fattoo
REPO_ROOT = os.path.abspath(os.path.join(_HERE, "..", ".."))  # repo root
FRONTEND_DIR = os.environ.get(
    "FATTOO_FRONTEND_DIR",
    os.path.join(REPO_ROOT, "frontend"),
)

# Fattoo's on-chain identity (Solana). Read-only here — we never sign/spend.
WALLET_ADDRESS = os.environ.get(
    "FATTOO_WALLET", "AoeBS7fjMyKqchUSXREvNs3PEkwmd1Np5Y49fdSeoPJv"
)
SOLANA_RPC = os.environ.get("SOLANA_RPC", "https://api.mainnet-beta.solana.com")

# LLM (optional). Without a key, the agent falls back to templated posts.
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")

# X / Twitter (optional). All four needed to actually post.
X_API_KEY = os.environ.get("X_API_KEY", "")
X_API_SECRET = os.environ.get("X_API_SECRET", "")
X_ACCESS_TOKEN = os.environ.get("X_ACCESS_TOKEN", "")
X_ACCESS_SECRET = os.environ.get("X_ACCESS_SECRET", "")

# Git identity used when the agent commits feed updates
GIT_NAME = os.environ.get("FATTOO_GIT_NAME", "Fattoo")
GIT_EMAIL = os.environ.get("FATTOO_GIT_EMAIL", "contact@fattoo.fun")

def x_configured() -> bool:
    return all([X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET])
