#!/usr/bin/env python3
"""Entry point for the Fattoo agent.

Examples:
  python run.py                  # one tick, dry-run (prints the post, no changes)
  python run.py --write          # one tick, update the local feed (no push)
  python run.py --write --commit # update feed AND push to GitHub (site redeploys)
  python run.py --write --commit --x   # also post the tweet to X
  python run.py --loop --interval 3600 --write --commit   # run forever, hourly
"""
import argparse
from fattoo import agent


def main():
    ap = argparse.ArgumentParser(description="Run the Fattoo autonomous agent.")
    ap.add_argument("--write", action="store_true", help="actually update the feed file")
    ap.add_argument("--commit", action="store_true", help="git commit + push (implies --write)")
    ap.add_argument("--x", action="store_true", help="also post the tweet to X/Twitter")
    ap.add_argument("--loop", action="store_true", help="run continuously")
    ap.add_argument("--interval", type=int, default=3600, help="loop interval seconds")
    ap.add_argument("--article", metavar="TOPIC", nargs="?", const="",
                    help="write & publish a full blog article (needs ANTHROPIC_API_KEY)")
    a = ap.parse_args()

    commit = a.commit
    write = a.write or a.commit
    dry = not write

    if a.article is not None:
        from fattoo import articles
        art = articles.generate(a.article or None)
        articles.publish(art, commit=commit)
        return

    if a.loop:
        agent.loop(a.interval, commit=commit, post_to_x=a.x)
    else:
        agent.tick(commit=commit, post_to_x=a.x, dry_run=dry)


if __name__ == "__main__":
    main()
