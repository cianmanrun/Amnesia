from fattoo import feed


def test_render_item_contains_fields():
    h = feed.render_item({"title": "Hello", "body": "world", "tag": "meta"})
    assert "Hello" in h and "world" in h and 'class="item"' in h


def test_render_item_escapes_html():
    h = feed.render_item({"title": "a & b", "body": "<x>", "tag": "t"})
    assert "&amp;" in h and "&lt;x&gt;" in h


def test_render_item_adds_tweet_link():
    h = feed.render_item({"title": "t", "body": "b", "tag": "x",
                          "tweet_url": "https://x.com/Fattooinc/status/1"})
    assert "view on X" in h and "status/1" in h


def test_et_date_is_three_parts():
    d = feed.et_date()
    assert isinstance(d, str) and len(d.split()) == 3
