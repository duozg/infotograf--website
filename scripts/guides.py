# Source of the guides/<topic>.html pages. Edit the text here, then: python3 scripts/guides.py
"""Writes guides/<topic>.html in the website repo (run with the repo as the working directory).
Each page: one topic, steps that already were on /guides, real shots, a few honest questions."""
import os

SITE = "https://infotograf.com"
STORE = "https://apps.apple.com/app/id6761331537"

def shot(name, alt):
    return (f'<picture><source type="image/webp" srcset="/images/showcase/{name}-300.webp 300w, '
            f'/images/showcase/{name}.webp 554w" sizes="(max-width: 768px) 34vw, 240px"><img decoding="async" '
            f'width="554" height="1200" class="guide-shot" src="/images/showcase/{name}.jpg" alt="{alt}" '
            f'loading="lazy"></picture>')

def section(h2, steps, note="", pic=""):
    lis = "\n".join(f"          <li>{s}</li>" for s in steps)
    note = f"\n        <p>{note}</p>" if note else ""
    pic = f"\n      {pic}" if pic else ""
    return f"""
    <section class="guide">{pic}
      <div class="guide-text">
        <h2>{h2}</h2>
        <ol>
{lis}
        </ol>{note}
      </div>
    </section>
"""

def faq(items):
    out = "\n".join(f"""      <details class="faq-item">
        <summary>{q}</summary>
        <div class="faq-answer"><p>{a}</p></div>
      </details>""" for q, a in items)
    return f"""
    <section class="guide-questions">
      <h2>Questions</h2>
{out}
    </section>
"""

