const RAILWAY_BASE = "https://noiscut-api-production.up.railway.app";

const BOT_UA_PATTERNS = [
  "Mastodon",
  "Googlebot",
  "Twitterbot",
  "facebookexternalhit",
  "LinkedInBot",
  "Slackbot",
  "Discordbot",
  "WhatsApp",
  "Pleroma",
  "Misskey",
  "Akkoma",
  "Pixelfed",
];

function isBot(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERNS.some((pattern) => userAgent.includes(pattern));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Countries allowed to register — Five Eyes + EU 27
const ALLOWED_COUNTRIES = new Set([
  "AU","US","GB","CA","NZ","VN",
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR",
  "DE","GR","HU","IE","IT","LV","LT","LU","MT","NL",
  "PL","PT","RO","SK","SI","ES","SE",
]);

const APP_STORE_ID = "6761331537";
const GET_APP_URL = "https://infotograf.com/about#get-the-app";

/** One small page for a shared post or Hangout: preview tags, the photo, "Open in Infotograf" and store buttons. */
function sharePage(p: { path: string; title: string; text: string; image: string; owner: string; index?: boolean }): string {
  const link = `https://infotograf.com${p.path}`;
  const t = escapeHtml(p.title), d = escapeHtml(p.text), img = escapeHtml(p.image);
  const androidOpen = `intent://infotograf.com${p.path}#Intent;scheme=https;package=com.infotograf.android;S.browser_fallback_url=${encodeURIComponent(GET_APP_URL)};end`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t}</title>
  ${p.index ? "" : `<meta name="robots" content="noindex">`}
  <meta name="description" content="${d}">
  <meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${escapeHtml(link)}">
  <meta property="og:site_name" content="Infotograf">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  <meta property="og:url" content="${escapeHtml(link)}">
  ${img ? `<meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`}
  <meta name="theme-color" content="#3b5e8a">
  <link rel="stylesheet" href="/css/style.css?v=7">
  <style>
    .share { max-width: 480px; margin: 0 auto; padding: 24px 16px 48px; }
    .share-card { background: var(--bg-card-light); border: 1px solid var(--border-primary-light); border-radius: 4px; overflow: hidden; }
    .share-card img { display: block; width: 100%; height: auto; }
    .share-body { padding: 14px 16px; color: var(--text-primary-light); font-size: 15px; line-height: 1.5; }
    .share-body b { color: var(--text-link-light); }
    .share-actions { display: flex; flex-direction: column; gap: 10px; margin-top: 18px; text-align: center; }
    .share-actions [hidden] { display: none; }
  </style>
</head>
<body>
  <nav class="nav"><div class="nav-inner"><a href="/about" class="nav-logo">Infotograf</a></div></nav>
  <main class="share">
    <div class="share-card">
      ${img ? `<img src="${img}" alt="${escapeHtml(p.owner ? "Photo by @" + p.owner : "Photo")}">` : ""}
      <div class="share-body">${p.owner ? `<b>@${escapeHtml(p.owner)}</b> ` : `<b>${t}</b><br>`}${d}</div>
    </div>
    <div class="share-actions">
      <a class="hero-cta" href="${escapeHtml(androidOpen)}" id="open-android" hidden>Open in Infotograf</a>
      <a class="hero-cta" href="https://apps.apple.com/app/id${APP_STORE_ID}">Get Infotograf on the App Store</a>
      <span class="hero-cta hero-cta--secondary hero-cta--soon">Coming soon to Google Play</span>
      <a href="/about" style="color:var(--text-link-light)">What is Infotograf?</a>
    </div>
  </main>
  <script>if (/Android/i.test(navigator.userAgent)) document.getElementById("open-android").hidden = false;</script>
</body>
</html>`;
}

export default async function middleware(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url);

  // ── Geo-block registration page for non-whitelisted countries ──
  if (url.pathname === "/register") {
    const country = (request as any).geo?.country as string | undefined;
    if (country && !ALLOWED_COUNTRIES.has(country)) {
      return new Response(
        `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Not Available</title>` +
        `<style>body{font-family:-apple-system,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#1c1a1b;color:#e8e6e7;}` +
        `.msg{text-align:center;max-width:400px;padding:40px;}.msg h1{font-weight:200;font-size:24px;margin-bottom:16px;}.msg p{color:#8a8889;font-size:15px;}</style></head>` +
        `<body><div class="msg"><h1>Infotograf is not available in your region yet.</h1><p>We're working on expanding to more countries.</p></div></body></html>`,
        { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }
  }

  // ── @username public profile routes ──
  const atMatch = url.pathname.match(/^\/@([a-zA-Z0-9._]+)$/);
  if (atMatch) {
    const username = atMatch[1];
    const ua = request.headers.get("User-Agent");

    if (isBot(ua)) {
      try {
        const res = await fetch(
          `${RAILWAY_BASE}/api/users/${username}`,
          { headers: { Accept: "application/json" } }
        );

        if (!res.ok) return undefined;

        const profile = (await res.json()) as {
          username?: string;
          displayName?: string;
          bio?: string;
          avatarUrl?: string;
          inSearch?: boolean; // the owner opted in and has 3+ public photos (noiscut specs/profile-search.md)
        };

        const displayName = profile.displayName || profile.username || username;
        const bio = profile.bio || "Photos on Infotograf";
        const avatarUrl = profile.avatarUrl
          ? profile.avatarUrl.startsWith("http")
            ? profile.avatarUrl
            : `${RAILWAY_BASE}${profile.avatarUrl}`
          : "";
        const profileUrl = `https://infotograf.com/@${username}`;
        const apUrl = `https://infotograf.com/ap/users/${username}`;

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>@${escapeHtml(username)} on Infotograf</title>
  ${profile.inSearch ? "" : `<meta name="robots" content="noindex" />`}
  <meta property="og:title" content="@${escapeHtml(username)} on Infotograf" />
  <meta property="og:description" content="${escapeHtml(bio)}" />
  <meta property="og:image" content="${escapeHtml(avatarUrl)}" />
  <meta property="og:url" content="${escapeHtml(profileUrl)}" />
  <meta property="og:type" content="profile" />
  <meta property="og:site_name" content="Infotograf" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="@${escapeHtml(username)} on Infotograf" />
  <meta name="twitter:description" content="${escapeHtml(bio)}" />
  <meta name="twitter:image" content="${escapeHtml(avatarUrl)}" />
  <meta name="description" content="${escapeHtml(bio)}" />
  <link rel="alternate" type="application/activity+json" href="${escapeHtml(apUrl)}" />
</head>
<body>
  <h1>${escapeHtml(displayName)} (@${escapeHtml(username)})</h1>
  <p>${escapeHtml(bio)}</p>
  <p><a href="${escapeHtml(profileUrl)}">View profile on Infotograf</a></p>
</body>
</html>`;

        return new Response(html, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      } catch {
        // On error, fall through to SPA
        return undefined;
      }
    }

    // Normal browser — let the SPA handle it
    return undefined;
  }

  // ── Share pages: /p/:id (a public post) and /h/:id (a Hangout invite), for people and link previews ──
  // Public data only: the API hides private accounts' posts from a logged-out viewer. Hangout pages show
  // nothing about the room (it may be friends-only); the app decides who can join.
  const postMatch = url.pathname.match(/^\/p\/([A-Za-z0-9-]{8,64})$/);
  const hangoutMatch = url.pathname.match(/^\/h\/([A-Za-z0-9-]{8,64})$/);
  if (postMatch || hangoutMatch) {
    const path = url.pathname;
    let title = "A Hangout on Infotograf";
    let text = "You're invited to a live Hangout. Open it in the app to join.";
    let image = "";
    let owner = "";
    let index = false; // Hangout invites never; a photo only when its owner is in search
    if (postMatch) {
      title = "This photo isn't available";
      text = "It may be private or deleted.";
      try {
        const res = await fetch(`${RAILWAY_BASE}/api/posts/${postMatch[1]}`, { headers: { Accept: "application/json" } });
        if (res.ok) {
          const post = (await res.json()) as { username?: string; caption?: string | null; imageUrl?: string; thumbnailUrl?: string; inSearch?: boolean };
          index = post.inSearch === true;
          owner = post.username ?? "";
          title = owner ? `@${owner} on Infotograf` : "A photo on Infotograf";
          text = (post.caption ?? "").slice(0, 300) || "A photo on Infotograf";
          const raw = post.imageUrl || post.thumbnailUrl || "";
          image = raw ? (raw.startsWith("http") ? raw : `${RAILWAY_BASE}${raw}`) : "";
        }
      } catch { /* show the "isn't available" page */ }
    }
    return new Response(sharePage({ path, title, text, image, owner, index }), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" },
    });
  }

  // Our own files in /.well-known (security.txt, app links for iOS + Android) are served by the site, not the API.
  if (url.pathname === "/.well-known/security.txt" || url.pathname === "/.well-known/apple-app-site-association" || url.pathname === "/.well-known/assetlinks.json") return undefined;

  if (url.pathname.startsWith("/.well-known/") || url.pathname.startsWith("/nodeinfo/") || url.pathname.startsWith("/ap/")) {
    const target = `${RAILWAY_BASE}${url.pathname}${url.search}`;

    // Build upstream headers — forward relevant ones for ActivityPub
    const upstreamHeaders: Record<string, string> = {
      Accept: request.headers.get("Accept") || "application/json",
    };

    // Forward signature and content headers for POST (inbox) requests
    // Note: don't forward "host" — let fetch set it for the Railway target
    const forwardHeaders = ["content-type", "signature", "digest", "date"];
    for (const h of forwardHeaders) {
      const val = request.headers.get(h);
      if (val) upstreamHeaders[h] = val;
    }

    // Forward the request with its original method and body
    const isPost = request.method === "POST" || request.method === "PUT";
    const upstream = await fetch(target, {
      method: request.method,
      headers: upstreamHeaders,
      body: isPost ? await request.text() : undefined,
    });

    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  return undefined;
}

export const config = {
  matcher: ["/@:path*", "/p/:path*", "/h/:path*", "/.well-known/:path*", "/nodeinfo/:path*", "/ap/:path*"],
};
