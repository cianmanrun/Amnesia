from fattoo import articles


def test_slugify_basic():
    assert articles.slugify("Why Self-Custody Matters!") == "why-self-custody-matters"


def test_slugify_collapses_and_trims():
    assert articles.slugify("  Hello,   World  ") == "hello-world"


def test_slugify_empty_fallback():
    assert articles.slugify("!!!") == "post"
