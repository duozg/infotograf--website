"""Writes Cloudflare Pages' _redirects and _headers from vercel.json, so both hosts behave the same while the site
moves (WEB-PLAN DW4: Vercel Hobby is non-commercial only). Usage: python3 scripts/cloudflare.py"""
import json
v = json.load(open("vercel.json"))
lines = ["# Cloudflare Pages redirects, generated from vercel.json by scripts/cloudflare.py. Edit vercel.json, then re-run it."]
for r in v["redirects"]:
    lines.append(f"{r['source'].replace(':path*', '*')} {r['destination']} {301 if r['permanent'] else 302}")
open("_redirects", "w").write("\n".join(lines) + "\n")
conv = {"/(.*)": "/*", "/css/(.*)": "/css/*", "/images/(.*)": "/images/*"}
h = ["# Cloudflare Pages headers, generated from vercel.json by scripts/cloudflare.py."]
for blk in v["headers"]:
    h.append(conv.get(blk["source"], blk["source"]))
    for kv in blk["headers"]:
        h.append(f"  {kv['key']}: {kv['value']}")
    if blk["source"] == "/(.*)":  # Vercel adds HSTS itself; Cloudflare Pages doesn't
        h.append("  Strict-Transport-Security: max-age=63072000")
open("_headers", "w").write("\n".join(h) + "\n")
print("wrote _redirects and _headers")
