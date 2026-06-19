"""The Fattoo agent: one 'tick' = look at the world, think, post, update the site."""
import time
from . import status, brain, feed, x_client


def _summary(st):
    bal = (st.get("wallet") or {}).get("sol")
    fng = (st.get("research") or {}).get("fear_greed") or {}
    return "market %s | wallet %s SOL | F&G %s" % (
        "ok" if st.get("prices") else "n/a",
        ("%.3f" % bal) if isinstance(bal, (int, float)) else "?",
        fng.get("value", "?"),
    )


def tick(commit=False, post_to_x=False, dry_run=False):
    print("=== Fattoo tick ===")
    st = status.build()
    print("[agent]", _summary(st))

    post = brain.generate_post(st, feed.recent_titles())
    print("[agent] post:", post["title"], "—", post["body"][:80])

    if post_to_x and not dry_run:
        url = x_client.post("%s\n\n%s" % (post["title"], post["body"]))
        if url:
            post["tweet_url"] = url

    if dry_run:
        print("[agent] dry-run: nothing written.\n", feed.render_item(post))
        return post

    status.write(st)                       # refresh live data the site shows
    feed.prepend_to_feed(feed.render_item(post))
    feed.log_post(post)
    print("[agent] feed + status updated.")

    if commit:
        feed.git_commit_push("feed: %s" % post["title"])
    else:
        print("[agent] (not committing — pass --commit to push live)")
    return post


def loop(interval_seconds, commit=False, post_to_x=False):
    print("[agent] loop every %ss. Ctrl+C to stop." % interval_seconds)
    while True:
        try:
            tick(commit=commit, post_to_x=post_to_x)
        except Exception as e:
            print("[agent] tick error:", e)
        time.sleep(max(60, interval_seconds))
