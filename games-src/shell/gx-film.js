/* "Watch how to play" (global GXFILM): a dialog with a game's short films as rows; the chosen one plays in the browser's own player. Needs gx-film.css.
   o: id (of the dialog), v (films get a new address when it changes), films [[file name, title, length]], atTitle(), firstGame(), sound(on), primary and secondary (button classes).
   Files: games/<slug>/media/<name>-phone|laptop.mp4 and <name>.webp. No byte of a film is fetched before its row is tapped. */
function GXFILM(o) {
  'use strict';
  var box = null, video = null, back = false;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (t === 'button') e.type = 'button'; return e; }
  function btn(c, s, fn) { var b = el('button', c, s); b.onclick = fn; return b; }
  function file(n) { return 'media/' + n + '?v=' + o.v; }
  function stop() { if (!video) return; var v = video; video = null; v.onerror = v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); }   // also ends a download that still runs
  function closed() {
    if (!box) return; stop(); box.remove(); box = null; o.sound(true);
    if (back) { back = false; history.back(); }   // the step "back" was waiting for is taken away again
  }
  function close() { if (box) box.close(); }
  addEventListener('popstate', function () { if (box) { back = false; close(); } });
  function onward() {   // from the title: into the first game. From a running game: back to it, never over it
    return o.atTitle() ? btn(o.primary, 'First game', function () { close(); o.firstGame(); }) : btn(o.primary, 'Back to the game', close);
  }
  function show(title) {
    stop(); box.innerHTML = '';
    var hd = el('div', 'gxfm-hd'), x = btn('gxfm-x', '×', close); x.setAttribute('aria-label', 'Close'); hd.appendChild(el('h2', '', title)); hd.appendChild(x); box.appendChild(hd);
    var b = el('div', 'gxfm-body'); box.appendChild(b); return b;
  }
  function list() {
    var b = show('Watch how to play');
    o.films.forEach(function (f, i) {
      var r = btn('gxfm-row', null, function () { play(i); }), im = el('img'), t = el('span'); im.alt = ''; im.src = file(f[0] + '.webp');
      t.appendChild(el('b', '', (i + 1) + '. ' + f[1])); t.appendChild(el('small', '', f[2] + ', no sound')); r.appendChild(im); r.appendChild(t); b.appendChild(r);
    });
  }
  function play(i) {
    var f = o.films[i], b = show(f[1]), end = el('div', 'gxfm-end'), v = video = el('video', 'gxfm-film');
    v.controls = true; v.muted = true; v.preload = 'none'; v.setAttribute('playsinline', ''); v.setAttribute('aria-label', 'Film: ' + f[1]);
    var after = function (text, more) { end.innerHTML = ''; if (text) end.appendChild(el('p', '', text)); end.appendChild(more); end.appendChild(onward()); end.hidden = false; };
    v.onended = function () { after('', i === 0 ? btn(o.secondary, 'Next film', function () { play(1); }) : btn(o.secondary, 'Both films', list)); };
    v.onplaying = function () { end.hidden = true; };
    v.onerror = function () { v.hidden = true; after(o.atTitle() ? 'The film cannot be loaded. The first game teaches you the same.' : 'The film cannot be loaded.', btn(o.secondary, 'Try again', function () { play(i); })); };
    end.hidden = true; b.appendChild(v); b.appendChild(end);
    v.src = file(f[0] + (matchMedia('(max-width: 899px) and (orientation: portrait)').matches ? '-phone' : '-laptop') + '.mp4');
    var p = v.play(); if (p) p.catch(function () { });   // a browser that wants its own tap shows its play button; a missing file comes in through onerror
  }
  function open() {
    if (box) return; try { GX.close(); } catch (e) { }
    box = el('dialog'); box.id = o.id; box.className = 'gx-film'; box.setAttribute('aria-label', 'Watch how to play'); box.addEventListener('close', closed); document.body.appendChild(box);
    list(); box.showModal(); o.sound(false); history.pushState({ gxfm: 1 }, ''); back = true;
  }
  return { open: open, close: close };
}
