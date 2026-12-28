// Small decorations for Ethiopian Orthodox (EOTC) feasts, worked out from the Ethiopian calendar.
// A garland hangs under the header and a short greeting sits in the footer. Nothing is clickable.
// Preview any feast with ?festive=enkutatash, meskel, genna, timket, hosanna or fasika.
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;

  // Calendar maths, by Julian Day Number.
  function fromGregorian(y, m, d) {
    var a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
    return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045;
  }
  function fromJulian(y, m, d) {
    var a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
    return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - 32083;
  }
  // Ethiopian year y, month m (Meskerem = 1), day d. Meskerem 1, 2017 fell on 11 September 2024.
  function fromEthiopian(y, m, d) { return 1724221 + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d - 1; }
  // Orthodox Easter (Fasika): the Julian computus.
  function fasika(y) {
    var a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, s = d + e + 114;
    return fromJulian(y, Math.floor(s / 31), s % 31 + 1);
  }

  var now = new Date(), today = fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
  var gy = now.getFullYear(), ey = gy - 8; // Ethiopian year that began last September

  // Each feast: its day, and how many days before and after it the decorations show.
  function feasts() {
    var list = [];
    [ey, ey + 1].forEach(function (y) {
      list.push({ key: 'enkutatash', day: fromEthiopian(y, 1, 1), before: 2, after: 6, year: y });
      list.push({ key: 'meskel', day: fromEthiopian(y, 1, 17), before: 1, after: 1 }); // from Demera, the eve
    });
    [gy - 1, gy].forEach(function (y) {
      list.push({ key: 'genna', day: fromJulian(y, 12, 25), before: 7, after: 5 }); // 7 January of the next year
      list.push({ key: 'timket', day: fromEthiopian(y + 1 - 8, 5, 11), before: 1, after: 1 }); // Tir 11 in January, from Ketera, the eve
    });
    [gy].forEach(function (y) {
      var f = fasika(y);
      list.push({ key: 'hosanna', day: f - 7, before: 0, after: 0 });
      list.push({ key: 'fasika', day: f, before: 1, after: 7 });
    });
    return list;
  }

  var forced = (location.search.match(/[?&]festive=([a-z]+)/) || [])[1];
  var feast = feasts().filter(function (f) {
    return forced ? f.key === forced : today >= f.day - f.before && today <= f.day + f.after;
  })[0];
  if (!feast) return;

  // Ornaments are drawn hanging from (0, 0).
  var GREEN = '#2e8b57', GOLD = '#e8b931', RED = '#c8423b';
  var bulb = function (c) { return '<rect x="-2.5" y="0" width="5" height="5" rx="1" fill="#4a5560"/><ellipse class="glow" cx="0" cy="11" rx="4.5" ry="7" fill="' + c + '" style="color:' + c + '"/>'; };
  var flower = '<line x1="0" y1="0" x2="0" y2="6" stroke="' + GREEN + '" stroke-width="1.4"/><g transform="translate(0 13)">' +
    [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<ellipse rx="2.6" ry="6" transform="rotate(' + a + ') translate(0 -5.5)" fill="#f6c628"/>'; }).join('') +
    '<circle r="3.6" fill="#c9861c"/></g>';
  var cross = '<line x1="0" y1="0" x2="0" y2="4" stroke="#8a6d1d" stroke-width="1.2"/><g transform="translate(0 15)" fill="' + GOLD + '">' +
    '<rect x="-1.8" y="-10" width="3.6" height="20" rx="1"/><rect x="-10" y="-1.8" width="20" height="3.6" rx="1"/>' +
    '<circle cx="0" cy="-10" r="2.6"/><circle cx="0" cy="10" r="2.6"/><circle cx="-10" cy="0" r="2.6"/><circle cx="10" cy="0" r="2.6"/></g>';
  var umbrella = function (c) {
    return '<line x1="0" y1="0" x2="0" y2="4" stroke="#4a5560" stroke-width="1.2"/>' +
      '<path d="M-13 15 Q0 -1 13 15 Z" fill="' + c + '"/><path d="M-13 15 Q0 9 13 15" fill="none" stroke="' + GOLD + '" stroke-width="2" stroke-dasharray="1.5 2"/>' +
      '<line x1="0" y1="15" x2="0" y2="27" stroke="#6b5130" stroke-width="1.6"/>';
  };
  var palm = '<path d="M0 0 C 6 8, 6 18, 0 28 C -6 18, -6 8, 0 0 Z" fill="#5c9a3f"/><line x1="0" y1="2" x2="0" y2="26" stroke="#3e7a2a" stroke-width="1"/>';
  var candle = '<line x1="0" y1="0" x2="0" y2="5" stroke="#4a5560" stroke-width="1.2"/><rect x="-3" y="13" width="6" height="14" rx="1" fill="#f7efd9" stroke="#d9c9a0" stroke-width=".8"/>' +
    '<path class="glow" d="M0 3 C 3 7, 3 10, 0 12 C -3 10, -3 7, 0 3 Z" fill="#f5b53a" style="color:#f5b53a"/>';

  var looks = {
    enkutatash: { items: [flower], motion: 'sway', greet: ['መልካም አዲስ ዓመት', 'Happy Ethiopian New Year, ' + (feast.year || ey) + '.'] },
    meskel: { items: [flower, cross, flower], motion: 'sway', greet: ['መልካም የመስቀል በዓል', 'Happy Meskel, the finding of the True Cross.'] },
    genna: { items: [bulb(GREEN), bulb(GOLD), bulb(RED), bulb('#4f86c6')], motion: 'twinkle', greet: ['መልካም ገና', 'Merry Genna, Ethiopian Christmas.'] },
    timket: { items: [umbrella(RED), umbrella(GREEN), umbrella(GOLD), umbrella('#6b3fa0')], motion: 'sway', greet: ['መልካም የጥምቀት በዓል', 'Happy Timket, Ethiopian Epiphany.'] },
    hosanna: { items: [palm], motion: 'sway', greet: ['መልካም የሆሳዕና በዓል', 'Happy Hosanna, Palm Sunday.'] },
    fasika: { items: [candle], motion: 'flicker', greet: ['መልካም ፋሲካ', 'Happy Fasika, Ethiopian Easter.'] }
  }[feast.key];

  var SVG = 'http://www.w3.org/2000/svg';
  var layer = document.createElement('div');
  layer.className = 'festive festive-' + feast.key + ' ' + looks.motion;
  layer.setAttribute('aria-hidden', 'true');
  header.appendChild(layer);

  // A wire drooping between pegs, with one ornament at the bottom of each droop.
  function draw() {
    var w = header.clientWidth, gap = w < 600 ? 64 : 84, n = Math.max(3, Math.round(w / gap)), step = w / n, sag = 9;
    var wire = 'M0 1', items = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * step, mid = x0 + step / 2;
      wire += ' Q' + mid.toFixed(1) + ' ' + (1 + sag * 2) + ' ' + (x0 + step).toFixed(1) + ' 1';
      items += '<g transform="translate(' + mid.toFixed(1) + ' ' + (1 + sag) + ')"><g class="orn" style="animation-delay:-' + ((i * 0.37) % 2.6).toFixed(2) + 's">' +
        looks.items[i % looks.items.length] + '</g></g>';
    }
    layer.innerHTML = '<svg xmlns="' + SVG + '" width="' + w + '" height="52" viewBox="0 0 ' + w + ' 52"><path class="wire" d="' + wire + '"/>' + items + '</svg>';
  }
  draw();
  var resizing;
  addEventListener('resize', function () { clearTimeout(resizing); resizing = setTimeout(draw, 150); });

  // A short greeting above the footer's "Last updated" line.
  var updated = document.querySelector('.site-footer .updated');
  if (updated) {
    var note = document.createElement('p');
    note.className = 'festive-note';
    note.innerHTML = '<span lang="am"></span> ';
    note.firstChild.textContent = looks.greet[0];
    note.appendChild(document.createTextNode(looks.greet[1]));
    updated.parentNode.insertBefore(note, updated);
  }

  // On Enkutatash itself, a handful of adey abeba drift down once per visit to the site.
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, seen;
  try { seen = sessionStorage.getItem('adey-abeba'); sessionStorage.setItem('adey-abeba', '1'); } catch (e) {}
  if (feast.key === 'enkutatash' && !calm && !seen && (forced || Math.abs(today - feast.day) <= 1)) {
    var fall = document.createElement('div');
    fall.className = 'festive-fall';
    fall.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < 14; k++) {
      var s = document.createElement('span');
      s.innerHTML = '<svg viewBox="-12 -12 24 24" width="22" height="22">' + flower.split('<g transform="translate(0 13)">')[1].replace(/<\/g>$/, '') + '</svg>';
      s.style.left = (4 + Math.random() * 92) + '%';
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (5 + Math.random() * 3).toFixed(2) + 's';
      fall.appendChild(s);
    }
    document.body.appendChild(fall);
    setTimeout(function () { fall.remove(); }, 11500);
  }
})();
