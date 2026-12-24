// Share pages for infotograf.com (website WEB-PLAN Web 1 + 3): /@user, /p/:id and /h/:id, for people and link
// previews alike. Public data only: the API hides private accounts' photos and hidden posts from a logged-out
// viewer (postVisibleTo). Federation is off, so /ap, /nodeinfo and /.well-known proxying are gone (they 404).
// /events and /events/:id live in events.ts (they use the helpers below).
import { eventPage, eventsList } from "./events";
const RAILWAY_BASE = "https://noiscut-api-production.up.railway.app";
const APP_STORE_ID = "6761331537";
const GET_APP_URL = "https://infotograf.com/about#get-the-app";
// Google Play has no public listing yet (closed testing). When it opens, set this to true: the Play button then
// carries the invite through the install (Play Install Referrer, plan 3.6).
const PLAY_LIVE = false;
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.infotograf.android";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const absolute = (url?: string | null) => (url ? (url.startsWith("http") ? url : `${RAILWAY_BASE}${url}`) : "");

type Page = {
  path: string;
  title: string;
  text: string;
  image: string;
  owner: string;
  index?: boolean;
  body?: string; // extra HTML under the card (the profile grid)
  invite?: boolean; // a Hangout invite: offer "open your invite" after installing
  jsonLd?: object;
  profile?: { name: string; username: string; bio: string; avatar: string }; // a profile header instead of the photo card
  noCard?: boolean; // the body brings its own cards (events)
};

/** One small page: preview tags, a card, "Open in Infotograf" and store buttons. Styles and script are files (CSP). */
function sharePage(p: Page): string {
  const link = `https://infotograf.com${p.path}`;
  const t = escapeHtml(p.title), d = escapeHtml(p.text), img = escapeHtml(p.image);
  const androidOpen = `intent://infotograf.com${p.path}#Intent;scheme=https;package=com.infotograf.android;S.browser_fallback_url=${encodeURIComponent(GET_APP_URL)};end`;
  const play = PLAY_LIVE
    ? `<a class="hero-cta hero-cta--secondary" href="${escapeHtml(`${PLAY_URL}&referrer=${encodeURIComponent(`link=${p.path}`)}`)}">Get it on Google Play</a>`
    : `<a class="hero-cta hero-cta--secondary" href="/android">Android: join the test</a>`;
  const ld = p.jsonLd ? `<script type="application/ld+json">${JSON.stringify(p.jsonLd).replace(/</g, "\\u003c")}</script>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t}</title>
  ${p.index ? `<link rel="canonical" href="${escapeHtml(link)}">` : `<meta name="robots" content="noindex">`}
  <meta name="description" content="${d}">
  <meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${escapeHtml(link)}">
  <meta property="og:site_name" content="Infotograf">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  <meta property="og:url" content="${escapeHtml(link)}">
  ${img ? `<meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`}
  <meta name="theme-color" content="#3b5e8a">
  <link rel="icon" type="image/png" sizes="32x32" href="/images/icons/favicon-32.png">
  <link rel="stylesheet" href="/css/style.css?v=12">
  <link rel="stylesheet" href="/css/share.css?v=5">
  ${ld}
</head>
<body>
  <nav class="nav"><div class="nav-inner"><a href="/about" class="nav-logo">Infotograf</a></div></nav>
  <main class="share">
    ${p.noCard ? `<h1 class="share-title">${escapeHtml(p.title.replace(/ \| Infotograf$/, ""))}</h1>` : p.profile ? `<div class="share-card share-profile">
      ${p.profile.avatar ? `<img class="share-avatar" src="${escapeHtml(p.profile.avatar)}" alt="" width="72" height="72">` : `<span class="share-avatar"></span>`}
      <div><h1 class="share-name">${escapeHtml(p.profile.name)}</h1><p class="share-handle">@${escapeHtml(p.profile.username)}</p>${p.profile.bio ? `<p class="share-bio">${escapeHtml(p.profile.bio)}</p>` : ""}</div>
    </div>` : `<div class="share-card">
      ${img ? `<img src="${img}" alt="${escapeHtml(p.owner ? "Photo by @" + p.owner : p.title)}">` : ""}
      <div class="share-body">${p.owner ? `<a href="/@${escapeHtml(p.owner)}"><b>@${escapeHtml(p.owner)}</b></a> ` : `<b>${t}</b><br>`}${d}</div>
    </div>`}
    ${p.body ?? ""}
    <div class="share-actions">
      <a class="hero-cta" href="${escapeHtml(androidOpen)}" id="open-android" hidden>Open in Infotograf</a>
      <a class="hero-cta" href="https://apps.apple.com/app/id${APP_STORE_ID}">Get Infotograf on the App Store</a>
      ${play}
      ${p.invite ? `<p class="share-note">Hangouts are for people 18 and over.<br>Just installed the app? Tap <b>Open</b> in the banner at the top of this page, or tap the invite link again where you got it.</p>` : ""}
      <a href="/about">What is Infotograf?</a>
    </div>
  </main>
  <script src="/js/share.js?v=2"></script>
</body>
</html>`;
}

