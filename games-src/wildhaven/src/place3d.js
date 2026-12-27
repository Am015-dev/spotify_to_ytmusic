/* Wildhaven in 3D, part 3: placing a building (the normal look). The piece itself lies on the map: slide it with the finger or the mouse, it settles where it
   fits and turns by itself if only another side fits; "Turn it" swings it round the space you touched; green outline = yes, red outline and
   one reason = no. Every place it offers is one of the engine's own legal moves; Build here is the table's own button, laid beside the piece. */
(function (W3) { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
  var cx = null, moves = [], shape = null, type = '', grab = null, hover = null, swallow = 0, noT = 0, face = 0, stay = null, D = window.WH_DATA;
  var DIR = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], id3 = function (cs) { return cs.slice().sort().join('|'); };
  function axial(k) { var a = k.split(',').map(Number); return [a[1], a[0] - ((a[1] + (a[1] & 1)) >> 1)]; }
  function offset3(q, r) { return (r + ((q + (q & 1)) >> 1)) + ',' + q; }
  // the piece with side f, its middle space on k: names of spaces, some may lie off the map
  function lies(k, f) { var o = axial(k), mid = shape.mid; return shape.map(function (s) { var q = s[0] - mid[0], r = s[1] - mid[1]; for (var i = 0; i < f; i++) { var t = q; q = -r; r = t + r; } return offset3(o[0] + q, o[1] + r); }); }
  function middle(s) { var x = 0, y = 0; s.forEach(function (p) { x += p[0] / s.length; y += (p[1] + p[0] / 2) / s.length; }); return s.slice().sort(function (a, b) { return Math.hypot(a[0] - x, a[1] + a[0] / 2 - y) - Math.hypot(b[0] - x, b[1] + b[0] / 2 - y); })[0]; }
  function plan3() {   // which piece is in hand, and every legal place for it
    moves = []; shape = null; var G = WHP.game(), U = WHP.ui(), t = G && G.pend[G.pend.length - 1]; if (!t || WHP.state().ai || !cx || cx.seat !== WHP.seat() || t.seat !== cx.seat || (window.WHL && WHL.cur && WHL.cur())) return;
    var kind = function (m) { return m.b + (m.xb ? '+' : ''); }, L = Object.keys(cx.P.hex || {}).length ? WH.legal(G) : [];
    if (/^(build|freeBuild|relocate)$/.test(t.k) && U.bld) moves = L.filter(function (m) { return m.t === 'build' && kind(m) === U.bld; }); else if (/^(sponsors|okapi)$/.test(t.k) && U.card) moves = L.filter(function (m) { return m.t === 'sponsor' && m.c + '|' + m.from === U.card && m.cells; });
    if (!moves.length) return; type = moves[0].t === 'build' ? moves[0].b : moves[0].c; if (!D.shapes[type]) { moves = []; return; } shape = D.shapes[type].slice(); shape.mid = middle(shape); if (shape.length !== moves[0].cells.length) moves = [];
  }
  function sideOf(cells) { for (var f = 0; f < 6; f++) for (var i = 0; i < cells.length; i++) if (id3(lies(cells[i], f)) === id3(cells)) return { f: f, k: cells[i] }; return { f: face, k: cells[0] }; }
  function fits(k) {   // the place for the piece when the finger is on space k: as it lies now, else turned the least, else no
    var want = lies(k, face), w = id3(want), m = moves.filter(function (x) { return id3(x.cells) === w; })[0]; if (m) return { ok: 1, m: m, cells: m.cells, k: k };
    var best = null, bs = -1; moves.forEach(function (x) { if (x.cells.indexOf(k) < 0) return; var n = 0; x.cells.forEach(function (c) { if (want.indexOf(c) >= 0) n++; }); if (id3(lies(k, sideOf(x.cells).f)) === id3(x.cells)) n += .5; if (n > bs) { bs = n; best = x; } });
    return best ? { ok: 1, m: best, cells: best.cells, k: k } : { ok: 0, cells: want, k: k, why: reason(want) };
  }
  function reason(cs) {
    var I = cx.I, G = cx.state, p = G.pl[cx.seat], has = function (re) { return cs.some(function (k) { return I.cells[k] && re.test(I.cells[k].t); }); };
    if (cs.some(function (k) { return cx.owner[k] != null; })) return 'already built here'; if (cs.some(function (k) { return cx.cells.indexOf(k) < 0; })) return 'off the map';
    if (has(/[RTK]/)) return 'rock is in the way'; if (has(/[WO]/)) return 'water is in the way'; if (has(/[HI]/)) return 'nothing is built here'; if (has(/2/) && !p.up.build) return 'locked: upgrade Build first';
    var touch = !p.bld.length || cs.some(function (k) { return I.nb[k].some(function (n) { return cx.owner[n] != null; }); }); if (!touch && type !== 's257') return 'it must touch your zoo'; if (type === 'kiosk') return 'too close to a kiosk'; if (!p.bld.length) return I.m.hub ? 'start on the marked space' : 'start at the edge';
    if (/^s25[47]$/.test(type)) return 'two spaces at the edge, please'; if (/^tank/.test(type)) return 'a tank lies beside water'; var s = WH.CARD[type]; if (s) return s.rock && s.water ? 'it needs rock and water beside it' : s.rock ? 'it needs ' + (s.rock > 1 ? s.rock + ' rocks' : 'rock') + ' beside it' : s.water ? 'it needs ' + (s.water > 1 ? s.water + ' water' : 'water') + ' beside it' : 'it does not fit here'; return 'it does not fit here';
  }
  function spots(cs) { return cs.map(function (k) { var a = k.split(',').map(Number); return { k: k, x: 23 + a[1] * 34.5, z: ((a[1] & 1 ? .5 : 1) + a[0]) * 23 * Math.sqrt(3) }; }); }
  var shown = '';
  function look3(f) {   // the piece at place f (null = nothing in hand on the map), with its yes or no
    var s = f ? f.ok + id3(f.cells) : ''; if (s === shown && s) return; shown = s; [].forEach.call(W3.over.querySelectorAll('.wh3-tag'), function (e) { e.remove(); }); if (!f) { W3.piece(null); W3.redraw(); return; }
    var sp = spots(f.cells); W3.piece(type, f.cells, sp, f.ok); if (!f.ok) { var x = 0, z = 1e9; sp.forEach(function (q) { x += q.x / sp.length; z = Math.min(z, q.z); }); var t = document.createElement('div'); t.className = 'wh3-tag'; t.setAttribute('role', 'status'); t.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>'; t.appendChild(document.createTextNode('No: ' + f.why)); W3.over.appendChild(t);
      var q = W3.pixel(x, z - 24, 12), w = t.offsetWidth / 2 + 4; t.style.left = Math.max(w, Math.min(W3.over.clientWidth - w, q[0])) + 'px'; t.style.top = Math.max(20, q[1]) + 'px'; } W3.redraw();
  }
  function lay3(f) {   // put it down there: the plan of the table takes over (a piece of one space is built at once, as on the flat map)
    var U = WHP.ui(), n = moves.filter(function (m) { return m.cells.indexOf(f.k) >= 0; }); face = sideOf(f.cells).f; U.mv = f.m; U.turn = { n: n.length, i: around(n, f.k).indexOf(f.m) + 1, c: f.k }; WHP.set(U); try { WHSFX.play('select'); } catch (e) { } if (f.cells.length < 2 && WHP.plan().primary) WHP.plan().primary.fn();
  }
  function around(l, k) { var c = spots([k])[0], ang = function (m) { var x = 0, z = 0; spots(m.cells).forEach(function (q) { x += q.x; z += q.z; }); return Math.round(Math.atan2(z / m.cells.length - c.z, x / m.cells.length - c.x) * 100); }; return l.slice().sort(function (a, b) { return ang(a) - ang(b) || (id3(a.cells) < id3(b.cells) ? -1 : 1); }); }
  function swing() { var U = WHP.ui(); if (!U.mv || !U.mv.cells) return; var k = U.turn && U.turn.c || U.mv.cells[0], me = id3(U.mv.cells), l = around(moves.filter(function (m) { return m.cells.indexOf(k) >= 0; }), k), i = l.findIndex(function (m) { return id3(m.cells) === me; }), m = l[(i + 1) % l.length]; lay3({ ok: 1, m: m, cells: m.cells, k: k }); }
  function under(e, lift) { var g = W3.ground(e.clientX, e.clientY - (lift || 0)), best = null, bd = 34; cx.cells.concat().forEach(function (k) { var q = spots([k])[0], d = Math.hypot(q.x - g[0], q.z - g[1]); if (d < bd) { bd = d; best = k; } }); return best; }
  // called after every drawing of the board
  W3.place = function (c) {
    cx = c; shown = ''; hover = null; clearTimeout(noT); plan3(); W3.box.classList.toggle('wh3-puts', !!moves.length); W3.piece(null); if (!moves.length) return; var U = WHP.ui(); if (!U.mv || !U.mv.cells) { stay = null; return; }
    face = sideOf(U.mv.cells).f; look3({ ok: 1, cells: U.mv.cells }); var root = document.getElementById('wht'), a = root.querySelector('.wht-tray .wht-tok.wht-prim'), b = [].filter.call(root.querySelectorAll('.wht-tray .wht-tok.wht-second'), function (e) { return /^Turn it/.test(e.textContent); })[0]; if (!a || U.mv.cells.length < 2) return;
    // the table's own two buttons lie beside the piece, on the nearest free land: never on the piece, a building, its neighbours or a sign
    W3.over.appendChild(a); if (b) W3.over.appendChild(b); var x = 0, z0 = 1e9, z1 = -1e9; spots(U.mv.cells).forEach(function (q) { x += q.x / U.mv.cells.length; z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); });
    var near = {}; U.mv.cells.forEach(function (k) { c.I.nb[k].forEach(function (n) { near[n] = 1; }); });
    var H = W3.over.clientHeight, W = W3.over.clientWidth, wa = a.offsetWidth, wb = b ? b.offsetWidth + 6 : 0, ww = wa + wb, hh = 46, u = W3.pixel(1, 0)[0] - W3.pixel(0, 0)[0], mid = W3.pixel(x, (z0 + z1) / 2, 3), best = null, bs = 1e9;
    var land = spots(c.cells).map(function (q) { var p = W3.pixel(q.x, q.z, 3), t = c.I.cells[q.k].t; return { x: p[0], y: p[1], w: U.mv.cells.indexOf(q.k) >= 0 ? 90 : c.owner[q.k] != null ? (near[q.k] ? 70 : 34) : near[q.k] ? 26 : /\d/.test(t) || c.I.cells[q.k].bonus ? 22 : 1 }; });
    var cost = function (X, Y) { var s = 0; land.forEach(function (l) { var ox = Math.min(X + ww, l.x + 20 * u) - Math.max(X, l.x - 20 * u), oy = Math.min(Y + hh, l.y + 16 * u) - Math.max(Y, l.y - 18 * u); if (ox > 0 && oy > 0) s += l.w * ox * oy / (1360 * u * u); }); return s + Math.hypot(X + ww / 2 - mid[0], Y + hh / 2 - mid[1]) / 14; };
    for (var Y = 2; Y <= H - hh - 2; Y += 8) for (var X = 3; X <= W - ww - 3; X += 8) { var v = cost(X, Y); if (v < bs) { bs = v; best = [X, Y]; } }
    if (!best) best = [3, 2]; if (stay && stay[2] === W && cost(stay[0], stay[1]) < bs + 9) best = stay; stay = [best[0], best[1], W];   // Turn it, tapped again and again, stays under the finger while that is free
    a.style.left = best[0] + 'px'; a.style.top = best[1] + 'px'; if (b) { b.style.left = best[0] + wa + 6 + 'px'; b.style.top = best[1] + 'px'; }
  };
  var mine = function (e) { return moves.length && W3.box && e.target.closest && W3.box.contains(e.target) && !e.target.closest('[data-tok],.whm-edge'); };
  addEventListener('pointerdown', function (e) { if (!mine(e) || e.button) return; clearTimeout(noT); grab = { x: e.clientX, y: e.clientY, id: e.pointerId, on: 0, f: null }; }, true);
  addEventListener('pointermove', function (e) {
    if (grab && e.pointerId === grab.id) { if (!grab.on && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 9) return; if (!grab.on) { grab.on = W3.busy = 1; [].forEach.call(W3.over.children, function (c) { c.style.visibility = 'hidden'; }); } var k = under(e, e.pointerType === 'touch' ? 38 : 0); if (k) look3(grab.f = fits(k)); return; }
    if (e.pointerType !== 'mouse' || grab || !moves.length) return; var U = WHP.ui(); if (U.mv && U.mv.cells) return; var h = mine(e) ? under(e) : null; if (h === hover) return; hover = h; look3(h ? fits(h) : null);   // a mouse carries the piece along before the first click
  }, true);
  function back3() { var U = WHP.ui(); [].forEach.call(W3.over.children, function (c) { c.style.visibility = ''; }); shown = ''; look3(U.mv && U.mv.cells ? { ok: 1, cells: U.mv.cells } : null); }
  addEventListener('pointerup', function (e) { if (!grab || e.pointerId !== grab.id) return; var g = grab; grab = null; W3.busy = 0; if (!g.on) return; swallow = performance.now(); if (g.f && g.f.ok) lay3(g.f); else if (g.f) { [].forEach.call(W3.over.children, function (c) { c.style.visibility = ''; }); noT = setTimeout(back3, 1500); } }, true);
  addEventListener('pointercancel', function () { if (!grab) return; grab = null; W3.busy = 0; back3(); }, true);
  addEventListener('click', function (e) {
    if (swallow && performance.now() - swallow < 400 && W3.box && W3.box.contains(e.target)) { swallow = 0; e.stopPropagation(); e.preventDefault(); return; }
    var b = moves.length && e.target.closest && e.target.closest('.wh3-over .wht-second'); if (b) { e.stopPropagation(); e.preventDefault(); swing(); return; }
    if (!mine(e)) return; var k = under(e); if (!k) return; var U = WHP.ui(); e.stopPropagation(); e.preventDefault(); if (U.mv && U.mv.cells && U.mv.cells.indexOf(k) >= 0 && shape.length > 1) { swing(); return; }
    var f = fits(k); if (f.ok) lay3(f); else { shown = ''; look3(f); try { WHSFX.play('error'); } catch (x) { } clearTimeout(noT); noT = setTimeout(back3, 1700); }
  }, true);
  if (window.WHP && WHP.game()) WHP.render();
})(WH3);
