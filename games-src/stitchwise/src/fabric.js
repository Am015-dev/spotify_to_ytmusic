// fabric.js: the whole game made of cloth (?look=fabric). FAB is null in the old look; art.js and ui1 to ui4 call FAB.<part> where they draw. Never the rules. Materials: cloth.js, styles: fabric.css.
var FAB = CLOTH.on ? (function () {
  'use strict';
  var K = CLOTH, F = {}, C = K.C, D = K.DPR, RT = document.documentElement, SEAT = [C.teal, '#a8452f'];
  K.cssVars(); [['cream', '#fbf3e0', '#a0764c'], ['saffron', '#e9b24a', '#8a5a1e']].forEach(function (a) { RT.style.setProperty('--cl-disc-' + a[0], 'url(' + K.url('disc:' + a[0], 44) + ')'); });
  [['coin', 'button', 24], ['tme', 'spool', 30], ['topp', 'pincushion', 30]].forEach(function (a) { RT.style.setProperty('--cl-' + a[0], 'url(' + K.url(a[1], a[2]) + ')'); });
  // ---------- art slots: the drawn things take the places of the pictures
  var SLOT = { 'icon-button': ['button', 32], 'icon-leather': ['leather', 40], 'icon-hourglass': ['hourglass', 32], 'icon-bonus': ['badge', 40], 'bonus-tile': ['badge', 64], 'token-me': ['spool', 48], 'token-opp': ['pincushion', 48], 'result-win': ['result:win', 600, 150], 'result-lose': ['result:lose', 600, 150] };
  Object.keys(K.DOLL).forEach(function (n) { SLOT['portrait-' + n] = ['doll:' + n, 150]; });
  F.artHas = function (s) { return !!SLOT[s] || s === 'quilt-frame'; };
  F.artUrl = function (s) { return SLOT[s] ? K.url.apply(K, SLOT[s]) : null; };
  F.artBg = function (el, s) {
    if (!el) return false; if (/^bg-/.test(s)) { scene(el, s); return true; } if (s === 'quilt-frame') { el.style.backgroundImage = 'url(' + frame(el.classList.contains('theirs') ? 1 : 0, UI.cs) + ')'; return true; }
    var u = F.artUrl(s); if (!u) return false; el.style.backgroundImage = 'url(' + u + ')'; el.style.backgroundSize = 'contain'; el.style.backgroundRepeat = 'no-repeat'; el.style.backgroundPosition = 'center'; return true;
  };
  F.pcol = function (pid) { return K.cloth(pid).c; };
  F.PAL = [C.madder, C.saffron, C.teal, C.denim, C.brick, C.moss, C.plum, C.coral, C.sky, C.rose, C.sea];
  // ---------- the quilt: padded squares, binding in the colour of the player
  function quad(u) { // one padded square; the grid is sewn, half a seam on every side
    var c = K.cv(u, u), g = c.getContext('2d'), G; K.lay(g, u, u, { c: '#f2e6cb', m: 'cotton', u: u }); G = g.createRadialGradient(u * .4, u * .36, u * .05, u * .5, u * .5, u * .74); G.addColorStop(0, 'rgba(255,253,244,.75)'); G.addColorStop(.55, 'rgba(255,253,244,.12)'); G.addColorStop(1, 'rgba(112,72,38,.27)'); g.fillStyle = G; g.fillRect(0, 0, u, u); g.scale(u, u);
    for (var i = 0; i < 4; i++) { var a = .055 + i * .25, b = a + .14; [0, 1].forEach(function (e) { K.stitch(g, a, e, b, e, '#b08a5c', .022); K.stitch(g, e, a, e, b, '#b08a5c', .022); }); } return c;
  }
  RT.style.setProperty('--cl-quad', 'url(' + K.toUrl(quad(Math.round(84 * D))) + ')');
  var frames = {};
  function binding(g, W, b, col) { // four strips, mitred
    for (var i = 0; i < 4; i++) { g.save(); g.translate(W / 2, W / 2); g.rotate(i * Math.PI / 2); g.translate(-W / 2, -W / 2); K.piece(g, 'M0 3Q0 0 3 0H' + (W - 3) + 'Q' + W + ' 0 ' + W + ' 3L' + (W - b) + ' ' + b + 'H' + b + 'Z', { c: col, m: 'cotton', p: 'pin', c2: K.mix(col, '#ffffff', .3), pa: .5, h: 1, e: 1.6, u: b * 5 * D }); K.thread(g, 'M' + (b + 2) + ' ' + b * .72 + 'H' + (W - b - 2), '#fbeed2', 1.5, 6, 4.4); g.restore(); }
  }
  function frame(seat, cs) { var b = UI.wide ? 15 : 9, W = 9 * cs + 2 * b, k = seat + ':' + W; if (!frames[k]) { var c = K.cv(W * D, W * D), g = c.getContext('2d'); g.scale(D, D); binding(g, W, b, SEAT[seat]); frames[k] = K.toUrl(c); } return frames[k]; }
  function turnOf(pid, cells) { var k = JSON.stringify(swNorm(cells)), c = PATCHES[pid].cells; for (var t = 0; t < 4; t++) { if (JSON.stringify(swNorm(c)) === k) return t; c = c.map(function (q) { return [-q[1], q[0]]; }); } c = PATCHES[pid].cells.map(function (q) { return [-q[0], q[1]]; }); for (t = 0; t < 4; t++) { if (JSON.stringify(swNorm(c)) === k) return t; c = c.map(function (q) { return [-q[1], q[0]]; }); } return 0; }
  function put(cv, x, y, cs, w, h, cls) { cv.className = 'clp' + (cls ? ' ' + cls : ''); cv.style.cssText = 'left:' + (x - K.PAD) * cs + 'px;top:' + (y - K.PAD) * cs + 'px;width:' + (w + 2 * K.PAD) * cs + 'px;height:' + (h + 2 * K.PAD) * cs + 'px'; return cv; }
  var ONE = { 100: { c: C.leather, m: 'leather', th: '#f3dcb4' }, 99: { c: '#a39482', m: 'canvas', th: '#efe0c0' } }, OLD = ['#d3c4a2', '#b7c3a4', '#dcbda8', '#afc2ca', '#cdb9c4', '#d9c78f', '#c2ad92', '#a9bfb3'], OLDM = ['linen', 'felt', 'cotton', 'corduroy'];
  function single(v, i, u) { // leather, a worn square, a square that was sewn on before the game
    var c = v === 101 ? K.patch([[0, 0]], u, -200 - (i * 7) % 8 - 8 * (i % 4), 0, true, { c: OLD[(i * 7) % 8], m: OLDM[i % 4], th: '#fbf3e0' }) : K.patch([[0, 0]], u, -v, 0, true, ONE[v]), g = c.getContext('2d'), p = K.PAD * u; g.setTransform(u, 0, 0, u, p, p); if (v === 100) K.cross(g, .5, .5, .17, '#f3dcb4', .05); if (v === 99) { K.piece(g, 'M.3 .26L.44 .34L.56 .24L.74 .33L.68 .5L.78 .68L.6 .74L.46 .68L.3 .78L.33 .56L.22 .42Z', { c: '#6f6153', m: 'canvas', h: 0, e: .03, u: u }); K.cord(g, 'M.36 .3L.62 .72M.7 .36L.34 .62', '#efe0c0', .016); } return c;
  }
  function boardPatches(board) { var o = {}; board.forEach(function (p, i) { if (p >= 0 && p < 99) (o[p] = o[p] || []).push([i % 9, i / 9 | 0]); }); return Object.keys(o).map(function (p) { var c = o[p], x = 9, y = 9, w = 0, h = 0; c.forEach(function (q) { x = Math.min(x, q[0]); y = Math.min(y, q[1]); w = Math.max(w, q[0] + 1); h = Math.max(h, q[1] + 1); }); return { p: +p, x: x, y: y, w: w - x, h: h - y, c: swNorm(c), at: c }; }); }
  F.quilt = function (q, seat) {
    var cs = UI.cs || 36, u = cs * D, L = h('div.cll', { 'aria-hidden': 'true' }), B = G.board[seat], run = [];
    B.forEach(function (v, i) { if (v >= 99) { L.appendChild(put(single(v, i, u), i % 9, i / 9 | 0, cs, 1, 1, UI.newCells[seat + ':' + i] ? 'cin' : '')); if (v === 100 && UI.newCells[seat + ':' + i]) run.push([[i % 9, i / 9 | 0]]); } });
    boardPatches(B).forEach(function (o) { var nw = o.at.every(function (c) { return UI.newCells[seat + ':' + (c[1] * 9 + c[0])]; }); L.appendChild(put(K.patch(o.c, u, o.p, turnOf(o.p, o.c)), o.x, o.y, cs, o.w, o.h, nw ? 'cin' : '')); if (nw) run.push(o.at); });
    q.insertBefore(L, q.firstChild); var now = Date.now(); if (run.length && amt(1)) run.forEach(function (c) { var k = seat + JSON.stringify(c); if (!runs.some(function (r) { return r.k === k; })) runs.push({ k: k, seat: seat, c: c, t: now }); }); runs = runs.filter(function (r) { return now - r.t < 520; }); runs.forEach(function (r) { if (r.seat === seat) q.appendChild(sewRun(r.c, cs, now - r.t)); });
  };
  var runs = [];   // a redraw in the middle goes on where the thread was
  function sewRun(cells, cs, ago) { // a thread runs once round the new patch, 0.5 s, nobody waits for it
    var d = K.ring(K.loops(cells)[0], .08, .06).replace(/A([\d.]+) ([\d.]+) 0 0 (\d) /g, function (m, a, b, s) { return 'A' + a * cs + ' ' + b * cs + ' 0 0 ' + s + ' '; }).replace(/([ML]|A[\d.]+ [\d.]+ 0 0 \d )([-\d.]+) ([-\d.]+)/g, function (m, a, x, y) { return a + (x * cs).toFixed(1) + ' ' + (y * cs).toFixed(1); });
    var e = h('div.clrun', { 'aria-hidden': 'true', style: '--ago:' + -ago + 'ms', html: '<svg width="' + 9 * cs + '" height="' + 9 * cs + '"><path d="' + d + '" pathLength="1"/></svg><i style="offset-path:path(\'' + d + '\');background-image:url(' + K.url('needle:fdf6e4', 14, 44) + ')"></i>' }); setTimeout(function () { e.remove(); }, 560 - ago); return e;
  }
  F.thumb = function (seat) { var c = h('canvas.thumb'); c.width = c.height = 90; var x = c.getContext('2d'); x.fillStyle = '#f2e6cb'; x.fillRect(0, 0, 90, 90); G.board[seat].forEach(function (p, i) { if (p === -1) return; x.fillStyle = p === 99 ? '#8d7f70' : p === 100 ? C.leather : p === 101 ? OLD[(i * 7) % 8] : pcol(p); x.fillRect(i % 9 * 10 + .5, (i / 9 | 0) * 10 + .5, 9, 9); }); return c; };
  F.cell = function (cs, lap) { return UI.wide && cs > 30 ? cs - (lap ? 3 : 2) : cs; };   // the banner and the binding need a little more room
  // ---------- a patch in a card, a window, a list
  function patchPic(pid, cs, cells) { var b = bbox(cells || PATCHES[pid].cells), s = h('div.clshape', { style: 'width:' + b[0] * cs + 'px;height:' + b[1] * cs + 'px' }); s.appendChild(put(K.patch(cells || PATCHES[pid].cells, cs * D, pid, 0), 0, 0, cs, b[0], b[1])); return s; }
  F.shape = function (s, pid, oc, cells) { s.appendChild(patchPic(pid, oc, cells)); };
  F.ghost = function (g) { var p = curPatch(), c = curCells(); if (F.wk !== p.id + ':' + UI.cs) { F.wk = p.id + ':' + UI.cs; F.warm(p.id); } var b = bbox(c); g.insertBefore(put(K.patch(c, UI.cs * D, p.id, turnOf(p.id, c)), 0, 0, UI.cs, b[0], b[1]), g.firstChild); };
  F.warm = function (pid) { // the other ways round of the picked patch are cut in the pauses, so a turn is there at once
    clearTimeout(F.wt); var o = PATCHES[pid].or, i = 0, u = UI.cs * D; (function next() { F.wt = setTimeout(function () { if (UI.sel < 0 || i >= o.length) return; if (!DR.on && !(CD && CD.on)) { K.patch(o[i], u, pid, turnOf(pid, o[i])); i++; } next(); }, 60); })();
  };
  // ---------- the shop: three cloths on their labels, the needle before them, the others folded behind
  F.offers = function () {
    var off = swOffer(G), lap = isLap(), ph = RT.classList.contains('ph');
    $$('#offers > .offer').forEach(function (e, k) { var pid = off[k], s = $('.shape', e); if (pid == null || !s) return; var b = bbox(PATCHES[pid].cells), W = lap ? (off.length > 3 ? 82 : 132) : ph ? (off.length > 3 ? 66 : 86) : 100, H = lap ? 132 : ph ? 52 : innerHeight < 520 ? 40 : 70; s.innerHTML = ''; s.style.cssText = 'height:' + H + 'px'; s.appendChild(patchPic(pid, Math.min(lap ? 46 : 26, Math.floor(W / b[0]), Math.floor(H / b[1])))); });
  };
  F.marker = function (n) { if (n) { n.title = 'The needle: only the ' + swOffer(G).length + ' patches after it are for sale'; n.setAttribute('aria-label', n.title); n.innerHTML = ''; n.style.backgroundImage = 'url(' + K.url('needle', 26, 96) + ')'; }
  };
  F.opp = function (e, seat, cs) { var n = $('span', e), q = $('.oppq', e); q.style.backgroundImage = ''; q.style.setProperty('--frame', 'url(' + frame(seat, cs) + ')'); q.style.setProperty('--fb', -(UI.wide ? 15 : 9) + 'px'); if (UI.wide && UI.mode !== 'hot' && innerHeight > 620 && seat === 1) { n.insertBefore(face(1, 92), n.firstChild); e.classList.add('hasface'); } return e; };
  function dollOf(seat) { if (seat === 0) return 'you'; var o = UI.camp && UI.camp.opponent || {}, n = (o.portrait || '').replace(/^portrait-|\.webp$/g, '') || o.cast || nameOf(1).toLowerCase(); return K.DOLL[n] ? n : K.DOLL[nameOf(1).toLowerCase().split(' ').pop()] ? nameOf(1).toLowerCase().split(' ').pop() : 'marden'; }
  function face(seat, s) { return h('img.clface', { src: K.url('doll:' + dollOf(seat), s), width: s, height: s, alt: '' }); }
  // the whole circle of patches in the window: a round sewing table, clockwise from the needle
  F.circle = function () {
    $$('#patchd .sub').forEach(function (e) { e.textContent = e.textContent.replace('as the spool moves', 'as the needle moves on'); }); if (!G || G.over || !G.ring || G.ring.length < 4) return; var ns = swOffer(G).length, w = $('#patchd .gx-drawer-body > div'), n = G.ring.length, W = Math.min(1080, ($('#patchd').clientWidth || innerWidth) - 76), wide = W > 600, H = wide ? Math.round(W * .56) : Math.round(W * 1.42), box = h('div.clring', { style: 'width:' + W + 'px;height:' + H + 'px' }), rx = W / 2 - (wide ? 52 : 26), ry = H / 2 - (wide ? 46 : 26), i;
    var at = function (a) { return [W / 2 + Math.cos(a) * rx, H / 2 + Math.sin(a) * ry]; }, P = [], len = [0], N = 720; for (i = 0; i <= N; i++) { P.push(at(-Math.PI / 2 + i / N * Math.PI * 2)); if (i) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); } var L = len[N], pos = function (t) { t = (t % L + L) % L; for (var j = 0; j < N; j++) if (len[j + 1] >= t) return P[j]; return P[0]; };
    var big = ns > 3 ? (wide ? 104 : 74) : wide ? 118 : 92, gap = wide ? 44 : 30, rest = (L - ns * big - gap) / Math.max(1, n - ns), t0 = -ns / 2 * big, inn = wide ? 100 : 62; box.appendChild(h('div.cltable', { style: 'left:' + inn + 'px;top:' + inn + 'px;right:' + inn + 'px;bottom:' + inn + 'px' }));
    for (i = 0; i < n; i++) { var p = PATCHES[G.ring[(G.start + i) % n]], s = i < ns, q = pos(s ? t0 + big * (i + .5) : t0 + ns * big + rest * (i - ns + .5)), bb = bbox(p.cells), m = s ? (wide ? 92 : 64) : Math.min(wide ? 74 : 40, rest * 1.25), cs = Math.min(wide ? 24 : 15, Math.floor(m / Math.max(bb[0], bb[1]))), b = h('button' + (s ? '.sale' : ''), { type: 'button', 'data-pid': p.id, 'aria-label': p.name + ': price ' + p.cost + ', time ' + p.time + ', income ' + p.inc, title: p.name, style: 'left:' + q[0] + 'px;top:' + (q[1] + (s ? (wide ? 22 : 24) : 0)) + 'px' + (s ? ';width:' + (big - 10) + 'px' : '') }, patchPic(p.id, cs)); if (s) b.appendChild(h('span.clfacts', { html: '<span>' + btnIc() + p.cost + '</span><span>' + timeIc() + p.time + '</span>' })); b.onclick = function () { showPatch(+this.dataset.pid); }; box.appendChild(b); }
    q = pos(t0 - gap * .4); box.appendChild(h('div.clneedle', { style: 'left:' + (q[0] - (wide ? 20 : 24)) + 'px;top:' + (q[1] - (wide ? 6 : 16)) + 'px;width:26px;height:' + (wide ? 96 : 78) + 'px;background-image:url(' + K.url('needle', 26, 96) + ')' }));
    box.appendChild(h('div.clmid', { style: 'width:' + (wide ? 420 : W - 2 * inn - 34) + 'px' }, h('b', 'The sewing table'), 'The ' + ns + ' cloths right after the needle are for sale. Buy one and the needle moves to its place, clockwise.')); w.insertBefore(box, w.firstChild);
  };
  // ---------- time track: a measuring tape
  var tapes = {};
  F.track = function (t) { t.style.backgroundImage = 'none'; if (UI.wide) $$('.tc', t).forEach(function (c) { if (!c.classList.contains('bspot') && !c.classList.contains('lspot') && !c.firstChild) c.appendChild(h('span.sn', c.dataset.i)); }); };
  F.tape = function () { try { tape(); } catch (e) { console.error(e); } };
  function tape() {
    var t = $('#track'), a = t && $$('.tc', t); if (!a || !a.length || !t.offsetWidth) return; var w = t.clientWidth, ht = t.clientHeight, b = a.map(function (c) { return [c.offsetLeft, c.offsetTop, c.offsetWidth, c.offsetHeight]; }), one = b[0][1] === b[a.length - 1][1], i0 = +a[0].dataset.i, i1 = +a[a.length - 1].dataset.i, k = [w, ht, i0, i1].concat(b[0], b[b.length - 1]).join(), c = tapes[k], old = $('.cltape', t); if (old) old.remove();
    if (!c) {
      tapes = {}; c = tapes[k] = K.cv(w * D, ht * D); c.className = 'cltape'; var g = c.getContext('2d'); g.scale(D, D); var th = b[0][3], mid = function (q) { return [q[0] + q[2] / 2, q[1] + q[3] / 2]; }, d = '', y = -1;
      if (one) d = 'M' + (i0 ? -20 : b[0][0] + 1) + ' ' + b[0][1] + 'H' + (i1 < SW.TRACK ? w + 20 : b[b.length - 1][0] + b[0][2]) + 'V' + (b[0][1] + th) + 'H' + (i0 ? -20 : b[0][0] + 1) + 'Z'; 
      if (one) K.piece(g, d, { c: '#f3dc9c', m: 'canvas', h: 2.6, e: 1.6, u: 60 * D });
      else { // folded from row to row: the turn first, the straight pieces over it
        var rows = {}; b.forEach(function (q) { (rows[q[1]] = rows[q[1]] || []).push(q); }); var R = Object.keys(rows).map(Number).sort(function (p, q) { return p - q; });
        R.forEach(function (ry, i) { if (i === R.length - 1) return; var right = i % 2 === 0, q = rows[ry], ex = right ? Math.max.apply(null, q.map(function (z) { return z[0] + z[2]; })) : Math.min.apply(null, q.map(function (z) { return z[0]; })), cw = q[0][2], x0 = right ? ex - cw : ex; K.piece(g, 'M' + x0 + ' ' + (ry + th * .5) + 'H' + (x0 + cw) + 'V' + (R[i + 1] + th * .5) + 'H' + x0 + 'Z', { c: '#dcbf78', m: 'canvas', h: 1.4, e: 2, u: 60 * D }); });
        R.forEach(function (ry) { var q = rows[ry], x0 = Math.min.apply(null, q.map(function (z) { return z[0]; })), x1 = Math.max.apply(null, q.map(function (z) { return z[0] + z[2]; })); K.piece(g, 'M' + x0 + ' ' + ry + 'H' + x1 + 'V' + (ry + th) + 'H' + x0 + 'Z', { c: '#f3dc9c', m: 'canvas', h: 2.6, e: 1.6, u: 60 * D }); });
      }
      g.strokeStyle = 'rgba(70,40,24,.72)'; b.forEach(function (q, i) { for (var j = 0; j < 5; j++) { var x = q[0] + q[2] * j / 5; if (x < 2) continue; g.lineWidth = j ? .9 : 1.5; g.beginPath(); g.moveTo(x, q[1] + 1.5); g.lineTo(x, q[1] + (j ? 5 : 9)); g.stroke(); if (!j) { g.beginPath(); g.moveTo(x, q[1] + q[3] - 1.5); g.lineTo(x, q[1] + q[3] - 5); g.stroke(); } } });
      var cap = function (q) { K.piece(g, 'M' + (q[0] + 1) + ' ' + (q[1] - 1.5) + 'H' + (q[0] + q[2] - 1) + 'V' + (q[1] + q[3] + 1.5) + 'H' + (q[0] + 1) + 'Z', { c: '#e8c98e', m: 'linen', h: 1.6, s: C.berry, i: 4, sw: 1.4 }); }; if (i0 === 0) cap(b[0]); if (i1 === SW.TRACK) cap(b[b.length - 1]);
    }
    t.insertBefore(c, t.firstChild); t.classList.toggle('same', G.pos[0] === G.pos[1]);
  }
  // ---------- places: the linen table, the title, windows
  var pics = {}, demo = null;
  function filled() { if (demo) return demo; demo = [[21, 14, 32, 10, 24, 16, 7, 3, 25, 12, 29, 5, 19, 2, 13, 0, 6, 1, 4, 26, 8], [30, 28, 19, 9, 32, 20, 27, 31, 11, 23, 18, 5, 2, 7, 0, 1, 13, 4, 3, 22]].map(function (l) { var b = []; for (var i = 0; i < 81; i++) b.push(-1); l.forEach(function (p) { if (swPlacements(b, PATCHES[p]).length) { var m = aiBestPlace(b, PATCHES[p]); PATCHES[p].or[m[0]].forEach(function (c) { b[(m[2] + c[1]) * 9 + m[1] + c[0]] = p; }); } }); return b; }); return demo; }
  function quiltPic(g, x, y, cs, rot, k, seat) { var u = Math.round(cs * D), b = cs * .24, W = 9 * cs + 2 * b; g.save(); g.translate(x, y); g.rotate(rot); g.save(); g.shadowColor = 'rgba(58,36,24,.42)'; g.shadowBlur = 26 * D; g.shadowOffsetX = 6 * D; g.shadowOffsetY = 12 * D; g.fillStyle = '#e8dabb'; g.fillRect(0, 0, W, W); g.restore(); var q = quad(u); for (var i = 0; i < 81; i++) g.drawImage(q, b + i % 9 * cs, b + (i / 9 | 0) * cs, cs + .5, cs + .5); boardPatches(filled()[k]).forEach(function (o) { var c = K.patch(o.c, u, o.p, turnOf(o.p, o.c)); g.drawImage(c, b + (o.x - K.PAD) * cs, b + (o.y - K.PAD) * cs, (o.w + 2 * K.PAD) * cs, (o.h + 2 * K.PAD) * cs); }); binding(g, W, b, seat); g.restore(); }
  function thing(g, n, x, y, w, rot, hh) { var z = D * Math.max(1, w / w), c = K.art(n, w, hh || w); g.save(); g.translate(x, y); g.rotate(rot || 0); g.drawImage(c, -w / 2, -(hh || w) / 2, w, hh || w); g.restore(); return z; }
  function ground(g, w, h, col) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); K.lay(g, w, h, { c: col, m: 'linen', u: 46 * D }); g.restore(); }
  function scene(el, s) {
    var w = el.id === 'board' ? el.clientWidth : innerWidth, ht = el.id === 'board' ? el.clientHeight : innerHeight, k = s + w + 'x' + ht, st = el.style; st.backgroundSize = '100% 100%'; st.backgroundRepeat = 'no-repeat'; if (pics[k]) { if (pics[k] !== 1) st.backgroundImage = 'url(' + pics[k] + ')'; else st.backgroundImage = 'none'; return; } pics[k] = 1; st.backgroundImage = 'none'; el.dataset.scene = k;
    setTimeout(function () { paintScene(s, w, ht, function (u) { pics[k] = u; $$('[data-scene]').forEach(function (e) { if (e.dataset.scene === k) e.style.backgroundImage = 'url(' + u + ')'; }); }); }, 30);
  }
  function paintScene(s, w, ht, done) { // in the pause after the screen stands; a phone gets it at twofold sharpness
    var c = K.cv(w * Math.min(D, 2), ht * Math.min(D, 2)), g = c.getContext('2d'), z = c.width / w, land = w > ht; g.scale(z, z); ground(g, c.width, c.height, s === 'bg-table' ? '#b3c3b1' : '#b9c8ba'); var B = function (x, y, r, col, n) { K.button(g, x, y, r, col, n || 4); };
    if (s === 'bg-table') { // a quiet cloth; a few sewing things at the rim of a large table
      if (w >= 1600 && land) { thing(g, 'bloom:e08d70', w - 88, 74, 104, .5); thing(g, 'bloom:d6707f', w - 176, 58, 72, -.35); thing(g, 'scissors', w - 130, ht - 62, 116, -.8); B(w - 240, ht - 34, 13, '#93b9d1', 2); B(w - 270, ht - 60, 10, '#d6707f'); thing(g, 'thimble', w * .7, ht - 58, 62, .2); }
    } else { // finished quilts lie on the table, the label in the middle stays free
      var cs = land ? ht / 10.5 : w / 7.2, S = cs * 9.5;
      if (land) { quiltPic(g, w * .02 - S * .2, ht * .12, cs, -.1, 0, SEAT[0]); quiltPic(g, w * .98 - S * .78, ht * .02, cs, .1, 1, SEAT[1]); thing(g, 'scissors', w * .345, ht * .84, ht * .17, .5); thing(g, 'pincushion', w * .66, ht * .87, ht * .13, .1); thing(g, 'spool:b9473c', w * .345, ht * .12, ht * .11, -.25); thing(g, 'spool:e5a83e', w * .39, ht * .09, ht * .09, .4); B(w * .63, ht * .1, ht * .02, '#93b9d1', 2); B(w * .655, ht * .14, ht * .016, '#d6707f'); }
      else { quiltPic(g, -cs * 1.2, -cs * 5.6, cs, -.07, 0, SEAT[0]); quiltPic(g, -cs * .9, ht - cs * 3.1, cs, .06, 1, SEAT[1]); }
    }
    c.toBlob(function (b) { done(URL.createObjectURL(b)); });
  }
  var lg = document.querySelector('.gx-bar h1 .ic'); if (lg) lg.innerHTML = '<img src="' + K.url('spool:b9473c', 30) + '" alt="" width="30" height="30">';
  // ---------- the title in felt letters
  F.title = function () { var c = $('#start .card h1'), l = $('#start .qlogo'); if (l) l.remove(); if (c) { var w = Math.min(400, innerWidth - 90), hh = w * .235, cv = K.cv(w * D, hh * D), g = cv.getContext('2d'); g.scale(D, D); K.word(g, 'Stitchwise', w * .012, 0, w * .206, [C.madder, C.saffron, C.teal, C.denim, C.plum]); cv.style.cssText = 'width:' + w + 'px;height:' + hh + 'px'; cv.setAttribute('aria-hidden', 'true'); c.setAttribute('aria-label', 'Stitchwise'); c.textContent = ''; c.appendChild(cv); } };
  return F;
})() : null;
