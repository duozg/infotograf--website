"""Every static page gets the same icons, a canonical link and share-preview tags (built from its own <title> and
description). Pages that already have their own og tags keep them. Safe to run again. Usage: python3 scripts/heads.py"""
import glob, re, html
SITE = "https://infotograf.com"
IMAGE = SITE + "/images/showcase/lobby-live-dark.jpg"
ICONS = ('<link rel="icon" type="image/png" sizes="32x32" href="/images/icons/favicon-32.png">\n'
         '  <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">\n'
         '  <link rel="manifest" href="/site.webmanifest">')
for page in sorted(p for p in glob.glob("*.html") if p != "404.html"):  # the 404 page is never indexed
    s = o = open(page).read()
    slug = page[:-5]
    url = f"{SITE}/{slug}"
    s = re.sub(r'<link rel="icon"[^\n]*>', ICONS, s, count=1) if "apple-touch-icon" not in s else s
    if 'rel="canonical"' not in s:
        s = s.replace("</title>", f'</title>\n  <link rel="canonical" href="{url}">', 1)
    if 'property="og:title"' not in s:
        title = html.unescape(re.search(r"<title>(.*?)</title>", s).group(1)).replace(" — Infotograf", "")
        m = re.search(r'<meta name="description" content="([^"]*)"', s)
        desc = m.group(1) if m else "Photos and live rooms with friends. Talk, learn and play. No algorithm."
        tags = (f'\n  <meta property="og:title" content="{html.escape(title)}">'
                f'\n  <meta property="og:description" content="{desc}">'
                f'\n  <meta property="og:image" content="{IMAGE}">'
                f'\n  <meta property="og:type" content="website">'
                f'\n  <meta property="og:url" content="{url}">'
                f'\n  <meta property="og:site_name" content="Infotograf">'
                f'\n  <meta name="twitter:card" content="summary_large_image">')
        s = s.replace(f'<link rel="canonical" href="{url}">', f'<link rel="canonical" href="{url}">' + tags, 1)
    if s != o:
        open(page, "w").write(s)
        print("updated", page)
