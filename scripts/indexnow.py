#!/usr/bin/env python3
"""Tells Bing (and the other IndexNow engines; Bing also feeds ChatGPT search and Copilot) which pages changed, so
they recrawl in minutes instead of weeks. CI runs it after a push to main: it sends every sitemap URL whose <lastmod>
is today (release-check keeps lastmod right). --all sends the whole sitemap. The key file <key>.txt at the site root
proves we own the site; the key is public by design. Usage: python3 scripts/indexnow.py [--all]"""
import datetime, glob, json, os, re, sys, time, urllib.request
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOST = "infotograf.com"
key = next(os.path.basename(f)[:-4] for f in glob.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}\.txt", os.path.basename(f)))
sitemap = open("sitemap.xml").read()
today = datetime.date.today().isoformat()
urls = [u for u, d in re.findall(r"<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>", sitemap) if "--all" in sys.argv or d == today]
if not urls:
    print("indexnow: nothing changed today"); sys.exit(0)
key_url = f"https://{HOST}/{key}.txt"
for _ in range(30):  # wait for the deploy that carries the key file (first run) to go live
    try:
        if urllib.request.urlopen(key_url, timeout=10).read().decode().strip() == key: break
    except Exception: pass
    time.sleep(10)
else:
    print(f"indexnow: {key_url} not live yet; skipped"); sys.exit(0)
time.sleep(60)  # give the new pages themselves a minute to deploy
body = json.dumps({"host": HOST, "key": key, "keyLocation": key_url, "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", body, {"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=20) as r:
        print(f"indexnow: {r.status} for {len(urls)} URL(s)")
except urllib.error.HTTPError as e:
    print(f"indexnow: HTTP {e.code} {e.read()[:200]!r}"); sys.exit(0)  # never fail the build over this
