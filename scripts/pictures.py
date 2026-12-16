"""Wraps every <img src="/images/showcase/….jpg"> (and quentin.jpg) in a <picture> with the WebP copies from
scripts/images.py, and adds width/height so the page doesn't jump while photos load. Safe to run again.
Usage: python3 scripts/pictures.py about.html guides.html"""
import re, sys
from PIL import Image

IMG = re.compile(r'<img [^>]*src="(/images/(?:showcase/[^"]+|quentin)\.(?:jpg|png))"[^>]*>')

def already_wrapped(s, start):
    before = s[max(0, start - 400):start]
    return before.rfind("<picture>") > before.rfind("</picture>")

def wrap(tag, src):
    base = src.rsplit(".", 1)[0]
    w, h = Image.open(src.lstrip("/")).size
    if "width=" not in tag:
        tag = tag.replace("<img ", f'<img width="{w}" height="{h}" ', 1)
    if "decoding=" not in tag:
        tag = tag.replace("<img ", '<img decoding="async" ', 1)
    sizes = "(max-width: 768px) 34vw, 240px" if "showcase" in src else "(max-width: 768px) 60vw, 360px"
    return (f'<picture><source type="image/webp" srcset="{base}-300.webp 300w, {base}.webp {w}w" sizes="{sizes}">'
            f"{tag}</picture>")

for page in sys.argv[1:]:
    s, out, last = open(page).read(), [], 0
    for m in IMG.finditer(s):
        out.append(s[last:m.start()])
        out.append(m.group(0) if already_wrapped(s, m.start()) else wrap(m.group(0), m.group(1)))
        last = m.end()
    out.append(s[last:])
    new = "".join(out)
    if new != s:
        open(page, "w").write(new)
    print(page, new.count("<picture>"), "pictures")
