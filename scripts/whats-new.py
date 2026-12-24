#!/usr/bin/env python3
"""Builds whats-new.html from the app's release notes (noiscut/releases/<version>.md), newest first.

Run when a version's notes change:  python3 scripts/whats-new.py ../noiscut/releases
Notes marked "(in progress)" are shown as "Coming soon". The page uses safety.html's head, nav and footer.
"""
import glob, html, os, re, sys

src = sys.argv[1] if len(sys.argv) > 1 else "../noiscut/releases"
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)

def inline(text):
    t = html.escape(text, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"`(.+?)`", r"<code>\1</code>", t)
    return t.replace("→", "&rarr;")

def version_key(path):
    return [int(x) for x in re.findall(r"\d+", os.path.basename(path))]

def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

def render(md, newest):
    """One version as a fold-out section (plan B3): the newest open, older ones folded, with its section names on top."""
    out, in_list, title, soon, sections, ver, skip = [], False, "", False, [], "", False
    for line in md.splitlines():
        if line.startswith("## "):
            # "Store text (paste as is)" is for App Store Connect, not for the public page.
            # "Internal" holds ticket numbers and server notes for us, not for the public page.
            skip = line[3:].strip().lower().startswith(("store text", "internal"))
            if skip and in_list: out.append("      </ul>"); in_list = False
        if skip: continue
        if line.startswith("# "):
            title = line[2:].strip()
            soon = "(in progress)" in title
            title = title.replace("(in progress)", "").strip()
            ver = slug(title)
        elif line.startswith("## "):
            if in_list: out.append("      </ul>"); in_list = False
            name = line[3:].strip(); sections.append(name)
            out.append(f'      <h3 id="{ver}-{slug(name)}">{inline(name)}</h3>')
        elif line.startswith("- "):
            if not in_list: out.append("      <ul>"); in_list = True
            out.append(f"        <li>{inline(line[2:].strip())}</li>")
        elif line.strip() and in_list and line.startswith("  "):
            out[-1] = out[-1][:-5] + " " + inline(line.strip()) + "</li>"
    if in_list: out.append("      </ul>")
    toc = " &middot; ".join(f'<a href="#{ver}-{slug(n)}">{inline(n)}</a>' for n in sections)
    return (f'    <details class="release" id="{ver}"{" open" if newest else ""}>\n'
            f'      <summary><h2>{inline(title)}{" <small>&middot; coming soon</small>" if soon else ""}</h2></summary>\n'
            + (f'      <p class="release-toc">In this version: {toc}</p>\n' if len(sections) > 2 else "")
            + "\n".join(out) + "\n    </details>")

files = sorted(glob.glob(os.path.join(src, "*.md")), key=version_key, reverse=True)
if not files: sys.exit(f"No release notes in {src}")
template = open(os.path.join(root, "safety.html")).read()
head = template[:template.index("  <!-- Page Header -->")]
foot = template[template.index("  <!-- Footer -->"):]
head = head.replace("<title>Safety — Infotograf</title>", "<title>What&rsquo;s new — Infotograf</title>")
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="What changed in each version of Infotograf.">', head)
# The Safety page's own link and share tags don't belong here; scripts/heads.py adds this page's.
head = re.sub(r'\n  <link rel="canonical"[^>]*>', '', head)
head = re.sub(r'\n  <meta (property="og:[a-z_]+"|name="twitter:card")[^>]*>', '', head)
head = head.replace('<a href="/safety" class="nav-link-active">', '<a href="/safety">').replace('<a href="/whats-new">', '<a href="/whats-new" class="nav-link-active">')
body = "\n\n".join(render(open(f).read(), i == 0) for i, f in enumerate(files))
page = head + f'''  <!-- Page Header -->
  <main>
  <div class="content-page-header">
    <h1>What&rsquo;s new</h1>
    <p class="last-updated">Every version of Infotograf, newest first. Tap a version to open it.</p>
  </div>

  <!-- Content -->
  <div class="content-body">

{body}

    <p class="page-next">Questions? <a href="/support">Help</a> &middot; <a href="/guides">Read the guides</a> &middot; <a href="/about#get-the-app">Get Infotograf</a></p>
  </div>
  </main>

''' + foot
open(os.path.join(root, "whats-new.html"), "w").write(page)
print(f"whats-new.html: {len(files)} versions")
