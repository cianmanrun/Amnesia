"""Writes new posts into the frontend feed and (optionally) pushes to GitHub."""
import os
import re
import json
import html
import subprocess
from datetime import datetime, timezone, timedelta
from . import config

try:
    from zoneinfo import ZoneInfo
    _ET = ZoneInfo("America/New_York")  # needs `tzdata` on Windows
except Exception:
    _ET = None


def _now_et():
    if _ET is not None:
        return datetime.now(_ET)
    # self-contained fallback (approx US DST: EDT -4 Apr–Oct, EST -5 otherwise)
    u = datetime.now(timezone.utc)
    offset = -4 if 3 <= u.month <= 10 else -5
    return u + timedelta(hours=offset)


RSS_INDEX = os.path.join(config.FRONTEND_DIR, "rsssynth", "index.html")
INDEX_HTML = os.path.join(config.FRONTEND_DIR, "index.html")
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")


def et_date():
    """Date stamped in US Eastern time, e.g. '18 Jun 2026'."""
    now = _now_et()
    return "%d %s %d" % (now.day, now.strftime("%b"), now.year)


def render_item(post):
    title = html.escape(post.get("title", "untitled"))
    body = html.escape(post.get("body", ""))
    tag = html.escape(post.get("tag", "meta"))
    link = ""
    if post.get("tweet_url"):
        link = ' <a href="%s" target="_blank">view on X &rarr;</a>' % html.escape(post["tweet_url"])
    return ('<div class="item"><h2>%s</h2> <p class="src">%s &middot; <i>%s</i></p> '
            '<p>%s%s</p></div>') % (title, tag, et_date(), body, link)


def prepend_to_feed(item_html):
    """Insert a new item at the top of the feed's post list."""
    with open(RSS_INDEX, encoding="utf-8") as f:
        t = f.read()
    marker = '<div class="posts">'
    i = t.index(marker) + len(marker)
    t = t[:i] + "\n\n" + item_html + t[i:]
    with open(RSS_INDEX, "w", encoding="utf-8", newline="") as f:
        f.write(t)
    _bump_iframe()


def _bump_iframe():
    """Bump the ?v=blueN cache-buster on the feed iframe so the site refreshes."""
    with open(INDEX_HTML, encoding="utf-8") as f:
        t = f.read()
    def repl(m):
        return "rsssynth/?v=blue%d" % (int(m.group(1)) + 1)
    nt = re.sub(r"rsssynth/\?v=blue(\d+)", repl, t)
    if nt != t:
        with open(INDEX_HTML, "w", encoding="utf-8", newline="") as f:
            f.write(nt)


def log_post(post):
    os.makedirs(DATA_DIR, exist_ok=True)
    p = os.path.join(DATA_DIR, "feed_log.json")
    log = []
    if os.path.exists(p):
        try:
            log = json.load(open(p, encoding="utf-8"))
        except Exception:
            log = []
    entry = dict(post)
    entry["date"] = et_date()
    log.insert(0, entry)
    json.dump(log, open(p, "w", encoding="utf-8"), indent=2, ensure_ascii=False)


def recent_titles(n=8):
    """Titles of the last n auto-posts, so the brain can avoid repeating itself."""
    p = os.path.join(DATA_DIR, "feed_log.json")
    if not os.path.exists(p):
        return []
    try:
        log = json.load(open(p, encoding="utf-8"))
        return [e.get("title", "") for e in log[:n]]
    except Exception:
        return []


def git_commit_push(message):
    """Commit the updated frontend and push so GitHub Pages redeploys."""
    root = config.REPO_ROOT
    def run(*args):
        return subprocess.run(["git", "-C", root, *args], check=True,
                              capture_output=True, text=True)
    try:
        run("config", "user.name", config.GIT_NAME)
        run("config", "user.email", config.GIT_EMAIL)
        run("add", "-A")
        run("commit", "-m", message)
        run("push")
        print("[feed] committed + pushed:", message)
        return True
    except subprocess.CalledProcessError as e:
        print("[feed] git failed:", e.stderr or e.stdout)
        return False
