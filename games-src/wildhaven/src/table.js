/* Wildhaven tabletop (global WHT): the screen IS the board game on a table (games-src/TABLETOP-SPEC.md).
   Presentation only. The controller (play.js, WHP) still owns the game loop and the plan P (what the current decision lights);
   this layer draws the table from G + P and routes taps on table pieces to the same plan functions.
   Table: your zoo board in the middle with the appeal track printed around its edge, the action-card row (slots 1-5) and your
   hand at the bottom edge, the display row + deck + break track at the top, your coins/reputation/X-tokens/helpers at your seat,
   the rival's smaller board across the table (phone: the Table view icon flips zoo / display / rival). No HUD, no toasts, no
   banners: changes are physical (cards fly, coins slide, markers step). ?table=0 = the old dashboard. */
var WHT = (function () {
  'use strict';
  var ON = (function () { try { if (/[?&]table=0/.test(location.search)) return false; return localStorage.getItem('wh-table') !== '0'; } catch (e) { return true; } })();
  var lingered = false, lingerT = null, root = null, R = {}, view = 'zoo', viewKey = '', manual = false, last = null, ghostT = null, hintCache = { k: '', mv: null }, starterLeft = {};
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(t, a) { var e = document.createElementNS(SVGNS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function sfx(n) { try { if (window.WHSFX) WHSFX.play(n); } catch (e) { } }
  function motion() { return !(window.WHART && WHART.motion && !WHART.motion()) && !window.WH_TURBO; }
  function narrow() { return innerWidth < 720 || (innerWidth < 1000 && innerHeight > innerWidth); }
  function nm(id) { return window.WHR ? WHR.nm(id) : id; }
  function top(G) { return G && G.pend[G.pend.length - 1]; }
  function feat(G, f) { return !G.scn || G.scn.all || (G.scn.feats || []).indexOf(f) >= 0; }
  var ACT = { animals: 'Animals', build: 'Build', cards: 'Cards', assoc: 'Association', sponsors: 'Sponsors' };
  var ACTIMG = { animals: 'ui-act-animals', build: 'ui-act-build', cards: 'ui-act-cards', assoc: 'ui-act-association', sponsors: 'ui-act-sponsors' };
  var ACTCOL = { animals: '#c9772e', build: '#6f8f3a', cards: '#3d7fa8', assoc: '#8a5aa8', sponsors: '#b8475a' };

  // ------------------------------------------------------------------ pieces
  function art(stem, cls) { var u = window.WHART && WHART.url(stem); if (!u) return null; var i = el('img', cls || 'wht-art'); i.src = u; i.alt = ''; i.draggable = false; i.onerror = function () { i.remove(); }; return i; }
  function cardFace(id, o) {
    o = o || {};
    var c = (window.WH && WH.CARD[id]) || {}, ty = c.type || 'other';
    var e = el('div', 'wht-card wht-' + ty + ((c.name || '').length > 13 ? ' wht-long' : '')); e.setAttribute('data-k', 'c-' + id);
    var pic = el('div', 'wht-cpic'); var stem = ty === 'animal' ? 'a-' + id.slice(1) : ty === 'sponsor' ? 's-' + id.slice(1) : ty === 'project' ? 'p-' + id.slice(1) : null;
    var im = stem && art(stem); if (im) pic.appendChild(im); else pic.appendChild(el('span', 'wht-cini', (c.name || '?').slice(0, 1)));
    e.appendChild(pic);
    e.appendChild(el('div', 'wht-cname', c.name || nm(id)));
    if (ty === 'animal') {
      var cost = el('span', 'wht-ccost', String(c.cost)); e.appendChild(cost);
      var sz = el('span', 'wht-csize'); for (var i = 0; i < Math.min(5, c.size || 1); i++) sz.appendChild(el('i')); e.appendChild(sz);
      if (c.ap) e.appendChild(el('span', 'wht-cap', String(c.ap)));
    } else if (ty === 'sponsor') { e.appendChild(el('span', 'wht-ccost wht-lvl', String(c.lvl))); }
    if (o.lit) e.classList.add('wht-lit');
    if (o.sel) e.classList.add('wht-sel');
    return e;
  }
  function cardBack(k) { var e = el('div', 'wht-card wht-back'); if (k) e.setAttribute('data-k', k); e.appendChild(el('span', 'wht-backmark')); return e; }
  function coins(money, key) {   // stacks of gold 5s and silver 1s at the seat
    var w = el('div', 'wht-coins'); w.setAttribute('data-k', key); w.setAttribute('data-money', money); w.setAttribute('aria-label', money + ' coins');
    var g = Math.floor(money / 5), s = money % 5, stacks = [];
    for (var i = 0; i < g; i++) { if (!stacks.length || stacks[stacks.length - 1].length === 5) stacks.push([]); stacks[stacks.length - 1].push('g'); }
    if (s) { stacks.push([]); for (var j = 0; j < s; j++) stacks[stacks.length - 1].push('s'); }
    stacks.forEach(function (st) { var e = el('div', 'wht-stack'); st.forEach(function (ty) { var c = el('i', 'wht-coin wht-' + ty); c.textContent = ty === 'g' ? '5' : '1'; e.appendChild(c); }); w.appendChild(e); });
    if (!money) w.appendChild(el('div', 'wht-stack wht-nocoin'));
    return w;
  }
  function track(kind, max, vals, cls) {   // a printed straight track with wooden markers (vals: [{v, seat}])
    var t = el('div', 'wht-track wht-tr-' + kind + (cls ? ' ' + cls : '')); t.setAttribute('aria-label', kind + ' track');
    for (var i = 0; i <= max; i++) { var c = el('span', 'wht-tc'); if (i % 5 === 0) c.textContent = String(i); c.classList.toggle('wht-tc5', i % 5 === 0); t.appendChild(c); }
    vals.forEach(function (o) { var m = el('i', 'wht-mk wht-mk' + o.seat); m.setAttribute('data-k', 'mk-' + kind + '-' + o.seat); m.style.setProperty('--i', Math.min(max, o.v)); m.style.setProperty('--n', max + 1); t.appendChild(m); });
    return t;
  }

  // ------------------------------------------------------------------ the zoo is the hero: each resident's painting fills its enclosure
  function cen(r, c) { return [20 + c * 40 + (r & 1 ? 20 : 0), 23 + r * 34.5]; }
  function hexPts(cx, cy) { var p = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * (60 * i - 90); p.push((cx + 23 * Math.cos(a) * 0.98).toFixed(1) + ',' + (cy + 23 * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function pens(host, G, seat) {
    var svg = host.querySelector('svg.wh-mapsvg'); if (!svg) return;
    var p = G.pl[seat], defs = svg.querySelector('defs') || svg.insertBefore(sv('defs', {}), svg.firstChild);
    p.bld.forEach(function (b, bi) {
      var an = b.an || []; if (!an.length || b.blocked) return;
      var u = window.WHART && WHART.card(an[0]); if (!u) return;
      var id = 'whtpen' + seat + '-' + bi, cp = sv('clipPath', { id: id }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      b.cells.forEach(function (k) { var rc = k.split(',').map(Number), c = cen(rc[0], rc[1]); cp.appendChild(sv('polygon', { points: hexPts(c[0], c[1]) })); x0 = Math.min(x0, c[0] - 20); x1 = Math.max(x1, c[0] + 20); y0 = Math.min(y0, c[1] - 23); y1 = Math.max(y1, c[1] + 23); });
      defs.appendChild(cp);
      var g = svg.querySelector('.wh-bld[data-bld="' + bi + '"]'); if (!g) return;
      var toks = g.querySelectorAll('.wh-animal'); if (toks[0]) toks[0].style.display = 'none';
      var pen = sv('g', { class: 'wh-animal wht-pen', 'data-an': an[0], 'clip-path': 'url(#' + id + ')' });
      pen.appendChild(sv('image', { href: u, x: x0, y: y0, width: x1 - x0, height: y1 - y0, preserveAspectRatio: 'xMidYMid slice' }));
      pen.appendChild(sv('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: 'none', stroke: 'rgba(60,40,15,.55)', 'stroke-width': 6 }));
      g.insertBefore(pen, g.firstChild);
      b.cells.forEach(function (k) { var rc = k.split(',').map(Number), c = cen(rc[0], rc[1]); g.appendChild(sv('polygon', { points: hexPts(c[0], c[1]), fill: 'none', stroke: '#6b4a22', 'stroke-width': 1.6, 'stroke-dasharray': '5 2', 'pointer-events': 'none' })); });
      [].slice.call(toks, 1).forEach(function (t) { g.appendChild(t); });   // more residents: their round tokens stand in front
    });
  }

  // ------------------------------------------------------------------ the appeal track printed around the board edge
  function ring(wrap, G) {
    var old = wrap.querySelector('.wht-ring'); if (old) old.remove();
    var W = wrap.clientWidth, Ht = wrap.clientHeight; if (W < 40 || Ht < 40) return;
    var s = narrow() ? 17 : 22, cols = Math.max(4, Math.floor(W / s)), rows = Math.max(4, Math.floor(Ht / s)), sx = W / cols, sy = Ht / rows;
    var cells = [];
    for (var c = 0; c < cols; c++) cells.push([c * sx, 0]);
    for (var r = 1; r < rows; r++) cells.push([(cols - 1) * sx, r * sy]);
    for (c = cols - 2; c >= 0; c--) cells.push([c * sx, (rows - 1) * sy]);
    for (r = rows - 2; r >= 1; r--) cells.push([0, r * sy]);
    var N = cells.length, svg = sv('svg', { class: 'wht-ring', viewBox: '0 0 ' + W + ' ' + Ht, width: W, height: Ht, 'aria-label': 'Appeal track' });
    cells.forEach(function (p, i) {
      svg.appendChild(sv('rect', { x: p[0] + 1, y: p[1] + 1, width: sx - 2, height: sy - 2, rx: 3, class: 'wht-rc' + (i % 5 === 0 ? ' wht-rc5' : '') }));
      if (i % 10 === 0) { var tx = sv('text', { x: p[0] + sx / 2, y: p[1] + sy / 2 + 4.5, 'text-anchor': 'middle', class: 'wht-rt' }); tx.textContent = String(i); svg.appendChild(tx); }
    });
    // printed goal flag (scenario appeal goal) on the track
    var goal = window.WH_SCEN && G.scn ? (WH_SCEN.goalItems(G) || []).filter(function (g) { return /appeal/.test(g.label); })[0] : null;
    if (goal && goal.need < N) { var gp = cells[goal.need], fl = sv('g', { class: 'wht-goalflag', transform: 'translate(' + (gp[0] + sx / 2) + ',' + (gp[1] + sy / 2) + ')' }); fl.appendChild(sv('path', { d: 'M-1 7V-9 M-1 -9 L9 -5 L-1 -1', class: 'wht-flag' })); svg.appendChild(fl); }
    G.pl.forEach(function (p, seat) {
      var v = Math.max(0, p.appeal), q = cells[v % N], off = seat * 5 - (G.n - 1) * 2.5;
      var m = sv('g', { class: 'wht-pawn wht-pawn' + seat, 'data-k': 'pawn-' + seat, transform: 'translate(' + (q[0] + sx / 2 + off) + ',' + (q[1] + sy / 2 + off) + ')' });
      m.appendChild(sv('ellipse', { cx: 0, cy: 6, rx: 7, ry: 2.6, class: 'wht-pshadow' }));
      m.appendChild(sv('path', { d: 'M-6 6 C-6 -1 -3 -2 -3 -4 A4.2 4.2 0 1 1 3 -4 C3 -2 6 -1 6 6 Z', class: 'wht-pbody' }));
      if (v >= N) m.appendChild(sv('circle', { cx: 0, cy: -8, r: 2.5, class: 'wht-plap' }));
      svg.appendChild(m);
    });
    wrap.appendChild(svg);
  }

  // ------------------------------------------------------------------ skeleton (built once)
  function skeleton() {
    root = el('div', ''); root.id = 'wht'; root.hidden = true; root.setAttribute('aria-label', 'The table');
    var mk = function (k, cls, parent) { var e = el('div', 'wht-' + cls); R[k] = e; (parent || root).appendChild(e); return e; };
    mk('top', 'top');
    mk('deck', 'deck', R.top); mk('disp', 'disp', R.top); mk('brk', 'brk', R.top);
    mk('mid', 'mid');
    mk('seat', 'seat', R.mid);
    mk('boardwrap', 'boardwrap', R.mid);
    var b = el('div', 'wht-board'); b.id = 'wh-map'; R.board = b; R.boardwrap.appendChild(b);
    mk('rival', 'rival', R.mid);
    mk('scn', 'scn', R.mid);
    mk('line', 'line');
    mk('tray', 'tray');
    mk('bot', 'bot');
    mk('acts', 'acts', R.bot); mk('hand', 'hand', R.bot); R.bot.appendChild(R.tray);
    R.line.setAttribute('aria-live', 'polite');
    var app = $('.gx-app'); app.insertBefore(root, $('.gx-main'));
    root.addEventListener('click', onTap, true);
    var lp = null; root.addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('.wht-card[data-k^="c-"]'); clearTimeout(lp); if (!c) return; lp = setTimeout(function () { lp = 'done'; WHP.zoom(c.getAttribute('data-k').slice(2)); }, 520); }, true);
    root.addEventListener('pointerup', function () { if (lp !== 'done') clearTimeout(lp); }, true);
    root.addEventListener('click', function (e) { if (lp === 'done') { lp = null; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function headerIcons() {
    var bar = $('.gx-bar'); if (!bar || $('#whtview')) return;
    var mk = function (id, label, path) { var b = el('button', 'gx-ibtn wht-ibtn'); b.id = id; b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>'; return b; };
    var menu = $('#menubtn'), rules = $('#rulesbtn');
    var tv = mk('whtview', 'Table view', 'M3 8l9-4 9 4-9 4zM3 12l9 4 9-4M3 16l9 4 9-4'), un = mk('whtundo', 'Undo', 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3');
    tv.onclick = function () { cycleView(); }; un.onclick = function () { var P = WHP.plan(); if (P && P.undoFn) { sfx('slide'); P.undoFn(); } else shake(un); };
    var sp = bar.querySelector('.gx-sp'); bar.insertBefore(menu, sp.nextSibling); bar.insertBefore(rules, menu.nextSibling); bar.insertBefore(tv, rules.nextSibling); bar.insertBefore(un, tv.nextSibling);
  }
  function cycleView() {
    var G = WHP.game(); if (!G) return;
    var order = narrow() ? ['zoo', 'disp', 'rival'] : ['zoo', 'rival'];
    if (G.n < 2) order = order.filter(function (v) { return v !== 'rival'; });
    view = order[(order.indexOf(view) + 1) % order.length]; manual = true; sfx('slide'); WHP.render();
  }

  // ------------------------------------------------------------------ taps on table pieces
  var WHY = { animals: 'No animal fits a home you can afford', build: 'No money or space to build', cards: 'Cards cannot be played now', assoc: 'No association task at this strength', sponsors: 'No sponsor you can play' };
  var sayT = null;
  function say(t) { if (!R.line) return; clearTimeout(sayT); R.line.textContent = t; R.line.hidden = false; R.line.classList.add('wht-why'); sayT = setTimeout(function () { R.line.classList.remove('wht-why'); WHP.render(); }, 2600); }
  function shake(e) { if (!e) return; e.classList.remove('wht-shake'); void e.offsetWidth; e.classList.add('wht-shake'); sfx('error'); }
  function onTap(ev) {
    var t = ev.target; if (!t.closest) return;
    var G = WHP.game(), P = WHP.plan(); if (!G || !P) return;
    var stop = function () { ev.stopPropagation(); ev.preventDefault(); };
    var x;
    if ((x = t.closest('[data-tok]'))) { stop(); var f = TOK[+x.getAttribute('data-tok')]; if (f) { sfx('knock'); f(); } return; }
    if ((x = t.closest('[data-deck]'))) { stop(); if (DECK) { sfx('slide'); DECK(); } else shake(x); return; }
    if ((x = t.closest('[data-chip]'))) { stop(); var ch = (P.chips || []).filter(function (c) { return c.b === x.getAttribute('data-chip'); })[0]; if (ch) { sfx('select'); ch.fn(); } else shake(x); return; }
    if ((x = t.closest('[data-xd]'))) { stop(); var u = WHP.ui(); if (P.xstep && P.xstep.x < P.xstep.max) { u.x = (u.x || 0) + 1; sfx('clack'); WHP.set(u); } else if (P.xstep && u.x > P.xstep.min) { u.x = P.xstep.min; sfx('clack'); WHP.set(u); } else shake(x); return; }
    if ((x = t.closest('[data-act]'))) {
      var k = x.getAttribute('data-act'), U = WHP.ui();
      if (U.act === k && P.primary) { stop(); sfx('slide'); P.primary.fn(); return; }
      if (!P.acts[k]) { stop(); shake(x); var tk = top(G); if (tk && tk.k === 'turn' && !WHP.state().ai) say(WHY[k] || 'That card cannot be played now'); return; }
      sfx('slide'); return;   // play.js plays it (one tap) and re-renders
    }
    if ((x = t.closest('.wh-hex'))) {
      if (t.closest('.wht-rival')) { stop(); return; }
      var cell = x.getAttribute('data-cell');
      if (P.primary && P.ghost && P.ghost.indexOf(cell) >= 0 && P.step === 2) { stop(); sfx('knock'); P.primary.fn(); return; }
      var hf = P.hex[cell];
      if (!hf) { stop(); if (Object.keys(P.hex).length) shake(x); return; }
      stop(); hf();
      var P2 = WHP.plan(), U2 = WHP.ui();
      if (P2.primary && U2.mv && U2.mv.t === 'animal') { sfx('chirp'); P2.primary.fn(); }   // an animal goes in on the first tap
      else if (P2.primary && U2.mv && (U2.mv.t === 'build' || U2.mv.t === 'sponsor')) { sfx('knock'); P2.primary.fn(); }   // a tile lands on the first tap (Undo lifts it back)
      else sfx('select');
      return;
    }
    if ((x = t.closest('[data-disp]'))) {
      var i = +x.getAttribute('data-disp');
      if (!P.disp[i]) { if (G.disp[i]) { stop(); WHP.zoom(G.disp[i]); } return; }
      stop(); P.disp[i](); sfx('slide');
      var P3 = WHP.plan(), U3 = WHP.ui(); if (P3.primary && U3.mv && U3.mv.t === 'snap') P3.primary.fn();   // a snap is one tap
      return;
    }
    if ((x = t.closest('[data-hand]'))) {
      var hid = x.getAttribute('data-hand');
      if (!P.hand[hid]) { stop(); WHP.zoom(hid); return; }
      sfx('select'); return;   // play.js handles the pick
    }
  }

  // ------------------------------------------------------------------ physical mapping of the plan's buttons (tokens on the table)
  var TOK = [], DECK = null;
  var SKIPALT = /^(Advisor|Skip to my turn|Back$)/;
  function shortLab(s) { s = String(s || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(); var w = s.split(/\s+/); return w.length > 4 ? w.slice(0, 4).join(' ') : s; }
  function words8(s) { s = String(s || '').replace(/[.!].*$/, '').trim(); var w = s.split(/\s+/); return w.length > 8 ? w.slice(0, 8).join(' ') : s; }
  function trayFill(G, P, mine) {
    TOK = []; DECK = null;
    var tr = R.tray; tr.innerHTML = '';
    var t = top(G), k = t && t.k;
    var addTok = function (label, fn, cls) { var b = el('button', 'wht-tok wht-lit' + (cls ? ' ' + cls : '')); b.type = 'button'; b.setAttribute('data-tok', TOK.length); b.setAttribute('data-k', 'tok-' + label); b.appendChild(el('span', '', shortLab(label))); TOK.push(fn); tr.appendChild(b); return b; };
    if (!mine) return;
    var ev = $('#wh-event'); if (ev) { ev.classList.add('wht-evcard'); tr.appendChild(ev); return; }
    // the deck takes the draw / take-from-deck primary
    var prim = P.primary;
    if (prim && /deck|Draw|Take cards/.test(prim.label)) { DECK = prim.fn; prim = null; }
    // building tiles from the supply
    (P.chips || []).forEach(function (c) {
      var b = el('button', 'wht-tile wht-lit' + (c.sel ? ' wht-sel' : '')); b.type = 'button'; b.setAttribute('data-chip', c.b); b.setAttribute('data-k', 'tile-' + c.b); b.setAttribute('aria-label', c.label + ', size ' + c.size + ', costs ' + c.cost);
      var hx = el('span', 'wht-hexes'); for (var i = 0; i < Math.min(5, c.size || 1); i++) hx.appendChild(el('i')); b.appendChild(hx);
      var im = art(window.WHART && WHART.bld ? ({ kiosk: 'ui-kiosk', pavilion: 'ui-pavilion', enc1: 'ui-enclosure', enc2: 'ui-enclosure', enc3: 'ui-big-enclosure', enc4: 'ui-big-enclosure', enc5: 'ui-big-enclosure', petting: 'ui-petting-zoo', reptile: 'ui-reptile-house', aviary: 'ui-large-aviary' })[c.b] : null, 'wht-tart'); if (im) b.appendChild(im);
      b.appendChild(el('b', '', c.label)); if (c.cost) b.appendChild(el('span', 'wht-tcost', String(c.cost)));
      tr.appendChild(b);
    });
    // printed choice cards (association tasks, bonus tiles, upgrades ...)
    P.choices.slice(0, 8).forEach(function (c) { var b = addTok(c.label, c.fn, 'wht-choicecard'); b.firstChild.textContent = c.label; if (c.sub) b.appendChild(el('small', '', c.sub)); });
    // keep: the suggested cards are lifted in the hand; the token takes them
    if (prim && !(P.ghost && P.ghost.length && P.step === 2) && !(k === 'turn' && WHP.ui().act) && !(k === 'cards' && WHP.ui().mv) && !(k === 'animals' && /^Place /.test(prim.label))) {
      addTok(k === 'keep' ? 'Keep' : /^Finish|^Done/.test(prim.label) ? 'Done' : prim.label, prim.fn, 'wht-prim');
    }
    P.alt.forEach(function (a) { if (SKIPALT.test(a.label)) return; addTok(/^Choose my own/.test(a.label) ? 'Choose my own' : a.label, a.fn); });
  }

  // ------------------------------------------------------------------ the regions
  function drawActs(G, P, seat, mine, host) {
    host.innerHTML = '';
    var p = G.pl[seat], U = WHP.ui(), H = WHP.seat();
    var lk = seat === H && G.scn && !G.scn.all ? ['animals', 'build', 'cards', 'assoc', 'sponsors'].filter(function (a) { return !feat(G, a); }) : [];
    if (seat === H && window.WHL && WHL.cur && WHL.cur() && WHL.locked) lk = WHL.locked() || [];
    p.slots.forEach(function (a, i) {
      var slot = el('div', 'wht-slot'); slot.appendChild(el('span', 'wht-sn', String(i + 1)));
      if (lk.indexOf(a) >= 0) { var cb = cardBack('act-' + seat + '-' + a); cb.classList.add('wht-actback'); slot.appendChild(cb); host.appendChild(slot); return; }
      var c = el('button', 'wht-act' + (p.up[a] ? ' wht-up' : '')); c.type = 'button'; c.style.setProperty('--ac', ACTCOL[a]);
      c.setAttribute('data-k', 'act-' + seat + '-' + a);
      if (seat === H) c.setAttribute('data-act', a); c.setAttribute('aria-label', ACT[a] + ' card in slot ' + (i + 1));
      var im = art(ACTIMG[a], 'wht-aart'); if (im) c.appendChild(im);
      if (seat === H) c.appendChild(el('b', 'wht-an', narrow() && a === 'assoc' ? 'Assoc.' : ACT[a]));
      if (p.up[a]) c.appendChild(el('span', 'wht-upmark', 'II'));
      if (mine && seat === H && P.acts[a]) c.classList.add('wht-lit');
      if (seat === H && (U.act === a || P.selAct === a)) c.classList.add('wht-sel');
      if (seat === H && last && last.act === a && last.fresh) c.classList.add('wht-played');
      slot.appendChild(c); host.appendChild(slot);
    });
    host.setAttribute('aria-label', seat === H ? 'Your action cards' : 'Rival action cards');
  }
  function drawHand(G, P, mine) {
    var h = R.hand; h.innerHTML = '';
    var H = WHP.seat(), p = G.pl[H], t = top(G), keep = t && t.k === 'keep' && t.seat === H, ids = p.hand.slice();
    if (keep) { (t.kept || []).forEach(function (c) { if (ids.indexOf(c) < 0) ids.unshift(c); }); }
    var only = P.only || null, picks = P.kept || [];
    var n = ids.length; h.style.setProperty('--n', Math.max(1, n));
    ids.forEach(function (id, i) {
      var c = cardFace(id); c.setAttribute('data-hand', id);
      var lit = mine && !!P.hand[id], sel = P.selCard === id || picks.indexOf(id) >= 0 || (only && only.indexOf(id) >= 0);
      if (lit) c.classList.add('wht-lit'); if (sel) c.classList.add('wht-sel');
      if (mine && Object.keys(P.hand).length && !lit && !sel) c.classList.add('wht-dim');
      c.style.setProperty('--i', i); c.style.setProperty('--r', ((i - (n - 1) / 2) * Math.min(narrow() ? 3 : 5, 22 / Math.max(1, n))).toFixed(1) + 'deg');
      h.appendChild(c);
    });
    var cw = parseFloat(getComputedStyle(root).getPropertyValue('--cw')) || 80, avail = h.clientWidth - 24;
    var ov = n > 1 ? Math.min(8, (avail - n * cw) / (n - 1)) : 0; ov = Math.max(-cw * 0.62, ov);
    [].forEach.call(h.children, function (c, i) { c.style.marginLeft = i ? ov.toFixed(1) + 'px' : '0px'; });
    h.setAttribute('aria-label', 'Your hand, ' + n + ' cards');
  }
  function drawDisp(G, P, mine) {
    var d = R.disp; d.innerHTML = '';
    G.disp.forEach(function (id, i) {
      var slot = el('div', 'wht-dslot');
      if (id) { var c = cardFace(id); c.setAttribute('data-disp', i); if (mine && P.disp[i]) c.classList.add('wht-lit'); if (P.selDisp === i) c.classList.add('wht-sel'); slot.appendChild(c); }
      d.appendChild(slot);
    });
    d.setAttribute('aria-label', 'The display');
    var dk = R.deck; dk.innerHTML = '';
    var pile = el('button', 'wht-pile' + (DECK && mine ? ' wht-lit' : '')); pile.type = 'button'; pile.setAttribute('data-deck', '1'); pile.setAttribute('aria-label', 'Deck, ' + G.deck.length + ' cards');
    var th = Math.max(1, Math.min(7, Math.ceil(G.deck.length / 18)));
    for (var i = 0; i < th; i++) { var b = cardBack(i === th - 1 ? 'deck' : null); b.style.setProperty('--d', i); pile.appendChild(b); }
    dk.appendChild(pile);
  }
  function drawBreak(G) {
    var b = R.brk; b.innerHTML = '';
    if (!(G.brkMax > 0) || !feat(G, 'break') && !(G.scn && G.n > 1)) { b.hidden = true; return; }
    b.hidden = false;
    var t = el('div', 'wht-brktrack'); t.setAttribute('aria-label', 'Break track');
    for (var i = 0; i <= G.brkMax; i++) t.appendChild(el('span', 'wht-bc' + (i === G.brkMax ? ' wht-bend' : '')));
    var m = el('i', 'wht-brkmk'); m.setAttribute('data-k', 'brkmk'); m.style.setProperty('--i', Math.min(G.brkMax, G.brk)); m.style.setProperty('--n', G.brkMax + 1); t.appendChild(m);
    b.appendChild(t);
  }
  function drawSeat(G, seat, host, small) {
    host.innerHTML = '';
    var p = G.pl[seat], H = WHP.seat();
    var cur = top(G) && top(G).seat === seat && !G.over;
    var plate = el('div', 'wht-plate' + (cur ? ' wht-cur' : '')); plate.setAttribute('data-k', 'plate-' + seat);
    plate.appendChild(el('i', 'wht-seatmk wht-mk' + seat)); if (seat !== H) plate.appendChild(el('b', '', G.seats[seat].name || 'Rival'));
    host.appendChild(plate);
    host.appendChild(coins(p.money, 'coins-' + seat));
    if (feat(G, 'assoc') || p.rep > 1) host.appendChild(track('rep', 15, [{ v: p.rep, seat: seat }], 'wht-small'));
    if (feat(G, 'conservation') || p.cons > 0) host.appendChild(track('cons', 20, [{ v: p.cons, seat: seat }], 'wht-small'));
    if (!small && (p.x > 0 || feat(G, 'upgrades'))) {
      var xt = el('div', 'wht-xtray'); xt.setAttribute('aria-label', p.x + ' X-tokens');
      var P = WHP.plan(), xl = seat === H && P && P.xstep;
      for (var i = 0; i < 5; i++) { var d = el('i', 'wht-xd' + (i < p.x ? ' wht-xon' : '')); if (i < p.x) { d.textContent = 'X'; d.setAttribute('data-k', 'x-' + seat + '-' + i); if (xl) { d.setAttribute('data-xd', i); d.classList.add('wht-lit'); if (i < (WHP.ui().x || 0)) d.classList.add('wht-xused'); } } xt.appendChild(d); }
      host.appendChild(xt);
    }
    if (feat(G, 'assoc')) {
      var wk = el('div', 'wht-workers'); wk.setAttribute('aria-label', p.wFree + ' of ' + p.wTotal + ' helpers free');
      for (var j = 0; j < p.wTotal; j++) { var w = el('i', 'wht-meeple' + (j >= p.wFree ? ' wht-used' : '')); w.setAttribute('data-k', 'mp-' + seat + '-' + j); wk.appendChild(w); }
      host.appendChild(wk);
    }
  }
  function drawScn(G) {
    var s = R.scn; s.innerHTML = '';
    var lesson = window.WHL && WHL.cur && WHL.cur();
    if (!(G.scn && window.WH_SCEN) && !lesson) { s.hidden = true; return; }
    s.hidden = false;
    var c = el('button', 'wht-scard'); c.type = 'button'; c.setAttribute('aria-label', 'Scenario card');
    var ch = G.scn ? WH_SCEN.chap(G.scn.id) : null;
    c.appendChild(el('b', 'wht-stitle', lesson ? lesson.title : ch ? ch.title : 'Scenario'));
    if (lesson && lesson.goal) c.appendChild(el('span', 'wht-sline', lesson.goal));
    var items = G.scn ? WH_SCEN.goalItems(G) : [];
    items.forEach(function (g) {
      var row = el('div', 'wht-grow' + (g.done ? ' wht-gdone' : '')); row.appendChild(el('span', 'wht-glab', g.label.replace(/^homes with animals$/, 'full homes')));
      var pips = el('span', 'wht-gpips'); var need = Math.min(14, g.need);
      for (var i = 0; i < need; i++) pips.appendChild(el('i', i < Math.round(Math.min(g.have, g.need) * need / g.need) ? 'wht-gon' : ''));
      row.appendChild(pips); row.appendChild(el('span', 'wht-gnum', Math.min(g.have, g.need) + '/' + g.need)); c.appendChild(row);
    });
    if (G.scn && G.scn.lim) {
      var used = Math.min(G.scn.lim, Math.floor(G.turn / G.n)), rt = el('div', 'wht-grow wht-rounds'); rt.appendChild(el('span', 'wht-glab', 'rounds'));
      var rp = el('span', 'wht-gpips wht-rp'); for (var j = 0; j < G.scn.lim; j++) { var q = el('i', j < used ? 'wht-gused' : ''); if (j === used) { q.className = 'wht-gnow'; q.setAttribute('data-k', 'roundmk'); } rp.appendChild(q); }
      rt.appendChild(rp); c.appendChild(rt);
    }
    c.onclick = function () { scnWin(G); };
    s.appendChild(c);
  }
  function scnWin(G) {
    var w = el('div', 'wht-scnwin'), ch = G.scn && WH_SCEN.chap(G.scn.id), lesson = window.WHL && WHL.cur && WHL.cur();
    w.appendChild(el('p', 'wht-sgoal', lesson ? (lesson.goal || '') : ch ? (typeof ch.goal === 'string' ? ch.goal : ch.goal.text) : ''));
    if (G.scn) WH_SCEN.goalItems(G).forEach(function (g) { w.appendChild(el('p', 'wht-sitem' + (g.done ? ' wht-gdone' : ''), (g.done ? 'Done: ' : '') + g.label + ' ' + Math.min(g.have, g.need) + ' of ' + g.need)); });
    if (G.scn && G.scn.lim) w.appendChild(el('p', 'wht-sitem', 'Round ' + Math.min(G.scn.lim, Math.floor(G.turn / G.n) + 1) + ' of ' + G.scn.lim));
    WHP.openWin(lesson ? lesson.title : ch ? ch.title : 'Scenario', w);
  }
  function drawRival(G, P) {
    var r = R.rival; r.innerHTML = '';
    if (G.n < 2) { r.hidden = true; return; }
    r.hidden = false;
    var s = 1, H = WHP.seat(); if (s === H) s = 0;
    var st = WHP.state(), ai = st.ai, b = el('div', 'wht-rboard');
    b.appendChild(WHR.map(G, s, { changed: ai ? P.changed : [] }));
    pens(b, G, s);
    var acts = el('div', 'wht-racts'); drawActs(G, P, s, false, acts);
    var seat = el('div', 'wht-rseat'); drawSeat(G, s, seat, true);
    r.appendChild(seat); r.appendChild(b); r.appendChild(acts);
    r.classList.toggle('wht-acting', !!ai);
  }

  // ------------------------------------------------------------------ motion: FLIP every keyed piece from where it was
  function rects() { var o = {}; if (!root) return o; root.querySelectorAll('[data-k]').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width) o[e.getAttribute('data-k')] = r; }); return o; }
  function flip(old, G) {
    if (!motion()) return;
    var deck = old.deck, moved = 0;
    root.querySelectorAll('[data-k]').forEach(function (e) {
      var k = e.getAttribute('data-k'), a = old[k], b = e.getBoundingClientRect(); if (!b.width) return;
      if (!a && /^c-/.test(k) && deck && e.closest('.wht-hand,.wht-disp')) a = deck;   // a new card comes off the deck
      if (!a) return;
      var dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      var svgEl = e instanceof SVGElement, base = svgEl ? (e.getAttribute('transform') || '') : '';
      var dur = Math.min(1100, 380 + Math.hypot(dx, dy) * 0.9);
      if (svgEl) {
        e.setAttribute('transform', 'translate(' + dx + ',' + dy + ') ' + base);
        var t0 = performance.now();
        (function step(now) { var f = Math.min(1, (now - t0) / dur), ez = 1 - Math.pow(1 - f, 3); e.setAttribute('transform', 'translate(' + (dx * (1 - ez)).toFixed(1) + ',' + (dy * (1 - ez)).toFixed(1) + ') ' + base); if (f < 1) requestAnimationFrame(step); })(t0);
      } else {
        e.style.transition = 'none'; e.style.translate = dx + 'px ' + dy + 'px'; e.style.zIndex = 30; void e.offsetWidth;
        e.style.transition = 'translate ' + dur + 'ms cubic-bezier(.2,.8,.25,1)'; e.style.translate = '0px 0px';
        setTimeout(function () { e.style.transition = ''; e.style.translate = ''; e.style.zIndex = ''; }, dur + 30);
      }
      moved++;
    });
    return moved;
  }
  function flyCoins(n, from, to) {
    if (!motion() || !from || !to || n <= 0) return;
    for (var i = 0; i < Math.min(6, n); i++) (function (i) {
      var c = el('i', 'wht-coin wht-g wht-fly'); c.style.left = (from.left + from.width / 2 - 11) + 'px'; c.style.top = (from.top + from.height / 2 - 11) + 'px'; root.appendChild(c);
      var dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
      setTimeout(function () { c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }, 30 + i * 90);
      setTimeout(function () { c.remove(); if (i % 2 === 0) sfx('clack'); }, 760 + i * 90);
    })(i);
  }
  function snapG(G) {
    var H = WHP.seat(); return { G: G, m: G.pl.map(function (p) { return p.money; }), nb: G.pl.map(function (p) { return p.bld.length; }), nz: G.pl.map(function (p) { return p.zoo.length; }), ap: G.pl.map(function (p) { return p.appeal; }), slots: G.pl[H].slots.join(), brk: G.breaks, act: last && last.act };
  }
  function physical(G, old) {
    var s = snapG(G), b = last && last.G === G ? last : null;
    var H = WHP.seat(), fresh = false;
    if (b) {
      G.pl.forEach(function (p, seat) {
        var stack = root.querySelector('[data-k="coins-' + seat + '"]'), r = stack && stack.getBoundingClientRect(), bank = (R.deck && R.deck.getBoundingClientRect());
        var boardR = (seat === H ? R.board : R.rival).getBoundingClientRect();
        if (s.m[seat] > b.m[seat]) flyCoins(s.m[seat] - b.m[seat], bank && bank.width ? bank : { left: innerWidth / 2 - 5, top: 40, width: 10, height: 10 }, r);
        if (s.m[seat] < b.m[seat]) flyCoins(Math.min(4, b.m[seat] - s.m[seat]), r, boardR);
        if (s.nb[seat] > b.nb[seat]) { sfx('knock'); var nbld = (seat === H ? R.board : R.rival).querySelector('.wh-bld[data-bld="' + (s.nb[seat] - 1) + '"]'); if (nbld) nbld.classList.add('wht-drop'); }
        if (s.nz[seat] > b.nz[seat]) { sfx('chirp'); var id = p.zoo[p.zoo.length - 1], tok = (seat === H ? R.board : R.rival).querySelector('.wh-animal[data-an="' + id + '"]'), src = old['c-' + id];
          if (tok && src && motion()) { var tr = tok.getBoundingClientRect(), fc = el('div', 'wht-fly wht-flycard'); fc.style.left = src.left + 'px'; fc.style.top = src.top + 'px'; fc.style.width = src.width + 'px'; fc.style.height = src.height + 'px'; var im = art('a-' + id.slice(1)); if (im) fc.appendChild(im); root.appendChild(fc);
            setTimeout(function () { fc.style.transform = 'translate(' + (tr.left + tr.width / 2 - src.left - src.width / 2) + 'px,' + (tr.top + tr.height / 2 - src.top - src.height / 2) + 'px) scale(' + (tr.width / src.width).toFixed(2) + ')'; fc.style.opacity = '.2'; }, 20);
            setTimeout(function () { fc.remove(); }, 900); tok.classList.add('wht-popin'); }
          else if (tok) tok.classList.add('wht-popin'); }
      });
      if (s.slots !== b.slots) fresh = true;
      if (s.brk > b.brk) { sfx('knock'); setTimeout(function () { sfx('clack'); }, 300); }
    }
    s.fresh = fresh; s.act = fresh ? (G.pl[H].slots[0]) : (last && last.act); last = s;
  }

  // ------------------------------------------------------------------ teaching: a ghost hand on the ONE thing to touch
  function starter(G) { return !!(G.scn && (G.scn.id === 's01' || (/^s0[2-5]$/.test(G.scn.id) && G.turn < 2 * G.n + 1))) || !!(window.WHL && WHL.cur && WHL.cur()); }
  function hintEl(G, P) {
    var lit = [].slice.call(root.querySelectorAll('.wht-lit')).filter(function (e) { return e.offsetParent !== null || e instanceof SVGElement; });
    var hexLit = [].slice.call(R.board.querySelectorAll('.wh-hex.wh-legal'));
    var U0 = WHP.ui(), t0 = top(G);
    if (t0 && t0.k === 'turn' && U0.act && P.primary) return root.querySelector('[data-act="' + U0.act + '"]');
    if (P.step === 2 && P.ghost && P.ghost.length) { var gh = R.board.querySelector('.wh-hex.wh-ghost'); if (gh) return gh; }
    var all = lit.concat(hexLit); if (!all.length) return null;
    if (all.length === 1) return all[0];
    if (!starter(G)) return null;
    // scripted starter turns: the table shows a sensible move (a home for the animals you hold, then the animal)
    return teach(G, P) || all[0];
  }
  function teach(G, P) {
    var H = WHP.seat(), p = G.pl[H], t = top(G), U = WHP.ui(), C = WH.CARD, q = function (x) { return root.querySelector(x); };
    var hexLit = R.board.querySelector('.wh-hex.wh-legal');
    var animals = p.hand.filter(function (id) { return C[id] && C[id].type === 'animal'; });
    if (t.k === 'turn') {
      var order = P.acts.animals ? ['animals'] : animals.length && P.acts.build ? ['build'] : ['cards', 'build', 'animals', 'sponsors', 'assoc'];
      for (var i = 0; i < order.length; i++) { var a = q('[data-act="' + order[i] + '"].wht-lit'); if (a) return a; }
      return null;
    }
    if (t.k === 'build' || t.k === 'freeBuild') {
      if (!U.bld || !(P.chips || []).some(function (c) { return c.b === U.bld; })) {
        var sizes = animals.map(function (id) { return C[id].std === false ? 9 : C[id].size; }).filter(function (z) { return z < 9; }).sort();
        var chips = (P.chips || []).filter(function (c) { return /^enc/.test(c.b); });
        var pick = null; sizes.some(function (z) { pick = chips.filter(function (c) { return c.size >= z; }).sort(function (x, y) { return x.size - y.size; })[0]; return !!pick; });
        if (!pick) pick = chips.sort(function (x, y) { return y.size - x.size; })[0] || (P.chips || [])[0];
        if (pick) return q('[data-chip="' + pick.b + '"]');
      }
      return hexLit;
    }
    if (t.k === 'animals') {
      if (!U.card) { var best = null, bv = -1; Object.keys(P.hand).forEach(function (id) { var v = (C[id] && C[id].ap) || 0; if (v > bv) { bv = v; best = id; } }); if (best) return q('[data-hand="' + best + '"]'); var d = q('[data-disp].wht-lit'); if (d) return d; }
      return hexLit;
    }
    if (t.k === 'cards') { var dd = q('[data-disp].wht-lit'); return q('[data-deck].wht-lit') || dd; }
    if (t.k === 'keep') return q('.wht-tok.wht-prim');
    return null;
  }
  function ghost(G, P, mine) {
    var g = root.querySelector('.wht-hand-ghost'); if (g) g.remove();
    root.querySelectorAll('.wht-pulse').forEach(function (e) { e.classList.remove('wht-pulse'); });
    if (!mine) return;
    var tg = hintEl(G, P); if (!tg) return;
    tg.classList.add('wht-pulse');
    if (!starter(G)) return;
    var r = tg.getBoundingClientRect(); if (!r.width) return;
    g = el('div', 'wht-hand-ghost'); g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<svg viewBox="0 0 40 48" width="40" height="48"><path d="M14 44c-4-5-9-11-10-15-1-3 2-5 4-3l4 4V8a3 3 0 016 0v14-4a3 3 0 016 0v4-2a3 3 0 016 0v3a3 3 0 016 0v9c0 8-4 13-9 17z" fill="#fffaf0" stroke="#2b2418" stroke-width="2" stroke-linejoin="round"/></svg>';
    g.style.left = (r.left + r.width / 2 - 12) + 'px'; g.style.top = (r.top + r.height / 2 - 4) + 'px';
    root.appendChild(g);
  }

  // ------------------------------------------------------------------ render (after every play.js render)
  function render(G, P) {
    if (!root) return;
    var off = !G || document.body.classList.contains('wh-titleon') || ($('#wh-title') && !$('#wh-title').hidden);
    root.hidden = !!off; document.body.classList.toggle('wh-tableon', !off);
    if (off) return;
    ['#wh-acts', '#wh-hand', '#wh-disp', '#wh-left'].forEach(function (q) { var e = $(q); if (e && !root.contains(e)) e.innerHTML = ''; });
    var old = rects(), H = WHP.seat(), st = WHP.state(), t = top(G);
    var mine = !!(t && !G.over && !st.ai && !(G.seats[t.seat] && G.seats[t.seat].ai));
    var ph = narrow();
    // which part of the table the phone shows: follow the decision unless the player flipped it by hand
    var dk = (st.ai ? 'ai' : '') + '|' + G.pend.length + '|' + (t && t.k) + '|' + G.turn;
    var deckNow = mine && P.primary && /deck|Draw|Take cards/.test(P.primary.label);
    var want = st.ai && G.n > 1 ? 'rival' : deckNow || (Object.keys(P.disp).length && !Object.keys(P.hand).length && !Object.keys(P.hex).length && !(P.chips || []).length) || (t && /^(take|snap)$/.test(t.k) && mine) ? 'disp' : 'zoo';
    if (dk !== viewKey) { viewKey = dk; if (!manual || st.ai || mine) {
      var nv = ph ? want : (st.ai ? 'zoo' : view === 'rival' && mine ? 'zoo' : view);
      if (ph && view === 'rival' && nv !== 'rival' && !manual && motion() && !lingerT && !lingered) { lingered = true; lingerT = setTimeout(function () { lingerT = null; view = 'zoo'; viewKey = ''; WHP.render(); }, 1100); }   // the rival's last move stays in view a moment
      else if (!lingerT) { view = nv; if (nv === 'rival') lingered = false; }
      manual = false; } }
    if (!ph && view === 'disp') view = 'zoo';
    if (mine && document.querySelector('#wh-event') && view !== 'zoo') { view = 'zoo'; clearTimeout(lingerT); lingerT = null; }
    root.className = (ph ? 'wht-ph' : 'wht-pc') + ' wht-v-' + view + (mine ? ' wht-mine' : ' wht-wait') + (G.n < 2 ? ' wht-solo' : '');
    // board: always your zoo (play.js may have drawn the rival's map into it during its turn)
    R.board.innerHTML = ''; R.board.appendChild(WHR.map(G, H, mine ? P : {}));
    if (G.scn && G.scn.cover != null) {   // a starter table: the board is smaller (the covered columns are not on the table yet)
      R.board.querySelectorAll('.wh-hex').forEach(function (x) { if (+x.getAttribute('data-cell').split(',')[1] >= G.scn.cover) x.classList.add('wht-covered'); });
      var svg0 = R.board.querySelector('svg'), vb0 = svg0.getAttribute('viewBox').split(' ').map(Number); vb0[2] = G.scn.cover * 40 + 24; svg0.setAttribute('viewBox', vb0.join(' '));
    }
    var vb = R.board.querySelector('svg').getAttribute('viewBox').split(' ').map(Number), rc = ph ? 17 : 22;
    R.boardwrap.style.setProperty('--ar', (vb[2] + 2 * rc) + ' / ' + (vb[3] + 2 * rc));
    pens(R.board, G, H);
    try { if (window.WHZ) WHZ.decorate(G); } catch (e) { }
    trayFill(G, P, mine);
    drawActs(G, P, H, mine, R.acts); drawHand(G, P, mine); drawDisp(G, P, mine); drawBreak(G); drawSeat(G, H, R.seat); drawScn(G); drawRival(G, P);
    R.disp.parentNode.classList.toggle('wht-disphot', !!(Object.keys(P.disp).length || DECK) && mine);
    R.tray.hidden = !R.tray.childNodes.length;
    var handNeeded = Object.keys(P.hand).length || (t && t.k === 'keep') || P.selCard;
    root.classList.toggle('wht-trayon', !R.tray.hidden && !handNeeded);
    root.classList.toggle('wht-trayhand', !R.tray.hidden && !!handNeeded);
    var line = mine ? words8(P.prompt) : '';
    if (mine && t && t.k === 'turn' && !WHP.ui().act) line = G.turn < 2 * G.n ? 'Play an action card' : '';
    if (mine && t && /^(drop|handLimit)$/.test(t.k)) { var nd = t.k === 'drop' ? (t.n || 1) : Math.max(1, G.pl[H].hand.length - G.pl[H].handLimit); line = nd > 1 ? 'Pick ' + nd + ' cards to discard' : 'Tap a card twice to discard it'; }
    if (mine && P.step === 2 && P.ghost && P.ghost.length && P.primary) line = 'Tap the lit spot again to build';
    R.line.textContent = line; R.line.hidden = !line;
    var un = $('#whtundo'); if (un) un.disabled = !P.undoFn;
    requestAnimationFrame(function () { ring(R.boardwrap, G); flip(old, G); physical(G, old); ghost(G, P, mine); });
  }

  function patchCSS() { document.body.classList.add('wh-table'); }
  function boot() {
    if (!ON) return;
    if (!window.WHP || !WHP.hooks || !$('.gx-app')) return setTimeout(boot, 30);
    patchCSS(); skeleton(); headerIcons();
    var om = document.querySelector('.gx-main #wh-map'); if (om) om.id = 'wh-map0';
    WHP.hooks.render.push(function (G, P) { render(G, P); });
    var rz = null; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (WHP.game()) WHP.render(); }, 140); });
    if (WHP.game()) WHP.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  function aiDelay() { var s = 'normal'; try { s = localStorage.getItem('wh-speed') || 'normal'; } catch (e) { } return { slow: 1500, normal: 1200, fast: 800, tap: 1200, instant: 0 }[s] != null ? { slow: 1500, normal: 1200, fast: 800, tap: 1200, instant: 0 }[s] : 1200; }
  function logWin() {
    var G = WHP.game(); if (!G) return; var w = el('ol', 'wht-log');
    G.log.slice(-60).reverse().forEach(function (e) { var t = ''; try { t = WHR.logLine(G, e); } catch (x) { t = e.what; } if (t) w.appendChild(el('li', '', t)); });
    WHP.openWin('Game log', w);
  }
  return { on: function () { return ON; }, scnWin: function () { var G = WHP.game(); if (G) scnWin(G); }, logWin: logWin, render: render, aiDelay: aiDelay, view: function () { return view; }, setView: function (v) { view = v; manual = true; WHP.render(); }, hint: function () { var G = WHP.game(); return G ? hintEl(G, WHP.plan()) : null; } };
})();