PAGES = {
 "photos": dict(
  title="Post photos with filters, in a feed with no algorithm",
  h1="Photos and messages",
  intro="Your feed is the people you follow, newest first. Here&rsquo;s how to post, edit and share privately.",
  desc="How to post a photo in Infotograf: filters and filter strength, Adjust, alt text and Photo DNA, in a chronological feed with no algorithm. Plus Direct and group chats.",
  body=section("Post a photo", [
      "Open the camera from your <b>Feed</b>. Take a photo or choose one from your library.",
      "Pick a filter and slide its strength from subtle to full. Open <b>Adjust</b> for brightness, contrast, warmth and saturation, to straighten the photo or crop it to a square.",
      "Add a caption and alt text (read out by VoiceOver and TalkBack), then share. Tap the fingerprint below the photo to see its <b>Photo DNA</b>."],
      "Only you can see your photo&rsquo;s exact location in Photo DNA.", shot("feed", "The feed in time order, with a bubble saying how far back you are"))
   + section("Direct and group chats", [
      "In <b>Direct</b>, tap <b>New message</b>. Send photos and voice notes to one person.",
      "For a group, switch on <b>New group</b>, give it a name and pick at least two people you follow who also follow you.",
      "Tap <b>Create</b> to open the conversation. You can leave from the chat header whenever you like."])
   + faq([
      ("Is the feed really in order?", "Yes. You see the people you follow, newest first. Nothing is boosted, and Supporters don&rsquo;t get more reach. While you scroll, a small clock beside the scroll bar tells you how far back you are."),
      ("Who can message me?", "Messages from people you don&rsquo;t follow go to <b>Requests</b> in Direct. You can also use <a href=\"/guides/calm-and-safety\">Limits</a> to stop them for a few days."),
      ("Can I take my photos with me?", "Yes. <b>Settings › Download My Data</b> gives you a copy of everything, and you can delete your account whenever you like.")]),
  related=["hangouts", "calm-and-safety"]),

 "hangouts": dict(
  title="Live voice rooms with friends: start a hangout",
  h1="Hangouts",
  intro="A hangout is a live room: people talk on stage, everyone else listens and can raise a hand.",
  desc="How to start a live voice room in Infotograf: go live or schedule, Friends only, invite people on stage, camera, captions and the host&rsquo;s safety tools.",
  body=section("Start a hangout", [
      "Open the <b>Hangout</b> tab and tap <b>Start a Hangout</b>.",
      "Give the room a title and pick a kind. For a room just for the people you follow, switch on <b>Friends only</b>.",
      "Tap <b>Go Live</b>. To meet later, switch on <b>Start later</b>, pick a time and tap <b>Schedule</b> instead.",
      "People join in the audience. When someone raises a hand, open <b>Hands</b> to invite them on stage."],
      "You must be 18 or over to join or host a Hangout.", shot("new-hangout-language", "The New Hangout screen with Language and Spanish chosen"))
   + section("In the room", [
      "Tap a speaker to set how loud they are for you, or mute them just for you. Nobody else is told.",
      "Turn on your camera: up to two cameras show at once. Open <b>⋯ › Me</b> for your sound and captions.",
      "Hosts can add a one-line rule, and under <b>⋯ › Safety</b> lock the hangout or mute everyone on stage at once."],
      pic=shot("stage", "Two people on stage in a hangout"))
   + faq([
      ("Who can join my hangout?", "Anyone 18 or over can drop in, so strangers can meet to talk and learn. Switch on <b>Friends only</b> to keep it to people you follow."),
      ("Are hangouts recorded?", "No. Voice and video are live and never recorded by us. Anyone listening could still record, so share only what you&rsquo;d say in public."),
      ("Why are Hangouts 18+?", "You can meet people you don&rsquo;t know in a live room. The app checks your date of birth before you join or host.")]),
  related=["games", "learning", "music"]),

 "games": dict(
  title="Party games to play on a call with friends, and Daily 5",
  h1="Games",
  intro="Play together in a hangout, or take five rounds on your own every day.",
  desc="How to play games in an Infotograf hangout: Sketch It, Odd One Out, Name &rsquo;Em All, In Order, Close Enough, Word Trail, Zoom Out and Fact or Fib. Plus the Daily 5 quiz and its result card.",
  body=section("Play a game in a room", [
      "In a room, tap <b>Games</b> at the bottom.",
      "Pick a game and its options, then start it. The bar tells everyone on stage what to do next.",
      "Check the results and tonight&rsquo;s wins. Tap <b>Next game</b> to keep playing."],
      "Room games include Sketch It, Odd One Out and Name &rsquo;Em All. The Curiosity Pack adds In Order, Close Enough, Zoom Out and Word Trail.",
      shot("sketch-draw", "Sketch It: drawing a castle, with colours and brushes, while the room guesses"))
   + section("Daily 5", [
      "Open the <b>Hangout</b> tab. Under <b>Your day</b>, tap <b>Daily 5</b>.",
      "Play the five rounds. Place events in order, estimate a number, identify a photo and judge two Fact or Fib statements.",
      "Your result card shows a square for each round and your streak. Tap <b>Share my result</b> to share your score without giving away the answers."],
      "Everyone gets the same five rounds. A new set arrives at midnight UK time.",
      shot("daily5-result", "A Daily 5 result card: 21 of 25, a square for each round and a streak"))
   + section("Fact or Fib", [
      "Start <b>Fact or Fib</b> from <b>Games</b> in a room. A statement appears: is it true or made up?",
      "Talk it over, then pick <b>Fact</b> or <b>Fib</b>. Bonus points for streaks and for being right when most of the room was wrong.",
      "After the reveal you see why, and how the room split."],
      pic=shot("factfib-dark", "A Fact or Fib reveal: Fact, with how the room split"))
   + section("Game night", [
      "Play a few games in a row in the same room.",
      "The results card keeps the evening&rsquo;s wins and lists the games you haven&rsquo;t played yet.",
      "Tap <b>Next game</b> to keep going, or <b>Play again</b>."],
      pic=shot("gamenight-dark", "A game night results card with the evening's wins and the games not played yet"))
   + faq([
      ("Are the games free?", "Yes. The starter room games and Daily 5 are free."),
      ("Does sharing my Daily 5 spoil it for friends?", "No. The card shows your score and squares, never the answers.")]),
  related=["hangouts", "learning"]),

 "learning": dict(
  title="Study and swap languages with friends: focus timer, word book, debates",
  h1="Learning together",
  intro="Look words up mid-conversation, keep them in your Word book, study, debate or swap languages in a room.",
  desc="How to learn with friends in Infotograf: Look up and the Word book, Study rooms with a shared 25/5 or 50/10 focus timer, the Debate table, Q&amp;A and timed language exchange in Language rooms.",
  body=section("Look up and the Word book", [
      "In a room, open <b>Tools</b> and choose <b>Look up</b>, or tap a word in a chat or caption.",
      "Read the meaning and listen to the pronunciation.",
      "Save the word to your <b>Word book</b>: each word, its meaning, how it sounds and the sentence you found it in. Word cards due for review show under <b>Your day</b>."],
      pic=shot("lookup-card", "Look up showing the word serendipity, with its sound and meaning"))
   + section("Study timer", [
      "Start a <b>Study</b> room. The host or a moderator can start the focus timer on the stage.",
      "Choose <b>25 / 5</b> for 25 minutes of focus and a five-minute break, or <b>50 / 10</b> for a longer session.",
      "Follow the shared clock. Your focus minutes add up each day, with a streak."],
      pic=shot("study-timer", "A Study room with the shared focus timer"))
   + section("Debate and Q&amp;A", [
      "Start a <b>Debate</b> room. Points for and against the motion sit as cards on the debate table.",
      "Each speaker can get private feedback (clear, evidence, respectful) that only they see.",
      "In any room, open <b>Q&amp;A</b> to ask a question and vote up the ones the room should answer next."],
      pic=shot("debate-table", "The debate table with points for and against"))
   + section("Language exchange", [
      "Start a <b>Language</b> room and pick the language you practise, for example Spanish.",
      "As host, open <b>Room settings</b> and choose <b>Spanish ⇄ English</b>, 5, 10 or 15 minutes each.",
      "The bar under the title shows whose turn it is (&ldquo;Spanish now · English in 9:48&rdquo;). At each switch every phone buzzes, and the talk time for each language turns amber when one side is getting less."],
      pic=shot("language-exchange", "A Language room with the exchange bar: Spanish now, English next"))
   + faq([
      ("Can I find my words later?", "Yes. Open the Word book from Settings, or review your word cards from <b>Your day</b>.")]),
  related=["hangouts", "games"]),

 "music": dict(
  title="Play music with friends: shared chord sheets, Follow me and a tuner",
  h1="Music rooms",
  intro="Paste a song, tune up together and play from the same song sheet.",
  desc="How to play music with friends in an Infotograf hangout: paste chords and lyrics into a song sheet, tune together, and let Follow me move the sheet as you play. Plus Practice and auto-scroll.",
  body=section("Play music in a hangout", [
      "Start a <b>Music</b> room. Open the music controls on the stage or from <b>Tools</b> to find the tuner.",
      "Open <b>My songs</b>, choose <b>New song</b> and paste your lyrics with the chords above the words. Check the lines and save.",
      "Tap <b>Share</b> on the song to put the sheet on everyone&rsquo;s screen. Choose <b>I play</b> for chords or <b>I sing</b> for larger lyrics.",
      "With your microphone on, tap <b>Follow me</b> on the song you shared. Play the first chords and the sheet moves with you."],
      pic=shot("song-sheet", "A song sheet with chords above the words"))
   + section("Tune and practise", [
      "Pluck a string: a big arrow says tighten or loosen, and it turns green when you&rsquo;re in tune. A slack string is still recognised.",
      "The host can pick the room&rsquo;s A (440, 442 or 432) and everyone&rsquo;s tuner follows.",
      "Choose <b>Practice</b> to play along at your own tempo. Your hardest chord change becomes a one-minute drill."])
   + faq([
      ("Which songs can I use?", "Any song with chords over words, pasted from anywhere. Infotograf tidies it into a song sheet and you can fix any line."),
      ("What if I skip a verse?", "Follow me finds you again if you skip a verse or repeat a chorus, waits through the intro until someone sings, and offers to follow in another key if you&rsquo;re playing in one."),
      ("Can it scroll without listening?", "Yes. Use auto-scroll with a count-in and tap tempo, and loop a section that speeds up each time round.")]),
  related=["hangouts", "learning"]),

 "calm-and-safety": dict(
  title="Calm tools and staying safe: hidden words, limits and quiet hours",
  h1="Calm and safety",
  intro="You decide who reaches you and when.",
  desc="How to use Infotograf&rsquo;s calm and safety tools: Hidden Words, Limits, Quiet hours, a private account, message Requests, reporting and blocking.",
  body=section("Calm tools", [
      "In <b>Settings</b>, under <b>Privacy &amp; Safety</b>, open <b>Hidden Words</b>. Add words you want hidden in comments on your posts.",
      "Open <b>Limits</b> to stop people who don&rsquo;t follow you from commenting or starting a chat for 1, 3 or 7 days.",
      "For a break from notifications, open <b>Settings › Notifications › Quiet hours</b> and choose a start and end time."],
      "After quiet hours you get one summary of what you missed.",
      shot("hidden-words", "Hidden Words with spoiler, crypto and giveaway hidden"))
   + section("Staying safe", [
      "Make your account private in <b>Settings</b> to approve each new follower.",
      "Open <b>Requests</b> in Direct to review messages from people you don&rsquo;t follow.",
      "Open the menu on a post or profile, or tap someone in a room, to find the reporting and blocking controls."],
      "Read more about <a href=\"/safety\">safety in Infotograf</a>.")
   + faq([
      ("Does the person know I hid their comment?", "No. A comment with a hidden word is hidden from everyone except whoever wrote it."),
      ("Can I see who I&rsquo;ve muted?", "Yes. <b>Settings › Privacy &amp; Safety</b> lists everyone you&rsquo;ve muted, and you can unmute them in one tap."),
      ("How do I delete my account?", "In the app&rsquo;s Settings, or follow the steps on <a href=\"/delete-account\">Delete your account</a>.")]),
  related=["photos", "hangouts"]),
}

