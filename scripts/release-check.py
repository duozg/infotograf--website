#!/usr/bin/env python3
"""Release checklist for the website (noiscut tasks/WEB-PLAN.md Web 6.3). Fails (exit 1) when:
1. /whats-new doesn't show the version that's live on the App Store (asks Apple's public lookup; --offline skips it),
   or shows a newer version that isn't marked "coming soon";
2. /whats-new is out of date with the release notes (run with the notes folder, default ../noiscut-ship/releases);
3. a sitemap <lastmod> is older than the last commit that changed its page (--fix sets it to that date);
4. a page in build.sh is missing from the sitemap (noindex pages don't count).
Usage: python3 scripts/release-check.py [--offline] [--fix] [--notes DIR]"""
import json, os, re, subprocess, sys, urllib.request

APP_STORE_ID = "6761331537"
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
args = sys.argv[1:]
offline, fix = "--offline" in args, "--fix" in args
notes = args[args.index("--notes") + 1] if "--notes" in args else "../noiscut-ship/releases"
errors = []

def vkey(v):
    return [int(x) for x in v.split(".")]

# 1. The live App Store version is on /whats-new.
page = open("whats-new.html").read()
shown = {m.group(1): bool(m.group(2)) for m in re.finditer(r"<h2>Infotograf ([\d.]+)(\s*<small>&middot; coming soon)?", page)}
if not shown:
    errors.append("whats-new.html: no versions found")
if not offline:
    try:
        url = f"https://itunes.apple.com/lookup?id={APP_STORE_ID}&country=gb"
        with urllib.request.urlopen(url, timeout=15) as r:
            live = json.load(r)["results"][0]["version"]
        print(f"App Store (GB): {live}")
        if live not in shown:
            errors.append(f"whats-new.html: App Store has {live}, the page doesn't (python3 scripts/whats-new.py {notes} && python3 scripts/heads.py)")
        elif shown[live]:
            errors.append(f"whats-new.html: {live} is live but still says 'coming soon' (take '(in progress)' off its notes title)")
        for v, soon in shown.items():
            if vkey(v) > vkey(live) and not soon:
                errors.append(f"whats-new.html: {v} isn't on the App Store yet; mark its notes '(in progress)'")
    except Exception as e:  # no network: say so, don't pass silently
        errors.append(f"App Store lookup failed ({e}); rerun, or pass --offline")

# 2. /whats-new matches the notes (regenerate into a temp copy and compare).
if os.path.isdir(notes):
    before = page
    subprocess.run([sys.executable, "scripts/whats-new.py", notes], check=True, capture_output=True)
    subprocess.run([sys.executable, "scripts/heads.py"], check=True, capture_output=True)
    after = open("whats-new.html").read()
    if after != before:
        if not fix:
            open("whats-new.html", "w").write(before)
        errors.append("whats-new.html: out of date with the release notes" + (" (fixed)" if fix else " (--fix rebuilds it)"))
else:
    print(f"(no notes folder at {notes}; skipped the notes comparison)")

# 3 + 4. Sitemap dates and coverage.
LIVE_PAGES = {"/events"}
sitemap = open("sitemap.xml").read()
entries = re.findall(r"<loc>https://infotograf\.com(/[^<]*)</loc><lastmod>([\d-]+)</lastmod>", sitemap)
listed = set()
for path, lastmod in entries:
    if path in LIVE_PAGES:  # served by middleware.ts, fresh from the API every few minutes
        continue
    f = path.lstrip("/") + ".html"
    listed.add(f)
    if not os.path.exists(f):
        errors.append(f"sitemap.xml: {path} has no page ({f})")
        continue
    changed = subprocess.run(["git", "log", "-1", "--format=%cs", "--", f], capture_output=True, text=True).stdout.strip()
    if changed and changed > lastmod:
        if fix:
            sitemap = sitemap.replace(f"<loc>https://infotograf.com{path}</loc><lastmod>{lastmod}</lastmod>",
                                      f"<loc>https://infotograf.com{path}</loc><lastmod>{changed}</lastmod>")
        errors.append(f"sitemap.xml: {path} lastmod {lastmod}, page changed {changed}" + (" (fixed)" if fix else " (--fix)"))
if fix:
    open("sitemap.xml", "w").write(sitemap)

build = open("build.sh").read()
pages = set(re.findall(r"\b([a-z0-9-]+\.html)\b", build)) | {f"guides/{g}" for g in os.listdir("guides") if g.endswith(".html")}
for f in sorted(pages - listed):
    if os.path.exists(f) and 'name="robots" content="noindex"' not in open(f).read():
        errors.append(f"sitemap.xml: {f} is built but not listed (add it, or mark the page noindex)")

if errors:
    print("\n".join(errors))
    sys.exit(0 if fix and all(e.endswith("(fixed)") for e in errors) else 1)
print("release check ok")
