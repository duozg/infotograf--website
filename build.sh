#!/bin/bash
# infotograf.com is a static site + middleware.ts (share pages). The old React web app was retired on
# 22 Dec 2026 (noiscut tasks/WEB-PLAN.md Web 1); its routes redirect in vercel.json.
set -e

echo "==> Cleaning output directory"
rm -rf _out
mkdir -p _out

echo "==> Copying the static site"
cp -r css images js guides .well-known _out/
for f in about.html guides.html safety.html whats-new.html privacy.html terms.html support.html guidelines.html fediverse.html supporters.html child-safety.html delete-account.html android.html 404.html robots.txt sitemap.xml site.webmanifest 351f2e875d6fdc2776e2fe27b5713052.txt; do
  [ -f "$f" ] && cp "$f" _out/
done

if [ -n "$CF_PAGES" ]; then
  echo "==> Cloudflare Pages: redirects, headers and which paths run the share-page function"
  cp _redirects _headers _out/
  printf '%s\n' '{"version":1,"include":["/@*","/p/*","/h/*","/events","/events/*"],"exclude":[]}' > _out/_routes.json
fi

echo "==> Build complete. Output in _out/"
