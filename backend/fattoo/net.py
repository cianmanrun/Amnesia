"""Tiny HTTP helper with retries + backoff (the network here is flaky)."""
import time
import requests

UA = {"User-Agent": "fattoo-agent/0.2 (+https://fattoo.fun)"}


def get_json(url, params=None, tries=3, timeout=20):
    for i in range(tries):
        try:
            r = requests.get(url, params=params, headers=UA, timeout=timeout)
            r.raise_for_status()
            return r.json()
        except Exception as e:
            if i == tries - 1:
                print("[net] GET failed:", url, "->", e)
                return None
            time.sleep(1.5 * (i + 1))


def post_json(url, payload, tries=3, timeout=20):
    for i in range(tries):
        try:
            r = requests.post(url, json=payload, headers=UA, timeout=timeout)
            r.raise_for_status()
            return r.json()
        except Exception as e:
            if i == tries - 1:
                print("[net] POST failed:", url, "->", e)
                return None
            time.sleep(1.5 * (i + 1))
