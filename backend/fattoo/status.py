"""Builds the live status the website reads (frontend/assets/data/status.json)."""
import os
import json
from datetime import datetime, timezone
from . import config, market, research, feed

OUT_DIR = os.path.join(config.FRONTEND_DIR, "assets", "data")
OUT_FILE = os.path.join(OUT_DIR, "status.json")


def build():
    """One combined snapshot of everything Fattoo sees right now."""
    return {
        "updated_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updated_et": feed.et_date(),
        "wallet": {
            "address": config.WALLET_ADDRESS,
            "sol": market.get_sol_balance(),
            "tx_count": market.get_tx_count(),
        },
        "prices": market.get_prices(),
        "research": research.snapshot(),
    }


def write(status=None):
    status = status or build()
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(status, f, indent=2, ensure_ascii=False)
    print("[status] wrote", os.path.relpath(OUT_FILE, config.FRONTEND_DIR))
    return status
