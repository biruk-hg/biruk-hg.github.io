// Home page opening: the name types itself out in the middle of the screen, glides into the
// heading's place, and then the rest of the page fades in. The inline script in index.html's
// <head> decides whether to play (once per visit, never with reduced motion) by adding .opening.
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('opening')) return;
  clearTimeout(window.introFallback);
  var h1 = document.querySelector('.hero h1');
  if (!h1) return finish();

  var typer, caret, timers = [], done = false;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function finish() {
    if (done) return; done = true;
    timers.forEach(clearTimeout);
    if (typer) typer.remove();
    html.classList.remove('opening');
    html.classList.add('opened');
    setTimeout(function () { html.classList.remove('opened'); }, 1600);
    removeEventListener('keydown', finish); removeEventListener('pointerdown', finish); removeEventListener('wheel', finish);
  }
  // Any key, click, tap or scroll skips straight to the page.
  addEventListener('keydown', finish); addEventListener('pointerdown', finish); addEventListener('wheel', finish, { passive: true });
  later(finish, 7000); // never leave the page hidden

  function start() {
    if (done) return;
    var text = h1.textContent.trim(), style = getComputedStyle(h1), box = h1.getBoundingClientRect();
    // Measure the text itself (its widest line), so the name is centered on its own width and
    // still wraps exactly as the heading does.
    var range = document.createRange(); range.selectNodeContents(h1);
    var width = Math.min(box.width, [].reduce.call(range.getClientRects(), function (w, r) { return Math.max(w, r.width); }, 0) + 2);

    typer = document.createElement('div');
    typer.className = 'typer';
    typer.setAttribute('aria-hidden', 'true');
    ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color'].forEach(function (p) { typer.style[p] = style[p]; });
    typer.style.width = width + 'px';
    typer.innerHTML = text.split('').map(function (ch) { return '<span>' + (ch === ' ' ? ' ' : ch) + '</span>'; }).join('');
    caret = document.createElement('i');
    typer.appendChild(caret);
    document.body.appendChild(typer);

    var left = (innerWidth - width) / 2, top = (innerHeight - typer.offsetHeight) / 2;
    typer.style.left = left + 'px'; typer.style.top = top + 'px';
    var letters = [].slice.call(typer.querySelectorAll('span'));
    function place(n) { // caret just after the nth letter
      var l = letters[n] || letters[0], after = !!letters[n];
      caret.style.left = (l.offsetLeft + (after ? l.offsetWidth : 0)) + 'px';
      caret.style.top = l.offsetTop + 'px'; caret.style.height = l.offsetHeight + 'px';
    }
    place(-1);

    var t = 450;
    letters.forEach(function (l, i) {
      t += l.textContent === ' ' ? 140 : 60 + Math.random() * 55;
      later(function () { l.style.visibility = 'visible'; place(i); }, t);
    });
    later(function () { // glide into the real heading
      caret.style.opacity = 0;
      typer.classList.add('move');
      typer.style.transform = 'translate(' + (box.left - left) + 'px,' + (box.top - top) + 'px)';
    }, t + 550);
    later(finish, t + 550 + 950);
  }

  // Wait for the display font, so the measurements match the heading.
  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  });
})();
