// Share pages: on Android, offer "Open in Infotograf" (an intent link that falls back to the store page).
if (/Android/i.test(navigator.userAgent)) {
  var open = document.getElementById("open-android");
  if (open) open.hidden = false;
}

// Event times: the page says UK time; add the viewer's own time when it's different.
var times = document.querySelectorAll("time[datetime]");
for (var i = 0; i < times.length; i++) {
  var d = new Date(times[i].getAttribute("datetime"));
  if (isNaN(d)) continue;
  var mine = d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  var uk = d.toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  if (mine !== uk) times[i].textContent = mine + " your time (" + uk + " UK)";
}
