// Tea wall: pointing at a box, or at a name, lights that box. It stays lit until another is chosen.
(function () {
  var names = [].slice.call(document.querySelectorAll('#teas button'));
  var lamp = document.querySelector('.lamp'), boxes = document.querySelector('.boxes');
  var title = document.querySelector('#note strong'), text = document.querySelector('#note span');
  function light(i) {
    lamp.style.setProperty('--x', 6.25 + (i % 6) * 14.583 + '%');
    lamp.style.setProperty('--y', 30.15 + Math.floor(i / 6) * 22.34 + '%');
    names.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i); });
    title.textContent = names[i].textContent;
    text.textContent = names[i].dataset.note;
  }
  names.forEach(function (b, i) {
    var box = boxes.appendChild(document.createElement('i'));
    [b, box].forEach(function (el) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') light(i); });
      el.addEventListener('click', function () { light(i); });
    });
    b.addEventListener('focus', function () { light(i); });
  });
  light(0);
})();

// Opening hours and the time the lamps go on, always in Llanidloes time.
(function () {
  var hours = { Wed: 17, Thu: 17, Fri: 21, Sat: 17, Sun: 17 }, opens = 10;
  var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var full = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var now = new Date();
  function parts(d) {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { wd: o.weekday.slice(0, 3), d: +o.day, m: +o.month, y: +o.year, t: +o.hour + o.minute / 60, min: o.minute };
  }
  function shut(p) { return !hours[p.wd] || (p.m === 12 && p.d >= 24 && p.d <= 29) || (p.m === 1 && p.d === 1); }
  function clock(h) { return h + ' Uhr'; }
  function sunset(p) {
    var r = Math.PI / 180, lat = 52.45, lon = -3.54;
    var n = Math.floor((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(2000, 0, 1)) / 864e5);
    var noon = n - lon / 360, M = (357.5291 + 0.98560028 * noon) % 360;
    var C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r);
    var L = (M + C + 282.9372) % 360;
    var transit = 2451545 + noon + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r);
    var dec = Math.asin(Math.sin(L * r) * Math.sin(23.44 * r));
    var H = Math.acos((Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(dec)) / (Math.cos(lat * r) * Math.cos(dec))) / r;
    return new Date((transit + H / 360 - 2440587.5) * 864e5);
  }
  try {
    var p = parts(now), set = sunset(p), s = parts(set), at = Math.floor(s.t) + '.' + s.min + ' Uhr', dark = now >= set;
    var open = !shut(p) && p.t >= opens && p.t < hours[p.wd], line;
    if (open) line = 'Geöffnet bis ' + clock(hours[p.wd]) + (dark ? ', die Lampen sind an' : '');
    else if (!shut(p) && p.t < opens) line = 'Öffnet heute um 10 Uhr';
    else {
      for (var i = 1; i < 14; i++) { var q = parts(new Date(now.getTime() + i * 864e5)); if (!shut(q)) break; }
      line = 'Geschlossen, öffnet ' + (i === 1 ? 'morgen' : i < 7 ? 'am ' + full[days.indexOf(q.wd)] : 'am ' + full[days.indexOf(q.wd)] + ', ' + q.d + '. ' + ['Januar', 'Dezember'][q.m === 12 ? 1 : 0] + ',') + ' um 10 Uhr';
    }
    document.getElementById('now').textContent = line;
    document.getElementById('dusk').textContent = (s.t < 17 ? 'Bei Sonnenuntergang gehen die Lampen an, heute um ' + at : 'Im Winter gehen die Lampen bei Sonnenuntergang an') + '. Freitags haben wir bis 21 Uhr geöffnet, dann ist der Raum am schönsten.';
  } catch (e) {}
})();
