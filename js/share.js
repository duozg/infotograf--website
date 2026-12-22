// Share pages: on Android, offer "Open in Infotograf" (an intent link that falls back to the store page).
if (/Android/i.test(navigator.userAgent)) {
  var open = document.getElementById("open-android");
  if (open) open.hidden = false;
}
