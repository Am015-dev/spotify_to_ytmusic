// ui19: MY THINGS LIE ON THE TABLE. The hand is a fan that grows under the finger, health is a heart, items are the things themselves.
// Presentation only. arc() is called by ui11.fitHand; WDHAND.heart/things are used by the hero bar, the hero sheets and the tabs.
window.WDHAND = (function () {
  var H = {}, PH = function () { return matchMedia('(max-width:700px)').matches; };
  var HSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5S2.5 15.4 2.5 8.6A5.4 5.4 0 0 1 12 5.6a5.4 5.4 0 0 1 9.5 3C21.5 15.4 12 21.5 12 21.5z"/></svg>';
  // a glass heart, filled as far as the hero is well
  H.heart = function (hp, max) { hp = Math.max(0, hp); var p = Math.round(100 * hp / max); return '<span class="vital' + (hp * 3 <= max ? ' low' : '') + '" style="--p:' + p + '%" role="img" aria-label="' + hp + ' of ' + max + ' hit points"><i class="v0">' + HSVG + '</i><i class="v1">' + HSVG + '</i><b>' + hp + '</b></span>'; };
  H.pile = function (cls, n, word) { return '<span class="stk ' + cls + (n ? '' : ' nil') + '" title="' + word + ': ' + n + '"><i></i><b>' + n + '</b><em>' + word + '</em></span>'; };
  H.things = function (f) {
    return (f.items || []).map(function (it, i) { var x = D.ITEM_BY[it.id]; if (!x) return ''; var n = x.ch ? (it.n == null ? x.ch : it.n) : 0;
      return '<button type="button" class="thing ' + it.st + '" data-f="' + f.id + '" data-i="' + i + '" aria-label="' + esc(x.n + ': ' + x.text + (it.st !== 'ok' ? ' (used)' : '')) + '">' + artImg('item', it.id) + (n ? '<b>' + n + '</b>' : '') + '</button>'; }).join('');
  };
  H.tell = function (f, i) { var it = f.items[i], x = D.ITEM_BY[it.id]; toast(x.n + ': ' + x.text + (it.st === 'spent' ? '. Used, back after a long rest.' : it.st === 'lost' ? '. Used up.' : '. Use it on ' + D.HERO[f.cls].n + '\'s turn.')); };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.thing'); if (!b || !G) return; e.stopPropagation(); var f = E.fig(G, b.dataset.f); if (f) H.tell(f, +b.dataset.i); }, true);

  // ---------- the fan: one bow of cards, or two when there are many ----------
  H.arc = function (fan) {
    var cs = [].slice.call(fan.querySelectorAll('.cd')), n = cs.length, ph = PH(); if (!n) return;
    fan.classList.add('bow'); fan.classList.toggle('one', ph && n <= 4);
    var W = fan.clientWidth, HH = fan.clientHeight, rows = ph ? (n <= 4 ? 1 : 2) : Math.ceil(n / parseInt(fan.style.getPropertyValue('--cols') || 4, 10)), per = Math.ceil(n / rows);
    var cw = ph ? rows === 1 ? Math.min(124, (W - 6) / n - 3) : (W - 6) / per + 5 : 0; fan.classList.toggle('six', per > 5);
    cs.forEach(function (c, i) {
      var r = Math.floor(i / per), m = Math.min(per, n - r * per), j = i - r * per, off = j - (m - 1) / 2, rot = off * (ph ? 1.7 : 1.2);
      c.style.setProperty('--rot', rot.toFixed(2) + 'deg'); c.style.setProperty('--dy', (off * off * (ph ? 1.1 : 1.7)).toFixed(1) + 'px'); c.style.setProperty('--z', j + 1 + (rows - r) * 0);
      if (!ph) return;
      var step = m < 2 ? 0 : Math.min(cw + 3, (W - 6 - cw) / (m - 1)), rh = (HH - 6) / rows;
      c.style.setProperty('--x', (W / 2 + off * step - cw / 2).toFixed(1) + 'px'); c.style.setProperty('--y', (4 + r * rh).toFixed(1) + 'px'); c.style.setProperty('--w', cw.toFixed(1) + 'px'); c.style.setProperty('--h', (rh - 5).toFixed(1) + 'px');
      c.style.setProperty('--vis', (j < m - 1 ? Math.min(cw, step) : cw).toFixed(1) + 'px');
    });
  };

  // ---------- a card under my finger grows: every word, readable, above the hand; slide along the fan to read the next. A short tap still picks. ----------
  var pk = document.createElement('div'), tm = 0, held = 0, cur = null; pk.id = 'peek'; pk.hidden = true; pk.setAttribute('aria-hidden', 'true'); document.body.appendChild(pk);
  function cardAt(x, y) { var e = document.elementFromPoint(x, y), c = e && e.closest('#tray.hand3 .fan .cd'); return c || null; }
  function show(c) {
    if (!c || cur === c) return; cur = c; held = 1; pk.innerHTML = ''; var big = cardEl(c.dataset.c); big.classList.add('grown'); pk.appendChild(big); pk.hidden = false;
    var r = c.getBoundingClientRect(), w = pk.offsetWidth, h = pk.offsetHeight, top = $('dock').getBoundingClientRect().top;
    pk.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; pk.style.top = Math.max(8, top - h - 6) + 'px';
  }
  function hide() { clearTimeout(tm); pk.hidden = true; cur = null; }
  document.addEventListener('touchstart', function (e) { held = 0; var t = e.touches[0], c = e.touches.length === 1 && cardAt(t.clientX, t.clientY); clearTimeout(tm); if (c) tm = setTimeout(function () { show(c); }, 220); }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (!held) { return; } var t = e.touches[0], c = cardAt(t.clientX, t.clientY); if (c) show(c); }, { passive: true });
  document.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') held = 0; }, true);
  ['touchend', 'touchcancel'].forEach(function (k) { document.addEventListener(k, hide, { passive: true }); });
  document.addEventListener('click', function (e) { if (held && e.target.closest && e.target.closest('#tray.hand3 .fan .cd')) { held = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);   // I was reading, not picking
  window.addEventListener('contextmenu', function (e) { if (held && e.target.closest && e.target.closest('#tray')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  // ---------- phone, while I pick cards: the hero's heart and gear lie at the edge of the board ----------
  var belt = document.createElement('div'); belt.id = 'belt'; belt.hidden = true; $('board').appendChild(belt);
  var _rd = renderDock; renderDock = function () {
    var hb = $('herobar'); if (hb) hb.style.visibility = ''; _rd();
    if (PH() && hb && hb.offsetParent) { var top = hb.getBoundingClientRect().top + 2; if ([].some.call(document.querySelectorAll('#tray.playrow .cd'), function (c) { return c.getBoundingClientRect().bottom > top; })) hb.style.visibility = 'hidden'; }   // a card with much text takes the place of the hero bar
    var on = PH() && G && !G.done && G.ask && G.ask.h === 'sel' && !UI.busy, hs = on ? E.liveHeroes(G) : [], f = hs[UI.tab] || hs[0]; belt.hidden = !f; if (!f) return;
    belt.innerHTML = H.things(f); belt.hidden = !belt.innerHTML; belt.style.left = $('myrow').hidden ? '' : $('myrow').offsetWidth + 14 + 'px';
  };
  return H;
})();
