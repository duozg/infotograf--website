// /events and /events/:id (noiscut tasks/GROWTH-PLAN.md G0.4, S1/S2): live sessions staff put on the website with
// the host's OK, from GET /api/public/events. Each session has its own page with Event structured data (Google only
// shows event results for single-event pages). Times are shown in UK time; js/events.js adds the viewer's own time.
// middleware.ts passes in its page helpers, so this file has no imports.

export type PublicEvent = {
  id: string; title: string; topic: string; language: string | null; motion: string | null;
  startsAt: string; minutes: number; repeatWeekly: boolean; going: number;
  host: { username: string; displayName: string | null; avatarUrl: string | null };
};

type Helpers = {
  escapeHtml: (s: string) => string;
  absolute: (url?: string | null) => string;
  getJson: <T>(path: string) => Promise<T | null>;
  page: (p: { path: string; title: string; text: string; body: string; index: boolean; jsonLd?: object }) => string;
  html: (body: string, status?: number) => Response;
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", es: "Spanish", fr: "French", de: "German", it: "Italian", pt: "Portuguese", ja: "Japanese",
  ko: "Korean", zh: "Chinese", vi: "Vietnamese", ar: "Arabic", ru: "Russian", hi: "Hindi", tr: "Turkish",
};
const languageName = (code: string | null) => (code ? LANGUAGE_NAMES[code] ?? code.toUpperCase() : null);

const ukTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + " UK time";

/** One line about the session, for the description and the card. */
function about(e: PublicEvent): string {
  const lang = languageName(e.language);
  if (e.motion) return e.motion;
  if (e.topic === "Language" && lang) return `Free live conversation practice in ${lang}. Talk on stage or just listen.`;
  if (e.topic === "Music") return "A free live music hangout. Play, sing or just listen.";
  if (e.topic === "Gaming") return "A free live game night with word and drawing games.";
  return "A free live hangout. Talk on stage or just listen.";
}

const hostName = (e: PublicEvent) => e.host.displayName || e.host.username;

function card(e: PublicEvent, h: Helpers, linkTitle: boolean): string {
  const x = h.escapeHtml;
  const title = linkTitle ? `<a href="/events/${x(e.id)}"><b>${x(e.title)}</b></a>` : `<b>${x(e.title)}</b>`;
  return `<div class="share-card event-card"><div class="share-body">
    ${title}
    <p class="event-when"><time datetime="${x(e.startsAt)}">${x(ukTime(e.startsAt))}</time>${e.repeatWeekly ? " · every week" : ""}</p>
    <p>${x(about(e))}</p>
    <p class="event-meta">Hosted by <a href="/@${x(e.host.username)}">@${x(e.host.username)}</a>${e.going > 1 ? ` · ${e.going} going` : ""}</p>
  </div></div>`;
}

const HOW = `<div class="share-note event-how"><p><b>How to join:</b> get Infotograf, then open <b>Hangouts › Coming up</b> and tap
  <b>Remind me</b>. When it starts, tap the room to join. You can just listen, or ask to speak.</p>
  <p>Free. Hangouts are for people 18 and over.</p></div>`;

function eventLd(e: PublicEvent, h: Helpers) {
  const url = `https://infotograf.com/events/${e.id}`;
  const start = new Date(e.startsAt);
  return {
    "@context": "https://schema.org", "@type": "Event",
    name: e.title, description: about(e), url,
    startDate: start.toISOString(), endDate: new Date(start.getTime() + e.minutes * 60_000).toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url },
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "GBP", availability: "https://schema.org/InStock", url },
    inLanguage: e.language ?? undefined,
    image: h.absolute(e.host.avatarUrl) || undefined,
    organizer: { "@type": "Person", name: hostName(e), url: `https://infotograf.com/@${e.host.username}` },
    typicalAgeRange: "18-",
  };
}

export async function eventsList(h: Helpers): Promise<Response> {
  const data = await h.getJson<{ events: PublicEvent[] }>("/public/events");
  const events = data?.events ?? [];
  const body = events.length
    ? `<div class="event-list">${events.map((e) => card(e, h, true)).join("")}</div>${HOW}`
    : `<div class="share-note"><p>Nothing is on the calendar this week yet. People hang out live in the app every day: open
       <b>Hangouts</b> to see who's on.</p></div>`;
  return h.html(h.page({
    path: "/events", index: true,
    title: "Live sessions: free conversation practice and hangouts | Infotograf",
    text: "Free live sessions on Infotograf: English conversation practice, language exchange, music and game nights. Join from the app, talk or just listen.",
    body,
  }));
}

export async function eventPage(id: string, h: Helpers): Promise<Response> {
  const e = await h.getJson<PublicEvent>(`/public/events/${encodeURIComponent(id)}`);
  if (!e) {
    return h.html(h.page({
      path: `/events/${id}`, index: false, title: "This session isn't on any more",
      text: "It may have finished or been cancelled.", body: `<div class="share-note"><p><a href="/events">See what's on</a></p></div>`,
    }), 404);
  }
  return h.html(h.page({
    path: `/events/${e.id}`, index: true,
    title: `${e.title}: ${ukTime(e.startsAt)} | Infotograf`,
    text: `${about(e)} ${ukTime(e.startsAt)}${e.repeatWeekly ? ", every week" : ""}. Hosted by @${e.host.username}.`,
    body: `${card(e, h, false)}${HOW}<p class="share-note"><a href="/events">More sessions</a></p>`,
    jsonLd: eventLd(e, h),
  }));
}
