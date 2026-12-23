  // Part of ui.js (same closure, put in by build.py at /*PART:ui-extras.js*/): the switches of the extras, their pictures, the new tokens and the one line that explains a new thing once.
  var XT = E.XT, BASE4 = ['w', 's', 'a', 'm'];
  // on for everybody the first time (new key, owner 23 Dec); from then on the player's choice counts
  function ext() { var o = store('ec-extras1'), r = {}; XT.LIST.forEach(function (q) { r[q[0]] = o[q[0]] == null ? 1 : o[q[0]] ? 1 : 0; }); return r; }
  function extSet(o) { store('ec-extras1', Object.assign(ext(), o)); render(); }
  function extOn() { var o = ext(); return XT.LIST.filter(function (q) { return o[q[0]]; }); }
  function heroList(o) { return BASE4.concat(o && o.x2 ? XT.HEROES : []); }
  function inGame(id) { var g = G(); return !!(UI.mode === 'game' && g && g.xt && g.xt[id]); }
  UI.xOn = function (id) { return UI.mode === 'game' && G() ? inGame(id) : !!ext()[id]; };   // the rules window: a running climb keeps what it began with
  function extLine() { var L = extOn(); return L.length ? 'With ' + L.length + ' extra' + (L.length > 1 ? 's' : '') + ': ' + L.map(function (q) { return q[1].toLowerCase(); }).join(', ') : 'Base box only'; }
  function extSheet() {
    var o = ext(), ov = h('div', 'ov optsh extsh'), x = on(h('button', 'x', '\u2715'), function () { UI.ov = null; render(); }), all = function (v) { return function () { var q = {}; XT.LIST.forEach(function (l) { q[l[0]] = v; }); extSet(q); }; }; x.setAttribute('aria-label', 'Close'); ov.appendChild(h('h2', '', 'Extras', [x])); ov.appendChild(h('p', 'sub', extLine() + '.'));
    var n = extOn().length, seg = h('div', 'seg'), b0 = on(h('button', n ? '' : 'on', 'Base box only'), all(0)), b1 = on(h('button', n === XT.LIST.length ? 'on' : '', 'All extras'), all(1)); b0.id = 'ext-none'; b1.id = 'ext-all'; b0.setAttribute('aria-pressed', String(!n)); b1.setAttribute('aria-pressed', String(n === XT.LIST.length)); seg.appendChild(b0); seg.appendChild(b1);
    var s = h('div', 'rsec'); s.appendChild(seg); XT.LIST.forEach(function (q) { var v = o[q[0]], b = on(h('button', 'optt' + (v ? ' on' : ''), null, [h('b', '', q[1]), h('span', '', q[2]), h('i', '', v ? 'On' : 'Off')]), function () { var y = {}; y[q[0]] = v ? 0 : 1; extSet(y); }); b.setAttribute('data-ext', q[0]); b.setAttribute('aria-pressed', String(!!v)); s.appendChild(b); });
    s.appendChild(h('p', '', 'A change counts from your next climb. The first game and the story use the base box.')); ov.appendChild(s); var d = on(h('button', 'btn', 'Done'), function () { UI.ov = null; render(); }); d.id = 'ext-done'; ov.appendChild(d); return ov;
  }
  // pictures: media/exp-<box>-<name>.webp as soon as it is there (kinds: hero-, foe-, relic- and the bare card id)
  var XP = {}; (function () {
    var there = window.MEDIA_PRESENT || [], put = function (stem, n) { if (there.indexOf(n) >= 0) XP[stem] = n; };
    D.ORDER.forEach(function (id) { var b = D.CARDS[id].box; if (b) put(id, 'exp-' + b + '-' + id); }); Object.keys(D.H).forEach(function (k) { if (D.H[k].box) put('hero-' + k, 'exp-x2-hero-' + k); });
    Object.keys(D.ENEMIES).forEach(function (k) { if (D.ENEMIES[k].box) put('enemy-' + k, 'exp-x2-foe-' + k); }); Object.keys(D.RELICS).forEach(function (k) { if (D.RELICS[k].box) put('relic-' + k, 'exp-x2-relic-' + k); });
    ['gear', 'flame'].forEach(function (k) { put(k, 'exp-x2-token-' + k); }); Object.keys(XP).forEach(function (s) { IMG[s] = XP[s]; });
  })();
  // the two new tokens
  function xtoks(w, o) {
    if (o.gear) w.appendChild(tok('gear', o.gear, 'Gears', 'kept until the fight ends, 8 at most. Some cards spend them.'));
    if (o.flm) w.appendChild(tok('flame', o.flm, 'Flames', 'the sixth makes them burst: ' + (XT.BURST + (o.pw.blaze || 0)) + ' damage to a row.'));
  }
  // clear acrylic keys: the ones already won lie beside the gold
  function xkeys(w, g) { if (inGame('x1l')) ['r', 's', 'e'].forEach(function (k) { if (g.keys && g.keys[k]) { var i = pic('relic-dark-key', 'xkey k' + k); i.alt = ({ r: 'Red', s: 'Blue', e: 'Green' })[k] + ' key'; w.appendChild(i); } }); }
  // one line, once, in the first turn of the first fight with a new hero (Gears and Flames explain themselves beside the token)
  var XSAY = { o: 'Slimed is free: 1 damage. Tap a card.', h: 'Your cards read the die. Tap a card.' };
  function xsay(g, k) { if (!XSAY[k] || !g.b || g.b.turn !== 1) return ''; var s = store('ec-xseen'); if (s[k] == null) { s[k] = g.seed + ':' + g.floor; store('ec-xseen', s); } return s[k] === g.seed + ':' + g.floor ? XSAY[k] : ''; }
  function xbuff(f, w) { return f.x === 'gear' ? w + ' gains ' + f.n + ' Gear' + (f.n > 1 ? 's' : '') + '.' : f.x === 'flame' ? w + ' lights a Flame.' : null; }
