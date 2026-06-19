"""Live market + on-chain reads. No API keys required. Read-only."""
from . import config, net

COINGECKO = "https://api.coingecko.com/api/v3/simple/price"


def get_prices():
    """BTC/ETH/SOL spot price + 24h change from CoinGecko."""
    data = net.get_json(
        COINGECKO,
        params={
            "ids": "bitcoin,ethereum,solana",
            "vs_currencies": "usd",
            "include_24hr_change": "true",
        },
    )
    return data or {}


def get_sol_balance(address=None):
    """Read-only SOL balance of Fattoo's wallet via public Solana RPC."""
    address = address or config.WALLET_ADDRESS
    data = net.post_json(
        config.SOLANA_RPC,
        {"jsonrpc": "2.0", "id": 1, "method": "getBalance", "params": [address]},
    )
    try:
        return data["result"]["value"] / 1_000_000_000
    except Exception:
        return None


def get_tx_count(address=None):
    """How many signatures the wallet has — a rough 'activity' number."""
    address = address or config.WALLET_ADDRESS
    data = net.post_json(
        config.SOLANA_RPC,
        {"jsonrpc": "2.0", "id": 1, "method": "getSignaturesForAddress",
         "params": [address, {"limit": 1000}]},
    )
    try:
        return len(data["result"])
    except Exception:
        return None


def snapshot():
    return {
        "prices": get_prices(),
        "sol_balance": get_sol_balance(),
        "tx_count": get_tx_count(),
    }
