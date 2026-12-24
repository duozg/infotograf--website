"""Checks the built site in _out/ (run after `npm run build`; CI runs it on every push):
1. every internal link and image points at a page, a rewrite, a redirect or a file that exists;
2. no inline <style>, style="" or inline <script> (the CSP blocks them; JSON-LD data blocks are fine);
3. every page has a <title> and lang="en". Usage: python3 scripts/check-site.py"""
import glob, json, os, re, sys
OUT = "_out"
v = json.load(open("vercel.json"))
routes = {r["source"] for r in v.get("rewrites", [])} | {r["source"] for r in v.get("redirects", [])}
dynamic = re.compile(r"^/(@[A-Za-z0-9._]+|p/[A-Za-z0-9-]+|h/[A-Za-z0-9-]+|events(/[A-Za-z0-9-]+)?|guides/[a-z-]+)$")  # share pages + events: middleware.ts
errors = []
pages = glob.glob(f"{OUT}/*.html") + glob.glob(f"{OUT}/guides/*.html")
for page in pages:
    s = open(page).read()
    name = page[len(OUT) + 1:]
    if "<title>" not in s: errors.append(f"{name}: no <title>")
    if not re.search(r'<html lang="en(-GB)?"', s): errors.append(f"{name}: no lang=\"en\"")
    if re.search(r"<style[\s>]", s): errors.append(f"{name}: inline <style> (move it to css/)")
    if re.search(r'\sstyle="', s): errors.append(f"{name}: style=\"\" attribute (use a class)")
    for m in re.finditer(r"<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>", s):
        errors.append(f"{name}: inline <script> (move it to js/)")
    for url in re.findall(r'(?:href|src)="(/[^"#?]*)', s):
        path = url.rstrip("/") or "/"
        if path in routes or dynamic.match(path): continue
        if os.path.exists(OUT + path) or os.path.exists(OUT + path + ".html"): continue
        errors.append(f"{name}: broken link {url}")
print(f"checked {len(pages)} pages")
if errors:
    print("\n".join(sorted(set(errors))))
    sys.exit(1)
print("ok")
