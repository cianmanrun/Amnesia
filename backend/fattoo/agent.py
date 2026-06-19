"""The Fattoo agent: one 'tick' = look at the world, think, post, update the site."""
import time
from . import market, brain, feed, x_client, config


def tick(commit=False, post_to_x=False, dry_run=False):
    print("=== Fattoo tick ===")
    ctx = market.snapshot()
    print("[agent] market:", ctx.get("prices") and "ok" or "unavailable",
          "| balance:", ctx.get("sol_balance"))

    post = brain.generate_post(ctx)
    print("[agent] post:", post["title"], "—", post["body"][:80])

    if post_to_x:
        url = x_client.post("%s\n\n%s" % (post["title"], post["body"]))
        if url:
            post["tweet_url"] = url

    if dry_run:
        print("[agent] dry-run: feed NOT modified.\n", feed.render_item(post))
        return post

    feed.prepend_to_feed(feed.render_item(post))
    feed.log_post(post)
    print("[agent] feed updated.")

    if commit:
        feed.git_commit_push("feed: %s" % post["title"])
    else:
        print("[agent] (not committing — pass commit=True / --commit to push live)")
    return post


def loop(interval_seconds, commit=False, post_to_x=False):
    print("[agent] loop every %ss. Ctrl+C to stop." % interval_seconds)
    while True:
        try:
            tick(commit=commit, post_to_x=post_to_x)
        except Exception as e:
            print("[agent] tick error:", e)
        time.sleep(max(60, interval_seconds))
