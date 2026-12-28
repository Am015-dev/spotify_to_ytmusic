/* Wildhaven, the two short films (global WHV): "Watch how to play" on the title and in Menu > Settings > Help. A dialog over the page with the two films as rows; the chosen one plays in the browser's own player.
   Files: games/wildhaven/media/film1|film2-phone|laptop.mp4 and film1|film2.webp (recorded by film/make-film.js). No byte of a film is fetched before its row is tapped. */
var WHV = (function () {
  'use strict';
  var V = '@FV@', FILMS = [['film1', 'Your first turns', '2 minutes'], ['film2', 'Cards, partners, projects', '1 minute']];
  var box = null, video = null, back = false;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (t === 'button') e.type = 'button'; return e; }
  function btn(c, s, fn) { var b = el('button', c, s); b.onclick = fn; return b; }
  function file(n) { return 'media/' + n + '?v=' + V; }
  function stop() { if (!video) return; var v = video; video = null; v.onerror = v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); }   // also ends a download that still runs
  function sound(on) {   // the game is quiet while the panel is open
    try { WHSFX.ambient(on && !document.body.classList.contains('wh-titleon')); } catch (e) { }
    try { GA.duckTo(on ? 1 : 0); } catch (e) { }
  }
  function closed() {
    if (!box) return; stop(); box.remove(); box = null; sound(true);
    if (back) { back = false; history.back(); }   // the step "back" was waiting for is taken away again
  }
  function close() { if (box) box.close(); }
  addEventListener('popstate', function () { if (box) { back = false; close(); } });
  function atTitle() { var T = document.getElementById('wh-title'); return !!T && !T.hidden; }
  function onward() {   // from the title: into the first game. From a running game: back to it, never over it
    return atTitle() ? btn('wh-primary', 'First game', function () { close(); WHP.firstGame(); }) : btn('wh-primary', 'Back to the game', close);
  }
  function show(title) {
    stop(); box.innerHTML = '';
    var hd = el('div', 'whv-hd'), x = btn('whv-x', '×', close); x.setAttribute('aria-label', 'Close'); hd.appendChild(el('h2', '', title)); hd.appendChild(x); box.appendChild(hd);
    var b = el('div', 'whv-body'); box.appendChild(b); return b;
  }
  function list() {
    var b = show('Watch how to play');
    FILMS.forEach(function (f, i) {
      var r = btn('whv-row', null, function () { play(i); }), im = el('img'), t = el('span'); im.alt = ''; im.src = file(f[0] + '.webp');
      t.appendChild(el('b', '', (i + 1) + '. ' + f[1])); t.appendChild(el('small', '', f[2] + ', no sound')); r.appendChild(im); r.appendChild(t); b.appendChild(r);
    });
  }
  function play(i) {
    var f = FILMS[i], b = show(f[1]), end = el('div', 'whv-end'), v = video = el('video', 'whv-film');
    v.controls = true; v.muted = true; v.preload = 'none'; v.setAttribute('playsinline', ''); v.setAttribute('aria-label', 'Film: ' + f[1]);
    var after = function (text, more) { end.innerHTML = ''; if (text) end.appendChild(el('p', '', text)); end.appendChild(more); end.appendChild(onward()); end.hidden = false; };
    v.onended = function () { after('', i === 0 ? btn('wh-sec', 'Next film', function () { play(1); }) : btn('wh-sec', 'Both films', list)); };
    v.onplaying = function () { end.hidden = true; };
    v.onerror = function () { v.hidden = true; after(atTitle() ? 'The film cannot be loaded. The first game teaches you the same.' : 'The film cannot be loaded.', btn('wh-sec', 'Try again', function () { play(i); })); };
    end.hidden = true; b.appendChild(v); b.appendChild(end);
    v.src = file(f[0] + (matchMedia('(max-width: 899px) and (orientation: portrait)').matches ? '-phone' : '-laptop') + '.mp4');
    var p = v.play(); if (p) p.catch(function () { });   // a browser that wants its own tap shows its play button; a missing file comes in through onerror
  }
  function open() {
    if (box) return; try { GX.close(); } catch (e) { }
    box = el('dialog'); box.id = 'wh-film'; box.setAttribute('aria-label', 'Watch how to play'); box.addEventListener('close', closed); document.body.appendChild(box);
    list(); box.showModal(); sound(false); history.pushState({ whv: 1 }, ''); back = true;
  }
  return { open: open, close: close };
})();
