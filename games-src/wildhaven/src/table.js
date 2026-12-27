/* Wildhaven tabletop (global WHT): the screen IS the board game on a table (games-src/TABLETOP-SPEC.md).
   Presentation only. The controller (play.js, WHP) still owns the game loop and the plan P (what the current decision lights);
   this layer draws the table from G + P and routes taps on table pieces to the same plan functions.
   Table (FOLLOW pass, 7 Dec): YOUR PLAYER BOARD is the hero (>= 60% of the screen): the zoo map with the appeal track printed
   along its top edge, conservation along its bottom edge, one big coin stack and a reputation shield at its corners, and on PC
   the action-card slots 1-5 along its bottom. A printed TURN MAT (phone: strip under the board; PC: left of it) shows the turn
   as 4 steps with a wooden marker on the current one, a seat marker for whose turn it is, and ONE plain caption (what to do and
   why, or what just happened). Every change pulses with a gold ring for 2 s. The rival's board lies across the table (PC: left
   column; phone: Table view) and takes the middle of the table during its turn. ?table=0 = the old dashboard. */
var WHT = (function () {
  'use strict';
  var ON = (function () { try { if (/[?&]table=0/.test(location.search)) return false; return localStorage.getItem('wh-table') !== '0'; } catch (e) { return true; } })();
  var lingered = false, lingerT = null, root = null, R = {}, view = 'zoo', viewKey = '', manual = false, last = null, slow = 1;
  var rseat = 1, rivalSaid = '', lastSeatShown = null, peek = false, news = { t: '', until: 0 }, newsT = null, rings = [], prevClone = null, curClone = null, curSig = '', replaying = false;
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(t, a) { var e = document.createElementNS(SVGNS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  var DIET = true;   // owner 7 Dec: only touchable pieces and printed board art on the table; everything else lives in Table view
  var PAGE = { keep: 'Setup', turn: 'Your turn', animals: 'Animals', build: 'Build', freeBuild: 'Build', cards: 'Cards', take: 'Cards', snap: 'Cards', drop: 'Cards', handLimit: 'Break', assoc: 'Association', sponsors: 'Sponsors', okapi: 'Sponsors', cave: 'Caves' };
  function statusWin() {   // Table view: the ONE read-only status window
    var G = WHP.game(); if (!G) return say('Start a game first, then look');
    var H = WHP.seat(), t = top(G), p = G.pl[H], w = el('div', 'wh-sheet');
    w.appendChild(el('p', 'wh-tvturn', (G.over ? 'Game over' : t && t.seat !== H ? who(G, t.seat) + "'s turn" : 'Your turn') + ' · Round ' + (Math.floor(G.turn / G.n) + 1) + (G.brkMax ? ' · Break track ' + G.brk + ' of ' + G.brkMax : '')));
    if (G.scn && window.WH_SCEN) { try { var gl = WH_SCEN.goal(G, G.scn.id); if (gl) { var gt = gl.text || (WH_SCEN.chap(G.scn.id) || { goal: {} }).goal.text || ''; w.appendChild(el('h3', '', 'Your goal')); w.appendChild(el('p', '', gt + ' (' + gl.progressText + ')')); } } catch (e) { } }
    // (the numbers are listed once, with their icons, below: no duplicate text line)
    if (window.WHM) w.appendChild(WHM.board(G, H, WHP.plan()));
    if (WHM.full(G) && p.finals.length) { w.appendChild(el('h3', '', 'Your secret goals')); w.appendChild(WHM.goals(G)); }
    var mi = window.WHR && WHR.mapInfo(p.map); if (mi) { w.appendChild(el('h3', '', 'Your zoo map: ' + mi.name)); w.appendChild(el('p', '', mi.text)); }
    if (window.WHR) { w.appendChild(WHR.tracks(G, H, false)); w.appendChild(el('h3', '', 'Your hand (' + p.hand.length + ')')); var hh = el('div', 'wh-tvhand'); p.hand.forEach(function (c) { var b = el('button', 'wh-tvc', nm(c)); b.type = 'button'; b.setAttribute('data-zoom', c); hh.appendChild(b); }); w.appendChild(hh);
      for (var s2 = 0; s2 < G.n; s2++) if (s2 !== H) { w.appendChild(el('h3', '', who(G, s2) + "'s zoo")); w.appendChild(el('p', '', 'Money ' + G.pl[s2].money + ' · Appeal ' + G.pl[s2].appeal + ' · Conservation ' + G.pl[s2].cons + ' · Cards in hand ' + G.pl[s2].hand.length)); var om = el('div', 'wh-oppmap'); om.appendChild(WHR.map(G, s2, {})); w.appendChild(om); }
    }
    w.appendChild(el('h3', '', 'Last moves')); var ul = el('ul', 'wh-tvlog'); G.log.slice(-8).forEach(function (e) { ul.appendChild(el('li', '', WHR.logLine(G, e))); }); w.appendChild(ul);
    WHP.openWin('Table view', w);
  }
  function sfx(n) { try { if (window.WHSFX) WHSFX.play(n); } catch (e) { } }
  function motion() { return !(window.WHART && WHART.motion && !WHART.motion()) && !window.WH_TURBO; }
  var SEATC = ['#2f6ca3', '#b93d2a', '#8a5c08', '#2f7642'];   // one colour per seat: ribbon, border, outline (white text reads on all four)
  function pcBig() { return !narrow() && innerHeight >= 520; }   // laptop: both parks lie on the table, the middle is always yours
  function narrow() { return innerWidth < 720 || (innerWidth < 1000 && innerHeight > innerWidth); }
  function nm(id) { return window.WHR ? WHR.nm(id) : id; }
  function top(G) { return G && G.pend[G.pend.length - 1]; }
  function feat(G, f) { return !G.scn || G.scn.all || (G.scn.feats || []).indexOf(f) >= 0; }
  function who(G, s) { return s === WHP.seat() ? 'You' : ((G.seats[s] && G.seats[s].name) || 'Rival'); }
  var ACT = { animals: 'Animals', build: 'Build', cards: 'Cards', assoc: 'Association', sponsors: 'Sponsors' };
  var POWER = { animals: 'Move animals into your pens', build: 'Build a pen up to slot size', cards: 'Draw new cards to play', assoc: 'Send a helper for a reward', sponsors: 'Play a sponsor or take money' };
  var POWERPH = { animals: 'Fill your pens', build: 'Build a pen', cards: 'Draw cards', assoc: 'Helper task', sponsors: 'Sponsor or cash' };
  var ACTIMG = { animals: 'ui-act-animals', build: 'ui-act-build', cards: 'ui-act-cards', assoc: 'ui-act-association', sponsors: 'ui-act-sponsors' };
  var ACTCOL = { animals: '#f2a03c', build: '#7fb85f', cards: '#5fa9d9', assoc: '#a58ad6', sponsors: '#ee8592' };
  var NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var numw = function (n) { return NUMW[n] || String(n); };

  // ------------------------------------------------------------------ pieces
  function art(stem, cls, fb) { var u = window.WHART && WHART.url(stem); if (!u) return null; var i = el('img', cls || 'wht-art'); i.alt = ''; i.draggable = false; i.onerror = function () { if (fb && i.parentNode) i.replaceWith(fb()); else i.remove(); }; i.src = u; return i; }   // fb: drawn fallback when the file fails
  function cardFace(id, o) {   // a small card on the table: picture, name, size pictogram (numbers live on the card zoom)
    o = o || {};
    var c = (window.WH && WH.CARD[id]) || {}, ty = c.type || 'other';
    var e = el('div', 'wht-card wht-' + ty + ((c.name || '').length > 13 ? ' wht-long' : '')); e.setAttribute('data-k', 'c-' + id);
    var pic = el('div', 'wht-cpic'); var stem = ty === 'animal' ? 'a-' + id.slice(1) : ty === 'sponsor' ? 's-' + id.slice(1) : ty === 'project' ? 'p-' + id.slice(1) : null;
    var im = stem && art(stem, null, function () { return typeIcon(ty); }); if (im) pic.appendChild(im); else pic.appendChild(typeIcon(ty));
    var rq = window.WHR && WHR.reqChips(id, window.WHP && WHP.game(), window.WHP ? WHP.seat() : 0); if (rq) pic.appendChild(rq);
    e.appendChild(pic);
    var cn = c.name || nm(id); if (cn.split(/[\s]/).length > 2 || cn.length > 17) e.classList.add('wht-n3'); e.appendChild(el('div', 'wht-cname' + (/\S{7,}/.test(cn) ? ' wht-lw' : ''), cn));   // a long word gets a tighter face instead of splitting mid-word
    if (ty === 'animal' && window.WHART && WHART.icon) {   // its continent and kind as small round icons on the picture (the goals talk about them)
      var ks = [].concat(c.cont || [], c.cat || []).filter(function (k, i, a) { return a.indexOf(k) === i && WHART.icon(k); }).slice(0, 3);
      if (ks.length) { var ci = el('span', 'wht-cicons'); ks.forEach(function (k) { var im2 = el('img', 'wht-cic'); im2.src = WHART.icon(k); im2.alt = (window.WH_NAMES && WH_NAMES.icons && WH_NAMES.icons[k]) || k; ci.appendChild(im2); }); e.appendChild(ci); }
    }
    // what a choice costs and gives, on the face (review 10 Dec: a decision should not need a detail sheet per card)
    var fv = el('span', 'wht-cfv');
    if (ty === 'animal' && c.cost != null) { var G = window.WHP && WHP.game(), pay = G ? WH.animalCost(G, WHP.seat(), c) : c.cost, co = el('b', 'wht-ccost'); co.setAttribute('data-v', pay); co.setAttribute('role', 'img'); co.setAttribute('aria-label', 'costs ' + pay); fv.appendChild(co); }
    if (ty === 'sponsor' && c.lvl != null) { var lv = el('b', 'wht-clvl'); lv.setAttribute('data-v', c.lvl); lv.setAttribute('role', 'img'); lv.setAttribute('aria-label', 'needs Sponsors strength ' + c.lvl); fv.appendChild(lv); }
    if (ty === 'animal' && c.ap) { var ap = el('b', 'wht-cap'); ap.setAttribute('data-v', '+' + c.ap); ap.setAttribute('role', 'img'); ap.setAttribute('aria-label', 'appeal plus ' + c.ap); fv.appendChild(ap); }
    if (fv.childNodes.length) e.appendChild(fv);
    if (ty === 'animal' && WHR.homeName(c)) e.appendChild(el('span', 'wht-csize wht-chome', WHR.homeName(c).split(' ').pop()));
    else if (ty === 'animal') { var sz = el('span', 'wht-csize'); for (var i = 0; i < Math.min(5, c.size || 1); i++) sz.appendChild(el('i')); e.appendChild(sz); }
    if (o.lit) e.classList.add('wht-lit');
    if (o.sel) e.classList.add('wht-sel');
    return e;
  }
  var ICONS = { animal: '<path d="M12 21c-3 0-6-2-6-5 0-2 2-3 3-5 1-1.5 1.5-2 3-2s2 .5 3 2c1 2 3 3 3 5 0 3-3 5-6 5z"/><circle cx="5" cy="9" r="2"/><circle cx="9" cy="4.5" r="2"/><circle cx="15" cy="4.5" r="2"/><circle cx="19" cy="9" r="2"/>', sponsor: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z"/>', project: '<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v10M7.5 9.5L16.5 14.5" stroke="currentColor" stroke-width="2"/>', other: '<rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="2"/>' };
  function typeIcon(ty) { var w = el('span', 'wht-cico'); w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor">' + (ICONS[ty] || ICONS.other) + '</svg>'; return w; }
  function cardBack(k) { var e = el('div', 'wht-card wht-back'); if (k) e.setAttribute('data-k', k); e.appendChild(el('span', 'wht-backmark')); return e; }
  function coins(money, key, small) {   // ONE big coin stack with its number printed on the top coin
    var w = el('div', 'wht-coins'); w.setAttribute('data-k', key); w.setAttribute('data-money', money); w.setAttribute('aria-label', money + ' coins');
    var st = el('div', 'wht-stack'); var h = Math.max(1, Math.min(6, Math.ceil(money / 4)));
    for (var i = 0; i < h; i++) { var c = el('i', 'wht-coin wht-g'); c.style.setProperty('--q', i); st.appendChild(c); }
    var topc = st.lastChild; if (!small) { topc.classList.add('wht-cnum'); topc.textContent = String(money); }
    if (!money) st.classList.add('wht-empty');
    w.appendChild(st);
    return w;
  }
  function hexCluster(n, cls) {   // an enclosure-size picture: n hexes in their real shape
    var P = WH.DATA.shapes['enc' + Math.max(1, Math.min(5, n || 1))].map(function (h) { return [h[0] * 0.866, h[1] + h[0] / 2]; });
    var x0 = Math.min.apply(null, P.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, P.map(function (p) { return p[0]; })), y1 = Math.max.apply(null, P.map(function (p) { return p[1]; }));
    var s = sv('svg', { viewBox: (x0 - 0.62) + ' -0.55 ' + (x1 - x0 + 1.24) + ' ' + (y1 + 1.1), class: cls || 'wht-hexpic', 'aria-hidden': 'true' });
    P.forEach(function (p) { var pts = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * 60 * i; pts.push((p[0] + 0.58 * Math.cos(a)).toFixed(2) + ',' + (p[1] + 0.58 * Math.sin(a)).toFixed(2)); } s.appendChild(sv('polygon', { points: pts.join(' '), class: 'wht-hp' })); });
    return s;
  }
  function trackMax(G, seat, kind) {
    var p = G.pl[seat], v = kind === 'appeal' ? p.appeal : p.cons, goal = goalOf(G, kind);
    var m = kind === 'appeal' ? Math.max(15, goal ? goal + 3 : 0, v + 6) : Math.max(10, goal ? goal + 2 : 0, v + 4);
    return Math.ceil(m / 5) * 5;
  }
  function goalOf(G, kind) {
    if (!(window.WH_SCEN && G.scn)) return 0;
    var re = kind === 'appeal' ? /appeal/ : /conservation/;
    var g = (WH_SCEN.goalItems(G) || []).filter(function (x) { return re.test(x.label); })[0];
    return g ? g.need : 0;
  }
  function strack(G, seat, kind, mine) {   // a big printed straight track with one wooden marker carrying the number
    var p = G.pl[seat], v = Math.max(0, kind === 'appeal' ? p.appeal : p.cons), max = trackMax(G, seat, kind), goal = goalOf(G, kind);
    var t = el('div', 'wht-strack wht-st-' + kind); t.setAttribute('aria-label', (kind === 'appeal' ? 'Appeal' : 'Conservation') + ' track, ' + v);
    var lb = el('span', 'wht-stlab', kind === 'appeal' ? 'Appeal' : 'Conservation'); if (window.WHR && WHR.ic) lb.insertBefore(WHR.ic(kind), lb.firstChild); t.appendChild(lb);
    var cells = el('div', 'wht-stcells'); cells.setAttribute('data-rk', 'trk-' + kind + '-' + seat);   /* the marker slides along its own track only: a resized board must not send it across the map */ cells.style.setProperty('--n', max + 1);
    for (var i = 0; i <= max; i++) { var c = el('i', 'wht-stc' + (i % 5 === 0 ? ' wht-stc5' : '') + (i <= v && v ? ' wht-stfill' : '')); cells.appendChild(c); }
    if (goal && goal <= max && seat === WHP.seat()) { var f = el('b', 'wht-stgoal'); f.style.setProperty('--i', goal); f.setAttribute('aria-label', 'goal ' + goal); cells.appendChild(f); }
    var m = el('b', 'wht-stmk wht-mk' + seat); m.style.setProperty('--i', Math.min(max, v)); m.setAttribute('data-k', 'mk-' + kind + '-' + seat); if (mine) m.textContent = String(v);
    cells.appendChild(m);
    t.appendChild(cells);
    return t;
  }
  function repShield(G, seat, mine) {
    var p = G.pl[seat], s = el('div', 'wht-rep'); s.setAttribute('data-k', 'rep-' + seat); s.setAttribute('aria-label', 'Reputation ' + p.rep);
    s.appendChild(el('span', 'wht-replab', 'Rep.')); if (mine) s.appendChild(el('b', '', String(p.rep)));
    return s;
  }

  // ------------------------------------------------------------------ the zoo is the hero: each resident's painting fills its enclosure
  /* the zoo grounds around the plan: a hedge with evenly spaced bushes, a paved walk all round, and the ENTRANCE GATE at the
     bottom centre with a short paved path into the zoo (animals arrive through it). Symmetric about the vertical axis. */
  var FRAME = { m: 8, mb: 18 };
  var insetProbe = null;
  function usableH() {   // the screen height minus the notch and home-bar insets (CSS --sat/--sab or the device's safe area)
    if (!insetProbe) { insetProbe = el('div', ''); insetProbe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;width:1px;padding-top:var(--sat,env(safe-area-inset-top,0px));padding-bottom:var(--sab,env(safe-area-inset-bottom,0px))'; document.body.appendChild(insetProbe); }
    var cs = getComputedStyle(insetProbe); return innerHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
  }
  function short() { return narrow() && usableH() < 800; }
  function frameDims(ph) { return ph && short() ? { m: 4, mb: 12 } : FRAME; }
  function frame(svg, fm) {
    var vb = svg.getAttribute('viewBox').split(' ').map(Number), x = vb[0], y = vb[1], w = vb[2], h = vb[3], m = fm.m, mb = fm.mb;
    var X = x - m, Y = y - m, Wd = w + 2 * m, Hd = h + m + mb, cx = X + Wd / 2;
    svg.setAttribute('viewBox', [X, Y, Wd, Hd].map(function (v) { return v.toFixed(1); }).join(' '));
    var g = sv('g', { class: 'wht-grounds', 'pointer-events': 'none' }), hw = Math.max(4, m * 0.45);
    g.appendChild(sv('rect', { x: X, y: Y, width: Wd, height: Hd, rx: 10, fill: '#86bf64' }));
    g.appendChild(sv('rect', { x: X + hw, y: Y + hw, width: Wd - 2 * hw, height: Hd - 2 * hw, rx: 7, fill: '#fbe6bd' }));
    // bushes: same count and spacing on both sides, mirrored
    var nTop = Math.max(4, Math.round(Wd / 34)), nSide = Math.max(4, Math.round(Hd / 34)), bush = function (bx, by) { g.appendChild(sv('circle', { cx: bx, cy: by + 0.8, r: hw * 0.62, fill: 'rgba(75,36,80,.16)' })); g.appendChild(sv('circle', { cx: bx, cy: by, r: hw * 0.78, fill: '#6fa552' })); };
    for (var i = 0; i <= nTop; i++) bush(X + hw / 2 + (Wd - hw) * i / nTop, Y + hw / 2);
    for (var j = 1; j < nSide; j++) { bush(X + hw / 2, Y + hw / 2 + (Hd - hw) * j / nSide); bush(X + Wd - hw / 2, Y + hw / 2 + (Hd - hw) * j / nSide); }
    var gw = Math.min(46, Wd * 0.16);   // the gate gap in the bottom hedge
    for (var k = 0; k <= nTop; k++) { var bx = X + hw / 2 + (Wd - hw) * k / nTop; if (Math.abs(bx - cx) > gw / 2 + hw * 0.6) bush(bx, Y + Hd - hw / 2); }
    // the path from the gate into the zoo, and the gate itself (two stone pillars and a wooden arch)
    var gy = Y + Hd - hw, py = y + h - 2;
    g.appendChild(sv('rect', { x: cx - gw * 0.36, y: py, width: gw * 0.72, height: Y + Hd - py, fill: '#fdf0d4', class: 'wht-gatepath' }));
    var gate = sv('g', { class: 'wht-gate', 'data-gate': '1' });
    [-1, 1].forEach(function (sd) { var px = cx + sd * gw / 2; gate.appendChild(sv('rect', { x: px - 4, y: gy - mb * 0.62, width: 8, height: mb * 0.62 + hw, rx: 1.5, fill: '#f3dcb0' })); gate.appendChild(sv('rect', { x: px - 5, y: gy - mb * 0.62 - 3, width: 10, height: 3.5, rx: 1, fill: '#e2684c' })); });
    gate.appendChild(sv('path', { d: 'M' + (cx - gw / 2) + ' ' + (gy - mb * 0.62) + ' Q' + cx + ' ' + (gy - mb * 1.05) + ' ' + (cx + gw / 2) + ' ' + (gy - mb * 0.62), stroke: '#b98558', 'stroke-width': 3.6, fill: 'none', 'stroke-linecap': 'round' }));
    gate.appendChild(sv('circle', { cx: cx, cy: gy - mb * 0.86, r: Math.max(3.5, mb * 0.2), fill: '#fffaf0', stroke: '#b98558', 'stroke-width': 1.4 }));
    g.appendChild(gate);
    svg.insertBefore(g, svg.querySelector('defs') ? svg.querySelector('defs').nextSibling : svg.firstChild);
    svg.setAttribute('data-gate', cx.toFixed(1) + ',' + (gy - 2).toFixed(1) + ',' + py.toFixed(1));
  }

  // ------------------------------------------------------------------ skeleton (built once)
  function skeleton() {
    root = el('div', ''); root.id = 'wht'; root.hidden = true; root.setAttribute('aria-label', 'The table');
    var mk = function (k, cls, parent) { var e = el('div', 'wht-' + cls); R[k] = e; (parent || root).appendChild(e); return e; };
    mk('left', 'left'); mk('center', 'center'); mk('right', 'right');
    // the turn mat (printed player aid)
    mk('mat', 'mat', R.left);
    R.seatmk = el('div', 'wht-seatmark'); R.mat.appendChild(R.seatmk);
    R.steps = el('div', 'wht-steps'); R.mat.appendChild(R.steps);
    R.line = el('div', 'wht-line'); R.line.setAttribute('aria-live', 'polite'); R.mat.appendChild(R.line);
    mk('seats', 'seats', R.left);   // every player's seat: a small board per zoo, tap one to lay it in the middle
    mk('scn', 'scn', R.left);
    mk('mini', 'mini', R.left);
    // your player board: appeal track, zoo map, conservation track + coins + reputation, action slots
    mk('boardwrap', 'boardwrap', R.center);
    mk('ptop', 'ptop', R.boardwrap);
    mk('mapbox', 'mapbox', R.boardwrap);
    var b = el('div', 'wht-board'); b.id = 'wh-map'; R.board = b; R.mapbox.appendChild(b);
    mk('ledge', 'ledge', R.boardwrap);
    mk('pbot', 'pbot', R.boardwrap);
    mk('acts', 'acts', R.boardwrap);
    mk('rival', 'rival', R.left);
    // market (display + deck + break track) and the dock (hand, building supply, choices)
    mk('top', 'top', R.right);
    mk('deck', 'deck', R.top); mk('disp', 'disp', R.top); mk('brk', 'brk', R.top);
    mk('dock', 'dock', R.right);
    mk('hand', 'hand', R.dock); mk('tray', 'tray', R.dock);
    R.purse = el('button', 'wht-purse'); R.purse.type = 'button'; R.purse.setAttribute('data-trk', '1'); R.dock.appendChild(R.purse);   // your money as a coin stack (tap = Table view)
    R.hpile = el('button', 'wht-hpile'); R.hpile.type = 'button'; R.hpile.setAttribute('data-hpile', '1'); R.dock.appendChild(R.hpile);   // phone: your hand lies beside the action cards
    R.goalb = el('button', 'wht-goalb'); R.goalb.type = 'button'; R.goalb.setAttribute('data-goals', '1'); R.dock.appendChild(R.goalb);   // phone: my two secret goals, one touch away
    R.goals = el('div', 'wht-goals'); $('.gx-bar').insertBefore(R.goals, $('.gx-bar .gx-sp'));   // laptop: they lie open along the table edge
    var app = $('.gx-app'); app.insertBefore(root, $('.gx-main'));
    root.addEventListener('click', onTap, true);
    var lp = null; root.addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('.wht-card[data-k^="c-"]'); clearTimeout(lp); if (!c) return; lp = setTimeout(function () { lp = 'done'; WHP.zoom(c.getAttribute('data-k').slice(2)); }, 520); }, true);
    root.addEventListener('pointerup', function () { if (lp !== 'done') clearTimeout(lp); }, true);
    root.addEventListener('pointercancel', function () { if (lp !== 'done') clearTimeout(lp); }, true);   // a swipe along the hand is not a long press
    root.addEventListener('click', function (e) { if (lp === 'done') { lp = null; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function headerIcons() {
    var bar = $('.gx-bar'); if (!bar || $('#whtview')) return;
    var mk = function (id, label, path) { var b = el('button', 'gx-ibtn wht-ibtn'); b.id = id; b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>'; return b; };
    var menu = $('#menubtn'), rules = $('#rulesbtn');
    var tv = mk('whtview', 'Table view', 'M3 8l9-4 9 4-9 4zM3 12l9 4 9-4M3 16l9 4 9-4'), un = mk('whtundo', 'Undo (hold: replay the last move)', 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3');
    tv.appendChild(el('span', 'wht-tvlab', 'Table')); tv.onclick = function () { if (DIET) statusWin(); else cycleView(); };
    var held = false, ht = null;
    un.addEventListener('pointerdown', function () { held = false; clearTimeout(ht); ht = setTimeout(function () { held = true; replay(); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { un.addEventListener(ev, function () { clearTimeout(ht); }); });
    un.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    un.onclick = function () { if (held) { held = false; return; } var P = WHP.plan(); if (P && P.undoFn) { sfx('slide'); P.undoFn(); } else { shake(un); say(WHP.state().ai ? 'Wait for your turn, then undo' : 'Nothing to undo: hold it to replay'); } };
    var sp = bar.querySelector('.gx-sp'); bar.insertBefore(menu, sp.nextSibling); bar.insertBefore(rules, menu.nextSibling); bar.insertBefore(tv, rules.nextSibling); bar.insertBefore(un, tv.nextSibling);
  }
  function cycleView() {
    var G = WHP.game(); if (!G) return;
    var order = narrow() ? ['zoo', 'disp', 'rival'] : pcBig() ? ['zoo'] : ['zoo', 'rival'];
    if (G.n < 2) order = order.filter(function (v) { return v !== 'rival'; });
    view = order[(order.indexOf(view) + 1) % order.length]; manual = true; sfx('slide'); WHP.render();
  }

  // ------------------------------------------------------------------ taps on table pieces
  var WHY = { animals: 'No animal fits a home you can afford', build: 'No money or space to build now', cards: 'Cards cannot be played right now', assoc: 'No helper task at this strength', sponsors: 'No sponsor you can play now' };
  function why(G, k) {   // the plain reason an action card cannot be used now
    var p = G.pl[WHP.seat()], B = WH.DATA.buildings, cheap = 99; Object.keys(B).forEach(function (b) { if (B[b].cost != null && B[b].side !== 2) cheap = Math.min(cheap, B[b].cost); });
    var first = WHP.noUse(k); if (/needs strength|no helper is free/.test(first)) return first;
    if (k === 'build') return p.money < cheap ? 'Build needs ' + (cheap - p.money) + ' more money: try Sponsors' : 'No free space fits a building now';
    if (k === 'animals') return first;
    return WHY[k] || 'That card cannot be played now';
  }
  function lowFirst(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function say(t) { setNews(t, 2600, true); }   // a refusal or answer to your tap: always shown
  // review 8: a printed space answers a tap with what it is (the sentence line, <= 10 words)
  function spaceText(b) { var x = WHR.BONUS[b]; return x ? x[1] + ' space. Build over it: ' + x[2].charAt(0).toLowerCase() + x[2].slice(1) : ''; }
  function spaceWord(G, cell) {
    var p = G.pl[WHP.seat()], c = WH.MAP.info(p.map).cells[cell]; if (!c) return '';
    if (/\d/.test(c.t)) return 'Locked: upgrade your Build card to build here';
    if (c.bonus && !(p.got && p.got[cell])) return spaceText(c.bonus);
    if (/[TOKHI]/.test(c.t)) return WHR.mapInfo(p.map).text + (/[HI]/.test(c.t) ? (WH.mapPower(G, WHP.seat()).on ? ' Connected.' : ' Not connected yet.') : '');
    if (c.t === 'R') return 'Rocks: rock-loving animals need a pen beside them';
    if (c.t === 'W') return 'Pond: water animals need a pen beside it';
    return '';
  }
  function bldWord(b) {   // a building answers a tap with its name and what it does
    var sz = (/^enc(\d)/.exec(b.type) || [])[1];
    if (b.blocked) return '';
    return sz ? 'Empty pen, size ' + sz + ': an animal can live here' : b.type === 'kiosk' ? 'Kiosk: earns money at every break' : b.type === 'pavilion' ? 'Pavilion: gives your zoo appeal' : nm(b.type) + ': no animals inside yet';
  }
  function nearHex(ev, P) {   // a finger on the thin path between two spaces means the lit space beside it
    var best = null; [[0, -7], [0, 7], [-7, 0], [7, 0]].forEach(function (d) { var e = document.elementFromPoint(ev.clientX + d[0], ev.clientY + d[1]), h = e && e.closest && e.closest('.wh-hex'); if (h && (!best || (!P.hex[best.getAttribute('data-cell')] && P.hex[h.getAttribute('data-cell')]))) best = h; });
    return best;
  }
  function shake(e) { if (!e) return; e.classList.remove('wht-shake'); void e.offsetWidth; e.classList.add('wht-shake'); sfx('error'); }
  function penAt(G, seat, cell) { var p = G.pl[seat]; for (var i = 0; i < p.bld.length; i++) if (p.bld[i].cells.indexOf(cell) >= 0) return p.bld[i]; return null; }
  function penZoom(G, seat, cell) {   // tap an enclosure: a card zoom of its animals
    var b = penAt(G, seat, cell); if (!b || !(b.an || []).length) return false;
    if (b.an.length === 1) { WHP.zoom(b.an[0]); return true; }
    var w = el('div', 'wht-penwin'); b.an.forEach(function (id) { var c = cardFace(id); c.onclick = function () { WHP.zoom(id); }; w.appendChild(c); });
    WHP.openWin(nm(b.type) + ': ' + b.an.length + ' animals', w); return true;
  }
  // owner 11 Dec: a tap only LIFTS a card to read it; the one button under the lifted card plays it (the second, deliberate tap)
  var LIFT = { keep: 'Keep this card', keepOf: 'Keep this card', animals: 'Play this animal', sponsors: 'Play this sponsor', okapi: 'Play this sponsor', cave: 'Store this card', drop: 'Discard this card', spDrop: 'Discard this card', spTake: 'Take this card', handLimit: 'Discard this card', sell: 'Sell this card', pouch: 'Tuck this card', cards: 'Take this card', take: 'Take this card', snap: 'Take this card', dig: 'Throw it away', smallSnap: 'Take this card' };
  function lift(id, fn, picked, side, no) {
    WHP.zoom(id);
    var z = document.querySelector('.gx-drawer.on .wh-zoom'); if (!z) return;
    var d = z.closest('.gx-drawer'), k = WHP.plan().dock ? 'sell' : (top(WHP.game()) || {}).k;
    d.classList.add('wht-lifted'); d.classList.toggle('wht-atmkt', side === 'mkt');
    [].forEach.call(d.querySelectorAll('.wht-foot'), function (f) { f.remove(); });
    if (!fn) { var w = no || mineNow() && (k === 'sponsors' ? WHP.sponsorWhy(id) : k === 'animals' && WHP.animalWhy(id)); if (w) z.insertBefore(el('p', 'wht-nowhy', w), z.firstChild); }
    var foot = el('div', 'wht-foot'), row = el('div', 'wht-frow');
    if (fn) {
      var label = picked && (k === 'keep' || WHP.plan().pickDrop) ? 'Put it back' : (LIFT[k] || 'Play this card');
      foot.appendChild(el('p', 'wht-ask', label.replace(/this (card|animal|sponsor)|\bit\b/, nm(id)) + ', or close'));
      var b = el('button', 'wht-liftgo wht-pulse', label);
      b.type = 'button'; b.setAttribute('data-gx-primary', '1');
      b.onclick = function (e) { e.stopPropagation(); try { GX.close(); } catch (x) { } fn(); };
      row.appendChild(b);
    } else foot.appendChild(el('p', 'wht-ask', 'Read it, then close'));
    var cx = el('button', 'wht-footx', 'Close'); cx.type = 'button';
    cx.onclick = function (e) { e.stopPropagation(); GX.close(); };
    row.appendChild(cx); foot.appendChild(row); d.appendChild(foot);
  }
  function turns(P) { return !!(P.turn && P.ghost && P.ghost.length > 1 && !(window.WHL && WHL.cur && WHL.cur())); }   // a piece of several spaces lies there first, to turn or to build (one space, and lessons: one tap)
  function onTap(ev) {
    var t = ev.target; if (!t.closest) return;
    var G = WHP.game(), P = WHP.plan(); if (!G || !P) return;
    var stop = function () { ev.stopPropagation(); ev.preventDefault(); };
    var x;
    if (t.closest('.whm')) return;   // the shared board answers its own taps, on anybody's turn
    if ((x = t.closest('[data-seat]'))) { stop(); var s0 = +x.getAttribute('data-seat'); if (s0 === WHP.seat()) view = 'zoo'; else if (pcBig()) { var pn0 = t.closest('[data-cell]'); if (pn0) penZoom(WHP.game(), s0, pn0.getAttribute('data-cell')); return; } else { view = 'rival'; rseat = s0; } manual = true; sfx('slide'); WHP.render(); return; }
    if ((x = t.closest('[data-zoom]'))) { stop(); WHP.zoom(x.getAttribute('data-zoom')); return; }
    if (P.next && !t.closest('.wht-skipme,[data-seat],[data-zoom],[data-trk]')) { stop(); sfx('slide'); P.next(); return; }   // the rival waits: a tap anywhere shows its next step
    if (WHP.state().ai && P.alt && P.alt[0] && /^Skip/.test(P.alt[0].label) && !t.closest('[data-tok],[data-hpile],[data-trk],.wht-line,.wh-evopt,[data-hand],[data-disp],[data-deck],[data-xd]')) { stop(); sfx('slide'); P.alt[0].fn(); return; }   // the rival's turn: one tap skips to yours
    if (t.closest('[data-goals]')) { stop(); sfx('slide'); WHM.goalsWin(); return; }
    if ((x = t.closest('[data-trk]'))) { stop(); sfx('slide'); statusWin(); return; }
    if ((x = t.closest('[data-edge]'))) { stop(); WHM.edgeWin(top(G) ? WHP.game() : G, +x.getAttribute('data-edge')); return; }
    if ((x = t.closest('.wht-line'))) { stop(); try { WHW.page(fresh1 || PAGE[(top(G) || {}).k] || (WHP.state().ai ? 'Your turn' : 'Your turn')); } catch (e) { } return; }
    if ((x = t.closest('[data-hpile]'))) { stop(); peek = !peek; sfx('slide'); WHP.render(); return; }
    if ((x = t.closest('[data-tok]'))) { stop(); if (x.hasAttribute('data-guard') && Date.now() - mineAt < 600) return;   // a late "Skip to my turn" tap must not start an X-token turn
      var f = TOK[+x.getAttribute('data-tok')]; if (f) { sfx('knock'); f(); } return; }
    if ((x = t.closest('[data-deck]'))) { stop(); if (DECK) { sfx('slide'); DECK(); } else shake(x); return; }
    if ((x = t.closest('[data-chip]'))) { stop(); if (window.WHL && WHL.tapPen && WHL.tapPen(x.getAttribute('data-chip'))) { shake(x); return; } var ch = (P.chips || []).filter(function (c) { return c.b === x.getAttribute('data-chip'); })[0]; if (ch) { sfx('select'); ch.fn(); } else shake(x); return; }
    if ((x = t.closest('[data-xd]'))) { stop(); var u = WHP.ui(); if (P.xstep && P.xstep.x < P.xstep.max) { u.x = (u.x || 0) + 1; sfx('clack'); WHP.set(u); } else if (P.xstep && u.x > P.xstep.min) { u.x = P.xstep.min; sfx('clack'); WHP.set(u); } else shake(x); return; }
    if ((x = t.closest('[data-act]'))) {
      var k = x.getAttribute('data-act'), U = WHP.ui();
      if (window.WHL && WHL.tapAct && WHL.tapAct(k)) { stop(); return; }
      if (WHF.tapAct(k)) { stop(); sfx('slide'); return; }
      if (U.act === k && P.primary) { stop(); sfx('slide'); P.primary.fn(); return; }
      if (!P.acts[k]) { stop(); shake(x); var tk = top(G); if (tk && tk.k === 'turn' && !WHP.state().ai) say(why(G, k)); else say(WHP.state().ai ? 'Wait: it is the rival\'s turn' : 'First: ' + lowFirst(caption(G, P, true, null, ''))); return; }
      sfx('slide'); return;   // play.js plays it (one tap) and re-renders
    }
    if ((x = t.closest('.wh-hex') || (t.closest('.wht-board svg') && nearHex(ev, P)))) {
      var cell = x.getAttribute('data-cell');
      if (t.closest('.wht-rival')) { stop(); penZoom(G, G.n > 1 ? (WHP.seat() === 1 ? 0 : 1) : 0, cell); return; }
      if (P.primary && P.ghost && P.ghost.indexOf(cell) >= 0 && P.step === 2 && !(turns(P) && P.turn.n > 1)) { stop(); sfx('knock'); P.primary.fn(); return; }
      var hf = P.hex[cell];
      if (!hf) { stop(); if (penZoom(G, WHP.seat(), cell)) return; var bd = penAt(G, WHP.seat(), cell), sp = bd ? bldWord(bd) : spaceWord(G, cell); if (sp) { sfx('slide'); say(sp); } else if (Object.keys(P.hex).length) shake(x); return; }
      stop(); hf();
      var P2 = WHP.plan(), U2 = WHP.ui();
      if (P2.primary && U2.mv && U2.mv.t === 'animal') { sfx('chirp'); P2.primary.fn(); }   // an animal goes in on the first tap
      else if (P2.primary && U2.mv && (U2.mv.t === 'build' || U2.mv.t === 'sponsor') && !turns(P2)) { sfx('knock'); P2.primary.fn(); }
      else sfx('select');
      return;
    }
    if ((x = t.closest('[data-disp]'))) {
      var i = +x.getAttribute('data-disp');
      stop(); if (!G.disp[i]) return;
      lift(G.disp[i], P.disp[i] && function () { var f = WHP.plan().disp[i]; if (!f) return; f(); sfx('slide');
        var P3 = WHP.plan(), U3 = WHP.ui(); if (P3.primary && U3.mv && (U3.mv.t === 'snap' || (U3.mv.t === 'sponsor' && !U3.mv.cells))) P3.primary.fn(); }, null, 'mkt', !P.disp[i] && mineNow() && WHP.dispWhy(i));   // the button takes it (a snap needs no confirm)
      return;
    }
    if ((x = t.closest('[data-hand]'))) {
      var hid = x.getAttribute('data-hand'); stop();
      lift(hid, P.hand[hid] && function () { var f = WHP.plan().hand[hid]; if (!f) return; f(); sfx('select');
        var P4 = WHP.plan(), U4 = WHP.ui(); if (P4.primary && U4.mv && U4.mv.t === 'sponsor' && !U4.mv.cells) { P4.primary.fn(); return; }   // nothing to place: the button in the sheet was the yes
        if (P4.sub2 === 'tap it again' && P4.selCard === hid && P4.hand[hid]) P4.hand[hid](); }, x.classList.contains('wht-sel'));   // a discard picks and confirms in one press
      return;
    }
    if ((x = t.closest('.wht-rival')) && !t.closest('button')) { stop(); if (!narrow()) { view = view === 'rival' ? 'zoo' : 'rival'; manual = true; sfx('slide'); WHP.render(); } return; }
  }

  // ------------------------------------------------------------------ physical mapping of the plan's buttons (tokens on the table)
  var TOK = [], DECK = null;
  var SKIPALT = /^(Advisor|Skip to my turn|Back$)/;
  function shortLab(s) { s = String(s || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(); var w = s.split(/\s+/); return (w.length > 4 ? w.slice(0, 4).join(' ') : s).replace(/\s*[:;,.\-]+$/, ''); }   // never ends on a stray colon
  var wasRival = false, mineAt = 0;
  var both = false, side = '', dk = '';   // side = the step (dk) for which the display is turned up
  function trayFill(G, P, mine) {
    TOK = []; DECK = null;
    var tr = R.tray, ev0 = $('#wh-event'); if (ev0 && ev0.parentNode === tr) tr.removeChild(ev0);   // keep the story card alive across re-renders
    tr.innerHTML = '';
    var t = top(G), k = t && t.k;
    var addTok = function (label, fn, cls) { var b = el('button', 'wht-tok wht-lit' + (cls ? ' ' + cls : '')); b.type = 'button'; b.setAttribute('data-tok', TOK.length); b.setAttribute('data-k', 'tok-' + label); b.appendChild(el('span', '', shortLab(label).replace(/X-token/g, 'X\u2011token'))); TOK.push(fn); tr.appendChild(b); return b; };
    var ev = ev0 || $('#wh-event'); if (ev) { ev.classList.add('wht-evcard'); tr.appendChild(ev); return; }   // a story card waits for you even if the rival is next
    var stt = WHP.state();   // the rival's turn is ALWAYS named in the tray (owner 19 Dec: the board changed with no 'Juniper's turn' label)
    if (!mine && (stt.ai || stt.aiPre) && G.n > 1 && !G.over) { var tw = stt.ai && P.actor != null ? P.actor : t && t.seat !== WHP.seat() ? t.seat : (WHP.seat() + 1) % G.n, pill = el('div', 'wht-turnpill'); pill.id = 'wht-turnpill'; pill.setAttribute('role', 'status');
      wasRival = true;
      var pa = stt.ai && stt.aiAct && art(ACTIMG[stt.aiAct], 'wht-pillart'); if (pa) pill.appendChild(pa);
      var px = el('div', 'wht-pilltx'); px.appendChild(el('b', '', who(G, tw) + "'s turn")); px.appendChild(el('span', '', stt.ai && stt.aiText ? stt.aiText : 'Choosing an action card')); if (stt.ai) px.appendChild(el('small', 'wht-pillskip', stt.aiTap ? 'Tap to go on' : 'Tap to skip'));
      pill.appendChild(px); tr.appendChild(pill);
      if (stt.aiTap) { var sk = el('button', 'wht-skipme', 'Skip to my turn'); sk.type = 'button'; tr.appendChild(sk); }
      return; }
    if (!mine) return;
    if (wasRival) { wasRival = false; mineAt = Date.now(); }
    var prim = P.primary;
    if (prim && /deck|Draw|Take cards/.test(prim.label)) { DECK = prim.fn; prim = null; }
    var les = window.WHL && WHL.cur && WHL.cur(), pensOnly = les && /^l[12]$/.test(les.id);   // the first two lessons teach pens: other buildings are not on the table yet
    (P.chips || []).filter(function (c) { return (!pensOnly || /^enc/.test(c.b)) && (c.sel || !turns(P)); }).forEach(function (c, i, all) {   // building tiles from the supply: the tile shows its real shape; while one lies on the map only that one (tap it for the others)
      var b = el('button', 'wht-tile' + (all.some(function (q) { return q.sel; }) ? '' : ' wht-lit') + (c.sel ? ' wht-sel' : '')); b.type = 'button'; b.setAttribute('data-chip', c.b); b.setAttribute('data-bld', c.b); b.setAttribute('data-k', 'tile-' + c.b);   /* data-bld: the lesson coach finds its pen chip */ b.setAttribute('aria-label', c.label + ', size ' + c.size + ', costs ' + c.cost);
      b.appendChild(hexCluster(c.size, 'wht-hexpic'));
      b.appendChild(el('b', '', /^Enclosure \d$/.test(c.label) ? 'Pen' : c.label.replace(/\s*\d+/g, '')));
      var td = { kiosk: '1 money per neighbour', pavilion: '+1 appeal', petting: 'Farm friends' }[c.b.replace('+', '')];
      b.appendChild(el('small', td ? 'wht-tdesc' : 'wht-tsize', td || 'size ' + c.size));   // owner 19 Dec: 'tap the size 2 pen' must match a printed size, not the cost badge
      if (c.cost) { var cc = el('span', 'wht-tcost'); cc.textContent = String(c.cost); cc.setAttribute('title', 'Costs ' + c.cost + ' money'); b.appendChild(cc); }
      tr.appendChild(b);
    });
    var kindOf = function (c) { return (c.label || '').split(':')[0]; }, list = P.choices.slice(), U1 = WHP.ui(), openKind = function (g) { U1.grp = g; WHP.set(U1); };
    if (list.length > (document.querySelector('#wht.wht-ph') ? 6 : 8)) {   // more than fit (phone 6, laptop 8): the same kind of task is one card, a tap opens it (every option stays reachable)
      var kinds = {}; list.forEach(function (c) { (kinds[kindOf(c)] = kinds[kindOf(c)] || []).push(c); });
      if (U1.grp && kinds[U1.grp]) list = kinds[U1.grp].concat({ label: 'Back', sub: 'Other tasks', fn: function () { openKind(null); } });
      else list = Object.keys(kinds).map(function (g) { return kinds[g].length < 2 ? kinds[g][0] : { label: g, sub: kinds[g].length + ' to pick from', fn: function () { openKind(g); } }; });
    }
    list.sort(function (a, b) { return (/^Support/.test(b.label) ? 1 : 0) - (/^Support/.test(a.label) ? 1 : 0); }).forEach(function (c) {   // project support (the points) first; every legal task is on the table   // review 8: a short title on the card, the explanation small underneath (never a rulebook sentence as the title)
      if (c.card) { var cf = cardFace(c.card, { lit: 1 }); cf.setAttribute('data-tok', TOK.length); TOK.push(function () { lift(c.card, c.fn); }); tr.appendChild(cf); return; }   // a revealed card is a card: tap to read, then keep
      var m = /^([^:]{2,40}):\s+(.+)$/.exec(c.label || '') || /^(Support)\s+(.+)$/.exec(c.label || ''), ttl = m ? m[1] : c.label, sub = m ? m[2] + (c.note ? ': ' + c.note : c.sub && !/partner zoo|universit/i.test(c.sub) ? ' (' + c.sub + ')' : '') : c.sub;   // 'Partner zoo' alone, five times, said nothing: the place or name comes first
      if (m && ttl === 'University') { ttl = m[2]; sub = c.note ? c.note.charAt(0).toUpperCase() + c.note.slice(1) : ''; }   // its own name first: nine cards called 'University' told nothing apart
      var b = addTok(ttl, c.fn, 'wht-choicecard'); b.firstChild.textContent = ttl; b.setAttribute('aria-label', c.label); b.removeAttribute('data-k');   /* five 'Partner zoo' cards share a title: they must not slide into each other */ if (sub) b.appendChild(el('small', '', sub)); });
    if (prim && turns(P)) { addTok('Build here', prim.fn, 'wht-prim'); if (P.turn.n > 1) addTok('Turn it', P.hex[P.turn.c], 'wht-second').appendChild(el('small', '', P.turn.i + ' of ' + P.turn.n)); }
    else if (prim && !(P.ghost && P.ghost.length && P.step === 2) && !(k === 'cards' && WHP.ui().mv) && !(k === 'animals' && /^Place /.test(prim.label))) {
      addTok(k === 'keep' ? 'Keep' : k === 'turn' && WHP.ui().act ? 'Play ' + ACT[WHP.ui().act] + (P.sum && document.querySelector('#wht.wht-ph') ? ' ' + P.sum.replace(/ /g, '') : '') : /^Finish|^Done/.test(prim.label) ? 'Done' : prim.label, prim.fn, 'wht-prim');
    }
    if (both) addTok(side === dk ? 'Show my hand' : 'Show the display', function () { side = side === dk ? '' : dk; WHP.render(); }, 'wht-second');
    P.alt.forEach(function (a) { if (SKIPALT.test(a.label)) return; var b = addTok(/^Choose my own/.test(a.label) ? 'Choose my own' : P.alt.length > 1 && narrow() && /X-token instead/.test(a.label) ? 'X-token' : a.label, a.fn, 'wht-second'); if (/X-token instead/.test(a.label)) b.setAttribute('data-guard', ''); if (b && /X-token instead/.test(a.label) && !(P.alt.length > 1 && narrow())) { b.classList.add('wht-xtok'); b.appendChild(el('small', '', 'later: +1 strength to a card')); } });   // what an X-token is for, printed on the token
  }

  // ------------------------------------------------------------------ the regions
  function altCard(p, a) { var v = p.alt && p.alt[a]; return v ? WH.DATA.wing.alts.filter(function (x) { return x.kind === a && x.v === v; })[0] : null; }
  function drawActs(G, P, seat, mine, host) {
    host.innerHTML = ''; host.setAttribute('data-rk', 'acts-' + seat);   // the row's own rect: a re-laid-out dock must not read as cards moving
    var p = G.pl[seat], U = WHP.ui(), H = WHP.seat(), ph = narrow();
    var lk = seat === H && G.scn && !G.scn.all ? ['animals', 'build', 'cards', 'assoc', 'sponsors'].filter(function (a) { return !feat(G, a); }) : [];
    if (seat === H && window.WHL && WHL.cur && WHL.cur() && WHL.locked) lk = WHL.locked() || [];
    p.slots.forEach(function (a, i) {
      var slot = el('div', 'wht-slot'); var stg = Math.max(i + 1, WH.strength(G, seat, a)); if (seat === H) slot.appendChild(el('span', 'wht-sn' + (stg > i + 1 ? ' wht-snup' : ''), String(stg + (U.act === a && U.x || 0))));   // a gear, the ring or a twist lifts the number
      if (lk.indexOf(a) >= 0) { var cb = cardBack('act-' + seat + '-' + a); cb.classList.add('wht-actback'); slot.appendChild(cb); host.appendChild(slot); return; }
      var c = el('button', 'wht-act' + (p.up[a] ? ' wht-up' : '')); c.type = 'button'; c.style.setProperty('--ac', ACTCOL[a]);
      c.setAttribute('data-k', 'act-' + seat + '-' + a);
      var al = altCard(p, a), say = al && (p.up[a] ? al.short2 : al.short); if (al) { c.classList.add('wht-alt'); c.title = al.name + ': ' + al.text; }
      if (seat === H) c.setAttribute('data-act', a); c.setAttribute('aria-label', ACT[a] + ' card in slot ' + (i + 1) + ': ' + (al ? 'alternate ' + al.name + '. ' + al.text : POWER[a]));
      var noArt = function () { return el('span', 'wht-aart wht-anone'); }; c.appendChild(art(ACTIMG[a], 'wht-aart', noArt) || noArt());   // empty slot keeps the picture column, so the label never slides under the slot badge
      if (seat === H) { c.appendChild(el('b', 'wht-an', (ph || (p.up[a] && innerHeight < 520)) && a === 'assoc' ? 'Assoc.' : ACT[a])); c.appendChild(el('span', 'wht-apow', say || (ph ? POWERPH[a] : POWER[a]))); }
      else if (view === 'rival') c.appendChild(el('b', 'wht-an wht-ran', ph && a === 'assoc' ? 'Assoc.' : ACT[a]));
      if (p.up[a] || al) c.appendChild(el('span', 'wht-upmark', (al ? '★' : '') + (p.up[a] ? 'II' : '')));
      if (mine && seat === H && P.acts[a]) c.classList.add('wht-lit');
      if (seat === H && (U.act === a || P.selAct === a)) c.classList.add('wht-sel');
      if (last && last.actSeat === seat && last.act === a && last.fresh) c.classList.add('wht-played');
      slot.appendChild(c); host.appendChild(slot);
    });
    host.setAttribute('aria-label', seat === H ? 'Your action cards (stronger card = bigger slot)' : 'Rival action cards');
  }
  var places = null;   // a played or discarded card leaves its place empty: the others lie still until the turn is over or cards are drawn
  function drawHand(G, P, mine) {
    var h = R.hand; h.innerHTML = ''; h.setAttribute('data-rk', 'hand');
    var H = WHP.seat(), p = G.pl[H], t = top(G), keep = t && t.k === 'keep' && t.seat === H, ids = p.hand.slice();
    if (keep) { (t.kept || []).forEach(function (c) { if (ids.indexOf(c) < 0) ids.unshift(c); }); }
    var pk = [G.seed, G.turn, H, !!keep].join(); if (!places || places.k !== pk || !ids.length || ids.some(function (id) { return places.ids.indexOf(id) < 0; })) places = { k: pk, ids: ids };
    var held = ids; ids = places.ids;
    var only = P.only || null, picks = P.kept || [];
    var n = ids.length; h.style.setProperty('--n', Math.max(1, n));
    ids.forEach(function (id, i) {
      var c = cardFace(id), gone = held.indexOf(id) < 0; if (gone) { c.classList.add('gap'); c.style.visibility = 'hidden'; } else c.setAttribute('data-hand', id);
      if (p.cave && !gone && WH.PLOTS.stored(p).indexOf(id) >= 0) { var cv = WHR.ic('cave', 'wht-cavemk'); cv.title = 'Stored in a cave'; c.appendChild(cv); }
      var lit = mine && !!P.hand[id] && !(P.selCard && Object.keys(P.hex).length), sel = P.selCard === id || picks.indexOf(id) >= 0 || (only && only.indexOf(id) >= 0);
      if (lit) c.classList.add('wht-lit'); if (sel) c.classList.add('wht-sel');
      if (mine && (Object.keys(P.hand).length || (t && t.k === 'sponsors')) && !lit && !sel) c.classList.add('wht-dim');
      c.style.setProperty('--i', i); c.style.setProperty('--r', ((i - (n - 1) / 2) * Math.min(narrow() ? 3 : 4, 22 / Math.max(1, n))).toFixed(1) + 'deg');
      h.appendChild(c);
    });
    h.classList.toggle('wht-many', n >= (narrow() ? 5 : 7) && (narrow() || innerHeight < 520));   // a long phone hand (the opening 8) uses narrower cards, so every strip shows its name
    var cw = (h.firstElementChild && h.firstElementChild.offsetWidth) || parseFloat(getComputedStyle(h).getPropertyValue('--cw')) || 80, avail = h.clientWidth - (narrow() ? 12 : 44);   // phone: the hand pile lives in the bottom row now, the fan gets the full width
    var ov = n > 1 ? Math.min(6, (avail - n * cw) / (n - 1)) : 0; ov = Math.max(-cw * (narrow() ? 0.7 : 0.84), ov);   // PC side column: a long fan overlaps more, never past the table edge
    [].forEach.call(h.children, function (c, i) { c.style.marginLeft = i ? ov.toFixed(1) + 'px' : '0px'; });
    h.classList.toggle('wht-fanned', !narrow() && ov < -cw * 0.08);   // names of covered cards would show cut: hide them (picture strip only)
    h.setAttribute('aria-label', 'Your hand, ' + held.length + ' cards');
    var l1 = h.querySelector('.wht-lit'); if (narrow() && l1 && h.scrollWidth > h.clientWidth + 4) h.scrollLeft = Math.max(0, l1.offsetLeft - h.offsetLeft - 40);   // a sliding hand opens at the first card I can play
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
    dk.appendChild(pile); dk.appendChild(el('span', 'wht-decklab', 'Deck'));
  }
  function drawBreak(G) {
    var b = R.brk; b.innerHTML = '';
    if (!(G.brkMax > 0) || !feat(G, 'break') && !(G.scn && G.n > 1)) { b.hidden = true; return; }
    b.hidden = false;
    b.appendChild(el('span', 'wht-brklab', 'Break'));
    var t = el('div', 'wht-brktrack'); t.setAttribute('aria-label', 'Break track: a break when the marker reaches the red end');
    for (var i = 0; i <= G.brkMax; i++) t.appendChild(el('span', 'wht-bc' + (i === G.brkMax ? ' wht-bend' : '')));
    var m = el('i', 'wht-brkmk'); m.setAttribute('data-k', 'brkmk'); m.style.setProperty('--i', Math.min(G.brkMax, G.brk)); m.style.setProperty('--n', G.brkMax + 1); t.appendChild(m);
    b.appendChild(t);
  }
  function parkName(G, s) { return s === WHP.seat() ? 'Your zoo' : who(G, s) + "'s zoo"; }
  // one player board: name plate + appeal track (top edge), zoo map, coins + conservation + reputation (bottom edge), action slots
  function drawBoard(G, P, seat, mine, host, parts, bigNow) {
    var H = WHP.seat(), me = seat === H, p = G.pl[seat], num = bigNow != null ? bigNow : me;
    parts.top.innerHTML = ''; parts.bot.innerHTML = '';
    host.style.setProperty('--sc', SEATC[seat]);
    if (G.n > 1) { var plate = el(WHM.full(G) ? 'button' : 'div', 'wht-owner', parkName(G, seat)); plate.setAttribute('data-k', 'plate-' + seat); if (WHM.full(G)) { plate.type = 'button'; plate.setAttribute('data-edge', seat); plate.setAttribute('aria-label', parkName(G, seat) + ': what is printed on its edges'); } parts.top.appendChild(plate); }   // whose park this is, always printed on it
    var full = num && WHM.full(G);   // a full game: the shared race track lies on the board in front of you
    if (full) { var rc = WHM.race(G); rc.setAttribute('data-trk', '1'); parts.top.appendChild(rc); }
    else { var tA = strack(G, seat, 'appeal', num); tA.setAttribute('data-trk', '1'); parts.top.appendChild(tA); }
    if (!DIET) parts.bot.appendChild(coins(p.money, 'coins-' + seat, !num));
    if (!full && (feat(G, 'conservation') || p.cons > 0 || !G.scn)) { var tC = strack(G, seat, 'cons', num); tC.setAttribute('data-trk', '1'); parts.bot.appendChild(tC); }
    if (!DIET && (feat(G, 'assoc') || p.rep > 1)) parts.bot.appendChild(repShield(G, seat, num));
    if (me && (DIET ? !!(P && P.xstep) : (p.x > 0 || feat(G, 'upgrades')))) {
      var xt = el('div', 'wht-xtray'); xt.setAttribute('aria-label', p.x + ' X-tokens');
      var xl = P && P.xstep;
      for (var i = 0; i < Math.max(1, p.x); i++) { var d = el('i', 'wht-xd' + (i < p.x ? ' wht-xon' : '')); if (i < p.x) { d.textContent = 'X'; d.setAttribute('data-k', 'x-' + seat + '-' + i); if (xl) { d.setAttribute('data-xd', i); d.classList.add('wht-lit'); if (i < (WHP.ui().x || 0)) d.classList.add('wht-xused'); } } xt.appendChild(d); }
      parts.bot.appendChild(xt);
    }
    if (!DIET && me && feat(G, 'assoc')) {
      var wk = el('div', 'wht-workers'); wk.setAttribute('aria-label', p.wFree + ' of ' + p.wTotal + ' helpers free');
      for (var j = 0; j < p.wTotal; j++) { var w = el('i', 'wht-meeple' + (j >= p.wFree ? ' wht-used' : '')); w.setAttribute('data-k', 'mp-' + seat + '-' + j); wk.appendChild(w); }
      parts.bot.appendChild(wk);
    }
  }
  function mapInto(host, G, seat, P) {
    host.innerHTML = '';
    var svg = WHR.map(G, seat, P); host.appendChild(svg);
    if (G.scn && G.scn.cover != null && seat === WHP.seat()) {   // a starter table: the board is smaller (the covered columns are not on the table yet)
      svg.querySelectorAll('.wh-hex').forEach(function (x) { if (+x.getAttribute('data-cell').split(',')[1] >= G.scn.cover) x.classList.add('wht-covered'); });
      svg.querySelectorAll('[data-pave]').forEach(function (x) { if (+x.getAttribute('data-pave') >= G.scn.cover) x.remove(); });
      var vb0 = svg.getAttribute('viewBox').split(' ').map(Number); vb0[2] = G.scn.cover * 34.5 + 15.5; svg.setAttribute('viewBox', vb0.join(' '));
    }
    var vb = svg.getAttribute('viewBox').split(' ').map(Number);
    // measure the room the board leaves for the map, then size the map box to the map
    var box = host.parentNode, wrap = box && box.parentNode;
    var led = wrap && wrap.querySelector(':scope > .wht-ledge'), ledH = led && led.firstElementChild && !led.firstElementChild.hidden ? led.firstElementChild.offsetHeight + 4 : 0;
    if (wrap) { wrap.classList.add('wht-measure'); box.style.height = ''; }
    var bw = (box && box.clientWidth) || 1, bh = Math.max(1, ((box && box.clientHeight) || 1) - ledH);
    var fm = frameDims(narrow()), fw = 2 * fm.m, fh = fm.m + fm.mb;
    var m3 = window.WH3 && WH3.takes && WH3.takes(host), ar = (vb[2] + fw) / (m3 ? WH3.tall(vb[3] + fh) : vb[3] + fh);   // ?look=3d (zoo3d.js): the same map as a model needs another shape
    if (wrap) { box.style.height = Math.max(60, Math.floor(Math.min(bh, bw / ar))) + 'px'; wrap.classList.remove('wht-measure'); }
    frame(svg, fm);
    if (box && pcBig()) WHM.edge(G, seat, box, svg);
    if (m3) WH3.show(host, svg, G, seat, P);
    return svg;
  }
  // the two score tokens: the same picture as on cards, tracks and in the rules, with the number beside it
  function scoreTok(kind, n) { var i = el('i', kind === 'appeal' ? 'wht-tka' : 'wht-tkc'); i.appendChild(WHR.ic(kind)); i.appendChild(document.createTextNode(String(n))); return i; }
  function drawSeats(G, P) {   // one small board per player (marker, name, zoo, appeal and conservation tokens); laptop: the rivals' parks lie here large, yours is the middle
    var S = R.seats; S.innerHTML = ''; S.setAttribute('data-n', G.n); S.hidden = G.n < 2 && !(pcBig() && window.WHM && WHM.full(G)); if (S.hidden) return;   // solo on a laptop: no other zoo, but the shared middle still lies there
    var H = WHP.seat(), t = top(G), shown = view === 'rival' ? rseat : H;
    for (var s = 0; s < (G.n < 2 ? 0 : G.n); s++) {
      var p = G.pl[s], b = el('button', 'wht-seat' + (s === shown ? ' wht-on' : '') + (t && t.seat === s && !G.over ? ' wht-turnnow' : '')); b.type = 'button'; b.setAttribute('data-seat', s); b.style.setProperty('--sc', SEATC[s]);
      b.setAttribute('aria-label', (s === H ? 'Your zoo' : who(G, s) + "'s zoo") + ': appeal ' + p.appeal + ', conservation ' + p.cons + (s === shown ? ' (in the middle of the table)' : ' (tap to look)'));
      var nb = el('span', 'wht-seatnm'); nb.appendChild(el('i', 'wht-seatmk wht-mk' + s)); nb.appendChild(el('b', '', pcBig() ? parkName(G, s) : s === H ? 'You' : who(G, s))); b.appendChild(nb);
      if (s !== H || !pcBig()) {
        var acting = pcBig() && WHP.state().ai && t && !G.over && P && P.actor === s, ch = acting ? P.changed || [] : [];
        var mm = el('span', 'wht-seatmap'); try { mm.appendChild(WHR.map(G, s, { changed: ch })); } catch (e) { } b.appendChild(mm);
        if (acting) { b.classList.add('wht-acting'); camera(mm, 's' + s, ch); }
      } else b.classList.add('wht-seatme');
      var tk = el('span', 'wht-seattk'); tk.appendChild(scoreTok('appeal', p.appeal)); tk.appendChild(scoreTok('cons', p.cons)); b.appendChild(tk);
      S.appendChild(b);
    }
    if (!narrow()) {   // laptop: the shared middle of the table lies under the zoos (a lesson that teaches pens only: the last moves instead)
      var les = window.WHL && WHL.cur && WHL.cur() && (WHL.locked() || []).length, lg = el('div', 'wht-evlog'), lu = el('ul');
      if (pcBig() && !les && window.WHM) S.appendChild(WHM.board(G, H, WHP.plan()));
      (G.log || []).slice(-3).reverse().forEach(function (e) { var t = ''; try { t = WHR.logLine(G, e); } catch (x) { t = e.what || ''; } if (t) lu.appendChild(el('li', '', t)); });
      if (!lu.childNodes.length) lu.appendChild(el('li', '', 'Nothing played yet.'));
      if (les || !pcBig()) { lg.appendChild(el('b', '', 'Last moves')); lg.appendChild(lu); S.appendChild(lg); }
    }
  }
  function drawScn(G) {
    var s = R.scn; s.innerHTML = '';
    var lesson = window.WHL && WHL.cur && WHL.cur();
    if (!(G.scn && window.WH_SCEN) && !lesson) { s.hidden = true; return; }
    s.hidden = false;
    var c = el('button', 'wht-scard'); c.type = 'button'; c.setAttribute('aria-label', 'Scenario card: tap to read the goal');
    var ch = G.scn ? WH_SCEN.chap(G.scn.id) : null;
    c.appendChild(el('b', 'wht-stitle', lesson ? lesson.title : ch ? ch.title : 'Scenario'));
    if (lesson && lesson.goal) c.appendChild(el('span', 'wht-sline', lesson.goal.replace(/\d+/g, function (m) { return numw(+m); })));
    var items = G.scn ? WH_SCEN.goalItems(G) : [];
    items.forEach(function (g) {
      var row = el('div', 'wht-grow' + (g.done ? ' wht-gdone' : '')); row.appendChild(el('span', 'wht-glab', g.label.replace(/^homes with animals$/, 'full homes')));
      var pips = el('span', 'wht-gpips'); var need = Math.min(12, g.need);
      for (var i = 0; i < need; i++) pips.appendChild(el('i', i < Math.round(Math.min(g.have, g.need) * need / g.need) ? 'wht-gon' : ''));
      row.appendChild(pips); c.appendChild(row);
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
  var rivalParts = null;
  function drawRival(G, P) {
    var r = R.rival; r.innerHTML = '';
    if (G.n < 2) { r.hidden = true; return; }
    r.hidden = false;
    var H = WHP.seat(), s = rseat; if (s === H || !(s < G.n)) s = H === 0 ? 1 : 0; rseat = s;
    var st = WHP.state(), ai = st.ai;
    var pt = el('div', 'wht-ptop'), mb = el('div', 'wht-mapbox'), map = el('div', 'wht-rmap'), pb = el('div', 'wht-pbot'), acts = el('div', 'wht-racts');
    mb.appendChild(map); r.appendChild(pt); r.appendChild(mb); r.appendChild(el('div', 'wht-ledge')); r.appendChild(pb); r.appendChild(acts);
    rivalParts = { top: pt, bot: pb };
    drawBoard(G, P, s, false, r, rivalParts, view === 'rival');
    drawActs(G, P, s, false, acts);
    var pl = G.pl[s], played = (pl.spons || []).slice();   // sponsors lie beside the board (animals stand in their pens)
    if (view === 'rival' && played.length) { var row = el('div', 'wht-played'); played.forEach(function (id) { var c = cardFace(id); c.setAttribute('data-zoom', id); row.appendChild(c); }); r.appendChild(row); }
    r.classList.toggle('wht-acting', !!ai); r.setAttribute('data-shown', s);
    return function () { mapInto(map, G, s, { changed: ai ? P.changed : [] }); };
  }

  // ------------------------------------------------------------------ the turn mat: 4 steps, a wooden marker on the current one, one caption
  var STEPS = [['pick', 'Pick an action card'], ['do', 'Do it'], ['rival', "Rival's turn"], ['break', 'Break']];
  var BRK = /^(break|handLimit|breakReset|income|breakEnd)$/;
  function stepOf(G) {
    var st = WHP.state(), t = top(G), H = WHP.seat();
    if (!t || G.over) return 'pick';
    if (G.pend.some(function (e) { return BRK.test(e.k); })) return 'break';
    if (st.aiPre) return 'do';
    if (st.ai || (t.seat !== H && G.seats[t.seat] && G.seats[t.seat].ai)) return 'rival';
    if ((t.k === 'turn' && !WHP.ui().act) || t.k === 'keep') return 'pick';
    return 'do';
  }
  var STEPIC = {
    pick: '<rect x="5" y="4" width="10" height="14" rx="2"/><rect x="11" y="7" width="10" height="14" rx="2" transform="rotate(12 16 14)"/>',
    do: '<path d="M8 13V6a2 2 0 014 0v6M12 11V5a2 2 0 014 0v7M16 11a2 2 0 014 0v4c0 4-3 7-7 7h-1c-3 0-5-2-6-4l-3-5a2 2 0 013-2l2 2"/>',
    rival: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8"/>',
    break: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'
  };
  function drawMat(G, P, mine) {
    var H = WHP.seat(), step = stepOf(G), st = WHP.state(), t = top(G);
    var solo = G.n < 2, steps = STEPS.filter(function (s) { return !(solo && s[0] === 'rival'); });
    var rs = G.n > 1 ? (H === 1 ? 0 : 1) : H, rname = who(G, rs);
    R.steps.innerHTML = '';
    steps.forEach(function (s) {
      var d = el('div', 'wht-step wht-step-' + s[0] + (s[0] === step ? ' wht-now' : '')); d.setAttribute('data-step', s[0]);
      d.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + STEPIC[s[0]] + '</svg>';
      d.appendChild(el('span', '', s[0] === 'rival' ? rname + "'s turn" : narrow() && s[0] === 'pick' ? 'Pick a card' : s[1]));
      R.steps.appendChild(d);
    });
    var mk = el('i', 'wht-matmk'); mk.setAttribute('data-k', 'matmk'); mk.setAttribute('aria-hidden', 'true'); R.steps.appendChild(mk);
    requestAnimationFrame(function () { var now = R.steps.querySelector('.wht-now'); if (!now) return; var a = now.getBoundingClientRect(), b = R.steps.getBoundingClientRect(); mk.style.transform = 'translate(' + (narrow() ? a.left - b.left + a.width / 2 - 9 : a.left - b.left + 9).toFixed(1) + 'px,' + (a.top - b.top + (narrow() ? 2 : a.height / 2 - 9)).toFixed(1) + 'px)'; });
    var mySeat = step !== 'rival' && !(step === 'break' && t && t.seat !== H);
    if (lastSeatShown !== null && lastSeatShown !== mySeat) {   // a result line never outlives the turn it belongs to; back to you: what the rival did, once
      news.until = 0;
      if (mySeat && rivalSaid && !G.over && !/^Break/.test(rivalSaid)) setNews(rivalSaid.length <= 24 ? rivalSaid + ', your turn now' : rivalSaid, 3500);
      if (!mySeat) rivalSaid = '';
    }
    lastSeatShown = mySeat;
    R.seatmk.innerHTML = ''; R.seatmk.className = 'wht-seatmark wht-mk' + (mySeat ? H : rs) + 'b';
    R.seatmk.appendChild(el('i', 'wht-seatmk wht-mk' + (mySeat ? H : rs)));
    R.seatmk.appendChild(el('b', '', G.over ? 'Game over' : mySeat ? 'Your turn' : rname + "'s turn"));
    R.mat.setAttribute('data-step', step);
    R.mat.setAttribute('aria-label', 'Turn mat: ' + (mySeat ? 'your turn' : rname + "'s turn") + ', step: ' + (STEPS.filter(function (s) { return s[0] === step; })[0] || [0, ''])[1]);
    var cap = caption(G, P, mine, step, rname);
    var n = Date.now() < news.until && (!DIET || !mine || news.force) ? news.t : '';
    R.line.textContent = n || cap; R.line.classList.toggle('wht-news', !!n);
  }
  function fit(s) {   // 4-9 plain words
    s = String(s || '').replace(/\s*\([^)]*\)/g, '').replace(/[.!]+$/, '').trim(); var w = s.split(/\s+/).filter(Boolean);
    if (w.length > 9) w = w.slice(0, 9);
    if (DIET && w.length && w.length < 4) { w.push('this'); w.push('turn'); }
    if (!DIET) { var pads = ['on', 'the', 'table'], pi = 0; if (w.length && w.length < 4) { w.push('to'); w.push('continue'); } while (w.length && w.length < 4) w.push(pads[pi++ % 3]); }
    return w.join(' ');
  }
  function suggest(G, P) {   // a newcomer (First game) is not sent to Association before turn 4 while something simpler works
    var a = pick(G, P); if (a !== 'assoc' || !G.coach || G.turn >= 3 * G.n) return a;
    var p = G.pl[WHP.seat()], free = p.bld.some(function (b) { return /^enc/.test(b.type) && !b.occ && !b.blocked; });
    return P.acts.animals ? 'animals' : P.acts.build && !free ? 'build' : P.acts.sponsors ? 'sponsors' : a;
  }
  function pick(G, P) {   // which action card a sensible player would pick now (same order the ghost hand teaches)
    var H = WHP.seat(), p = G.pl[H], C = WH.CARD;
    var animals = p.hand.filter(function (id) { return C[id] && C[id].type === 'animal'; });
    var free = p.bld.some(function (b) { return /^enc/.test(b.type) && !b.occ && !b.blocked; });
    if (P.acts.animals && free) return 'animals';
    var pens = p.bld.filter(function (b) { return /^enc/.test(b.type) && !b.occ && !b.blocked; }).map(function (b) { return b.cells.length; });
    var cost = function (id) { try { var v = WH.animalCost(G, H, C[id], 0); return typeof v === 'number' ? v : (C[id].cost || 0); } catch (e) { return C[id].cost || 0; } };   // animalCost takes the card, not its id
    var afford = animals.filter(function (id) { return cost(id) <= p.money && WH.reqOk(G, H, C[id]); });   // a pen does not help an animal whose signs are missing
    var homeless = afford.filter(function (id) { try { return !WH.homes(G, H, C[id]).length; } catch (e) { var z = C[id].size || 1; return !pens.some(function (n) { return n >= z; }); } });   // no pen it may live in (size AND rocks/water beside it)
    var rightOf = function (target) { var ts = (p.slots || []).indexOf(target), best = null, bs = -1; ['cards', 'sponsors', 'assoc', 'build', 'animals'].forEach(function (a) { var si = p.slots.indexOf(a); if (a !== target && P.acts[a] && si > ts && si > bs) { bs = si; best = a; } }); return best; };   // playing the right-most card moves every card before it up a slot
    var bStr = (p.slots || []).indexOf('build') + 1;   // Build can make a pen up to its slot number now
    var housed = afford.length > homeless.length;   // some animal you can pay for already has a pen it may live in
    var buildable = (housed || free) ? [] : homeless.filter(function (id) { var z = C[id].size || 1; if (C[id].std === false || z > bStr) return false; for (var k = z; k <= Math.min(5, bStr); k++) { try { if (WH.legalPlacements(G, H, 'enc' + k).length) return true; } catch (e) { return true; } } return false; });   // a pen that size can really be placed now   // no new pen while a waiting pen fits an animal you hold; special-house animals never need a pen
    if (buildable.length && P.acts.build) return 'build';   // an animal you can pay for has no pen yet, and Build can make one big enough
    if (homeless.length && !buildable.length && !housed && !free) { var other = rightOf('build'); if (other) return other; }   // too big for Build today: play the right-most card, Build moves up   // too big for Build today: play another card, Build moves up a slot
    if (free && animals.length && !P.acts.animals) {   // a pen waits but Animals is too weak: play a card to its right, so Animals moves up a slot
      var right = rightOf('animals');
      if (afford.length && right) return right;
    }
    if (free && animals.length && !afford.length && P.acts.sponsors) return 'sponsors';   // pens wait but the animals cost more than you have: take money (never another empty pen)
    if (P.acts.cards && p.slots.indexOf('cards') > 0) return 'cards';   // pens are waiting (or no animals yet): get animals (never from slot 1: it changes nothing)
    var rm = rightOf('none'); if (rm) return rm;
    if (P.acts.cards) return 'cards';
    return ['build', 'animals', 'sponsors', 'assoc'].filter(function (a) { return P.acts[a]; })[0] || null;
  }
  function drawWord(t) { return 'draw ' + t.draw + (t.drop ? ', discard ' + t.drop : ''); }
  // a new kind of piece from an extra box: said once, for the whole turn in which it first matters; a tap on the line opens its rule page
  var fresh1 = null;
  function newKind(G, key, page, text) {
    var seen = {}; try { seen = JSON.parse(localStorage.getItem('wh-new')) || {}; } catch (e) { }
    var now = G.seed + '/' + G.turn; if (!seen[key]) { seen[key] = now; try { localStorage.setItem('wh-new', JSON.stringify(seen)); } catch (e) { } }
    if (seen[key] !== now) return ''; fresh1 = page; return text;
  }
  function caption(G, P, mine, step, rname) {
    fresh1 = null;
    var t = top(G), H = WHP.seat(), p = G.pl[H], U = WHP.ui(), C = WH.CARD;
    if (G.over) return 'Game over: the result card shows the score';
    if ($('#wh-event')) return 'Story card: pick one of the two options';
    if (step === 'rival') return G.endLeft > 0 ? rname + ' plays a last turn: the end is near' : fit(rname + ' is taking a turn now');
    if (step === 'break' && !mine) return 'Break: every zoo gets income';
    if (!mine || !t) return 'The rival plays next';
    var fg = !peek && !P.xpick && WHF.line(G, P); if (fg) return fg;   // the first game in stages
    var k = t.k;
    if ($('#wh-event')) return 'Story card: pick one of the two options';
    if (k === 'finalDrop') return '10 conservation reached: drop one secret goal';
    if (k === 'tile') return t.at + ' conservation reached: pick a bonus tile';
    var L = window.WHL && WHL.cur && WHL.cur(); if (L && WHL.say && WHL.say()) return 'Lesson: ' + (L.short || L.title);   // the coach bubble on the target says the step (review r6: the generic line pointed at blank slots)
    if (P.dock) return P.prompt;
    if (k === 'keep') return P.keepWhy || (P.primary ? 'Keep the marked cards, or choose your own' : 'Pick your starting cards, then tap Keep');
    var fish = G.sets && G.sets.sea && p.hand.some(function (c) { return C[c] && C[c].set === 'sea' && !C[c].std && C[c].type === 'animal' && C[c].cat.indexOf('sea') >= 0; }), nw = '';
    if (k === 'turn' && !U.act && fish && !P.xpick && !peek) nw = newKind(G, 'tank', 'sea1', 'Pick an action. Sea animals need a tank');
    if (k === 'build' && !U.bld && fish) nw = newKind(G, 'tankb', 'sea1', 'Pick a tank for sea animals, or a pen');
    if (k === 'assoc' && G.schools) nw = newKind(G, 'school', 'sea2', 'Pick a task. New: a school brings an animal icon');
    if (!nw) nw = WH_PUI.caption(G, P, t, H, function (key, page, text) { return newKind(G, key, page, text); });
    if (nw) return nw;
    if (k === 'turn' && !U.act) {
      if (G.endLeft >= 0 && G.endBy != null && !P.xpick && !G.solo) return 'Pick an action: this is your last turn';
      if (DIET && !(G.coach && !peek && !P.xpick)) { if (peek) return 'Your hand: tap the pile to put it away'; if (P.xpick) return 'X-token: tap the card to move to slot 1'; return p.money < 4 && P.acts.sponsors ? 'Pick an action: Sponsors can take money' : 'Pick an action: its number is its strength'; }
      if (!G.coach && G.turn < 2 * G.n && !(window.WHL && WHL.cur && WHL.cur())) return 'Pick an action: its number is its strength';
      var a = suggest(G, P), wait = p.hand.map(function (id) { return C[id]; }).filter(function (c) { return c && c.type === 'animal' && c.std && WH.reqOk(G, H, c) && WH.homes(G, H, c).length; });   // animals whose pen stands ready
      if (a !== 'animals' && wait.length) {   // why it is not Animals, or what brings the animal in
        if (WH.strength(G, H, 'animals') < (p.up.animals ? 1 : 2)) return 'Animals needs strength 2. Play another card: it grows';
        if (a === 'sponsors' && wait.every(function (c) { return WH.animalCost(G, H, c) > p.money; })) return 'Your animal costs more than you have: Sponsors brings money';
      }
      var an = p.hand.filter(function (id) { return C[id] && C[id].type === 'animal'; })[0];
      if (a === 'animals') return fit('Pick Animals: an empty pen is waiting');
      var np = a === 'build' && p.hand.map(function (id) { return C[id]; }).filter(function (c) { return c && c.type === 'animal' && c.std && WH.reqOk(G, H, c) && WH.animalCost(G, H, c) <= p.money && !WH.homes(G, H, c).length && c.size <= WH.strength(G, H, 'build'); }).sort(function (x, y) { return x.size - y.size; })[0];
      if (np) return 'Pick Build: ' + nm(np.id) + ' needs a size ' + np.size + ' pen';
      if (a === 'build') return an ? 'Pick Build: your animal needs a pen' : 'Pick Build: animals need a pen first';
      if (a === 'cards') return 'Pick Cards: draw new animals to play';
      if (a === 'sponsors') return 'Pick Sponsors: play a sponsor or take money';
      if (a === 'assoc') return 'Pick Association: send a helper for rewards';
      return 'Pick an action card to play';
    }
    var nx = /^(drop|handLimit)$/.test(k) ? k === 'drop' ? t.n || 1 : WH.over(G, H) : 0, pk = (U.picks || []).length;
    if (nx > 1 && pk) return pk < nx ? 'Discard ' + numw(nx - pk) + ' more hand card' + (nx - pk > 1 ? 's' : '') : 'Tap the button to discard them';
    if (k === 'handLimit') { var hl = WH.over(G, H), bb = G.breakBy; return 'Break!' + (bb != null && !G.solo ? (bb === H ? ' You' : ' ' + who(G, bb)) + ' filled the track:' : '') + ' keep ' + numw(p.hand.length - Math.max(1, hl)) + ', discard ' + numw(Math.max(1, hl)); }
    if (/^(drop|handLimit)$/.test(k)) { var nd = k === 'drop' ? (t.n || 1) : Math.max(1, WH.over(G, H)); return nd > 1 ? fit('Too many cards: discard ' + numw(nd)) : 'Tap the card you want to discard'; }
    if (k === 'turn' && U.act) { var s2 = p.up[U.act] && !p.upNext[U.act], two = s2 ? 'II = upgraded: ' + (p.alt && p.alt[U.act] ? altCard(p, U.act).short2 : WHR.UPWORDS[U.act]) + '. ' : '';
      if (P.sum) return 'Strength ' + P.sum + ' with X-tokens. ' + (s2 ? two : 'Tap Play');
      return two || (P.xstep && p.x ? 'Tap an X-token to add 1 strength, then Play' : 'Tap Play to use ' + ACT[U.act] + ' now'); }
    if (P.step === 2 && P.ghost && P.ghost.length && P.primary) return k === 'animals' ? 'Tap the lit pen to place it' : turns(P) ? (P.turn.n > 1 ? 'Tap the piece to turn it, or build here' : 'Build it here, or tap another space') : 'Tap the lit spot to build';
    if (k === 'build' || k === 'freeBuild') {
      if (!U.bld) return 'Pick a pen: bigger pens hold bigger animals';
      return ({ kiosk: 'Pays 1 money per neighbour at a break. ', pavilion: 'Gives +1 appeal. ', petting: 'For farm friends. ' }[String(U.bld).replace('+', '')] || '') + 'Tap a lit space to place it';
    }
    if (k === 'animals') {
      if (Object.keys(P.hex).length) return 'Tap a lit pen to move it in';
      if (Object.keys(P.hand).length || Object.keys(P.disp).length) return 'Pick a lit animal card to play';
      return fit(P.prompt || 'Finish your Animals action');
    }
    if (k === 'cards') return DECK ? (Object.keys(P.disp).length ? 'Deck: ' + drawWord(t) + '. Or take 1 lit card' : 'Tap the deck: ' + drawWord(t)) : 'Take a lit card from the display';
    if (k === 'dig') return (U.dighand ? 'Swap a hand card for a new one' : 'Discard a display card') + ' (' + t.n + ' left)';
    if (k === 'take' || k === 'snap') return G.disp.some(function (c, i) { return c && !P.disp[i]; }) ? 'Take a lit card: lit means your reputation reaches it' : 'Take a lit card from the display';
    if (k === 'upgrade') return 'Upgrade one card: it gets a II mark';
    if (k === 'assoc') return 'Pick a task for your helper';
    if (k === 'sponsors') {
      if (Object.keys(P.hex).length) return 'Tap a lit space for the building' + (WH.legal(G).some(function (m) { return m.t === 'sponsor' && m.cells && m.cells.length > 1; }) ? '; you can turn it' : '');
      if (Object.keys(P.hand).length || Object.keys(P.disp).length) return 'Play a lit sponsor or take money. Purple number = strength needed';
      return p.hand.some(function (c) { return C[c] && C[c].type === 'sponsor'; }) ? 'Take the money: no sponsor fits yet' : 'Take the money: no sponsor in your hand';
    }
    if (k === 'income' || k === 'breakEnd') return 'Break: every zoo collects its income';
    if (k === 'animRep') { var rp = p.rep + 1, rc = WH.folderMax({ rep: rp }); if (p.rep >= (p.up.cards ? WH.DATA.maxRep : 9)) return 'Take 1 reputation? You are at your limit'; return 'Take 1 reputation? At ' + rp + ' you reach display card' + (rc > 1 ? 's 1 to ' + rc : ' 1'); }
    if (k === 'twist') { fresh1 = 'sea2'; return t.n > 1 ? 'Pick 2 twists for your action cards' : 'Pick 1 more twist for your action cards'; }
    if (k === 'again') return 'Double token: do ' + ACT[t.a] + ' again?';
    if (k === 'slotMove') return t.to.indexOf(5) >= 0 ? 'Free move: a card in slot 5 is strongest. Or Skip' : 'Free move: a card to slot 1, the others grow. Or Skip';
    if (k === 'target') return 'Two zoos tie: pick the one to take from';
    return /^(Bonus|Keep)/.test(P.prompt || '') ? P.prompt : fit(P.prompt || 'Tap a lit piece to continue');
  }
  function mineNow() { var G = WHP.game(), t = top(G); return !!(G && t && !G.over && !WHP.state().ai && !(G.seats[t.seat] && G.seats[t.seat].ai)); }
  function setNews(t, ms, force) { if (DIET && !force && mineNow()) return;   // diet: on your turn the sentence says what to do, never a recap
    news = { t: force ? String(t) : fit(t), until: Date.now() + (ms || 3000) * slow, force: !!force }; clearTimeout(newsT); newsT = setTimeout(function () { if (WHP.game()) WHP.render(); }, (ms || 3000) * slow + 30); if (R.line) { R.line.textContent = news.t; R.line.classList.add('wht-news'); } }

  // ------------------------------------------------------------------ motion: FLIP every keyed piece from where it was
  function rects() { var o = {}; if (!root) return o; root.querySelectorAll('[data-k]').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width) o[e.getAttribute('data-k')] = r; }); root.querySelectorAll('[data-rk]').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width) o['@' + e.getAttribute('data-rk')] = r; }); o.__view = view; return o; }
  /* one thing at a time (owner 10 Dec): pieces that share a row (same parent) slide together as ONE group; the group that moved
     furthest slides first, the next one starts when it lands, and anything after ~1.2 s simply snaps into place. flipEnd = when the
     last slide lands (a walk-in waits for it). */
  var flipEnd = 0, walkEnd = 0;
  function flip(old) {
    if (!motion()) return;
    var deck = old.deck, groups = [], byP = new Map();
    // a mat captured mid-transition (cards bunched together) must not drive any slide: skip this flip
    var ao = Object.keys(old).filter(function (k) { return /^act-/.test(k); }).map(function (k) { return old[k]; }).sort(function (x, y) { return x.left - y.left; });
    var bunched = ao.some(function (r, i) { return i && r.top === ao[i - 1].top && r.left - ao[i - 1].left < ao[i - 1].width * 0.9; });
    if (bunched || old.__view !== view) return 0;   // a different view: positions don't compare
    root.querySelectorAll('[data-k]').forEach(function (e) {
      var k = e.getAttribute('data-k'), a = old[k], b = e.getBoundingClientRect(); if (WHP.state().ai && k.indexOf('act-' + WHP.seat() + '-') === 0) return;   // the rival's step: your own cards lie still
      if (!b.width || k === 'matmk' || /^coins-/.test(k)) return;   // the coin stack never slides across the bottom row (it overlapped the X-token mid-slide)
      if (!a && /^c-/.test(k) && deck && e.closest('.wht-hand,.wht-disp')) a = deck;   // a new card comes off the deck
      if (!a || (old[k] && (Math.abs(a.width - b.width) > 4 || Math.abs(a.height - b.height) > 4))) return;   // resized = the layout changed, not a move
      var dx = a.left - b.left, dy = a.top - b.top;
      var rw = e.closest('[data-rk]'), ro = rw && old['@' + rw.getAttribute('data-rk')];
      if (ro && a !== deck) { var rn = rw.getBoundingClientRect(); dx -= ro.left - rn.left; dy -= ro.top - rn.top; }   // the row itself moved (layout): that part snaps
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      var row = e.parentNode.classList.contains('wht-slot') ? e.parentNode.parentNode : e.parentNode;   // the 5 action slots are one row
      var g = byP.get(row); if (!g) { g = { d: 0, items: [] }; byP.set(row, g); groups.push(g); }
      var d = Math.hypot(dx, dy); g.d += d; g.items.push([e, dx, dy, d]);
    });
    groups.sort(function (x, y) { return y.d - x.d; });
    var at = walkEnd > Date.now() ? walkEnd - Date.now() + 80 : 0, at0 = at, moved = 0;   // a walk-in in progress finishes first
    groups.forEach(function (g) {
      var dur = Math.min(1100, 380 + Math.max.apply(null, g.items.map(function (i) { return i[3]; })) * 0.9) * slow, late = at - at0 > 1200 * slow;
      g.items.forEach(function (i) {
        var e = i[0]; if (late) return;   // late groups snap: they are already where they belong
        e.style.transition = 'none'; e.style.translate = i[1] + 'px ' + i[2] + 'px'; e.style.zIndex = 30; void e.offsetWidth;
        e.style.transition = 'translate ' + dur + 'ms cubic-bezier(.2,.8,.25,1) ' + at + 'ms'; e.style.translate = '0px 0px';
        setTimeout(function () { e.style.transition = ''; e.style.translate = ''; e.style.zIndex = ''; }, at + dur + 30);
        moved++;
      });
      if (!late) at += dur;
    });
    flipEnd = Date.now() + at; window.__whFlipEnd = flipEnd;   // fx.js waits for it too
    return moved;
  }
  function flyCoins(n, from, to) {
    if (!motion() || !from || !to || n <= 0) return;
    for (var i = 0; i < Math.min(6, n); i++) (function (i) {
      var c = el('i', 'wht-coin wht-g wht-fly'); c.style.left = (from.left + from.width / 2 - 11) + 'px'; c.style.top = (from.top + from.height / 2 - 11) + 'px'; c.style.transitionDuration = (0.7 * slow) + 's'; root.appendChild(c);
      var dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
      setTimeout(function () { c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }, (30 + i * 90) * slow);
      setTimeout(function () { c.remove(); if (i % 2 === 0) sfx('clack'); }, (760 + i * 90) * slow);
    })(i);
  }
  function snapG(G) {
    return { G: G, turn: G.turn, m: G.pl.map(function (p) { return p.money; }), nb: G.pl.map(function (p) { return p.bld.length; }), zoo: G.pl.map(function (p) { return p.zoo.slice(); }),
      ap: G.pl.map(function (p) { return p.appeal; }), cons: G.pl.map(function (p) { return p.cons; }), rep: G.pl.map(function (p) { return p.rep; }), x: G.pl.map(function (p) { return p.x; }),
      hand: G.pl.map(function (p) { return p.hand.slice(); }), slots: G.pl.map(function (p) { return p.slots.join(); }), disp: G.disp.join(), brk: G.brk, breaks: G.breaks,
      spons: G.pl.map(function (p) { return (p.spons || p.played || []).length; }), act: last && last.act, actSeat: last && last.actSeat };
  }
  // gold ring on every changed thing for 2 s (data-k of the piece); the log feeds the FOLLOW-CHECK test
  var ringQ = null, RPRI = ['build', 'animal', 'slots', 'display', 'hand', 'appeal', 'cons', 'x', 'break', 'money', 'rep'];
  function ringOn(e, why) {
    if (!e) return;
    if (ringQ) { ringQ.push([e, why]); return; }
    e.classList.remove('wht-gold'); if (e instanceof SVGElement) e.getBoundingClientRect(); else void e.offsetWidth; e.classList.add('wht-gold');
    rings.push({ why: why, k: e.getAttribute('data-k') || e.getAttribute('data-bld') || e.className.baseVal || e.className, at: Date.now() });
    if (rings.length > 400) rings.splice(0, rings.length - 400);
    setTimeout(function () { e.classList.remove('wht-gold'); }, 2000 * slow);
  }
  function boardOf(seat) { return seat === WHP.seat() ? R.board : (pcBig() && R.seats.querySelector('[data-seat="' + seat + '"]')) || R.rival; }
  function physical(G, old, force) {
    var s = snapG(G), b = force || (last && last.G === G ? last : null);
    var H = WHP.seat(), fresh = false, actor = null, said = null, changed = [], walkMs = 0;
    if (DIET) ringQ = [];
    if (b && b.turn <= s.turn + 1) {
      G.pl.forEach(function (p, seat) {
        var q = function (k) { return root.querySelector('[data-k="' + k + '"]'); };
        var stack = q('coins-' + seat), r = stack && stack.getBoundingClientRect(), bank = (R.deck && R.deck.getBoundingClientRect());
        var boardR = boardOf(seat).getBoundingClientRect(), mark = function (why) { changed.push(why); if (actor == null) actor = seat; };
        if (s.m[seat] !== b.m[seat]) { mark('money'); ringOn(stack, 'money'); }   // the coin stack pulses; no flying coins (they ran beside the board's animation: two groups at once)
        if (s.ap[seat] !== b.ap[seat]) { mark('appeal'); ringOn(q('mk-appeal-' + seat), 'appeal'); }
        if (s.cons[seat] !== b.cons[seat]) { mark('cons'); ringOn(q('mk-cons-' + seat), 'cons'); }
        if (s.rep[seat] !== b.rep[seat]) { mark('rep'); ringOn(q('rep-' + seat), 'rep'); }
        if (s.x[seat] !== b.x[seat] && seat === H) { mark('x'); ringOn(root.querySelector('.wht-xtray'), 'x'); }
        if (s.nb[seat] > b.nb[seat]) { mark('build'); sfx('knock'); var nbld = boardOf(seat).querySelector('.wh-bld[data-bld="' + (s.nb[seat] - 1) + '"]'); if (nbld) { setTimeout(function () { nbld.classList.add('wht-drop'); }, Math.max(0, flipEnd - Date.now())); ringOn(nbld, 'build'); } if (!said) said = who(G, seat) + ' built ' + (/^enc/.test(p.bld[p.bld.length - 1].type) ? 'a new pen' : 'a ' + WHR.bldName(p.bld[p.bld.length - 1].type)); }
        var newA = s.zoo[seat].filter(function (id) { return b.zoo[seat].indexOf(id) < 0; });
        if (newA.length) { mark('animal'); sfx('chirp'); var id = newA[newA.length - 1], tok = boardOf(seat).querySelector('.wh-animal[data-an="' + id + '"]'), src = old['c-' + id];
          var cn = (WH.CARD[id] && WH.CARD[id].name) || nm(id); said = who(G, seat) + ' added a ' + cn + (cn.split(' ').length < 2 ? (seat === H ? ' to your zoo' : ' to the zoo') : '');
          if (tok) { ringOn(tok, 'animal'); var bg = tok.closest('.wh-bld'); if (bg) ringOn(bg, 'animal'); }
          if (tok) { walkMs = motion() ? Math.max(250 * slow, flipEnd - Date.now() + 120) + 800 * slow : 0; walkIn(tok, id, function () { }); } }
        var newC = s.hand[seat].filter(function (id) { return b.hand[seat].indexOf(id) < 0; }), gone = b.hand[seat].length - s.hand[seat].length + newC.length;
        if (newC.length || gone > 0) { mark('hand'); if (seat === H) newC.forEach(function (id) { ringOn(root.querySelector('.wht-hand [data-hand="' + id + '"]'), 'hand'); }); if (seat !== H || !newC.length) ringOn(seat === H ? R.hand : R.rival.querySelector('.wht-plate'), 'hand');
          if (!said && newC.length && s.hand[seat].length > b.hand[seat].length) said = who(G, seat) + (seat === H ? ' took ' : ' took ') + (newC.length === 1 ? 'a new card' : numw(newC.length) + ' new cards'); }
        if (s.slots[seat] !== b.slots[seat]) { mark('slots'); fresh = true; s.actSeat = seat; s.act = p.slots[0]; var ac = q('act-' + seat + '-' + p.slots[0]); ringOn(ac, 'slots'); }
        if (s.spons[seat] !== b.spons[seat]) mark('sponsor');
        if (!said && s.m[seat] > b.m[seat] && !newA.length) said = who(G, seat) + (WHP.state().ai && seat === H ? ' got ' : ' took ') + numw(s.m[seat] - b.m[seat]) + (s.m[seat] - b.m[seat] === 1 ? ' coin' : ' coins');   // money that arrives on the rival's turn (income) is 'got', not 'took'
        if (!said && s.cons[seat] > b.cons[seat]) said = who(G, seat) + ' gained conservation points';
        if (!said && s.rep[seat] > b.rep[seat]) said = who(G, seat) + ' gained some reputation';
      });
      if (s.disp !== b.disp) { changed.push('display'); G.disp.forEach(function (id, i) { if ((b.disp.split(',')[i] || '') !== (id || '')) ringOn(R.disp.querySelector('[data-disp="' + i + '"]'), 'display'); }); }
      if (s.brk !== b.brk) { changed.push('break'); ringOn(root.querySelector('[data-k="brkmk"]'), 'break'); }
      if (s.breaks > b.breaks) { sfx('knock'); setTimeout(function () { sfx('clack'); }, 300); said = 'Break: every zoo gets income'; }
      if (!said && fresh && actor != null) said = who(G, s.actSeat) + ' played the ' + ACT[G.pl[s.actSeat].slots[0]] + ' card';
      if (said) { setNews(said, 3000); if (actor != null && actor !== H) rivalSaid = said; }
    }
    if (ringQ) { var q0 = ringQ; ringQ = null; var vis0 = function (e) { var r = e.getBoundingClientRect && e.getBoundingClientRect(); return r && r.width > 2 && r.height > 2; };
      q0 = q0.filter(function (x) { return vis0(x[0]); }).sort(function (a, b) { return RPRI.indexOf(a[1]) - RPRI.indexOf(b[1]); });
      if (q0.length) { if (walkMs) { var r0 = q0[0]; setTimeout(function () { ringOn(r0[0], r0[1]); }, walkMs); } else ringOn(q0[0][0], q0[0][1]); } }   // diet: ONE soft gold pulse on the most important change
    if (!fresh && last) { s.act = last.act; s.actSeat = last.actSeat; }
    s.fresh = fresh; last = s; lastChanged = changed;
  }
  var lastChanged = [];

  // ------------------------------------------------------------------ DIRECTOR (8 Dec): one event = one shot, with the view on it
  /* The rival's stop: the camera frames the changed cells (0.25 s), a 250 ms beat, the action (a new animal walks in from the gate
     along the path, 0.8 s), then a hold with ONE gold pulse. While you decide, the camera is at rest (no zoom). */
  var camTf = { };
  function centralBox() { return { l: innerWidth * 0.15, r: innerWidth * 0.85, t: innerHeight * 0.15, b: innerHeight * 0.85 }; }
  function camera(host, key, keys) {   // review 8: a zoom read as 'the rival board is clipped'. The whole plan stays in view; the changed cells are spotlit (the rest dims) and pulse gold
    if (!host) return;
    var svg0 = host.querySelector('svg'); host.style.transform = ''; camTf[key] = '';
    if (!svg0) return;
    var on = !!(keys && keys.length);
    svg0.classList.toggle('wht-spot', on);
    if (on) keys.forEach(function (k) { var e = svg0.querySelector('.wh-hex[data-cell="' + k + '"]'); if (e) e.classList.add('wh-spoton'); var b = svg0.querySelectorAll('.wh-bld'); });
    if (on) svg0.querySelectorAll('.wh-bld').forEach(function (b) { var cs = (b.getAttribute('data-cells') || ''); if (keys.some(function (k) { return cs.split(' ').indexOf(k) >= 0; })) b.classList.add('wh-spoton'); });
    return;
    var prev = camTf[key] || '';
    host.style.transformOrigin = '0 0';
    if (!(keys && keys.length && motion())) { if (prev) { host.style.transition = 'none'; host.style.transform = prev; void host.offsetWidth; } host.style.transition = 'transform .3s cubic-bezier(.3,.7,.3,1)'; host.style.transform = ''; camTf[key] = ''; return; }
    host.style.transition = 'none'; host.style.transform = 'none';
    var svg = host.querySelector('svg'), box = host.getBoundingClientRect(), u = null;
    keys.forEach(function (k) { var e = svg && svg.querySelector('.wh-hex[data-cell="' + k + '"] .wh-hit'); if (!e) return; var r = e.getBoundingClientRect(); u = u ? { l: Math.min(u.l, r.left), r: Math.max(u.r, r.right), t: Math.min(u.t, r.top), b: Math.max(u.b, r.bottom) } : { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    var tf = '';
    if (u && box.width > 10) {
      var z = Math.min(1.3, Math.max(1, Math.min(box.width * 0.45 / (u.r - u.l), box.height * 0.45 / (u.b - u.t))));
      var cx = (u.l + u.r) / 2 - box.left, cy = (u.t + u.b) / 2 - box.top;
      var ox = box.width * 0.08, oy = box.height * 0.08, cl = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };   // the plan keeps covering the view (8% overshoot at most)
      var gr = svg.querySelector('.wht-grounds rect'), c = gr ? gr.getBoundingClientRect() : box, c0 = { l: c.left - box.left, r: c.right - box.left, t: c.top - box.top, b: c.bottom - box.top };
      var fitAx = function (want, lo, hi, W) { return lo <= hi ? cl(want, lo, hi) : (lo + hi) / 2; };   // the plan keeps covering the view; a plan narrower than the view stays centred
      var tx = fitAx(box.width / 2 - cx * z, box.width - ox - c0.r * z, ox - c0.l * z), ty = fitAx(box.height / 2 - cy * z, box.height - oy - c0.b * z, oy - c0.t * z);
      tf = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + z.toFixed(3) + ')';
    }
    host.style.transform = prev || 'none'; void host.offsetWidth;
    host.style.transition = 'transform .25s cubic-bezier(.3,.7,.3,1)'; host.style.transform = tf; camTf[key] = tf;
  }
  // a new animal walks in through the gate along the path to its cell (0.8 s after a 250 ms beat); the token appears on arrival
  var walking = {};
  function walkTok(id) { return root.querySelector('.wht-center .wh-animal[data-an="' + id + '"]') || root.querySelector('.wht-seats .wh-animal[data-an="' + id + '"]'); }
  function walkIn(tok, id, cb) {
    if (!tok || !motion()) { if (tok) tok.classList.add('wht-popin'); cb(0); return; }
    walking[id] = 1; tok.classList.add('wht-walkhide');
    var wait = Math.max(250 * slow, flipEnd - Date.now() + 120); walkEnd = Math.max(walkEnd, Date.now() + wait + 800 * slow);   // reservations only extend (a second walk-in may be queued)
    var done = function (ok) { delete walking[id]; var t2 = walkTok(id); if (t2) { t2.classList.remove('wht-walkhide'); t2.classList.add('wht-popin'); } cb(ok); };
    setTimeout(function () {
      var tk = walkTok(id), svg = tk && tk.ownerSVGElement, gd = svg && svg.getAttribute('data-gate'); if (!gd) return done(0);
      var m = svg.getScreenCTM(), g = gd.split(',').map(Number), T = tk.getBoundingClientRect(); if (!m || !T.width) return done(0);
      var pt = function (x, y) { return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; }, gate = pt(g[0], g[1]), cb0 = centralBox(), hb = svg.getBoundingClientRect();   // the walk starts on the plan itself (it could start on the panel around it)
      var cl = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
      var sx = cl(gate.x, Math.max(cb0.l, hb.left) + T.width / 2, Math.min(cb0.r, hb.right) - T.width / 2), sy = cl(gate.y, Math.max(cb0.t, hb.top) + T.height / 2, Math.min(cb0.b, hb.bottom) - T.height / 2);
      var tx = T.left + T.width / 2, ty = T.top + T.height / 2, my = ty + (sy - ty) * 0.4;
      var w = el('div', 'wht-walker'), u = window.WHART && WHART.alone(id); if (u) w.style.backgroundImage = 'url("' + u + '")';
      w.style.width = T.width + 'px'; w.style.height = T.height + 'px'; w.style.left = (-T.width / 2) + 'px'; w.style.top = (-T.height / 2) + 'px'; w.setAttribute('data-walk', id);
      root.appendChild(w); sfx('step'); walkEnd = Math.max(walkEnd, Date.now() + 800 * slow);
      var tr = function (x, y, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (s || 1) + ')'; };
      var an = w.animate([{ transform: tr(sx, sy, .8), opacity: .4 }, { transform: tr(sx, my, .9), opacity: 1, offset: .35 }, { transform: tr(tx, ty, 1) }], { duration: 800 * slow, easing: 'ease-in-out', fill: 'forwards' });
      an.onfinish = function () { w.remove(); done(1); };
    }, wait);
  }
  function shotMs(mv) { var s = 'normal'; try { s = localStorage.getItem('wh-speed') || 'normal'; } catch (e) { } var f = { slow: 1.4, normal: 1, tap: 1, fast: 0.7, instant: 0 }[s]; if (f == null) f = 1; return f ? Math.max(1200, Math.round((mv && mv.t === 'animal' ? 2600 : mv && mv.t === 'act' ? 1300 : 2200) * f)) : 0; }

  // replay the last move slowly (long-press Undo): the table before, then the move again at 40% speed
  function clone(G) { try { return JSON.parse(JSON.stringify(G)); } catch (e) { return null; } }
  function replay() {
    var G = WHP.game(); if (!G || !prevClone || replaying) return;
    replaying = true; sfx('slide');
    var EMPTY = { acts: {}, hand: {}, disp: {}, hex: {}, choices: [], alt: [], chips: [] };
    var b = prevClone.snap;
    render(prevClone.G, EMPTY, true);
    setTimeout(function () { slow = 2.5; last = null; render(G, WHP.plan(), true); physical(G, prevClone.rects || {}, b); setTimeout(function () { slow = 1; replaying = false; WHP.render(); }, 2600); }, 700);
  }

  // ------------------------------------------------------------------ teaching: a ghost hand on the ONE thing to touch
  function starter(G) { return !!(G.scn && (G.scn.id === 's01' || (/^s0[2-5]$/.test(G.scn.id) && G.turn < 2 * G.n + 1))) || !!(window.WHL && WHL.cur && WHL.cur()); }
  function hintEl(G, P) {
    var lg = document.querySelector('.gx-drawer.on .wht-liftgo'); if (lg) return lg;   // a lifted card: its play button is the next touch
    var tk0 = top(G), prim0 = root.querySelector('.wht-tok.wht-prim'), pH = G.pl[WHP.seat()];
    var multi = tk0 && /^(drop|handLimit)$/.test(tk0.k) && (tk0.k === 'drop' ? (tk0.n || 1) : WH.over(G, WHP.seat())) > 1;
    if (multi && prim0 && prim0.offsetParent !== null) return prim0;   // the picks are made: the token finishes
    var fe = !peek && !P.xpick && WHF.el(G, P); if (fe) return fe;
    var lit = [].slice.call(root.querySelectorAll('.wht-lit')).filter(function (e) { return (e.offsetParent !== null || e instanceof SVGElement) && !(multi && e.classList.contains('wht-sel')); });   // multi-pick: never point at a card already picked
    var hexLit = [].slice.call(R.board.querySelectorAll('.wh-hex.wh-legal'));
    var U0 = WHP.ui(), t0 = top(G);
    if (t0 && t0.k === 'turn' && U0.act && P.primary) return root.querySelector('[data-act="' + U0.act + '"]');
    if (P.step === 2 && P.ghost && P.ghost.length) { var gh = R.board.querySelector('.wh-hex.wh-ghost'); if (gh) return gh; }
    var all = lit.concat(hexLit); if (!all.length) return null;
    if (all.length === 1) return all[0];
    if (!starter(G)) return null;
    return teach(G, P) || all[0];
  }
  function teach(G, P) {
    var H = WHP.seat(), p = G.pl[H], t = top(G), U = WHP.ui(), C = WH.CARD, q = function (x) { return root.querySelector(x); };
    var hexLit = R.board.querySelector('.wh-hex.wh-legal');
    var animals = p.hand.filter(function (id) { return C[id] && C[id].type === 'animal'; });
    if (t.k === 'turn') {   // the hand always names a card: the suggestion, else the strongest (right-most) lit card
      var a = suggest(G, P), ea = a && q('[data-act="' + a + '"].wht-lit'); if (ea) return ea;
      var best = null, bs = -1; [].forEach.call(root.querySelectorAll('[data-act].wht-lit'), function (e) { if (e.closest('.wht-left, .wht-rival')) return; var si = (p.slots || []).indexOf(e.getAttribute('data-act')); if (si > bs) { bs = si; best = e; } }); return best;
    }
    if (t.k === 'build' || t.k === 'freeBuild') {
      if (!U.bld || !(P.chips || []).some(function (c) { return c.b === U.bld; })) {
        var sizes = animals.map(function (id) { return C[id].std === false ? 9 : C[id].size; }).filter(function (z) { return z < 9; }).sort();
        var chips = (P.chips || []).filter(function (c) { return /^enc/.test(c.b); });
        var pick = null; sizes.some(function (z) { pick = chips.filter(function (c) { return c.size >= z; }).sort(function (x, y) { return x.size - y.size; })[0]; return !!pick; });
        if (!pick) pick = chips.sort(function (x, y) { return y.size - x.size; })[0] || (P.chips || []).filter(function (c) { return c.b === 'pavilion'; })[0] || (P.chips || []).filter(function (c) { return c.b !== 'kiosk'; })[0] || (P.chips || [])[0];   // no pen tile: a pavilion (appeal), a kiosk only as the last choice
        if (pick) return q('[data-chip="' + pick.b + '"]');
      }
      if (turns(P)) return q('.wht-tok.wht-prim');
      var need = animals.map(function (id) { return C[id]; }).filter(function (a) { return a && (a.rock || a.water); })[0];
      if (need && hexLit) { var I = WH.MAP.info(p.map), want = need.rock ? 'R' : 'W';
        var near = [].slice.call(R.board.querySelectorAll('.wh-hex.wh-legal')).filter(function (h) { var k = h.getAttribute('data-cell'); return (I.nb[k] || []).some(function (n) { return I.cells[n].t === want; }); })[0];
        if (near) return near; }   // the waiting animal needs rocks/water beside its pen: point at a space next to them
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
    if (window.WHL && WHL.cur && WHL.cur()) return;   // a lesson: the coach ring + bubble is the one pointer (a second glove pointed elsewhere)
    var tg = hintEl(G, P); if (!tg) return;
    tg.classList.add('wht-pulse');
    if (!starter(G)) return;
    var r = tg.getBoundingClientRect(); if (!r.width) return;
    g = el('div', 'wht-hand-ghost'); g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<svg viewBox="0 0 40 48" width="40" height="48"><path d="M14 44c-4-5-9-11-10-15-1-3 2-5 4-3l4 4V8a3 3 0 016 0v14-4a3 3 0 016 0v4-2a3 3 0 016 0v3a3 3 0 016 0v9c0 8-4 13-9 17z" fill="#fffaf0" stroke="#4a3540" stroke-width="2" stroke-linejoin="round"/></svg>';
    g.style.left = (r.left + r.width / 2 - 12) + 'px'; g.style.top = (r.top + r.height / 2 - 4) + 'px';
    root.appendChild(g);
  }

  // ------------------------------------------------------------------ render (after every play.js render)
  function render(G, P, isReplay) {
    if (!root) return;
    if (replaying && !isReplay) return;
    var off = !G || document.body.classList.contains('wh-titleon') || ($('#wh-title') && !$('#wh-title').hidden);
    root.hidden = !!off; document.body.classList.toggle('wh-tableon', !off);
    if (off) return;
    ['#wh-acts', '#wh-hand', '#wh-disp', '#wh-left'].forEach(function (q) { var e = $(q); if (e && !root.contains(e)) e.innerHTML = ''; });
    var old = rects(), H = WHP.seat(), st = WHP.state(), t = top(G);
    var mine = !isReplay && !!(t && !G.over && !st.ai && !(G.seats[t.seat] && G.seats[t.seat].ai));
    var ph = narrow(), atHand = false;
    // remember the table before each change (long-press Undo replays it)
    if (!isReplay) { var sig = G.log.length + '|' + G.turn + '|' + G.pl.map(function (p) { return p.money + ',' + p.bld.length + ',' + p.zoo.length + ',' + p.hand.length + ',' + p.appeal + ',' + p.cons; }).join(';') + '|' + G.disp.join();
      if (sig !== curSig) { if (curClone) prevClone = curClone; curSig = sig; curClone = { G: clone(G), snap: snapG(G), rects: old }; if (curClone.snap) curClone.snap.G = null; } }
    // which board takes the middle of the table: yours, or the rival's while it acts (then back)
    dk = (st.ai ? 'ai' : '') + '|' + G.pend.length + '|' + (t && t.k) + '|' + G.turn;
    var deckNow = mine && P.primary && /deck|Draw|Take cards/.test(P.primary.label);
    var mkt = mine && t && t.k !== 'turn' && (deckNow || (Object.keys(P.disp).length && !Object.keys(P.hex).length && !(P.chips || []).length) || (t && /^(take|snap)$/.test(t.k)));
    both = ph && mine && t.k !== 'turn' && Object.keys(P.hand).length && Object.keys(P.disp).length && !Object.keys(P.hex).length;   // an upgraded card plays from the hand AND the display: the phone shows one, a button turns to the other
    if (both) mkt = side === dk; 
    var want = st.ai && G.n > 1 && !pcBig() && !(window.WHL && WHL.cur && WHL.cur()) ? 'rival' : 'zoo';   // laptop: the rival plays on its own park on the left. Lessons: your park stays; the tray names the rival's turn
    if (dk !== viewKey && !isReplay) { viewKey = dk; peek = false; if (!manual || st.ai || mine) {
      var nv = want; if (st.ai && P.actor != null && P.actor !== H) rseat = P.actor;   // the player who just moved, not the one who is next
      view = nv;
      manual = false; } }
    if (!ph && view === 'disp') view = 'zoo';
    if ((G.n < 2 || pcBig()) && view === 'rival') view = 'zoo';
    if (document.querySelector('#wh-event') && view !== 'zoo') { view = 'zoo'; clearTimeout(lingerT); lingerT = null; }
    root.className = (DIET ? 'wht-diet ' : '') + (ph ? 'wht-ph' + (short() ? ' wht-short' : '') : 'wht-pc' + (innerHeight < 520 ? ' wht-sl' : '')) + ' wht-v-' + view + (mine ? ' wht-mine' : ' wht-wait') + (G.n < 2 ? ' wht-solo' : '') + (isReplay ? ' wht-replay' : '');
    // place the boards: the acting one in the middle, the other across the table (PC: left column)
    var big = view === 'rival' ? R.rival : R.boardwrap, small = view === 'rival' ? R.boardwrap : R.rival;
    if (big.parentNode !== R.center) R.center.appendChild(big);
    if (small.parentNode !== R.left) R.left.appendChild(small);
    if (ph || innerHeight < 520) { if (R.hand.parentNode !== R.dock) R.dock.insertBefore(R.hand, R.tray); }
    if (ph) { if (R.acts.parentNode !== R.dock) R.dock.insertBefore(R.acts, R.dock.firstChild); if (R.mat.parentNode !== root) root.insertBefore(R.mat, R.right); }
    else { var sl = innerHeight < 520;   // a phone on its side: the action cards stand in the right column, the zoo map takes the height
      if (R.acts.parentNode !== R.right || R.right.firstChild !== R.acts) R.right.insertBefore(R.acts, R.right.firstChild);   // PC: the action cards stand in the right column, the zoo map takes the middle
      var hh = big === R.boardwrap ? R.boardwrap : R.center; atHand = !sl && st.aiTap && t && t.seat === H && /^(keep|handLimit)$/.test(t.k) || !sl && mine && !mkt && !P.choices.length && !$('#wh-event') && t.k !== 'turn' && !!(/^(keep|build|freeBuild|drop|handLimit|sponsors|okapi)$/.test(t.k) || P.selCard || Object.keys(P.hand).length || Object.keys(P.hex).length); if (!sl && R.hand.parentNode !== hh) hh.appendChild(R.hand);   // PC: the hand is a tray of readable cards on your board's front ledge, centred (under a rival's zoo while you look at it)
      if (sl) { if (R.mat.parentNode !== R.left) R.left.insertBefore(R.mat, R.left.firstChild); }
      else if (atHand) { if (R.hand.nextSibling !== R.mat) hh.insertBefore(R.mat, R.hand.nextSibling); }   // the order and its answers stand where I touch: over the hand, under the map ...
      else if (R.mat.previousSibling !== R.acts) R.right.insertBefore(R.mat, R.acts.nextSibling); }   // ... or between the action cards and what they offer
    var th = atHand ? R.mat : R.dock; if (R.tray.parentNode !== th) th.insertBefore(R.tray, atHand ? null : R.purse);
    // (the mat moves first: phone -> PC put the scenario card 'after the mat' while the mat was still outside the left column, which threw and left the PC table half laid out)
    if (ph) { if (R.scn.parentNode !== R.ledge) R.ledge.appendChild(R.scn); } else if (R.scn.parentNode !== R.left) R.left.insertBefore(R.scn, R.mat.parentNode === R.left ? R.mat.nextSibling : R.left.firstChild);
    if (ph) { if (R.seats.parentNode !== R.center || R.center.firstChild !== R.seats) R.center.insertBefore(R.seats, R.center.firstChild); } else if (R.seats.parentNode !== R.left || R.left.firstChild !== R.seats) R.left.insertBefore(R.seats, R.left.firstChild);
    var swapped = !R.boardwrap.classList.contains('wht-big') !== (big !== R.boardwrap); if (swapped) old = {};
    if (ph && swapped && motion() && big.animate) big.animate([{ transform: 'translateX(' + (view === 'rival' ? 100 : -100) + '%)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2,.8,.25,1)' });   // another park comes in from its owner's side: never a silent swap
    R.boardwrap.classList.toggle('wht-big', big === R.boardwrap); R.rival.classList.toggle('wht-big', big === R.rival);
    trayFill(G, P, mine);
    [R.line, R.tray.querySelector('.wht-pilltx')].forEach(function (e) { if (e) e.classList.toggle('wht-athand', atHand); });
    drawBoard(G, P, H, true, R.boardwrap, { top: R.ptop, bot: R.pbot }, view !== 'rival');
    drawActs(G, P, H, mine, R.acts); drawDisp(G, P, mine); drawBreak(G); drawScn(G);
    var rivalMap = drawRival(G, P); drawSeats(G, P);
    // phone, 2 players: the two seat boards sit in the empty left of the top bar, so the zoo map gets their row
    var sp = ph && G.n === 2 && document.querySelector('.gx-bar .gx-sp'), spr = sp && sp.getBoundingClientRect(), bar = sp && sp.parentNode.getBoundingClientRect(), inBar = !!(spr && spr.width >= 150 && bar.height >= 44);
    R.seats.classList.toggle('wht-inbar', inBar); root.style.overflow = inBar ? 'visible' : '';   // the seats sit above the table box: it must not clip them (body still clips the screen edge)
    R.seats.style.cssText = inBar ? 'left:' + Math.round(spr.left) + 'px;top:' + Math.round(bar.bottom - 46) + 'px;width:' + Math.round(spr.width) + 'px' : '';
    R.tray.hidden = !R.tray.childNodes.length;
    var handNeeded = !!(Object.keys(P.hand).length || (t && t.k === 'keep') || P.selCard || (t && /^(drop|handLimit)$/.test(t.k) && mine));
    var stepNow = stepOf(G);
    if (mine && t && /^(sponsors|okapi)$/.test(t.k) && G.pl[H].hand.length) handNeeded = true;   // the cards you are asked about are always on the table
    var U0 = WHP.ui(), nh = G.pl[H].hand.length, showPile = ph && !handNeeded && (R.tray.hidden || (t && t.k === 'turn')) && !mkt && nh > 0 && stepNow !== 'do';
    var glance = showPile && !(P && P.xpick) && t && t.k === 'turn';   // choosing an action card: your cards lie face up under the five, so the choice is not blind
    if (glance) showPile = false;
    root.classList.toggle('wht-glancehand', !!glance);
    if (!showPile || (P && P.xpick)) peek = false;
    var Hm = G.pl[H].money; R.purse.innerHTML = ''; R.purse.appendChild(coins(Hm, 'coins-' + H)); R.purse.appendChild(el('span', 'wht-hplab', 'Money')); var xn = G.pl[H].x, xshow = xn > 0 || !G.scn || feat(G, 'upgrades'); if (xshow) { var xc = el('span', 'wht-xcount'); xc.appendChild(el('b', '', String(xn))); xc.appendChild(el('small', '', xn === 1 ? 'X-token' : 'X-tokens')); R.purse.appendChild(xc); } R.purse.classList.toggle('wht-withx', xshow); R.purse.setAttribute('aria-label', 'Your money: ' + Hm + ' coins, ' + xn + ' X-tokens (tap: Table view)'); R.purse.hidden = !!(ph && ((handNeeded && !showPile) || R.tray.querySelector('.wht-tile, .wht-choicecard')));   // never alone on a row above a tile or choice row
    R.hpile.hidden = !showPile; R.hpile.innerHTML = ''; R.hpile.classList.toggle('wht-peek', peek);
    R.hpile.setAttribute('aria-label', peek ? 'Put your hand down (show the action cards)' : 'Your hand: ' + nh + ' cards (tap to look)');
    var gls = WHM.full(G) && G.pl[H].finals.length; R.goals.innerHTML = ''; R.goals.hidden = ph || !pcBig() || !gls; if (!R.goals.hidden) R.goals.appendChild(WHM.goals(G));
    R.goalb.hidden = !(ph && gls && t && t.k === 'turn' && mine && !U0.act); R.goalb.textContent = gls > 1 ? '2 secret goals' : 'Secret goal';
    if (showPile) { for (var hb = 0; hb < Math.min(3, nh); hb++) { var cb0 = peek ? el('div', 'wht-card wht-mini') : cardBack(); cb0.style.setProperty('--d', hb); R.hpile.appendChild(cb0); } R.hpile.appendChild(el('span', 'wht-hplab', peek ? 'Close' : nh + (nh === 1 ? ' card' : ' cards'))); }   // owner 19 Dec: unlabeled counters
    if (peek) handNeeded = true;
    // phone dock: action cards on the pick step; the hand, the supply or the choices while you do it
    root.classList.toggle('wht-trayon', !R.tray.hidden && !handNeeded);
    root.classList.toggle('wht-trayhand', !R.tray.hidden && handNeeded);
    root.classList.toggle('wht-handon', handNeeded); root.classList.toggle('wht-peekon', !!peek);
    root.classList.toggle('wht-actson', !(ph && ((mine && (handNeeded || !R.tray.hidden || mkt) && stepNow !== 'pick' && !(t && t.k === 'turn')) || peek)));
    root.classList.toggle('wht-mkton', !!mkt); root.classList.toggle('wht-displive', !!(mine && (Object.keys(P.disp).length || deckNow || (t && /^(take|snap|cards)$/.test(t.k))))); root.classList.toggle('wht-turnk', !!(t && t.k === 'turn'));
    root.classList.toggle('wht-evon', !!$('#wh-event'));   // a story card takes the dock: action cards, coins and hand step aside
    root.setAttribute('data-step', stepNow);
    R.scn.hidden = R.scn.hidden || false;
    drawHand(G, P, mine); drawMat(G, P, mine);   // hand and sentence first: the map sizes itself to what they leave
    // the maps last: they size themselves to their box
    mapInto(R.board, G, H, mine ? P : {});
    if (rivalMap) rivalMap();
    Object.keys(walking).forEach(function (id) { var t2 = walkTok(id); if (t2) t2.classList.add('wht-walkhide'); });
    var camOn = !!(st.ai && P.changed && P.changed.length);
    if (view === 'rival') camera(R.rival.querySelector('.wht-rmap'), 'r', camOn ? P.changed : null); else camera(R.board, 'z', null);   // the changed spaces are the rival's: never tint your own zoo with them
    try { if (window.WHZ && !DIET) WHZ.decorate(G); } catch (e) { }
    var un = $('#whtundo'); if (un) { un.disabled = false; un.classList.toggle('wht-off', !P.undoFn); un.setAttribute('aria-disabled', P.undoFn ? 'false' : 'true'); }
    if (isReplay) return;
    requestAnimationFrame(function () { flip(old); physical(G, old); ghost(G, P, mine); });
  }

  function patchCSS() { document.body.classList.add('wh-table'); }
  function boot() {
    if (!ON) return;
    if (!window.WHP || !WHP.hooks || !$('.gx-app')) return setTimeout(boot, 30);
    patchCSS(); skeleton(); headerIcons();
    var om = document.querySelector('.gx-main #wh-map'); if (om) om.id = 'wh-map0';
    WHP.hooks.render.push(function (G, P) { render(G, P); });
    // an open window lies over the table and never resizes it; only the title screen steps aside (Menu from its gear covered the Lessons tile)
    function side() { var d = document.querySelector('.gx-drawer.on'), T = $('#wh-title'); if (!T) return; var r = d && d.getBoundingClientRect();
      T.style.paddingRight = r && !narrow() && innerHeight >= 520 && innerWidth - r.width >= 700 && r.left >= innerWidth / 2 ? Math.round(r.width) + 16 + 'px' : ''; }
    var scr = document.querySelector('.gx-scrim'); if (scr && window.MutationObserver) new MutationObserver(side).observe(scr, { attributes: true, attributeFilter: ['class'] });
    var rz = null, relay = function () { side(); clearTimeout(rz); rz = setTimeout(function () { if (WHP.game()) WHP.render(); }, 140); };
    addEventListener('resize', relay); addEventListener('orientationchange', relay);   // iOS: a turn can report the new size before (or without) a resize
    // the map box is sized from the room the table leaves: re-measure whenever that room changes (first layout, fonts, dock height)
    var lastSz = '';
    if (window.ResizeObserver) new ResizeObserver(function () { var r = R.center.getBoundingClientRect(), k = Math.round(r.width) + 'x' + Math.round(r.height); if (k === lastSz || !r.width) return; lastSz = k; requestAnimationFrame(function () { if (WHP.game() && !replaying) WHP.render(); }); }).observe(R.center);   // next frame: a render inside the observer looped it (Safari reports that as an error)
    // never an empty table: no game, no title, no journey map open (e.g. the map closed from code) -> back to the title
    var stall = 0;
    setInterval(function () { var G = WHP.game(), t = G && G.pend[G.pend.length - 1], st = WHP.state(); if (!G || G.over || !t || st.ai || st.aiPre || !(G.seats[t.seat] && G.seats[t.seat].ai) || (WHP.hold && WHP.hold()) || replaying) { stall = 0; return; } if (++stall >= 6) { stall = 0; try { WHP.runAI(); } catch (e) { } } }, 1000);   // the rival's turn never stalls
    var voidNow = function () { var t = $('#wh-title'), c = document.querySelector('.gxc-screen'); return !WHP.game() && t && t.hidden && !(c && c.offsetParent !== null) && !document.querySelector('.gx-drawer.on'); }, watching = false;
    setInterval(function () { if (watching || !voidNow()) return; watching = true; var n = 0;   // counted in frames, not timers (test clocks speed timers up)
      (function tick() { if (!voidNow()) { watching = false; return; } if (++n >= 30) { watching = false; try { WHP.title(); } catch (e) { } return; } requestAnimationFrame(tick); })(); }, 400);
    if (WHP.game()) WHP.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  function aiDelay() { var s = 'normal'; try { s = localStorage.getItem('wh-speed') || 'normal'; } catch (e) { } var M = { slow: 2000, normal: 1600, fast: 900, tap: 1600, instant: 0 }; return M[s] != null ? M[s] : 1600; }
  function logWin() {
    var G = WHP.game(); if (!G) return; var w = el('ol', 'wht-log');
    G.log.slice(-60).reverse().forEach(function (e) { var t = ''; try { t = WHR.logLine(G, e); } catch (x) { t = e.what; } if (t) w.appendChild(el('li', '', t)); });
    WHP.openWin('Game log', w);
  }
  function liftDisp(i) { var G = WHP.game(), P = WHP.plan(); if (!G || !G.disp[i]) return; lift(G.disp[i], mineNow() && P.disp[i] && function () { var f = WHP.plan().disp[i]; if (!f) return; f(); sfx('slide'); var P3 = WHP.plan(), U3 = WHP.ui(); if (P3.primary && U3.mv && (U3.mv.t === 'snap' || (U3.mv.t === 'sponsor' && !U3.mv.cells))) P3.primary.fn(); }, null, 'mkt', !P.disp[i] && mineNow() && WHP.dispWhy(i)); }
  return { cardFace: cardFace, feat: feat, liftDisp: liftDisp, say: say, statusWin: statusWin, on: function () { return ON; }, scnWin: function () { var G = WHP.game(); if (G) scnWin(G); }, logWin: logWin, render: render, shotMs: shotMs, aiDelay: aiDelay, view: function () { return view; },
    setView: function (v) { view = v; manual = true; WHP.render(); }, hint: function () { var G = WHP.game(); return G ? hintEl(G, WHP.plan()) : null; }, suggest: function () { var G = WHP.game(); return G ? suggest(G, WHP.plan()) : null; }, starter: function () { var G = WHP.game(); return G ? starter(G) : null; },
    step: function () { var G = WHP.game(); return G ? stepOf(G) : ''; }, caption: function () { return R.line ? R.line.textContent : ''; }, rings: function () { return rings; }, changed: function () { return lastChanged; }, replay: replay };
})();
