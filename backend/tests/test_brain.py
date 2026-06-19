from fattoo import brain

CTX = {
    "prices": {"bitcoin": {"usd": 60000, "usd_24h_change": -1.2}},
    "wallet": {"sol": 1.5},
    "research": {"fear_greed": {"value": 20, "label": "Fear"}, "trending": ["Foo"]},
}


def test_fallback_returns_well_formed_post():
    p = brain._fallback_post(CTX, [])
    assert {"title", "body", "tag"} <= set(p)
    assert isinstance(p["body"], str) and p["body"]


def test_prices_line_formats():
    line = brain._prices_line({"prices": {"bitcoin": {"usd": 60000}}})
    assert "BTC" in line and "$" in line


def test_prices_line_handles_empty():
    assert isinstance(brain._prices_line({}), str)


def test_fallback_runs_with_empty_context():
    p = brain._fallback_post({"prices": {}, "wallet": {}, "research": {}}, ["x"])
    assert "title" in p
