// Travel map on the About page: pick a place, open the US states, or play the quiz.
(function () {
  var root = document.getElementById('places');
  if (!root) return;
  var world = root.querySelector('.world'), us = root.querySelector('.us');
  var says = root.querySelector('.says'), next = root.querySelector('.next'), play = root.querySelector('.play');
  var back = root.querySelector('.back');
  var START = says.textContent;
  var countries = { et: 'Ethiopia, where I am from.', sz: 'Eswatini, where I grew up.', za: 'South Africa.', mu: 'Mauritius.', it: 'Italy.', 
    de: 'Germany, on my list.', nl: 'The Netherlands, on my list.', pt: 'Portugal, on my list.', gb: 'The United Kingdom, on my list.',
    mz: 'Mozambique, on my list.', eg: 'Egypt, on my list.', au: 'Australia, on my list.', il: 'Israel, on my list.', br: 'Brazil, on my list.', fr: 'France. I went to Paris.', es: 'Spain. I went to Barcelona.' };
  var states = {
    ct: 'Connecticut, where I go to college.', ny: 'New York, where I interned at Bloomberg.', ma: 'Massachusetts.', nj: 'New Jersey.',
    wa: 'Washington.', va: 'Virginia.', md: 'Maryland.', tx: 'Texas.'
  };
  var US = 'Eight states so far: Connecticut, Maryland, Massachusetts, New Jersey, New York, Texas, Virginia and Washington.';
  var rounds = [['et', 'Ethiopia'], ['it', 'Italy'], ['sz', 'Eswatini'], ['wa', 'Washington'], ['va', 'Virginia'], ['ct', 'Connecticut']];
  var round = -1, score = 0, answered = false, timer;

  function all(sel) { return [].slice.call(root.querySelectorAll(sel)); }
  function mark(key) {
    all('.stage .on').forEach(function (n) { n.classList.remove('on'); });
    if (key) all('.stage [data-k="' + key + '"]').forEach(function (n) { n.classList.add('on'); });
  }
  function show(map) {
    clearTimeout(timer);
    world.classList.remove('zoom', 'arrive'); us.classList.remove('arrive');
    world.toggleAttribute('hidden', map !== world); us.toggleAttribute('hidden', map !== us);
    back.hidden = map !== us || round >= 0;
  }
  function openUS() {
    if (!us.hasAttribute('hidden')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { show(us); return; }
    world.style.transformOrigin = USX + '% ' + USY + '%';
    world.classList.add('zoom');
    timer = setTimeout(function () { show(us); us.classList.add('arrive'); }, 430);
  }
  var box = world.viewBox.baseVal; // zoom toward the middle of the United States
  var USX = (204.3 - box.x) / box.width * 100, USY = (110.2 - box.y) / box.height * 100;

  function pick(key) {
    mark(key === 'us' ? null : key);
    if (key === 'us') { says.textContent = US; openUS(); }
    else { says.textContent = countries[key]; show(world); }
  }
  function stop() {
    round = -1; root.classList.remove('playing', 'answered'); next.hidden = true;
    play.textContent = 'Play: find it on the map'; clear();
  }
  function clear() { all('.right, .miss').forEach(function (n) { n.classList.remove('right', 'miss'); }); }
  function ask() {
    clear(); answered = false; root.classList.remove('answered'); next.hidden = true;
    show(round < 3 ? world : us);
    says.textContent = (round + 1) + ' of ' + rounds.length + ': find ' + rounds[round][1] + '.';
  }
  function guess(e, map) {
    if (answered) return;
    var key = rounds[round][0], hit = e.target.closest('path');
    // Small places get a forgiving tap area.
    var near = [].slice.call(map.querySelectorAll('[data-k="' + key + '"]')).some(function (n) {
      var r = n.getBoundingClientRect(), pad = Math.max(0, 14 - Math.min(r.width, r.height) / 2);
      return pad > 0 && e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
    });
    var ok = near || (hit && hit.dataset.k === key);
    if (!ok && !hit) return; // open water: let them try again
    answered = true; root.classList.add('answered');
    if (ok) score++; else hit.classList.add('miss');
    all('.stage [data-k="' + key + '"]').forEach(function (n) { n.classList.add('right'); });
    says.textContent = ok ? 'Yes, that is ' + rounds[round][1] + '.' : 'Not quite. ' + rounds[round][1] + ' is the green one.';
    next.textContent = round === rounds.length - 1 ? 'See your score' : 'Next'; next.hidden = false; next.focus({ preventScroll: true });
  }

  // Small countries are hard to hit, so a near miss still counts.
  function nearby(e) {
    var best = null, dist = 14;
    [].slice.call(world.querySelectorAll('[data-k]')).forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (Math.min(r.width, r.height) > 24) return;
      var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < dist) { dist = d; best = n; }
    });
    return best;
  }
  back.addEventListener('click', function () { mark(null); show(world); says.textContent = START; });
  world.addEventListener('keydown', function (e) {
    if (round < 0 && (e.key === 'Enter' || e.key === ' ') && e.target.dataset.k === 'us') { e.preventDefault(); pick('us'); back.hidden = false; }
  });
  world.addEventListener('click', function (e) {
    if (round >= 0) return guess(e, world);
    var n = e.target.closest('[data-k]') || nearby(e); if (n) pick(n.dataset.k);
  });
  us.addEventListener('click', function (e) {
    if (round >= 0) return guess(e, us);
    var n = e.target.closest('[data-k]'); if (n) { mark(n.dataset.k); says.textContent = states[n.dataset.k]; }
  });
  play.addEventListener('click', function () {
    if (round >= 0) { stop(); show(world); says.textContent = START; return; }
    mark(null); score = 0; round = 0; root.classList.add('playing'); play.textContent = 'Stop playing'; ask();
  });
  next.addEventListener('click', function () {
    if (++round < rounds.length) return ask();
    var s = score, n = rounds.length; stop(); show(world);
    says.textContent = 'You got ' + s + ' of ' + n + '. ' + (s === n ? 'A perfect score.' : s > 3 ? 'You know your map.' : 'Play again and beat it.');
    play.focus({ preventScroll: true });
  });
})();
