// Small decorations for Ethiopian Orthodox (EOTC) feasts, worked out from the Ethiopian calendar.
// Small ornaments fall over the page like snow, a button in the header stops them, and a short
// greeting sits in the footer.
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

  // Ornaments. Each is a small SVG: [viewBox, drawing].
  var GREEN = '#2e8b57', GOLD = '#e8b931', RED = '#c8423b', BLUE = '#4f86c6', PURPLE = '#6b3fa0';
  var bulb = function (c) { return ['-9 -4 18 26', '<ellipse cx="0" cy="11" rx="8.5" ry="10.5" fill="' + c + '" opacity=".22"/><rect x="-2.5" y="-1" width="5" height="6" rx="1" fill="#4a5560"/><ellipse cx="0" cy="11" rx="5" ry="7.5" fill="' + c + '"/><ellipse cx="-1.6" cy="8.5" rx="1.2" ry="2.4" fill="#fff" opacity=".6"/>']; };
  var flower = ['-12 -12 24 24', [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<ellipse rx="2.6" ry="6" transform="rotate(' + a + ') translate(0 -5.5)" fill="#f6c628"/>'; }).join('') + '<circle r="3.6" fill="#c9861c"/>'];
  var cross = ['-13 -13 26 26', '<g fill="' + GOLD + '"><rect x="-1.8" y="-10" width="3.6" height="20" rx="1"/><rect x="-10" y="-1.8" width="20" height="3.6" rx="1"/>' +
    '<circle cx="0" cy="-10" r="2.6"/><circle cx="0" cy="10" r="2.6"/><circle cx="-10" cy="0" r="2.6"/><circle cx="10" cy="0" r="2.6"/></g>'];
  var umbrella = function (c) {
    return ['-15 0 30 30', '<line x1="0" y1="8" x2="0" y2="29" stroke="#6b5130" stroke-width="1.8"/><path d="M-13 17 Q0 -9 13 17 Z" fill="' + c + '"/><path d="M-13 17 Q0 12 13 17" fill="none" stroke="' + GOLD + '" stroke-width="2.4" stroke-dasharray="1.5 1.6"/>'];
  };
  var palm = ['-7 -1 14 30', '<path d="M0 0 C 6 8, 6 18, 0 28 C -6 18, -6 8, 0 0 Z" fill="#5c9a3f"/><line x1="0" y1="2" x2="0" y2="26" stroke="#3e7a2a" stroke-width="1"/>'];
  var candle = ['-7 -1 14 30', '<circle cx="0" cy="7" r="7" fill="#f5b53a" opacity=".25"/><rect x="-3" y="13" width="6" height="15" rx="1" fill="#f7efd9" stroke="#c9b680" stroke-width="1"/><path d="M0 1 C 3.4 6, 3.4 10, 0 12.5 C -3.4 10, -3.4 6, 0 1 Z" fill="#f5a52a"/>'];

  // For each feast: what falls, the colors of the small specks between, how far things turn
  // (in radians; 0 means they spin freely), the button's wording, and the greeting.
  var looks = {
    enkutatash: { items: [flower], specks: ['#f6c628', GREEN], tilt: 0, name: 'flowers', greet: ['መልካም አዲስ ዓመት', 'Happy Ethiopian New Year, ' + (feast.year || ey) + '.'] },
    meskel: { items: [flower, cross, flower], specks: ['#f6c628', GOLD], tilt: .35, name: 'flowers', greet: ['መልካም የመስቀል በዓል', 'Happy Meskel, the finding of the True Cross.'] },
    genna: { items: [bulb(GREEN), bulb(GOLD), bulb(RED), bulb(BLUE)], specks: [GREEN, GOLD, RED, BLUE], tilt: .5, name: 'lights', greet: ['መልካም ገና', 'Merry Genna, Ethiopian Christmas.'] },
    timket: { items: [umbrella(RED), umbrella(GREEN), umbrella(GOLD), umbrella(PURPLE)], specks: [RED, GREEN, GOLD, PURPLE], tilt: .3, name: 'umbrellas', greet: ['መልካም የጥምቀት በዓል', 'Happy Timket, Ethiopian Epiphany.'] },
    hosanna: { items: [palm], specks: ['#5c9a3f', '#8fbf6f'], tilt: 0, name: 'palm leaves', greet: ['መልካም የሆሳዕና በዓል', 'Happy Hosanna, Palm Sunday.'] },
    fasika: { items: [candle], specks: ['#f5b53a', GOLD], tilt: .2, name: 'candles', greet: ['መልካም ፋሲካ', 'Happy Fasika, Ethiopian Easter.'] }
  }[feast.key];

  function svg(item) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + item[0] + '" width="66" height="66">' + item[1] + '</svg>'; }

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

  // Nothing falls for people who ask their device for less motion.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // The ornaments drift down over the whole page like snow, on a canvas that ignores the mouse.
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'festive-fall';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var pictures = looks.items.map(function (item) {
    var img = new Image();
    img.src = 'data:image/svg+xml,' + encodeURIComponent(svg(item));
    return img;
  });
  var W, H, flakes = [], frame = 0, last = 0;

  function flake(i, anywhere) {
    var depth = Math.random(), speck = i % 5 > 1; // two ornaments for every three specks
    return {
      speck: speck, pick: i, x: Math.random() * W, y: anywhere ? Math.random() * H : -30,
      size: speck ? 1.2 + depth * 1.8 : 13 + depth * 11, // near ones are larger, faster and clearer
      alpha: speck ? .35 + depth * .35 : .4 + depth * .4,
      speed: 16 + depth * 26, sway: 8 + Math.random() * 16, phase: Math.random() * 6.3, rate: .3 + Math.random() * .5,
      turn: (Math.random() < .5 ? -1 : 1) * (.15 + Math.random() * .35)
    };
  }
  function size() {
    var ratio = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    var count = Math.round(Math.min(75, Math.max(28, w * h / 15000)));
    if (W) flakes.forEach(function (f) { f.x *= w / W; });
    W = w; H = h;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    while (flakes.length < count) flakes.push(flake(flakes.length, true));
    flakes.length = count;
  }
  function draw(now) {
    var dt = Math.min(.05, (now - last) / 1000), t = now / 1000;
    last = now;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * dt;
      if (f.y > H + 30) f = flakes[i] = flake(i, false);
      var x = f.x + Math.sin(t * f.rate + f.phase) * f.sway;
      ctx.globalAlpha = f.alpha;
      if (f.speck) {
        ctx.fillStyle = looks.specks[f.pick % looks.specks.length];
        ctx.beginPath(); ctx.arc(x, f.y, f.size, 0, 6.3); ctx.fill();
      } else {
        var img = pictures[f.pick % pictures.length];
        if (!img.complete || !img.naturalWidth) continue;
        ctx.save();
        ctx.translate(x, f.y);
        ctx.rotate(looks.tilt ? Math.sin(t * f.rate * 1.4 + f.phase) * looks.tilt : f.phase + t * f.turn);
        ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }
    }
    frame = requestAnimationFrame(draw); // browsers pause this in background tabs
  }

  // A small button in the header stops and restarts it. The choice lasts until the next feast.
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'festive-button';
  button.innerHTML = svg(looks.items[0]);
  button.firstChild.setAttribute('aria-hidden', 'true');
  header.querySelector('nav').appendChild(button);

  function set(on) {
    cancelAnimationFrame(frame);
    if (on) { last = performance.now(); frame = requestAnimationFrame(draw); } else ctx.clearRect(0, 0, W, H);
    var label = (on ? 'Stop' : 'Start') + ' the falling ' + looks.name;
    button.setAttribute('aria-label', label); button.title = label;
    button.classList.toggle('off', !on);
  }
  var falling = true;
  try { falling = localStorage.getItem('festive-off') !== feast.key; } catch (e) {}
  button.addEventListener('click', function () {
    falling = !falling; set(falling);
    try { if (falling) localStorage.removeItem('festive-off'); else localStorage.setItem('festive-off', feast.key); } catch (e) {}
  });
  addEventListener('resize', size);
  size(); set(falling);
})();
