"""Makes light WebP copies of the site's photos: <name>.webp (full size) and <name>-300.webp, next to the original.
Run after adding or changing a photo: python3 scripts/images.py   (needs Pillow with WebP)."""
import glob, os
from PIL import Image

SOURCES = glob.glob("images/showcase/*.jpg") + glob.glob("images/showcase/*.png") + ["images/quentin.jpg"]
for src in SOURCES:
    base, _ = os.path.splitext(src)
    im = Image.open(src).convert("RGB")
    im.save(base + ".webp", "WEBP", quality=78, method=6)
    small = im.copy()
    small.thumbnail((300, 10_000))
    small.save(base + "-300.webp", "WEBP", quality=78, method=6)
    print(f"{src}: {im.size[0]}x{im.size[1]} → {os.path.getsize(base + '.webp')//1024} KB / {os.path.getsize(base + '-300.webp')//1024} KB")
