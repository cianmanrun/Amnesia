"""Live market + on-chain reads. No API keys required. Read-only."""
import requests
from . import config

COINGECKO = "https://api.coingecko.com/api/v3/simple/price"


def get_prices():
    """BTC/ETH/SOL spot price + 24h change from CoinGecko."""
    try:
        r = requests.get(
            COINGECKO,
            params={
                "ids": "bitcoin,ethereum,solana",
                "vs_currencies": "usd",
                "include_24hr_change": "true",
            },
            timeout=20,
            headers={"User-Agent": "fattoo-agent/0.1"},
        )
        r.raise_for_status()
        return r.json()
    except Exception as e:
        print("[market] price fetch failed:", e)
        return {}


def get_sol_balance(address=None):
    """Read-only SOL balance of Fattoo's wallet via public Solana RPC."""
    address = address or config.WALLET_ADDRESS
    try:
        r = requests.post(
            config.SOLANA_RPC,
            json={"jsonrpc": "2.0", "id": 1, "method": "getBalance", "params": [address]},
            timeout=20,
            headers={"User-Agent": "fattoo-agent/0.1"},
        )
        r.raise_for_status()
        lamports = r.json()["result"]["value"]
        return lamports / 1_000_000_000
    except Exception as e:
        print("[market] balance fetch failed:", e)
        return None


def snapshot():
    """Everything the brain needs to write an informed post."""
    return {"prices": get_prices(), "sol_balance": get_sol_balance()}