const html = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Edge cache: repeat visits are fast; a deleted post or a changed profile shows within 5 minutes.
      "Cache-Control": status === 200 ? "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" : "public, max-age=60, s-maxage=60",
    },
  });

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${RAILWAY_BASE}/api${path}`, { headers: { Accept: "application/json" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type Profile = { id: string; username: string; displayName?: string | null; bio?: string | null; avatarUrl?: string | null; isPrivate?: boolean; inSearch?: boolean };
type Post = { id: string; caption?: string | null; imageUrl?: string; thumbnailUrl?: string; altText?: string | null; username?: string; inSearch?: boolean };

async function profilePage(username: string): Promise<Response> {
  const path = `/@${username}`;
  const profile = await getJson<Profile>(`/users/${encodeURIComponent(username)}`);
  if (!profile) {
    return html(sharePage({ path, title: "This account isn't available", text: "It may have been deleted or renamed.", image: "", owner: "" }), 404);
  }
  const name = profile.displayName || profile.username;
  const title = `${name} (@${profile.username}) on Infotograf`;
  const text = (profile.bio ?? "").slice(0, 300) || (profile.isPrivate ? "This account is private." : "Photos on Infotograf");
  let body = "";
  if (!profile.isPrivate) {
    // The logged-out list already leaves out hidden posts and private accounts (postVisibleTo).
    const list = await getJson<{ posts: Post[] }>(`/posts/user/${profile.id}`);
    const posts = (list?.posts ?? []).slice(0, 9);
    if (posts.length) {
      body = `<div class="share-grid">${posts.map((p) => {
        const src = escapeHtml(absolute(p.thumbnailUrl || p.imageUrl));
        const alt = escapeHtml(p.altText || (p.caption ?? "").slice(0, 120) || `Photo by @${profile.username}`);
        return `<a href="/p/${escapeHtml(p.id)}"><img src="${src}" alt="${alt}" loading="lazy" width="300" height="300"></a>`;
      }).join("")}</div>`;
    }
  }
  const index = profile.inSearch === true;
  return html(sharePage({
    path, title, text, image: absolute(profile.avatarUrl), owner: "", index, body,
    profile: { name, username: profile.username, bio: (profile.bio ?? "").slice(0, 500), avatar: absolute(profile.avatarUrl) },
    jsonLd: index ? {
      "@context": "https://schema.org", "@type": "ProfilePage",
      mainEntity: { "@type": "Person", name, alternateName: `@${profile.username}`, description: profile.bio || undefined, image: absolute(profile.avatarUrl) || undefined },
    } : undefined,
  }));
}

async function postPage(id: string): Promise<Response> {
  const path = `/p/${id}`;
  const post = await getJson<Post>(`/posts/${id}`);
  if (!post) {
    return html(sharePage({ path, title: "This photo isn't available", text: "It may be private or deleted.", image: "", owner: "" }), 404);
  }
  const owner = post.username ?? "";
  const image = absolute(post.imageUrl || post.thumbnailUrl);
  const index = post.inSearch === true;
  return html(sharePage({
    path, title: owner ? `@${owner} on Infotograf` : "A photo on Infotograf",
    text: (post.caption ?? "").slice(0, 300) || "A photo on Infotograf", image, owner, index,
    jsonLd: index && image ? {
      "@context": "https://schema.org", "@type": "ImageObject", contentUrl: image,
      caption: post.caption || undefined, creator: owner ? { "@type": "Person", alternateName: `@${owner}` } : undefined,
    } : undefined,
  }));
}

export default async function middleware(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url);

  const at = url.pathname.match(/^\/@([a-zA-Z0-9._]{1,30})$/);
  if (at) return profilePage(at[1]);

  const post = url.pathname.match(/^\/p\/([A-Za-z0-9-]{8,64})$/);
  if (post) return postPage(post[1]);

  // Hangout invites show nothing about the room (it may be friends-only); the app decides who can join.
  const hangout = url.pathname.match(/^\/h\/([A-Za-z0-9-]{8,64})$/);
  if (hangout) {
    return html(sharePage({
      path: url.pathname, title: "A Hangout on Infotograf",
      text: "You're invited to a live Hangout. Open it in the app to join.", image: "", owner: "", invite: true,
    }));
  }

  if (url.pathname === "/events" || url.pathname === "/events/") return eventsList(eventHelpers);
  const event = url.pathname.match(/^\/events\/([A-Za-z0-9-]{8,64})$/);
  if (event) return eventPage(event[1], eventHelpers);

  return undefined;
}

const eventHelpers = {
  escapeHtml, absolute, getJson, html,
  page: (p: { path: string; title: string; text: string; body: string; index: boolean; jsonLd?: object }) =>
    sharePage({ ...p, image: "", owner: "", noCard: true }),
};

export const config = {
  matcher: ["/@:path*", "/p/:path*", "/h/:path*", "/events", "/events/:path*"],
};