NAMES = {k: v["h1"] for k, v in PAGES.items()}

HEAD = open("guides.html").read()
NAV = HEAD[HEAD.index("  <!-- Navigation -->"):HEAD.index("  <main>")]
FOOT = HEAD[HEAD.index("  <footer"):HEAD.index("</body>")]

os.makedirs("guides", exist_ok=True)
for slug, p in PAGES.items():
    url = f"{SITE}/guides/{slug}"
    rel = " · ".join(f'<a href="/guides/{r}">{NAMES[r]}</a>' for r in p["related"])
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{p["title"]} — Infotograf</title>
  <link rel="canonical" href="{url}">
  <meta property="og:title" content="{p["title"]}">
  <meta property="og:description" content="{p["desc"]}">
  <meta property="og:image" content="{SITE}/images/showcase/lobby-live-dark.jpg">
  <meta property="og:type" content="article">
  <meta property="og:url" content="{url}">
  <meta property="og:site_name" content="Infotograf">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="description" content="{p["desc"]}">
  <meta name="theme-color" content="#1c1a1b">

  <link rel="icon" type="image/png" sizes="32x32" href="/images/icons/favicon-32.png">
  <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">

  <link rel="stylesheet" href="/css/style.css?v=9">
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
   {{"@type":"ListItem","position":1,"name":"Guides","item":"{SITE}/guides"}},
   {{"@type":"ListItem","position":2,"name":"{p["h1"]}","item":"{url}"}}]}}
  </script>
</head>
<body>

{NAV}  <main>
  <div class="content-page-header">
    <p class="guide-crumb"><a href="/guides">Guides</a></p>
    <h1>{p["h1"]}</h1>
    <p class="last-updated">{p["intro"]}</p>
  </div>

  <div class="content-body guides">
{p["body"]}
    <p class="guide-related">More guides: {rel} · <a href="/guides">All guides</a></p>
    <p class="guide-related">Free on iPhone: <a href="{STORE}">Download on the App Store</a>. Android is coming soon to Google Play.</p>
  </div>

  </main>

{FOOT}</body>
</html>
"""
    open(f"guides/{slug}.html", "w").write(page)
    print("wrote", f"guides/{slug}.html")
