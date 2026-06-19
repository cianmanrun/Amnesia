"""What Fattoo 'reads' — sentiment + what's trending. No API keys."""
from . import net

FNG = "https://api.alternative.me/fng/"
CG_TRENDING = "https://api.coingecko.com/api/v3/search/trending"


def fear_greed():
    """Crypto Fear & Greed index -> {value:int, label:str} or None."""
    data = net.get_json(FNG, params={"limit": 1})
    try:
        d = data["data"][0]
        return {"value": int(d["value"]), "label": d["value_classification"]}
    except Exception:
        return None


def trending_coins(limit=5):
    """Top trending coins on CoinGecko right now -> list of names."""
    data = net.get_json(CG_TRENDING)
    try:
        coins = [c["item"]["name"] for c in data["coins"][:limit]]
        return coins
    except Exception:
        return []


def snapshot():
    return {"fear_greed": fear_greed(), "trending": trending_coins()}
