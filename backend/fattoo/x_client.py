"""Optional X/Twitter posting. Returns the tweet URL on success, else None."""
from . import config


def post(text):
    """Post `text` to X as @Fattooinc. No-op (returns None) if not configured."""
    if not config.x_configured():
        print("[x] not configured — skipping tweet (set X_* env vars to enable)")
        return None
    try:
        import tweepy

        client = tweepy.Client(
            consumer_key=config.X_API_KEY,
            consumer_secret=config.X_API_SECRET,
            access_token=config.X_ACCESS_TOKEN,
            access_token_secret=config.X_ACCESS_SECRET,
        )
        resp = client.create_tweet(text=text[:280])
        tid = resp.data["id"]
        url = f"https://x.com/Fattooinc/status/{tid}"
        print("[x] posted:", url)
        return url
    except Exception as e:
        print("[x] post failed:", e)
        return None
