/* Clockwork Cadets: the yard on the page. Holds one look (CCFlat, or CCYard when 3D is ready), zoom and pan, the lit spaces, tags and chalk. window.CCBoard */
window.CCBoard = (function () { 'use strict';
  var E = CC_ENGINE, host, svg, tags, look = null, view = null, home = null, W = 0, H = 0, G = null, list = [], chalk = [], pts = {}, moved = 0, pinch = 0, B = { onmark: null, ontap: null, busy: false };
  function start(el, g) { host = el; host.innerHTML = '<div class="look"></div><div class="tags"></div><svg class="marks" aria-label="Yard" data-gx-skip></svg><button type="button" class="whole" hidden>Whole yard</button>'; svg = host.querySelector('.marks'); tags = host.querySelector('.tags'); G = g; mount(window.GXL3 && GXL3.state === 'ready' && window.CCYard && !B.flat ? CCYard : CCFlat);
    svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', drag); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('wheel', wheel, { passive: false }); host.querySelector('.whole').onclick = whole; }
  function mount(F) { var old = look, v = view; try { look = F(); look.mount(host.querySelector('.look'), G); } catch (e) { if (F === CCFlat) throw e; look = CCFlat(); host.querySelector('.look').innerHTML = ''; look.mount(host.querySelector('.look'), G); old = null; } if (old) old.dispose(); look.onlost = function () { B.flat = true; mount(CCFlat); }; view = null; if (W) size(W, H); }
  function use(three) { B.flat = !three; if (host && three && window.CCYard && look.name !== '3d') mount(CCYard); if (host && !three && look.name !== 'flat') mount(CCFlat); }
  function size(w, h) { if (!w || !h) return; W = w; H = h; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); home = look.fit(W, H); setView(Object.assign({}, home)); }
  function setView(v) { view = v; var z = v.k > home.k * 1.02; host.querySelector('.whole').hidden = !z; look.setView(v, W, H); paint(); }
  function whole() { setView(Object.assign({}, home)); }
  function reset(g) { G = g; look.show(g, { ms: 0 }); size(W, H); }
  function show(g, o) { G = g; paintTags(); return look.show(g, o); }

  /* lit spaces: {i, r, c, t (text on it), kind: 'space' | 'hit' | 'go' | 'way' (an arrow round r,c towards d) | 'tile', d} */
  function marks(L) { list = L || []; paint(); }
  function cross(L) { chalk = L || []; paint(); }
  var cen = function (r, c) { var p = look.space(r, c), x = 0, y = 0; p.forEach(function (q) { x += q[0] / 4; y += q[1] / 4; }); return [x, y]; };
  function paint() {
    if (!view) return; var s = '', small = Math.min(1, view.k / 34), big = Math.max(1, Math.min(1.6, view.k / 62));
    list.forEach(function (m, n) {
      if (m.kind === 'way') { var a = cen(m.r, m.c), b = cen(m.r + E.DR[m.d], m.c + E.DC[m.d]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, far = Math.max(l * (m.big ? 1.6 : 1), 40), x = Math.max(20, Math.min(W - 20, a[0] + dx / l * far)), y = Math.max(20, Math.min(H - 20, a[1] + dy / l * far)); m.at = [x, y]; s += '<g class="mk way" data-law="lit" data-n="' + n + '" role="button" aria-label="' + (m.t || 'this way') + '" transform="translate(' + x + ' ' + y + ') scale(' + big + ')"><circle r="19"/><path transform="rotate(' + Math.atan2(dy, dx) * 180 / Math.PI + ')" d="M-9-5H1V-11L12 0 1 11V5H-9Z"/></g>'; return; }
      var P = look.space(m.r, m.c); if (m.kind === 'tile') { var q = [look.space(m.r, m.c)[0], look.space(m.r, m.c + 5)[1], look.space(m.r + 5, m.c + 5)[2], look.space(m.r + 5, m.c)[3]]; P = q; }
      var x0 = 0, y0 = 0; P.forEach(function (p) { x0 += p[0] / 4; y0 += p[1] / 4; }); m.at = [x0, y0];
      s += '<g class="mk ' + m.kind + '" data-law="lit" data-n="' + n + '" role="button" aria-label="' + (m.t || (m.kind === 'hit' ? 'target' : 'space')) + '"><polygon points="' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>' + (m.kind === 'hit' ? '<circle cx="' + x0 + '" cy="' + y0 + '" r="' + (13 * small + 3) + '"/><path d="M' + x0 + ' ' + (y0 - 20 * small - 2) + 'v' + 9 * small + 'm0 ' + 23 * small + 'v' + 9 * small + 'M' + (x0 - 20 * small - 2) + ' ' + y0 + 'h' + 9 * small + 'm' + 23 * small + ' 0h' + 9 * small + '"/>' : m.t && m.kind === 'go' ? '<circle cx="' + x0 + '" cy="' + y0 + '" r="' + 12 * big + '"/><text x="' + x0 + '" y="' + (y0 + 5.5 * big) + '" style="font-size:' + 16 * big + 'px">' + m.t + '</text>' : '') + '</g>'; });
    chalk.forEach(function (c) { var p = cen(c[0], c[1]), z = Math.max(6, view.k * .26); s += '<path class="chalk" d="M' + (p[0] - z) + ' ' + (p[1] - z) + 'l' + 2 * z + ' ' + 2 * z + 'm0 ' + -2 * z + 'l' + -2 * z + ' ' + 2 * z + '"/>'; });
    svg.innerHTML = s; paintTags();
  }
  function paintTags() {   /* numbers that belong to a figure hang on it */
    if (!view || !look) return; var h = '', t = function (p, c, x) { h += '<span class="tag ' + c + '" style="left:' + p.x.toFixed(1) + 'px;top:' + p.y.toFixed(1) + 'px">' + x + '</span>'; };
    var M = E.D.MISSION[G.m], goal = G.m === 5 ? M.pads.slice(G.pads).map(function (p, n) { return [p, 'pad ' + (G.pads + n + 1)]; }) : G.m === 8 ? [[M.deploy, 'goal']] : G.m === 1 ? [[[3, 9], 'goal']] : [];
    goal.forEach(function (g) { if (g[0][0] < G.wall && !(G.bomb.r === g[0][0] && G.bomb.c === g[0][1]) && E.see.suitAt(G, g[0][0], g[0][1]) < 0) { var c = cen(g[0][0], g[0][1]); t({ x: c[0], y: c[1] - Math.max(view.k * .42, 15) }, 'goal', g[1]); } });
    if (G.bomb) { var hb = look.up(G.bomb.r, G.bomb.c); if (E.see.suitAt(G, G.bomb.r - 1, G.bomb.c) >= 0) hb = { x: hb.x, y: hb.y + view.k * 1.25 }; }   /* never over a suit behind the heart */
    if (G.bomb) t(hb, 'hp', CCPics.icon('heart') + G.bomb.hp);
    if (G.boss) { var p = look.project(G.boss.c + 1, 2.7, G.boss.r + 1); t({ x: p.x, y: Math.max(26, p.y) }, 'king', G.m === 10 && !E.see.superOff(G) ? 'safe behind glass' : CCPics.icon('heart') + G.boss.hp + '<i>' + 'RGYB'.split('').map(function (c) { return '<b class="sh ' + (G.rune[c] ? 'on' : '') + '" style="--c:' + CCPics.C[CCPics.RE[c]] + '">' + '</b>'; }).join('') + '</i>'); }
    tags.innerHTML = h;
  }
  var spot = function (e) { var r = host.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  function down(e) { pts[e.pointerId] = spot(e); try { svg.setPointerCapture(e.pointerId); } catch (x) { } if (Object.keys(pts).length === 1) moved = 0; else pinch = gap(); }
  function gap() { var a = Object.values(pts); return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
  function drag(e) {
    if (!pts[e.pointerId]) return; var p = spot(e), o = pts[e.pointerId], n = Object.keys(pts).length; if (n === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved < 9) { return; } pts[e.pointerId] = p; if (view.k > home.k * 1.02) pan(p[0] - o[0], p[1] - o[1]); return; }
    pts[e.pointerId] = p; moved = 99; var g = gap(), a = Object.values(pts); if (pinch) zoom(g / pinch, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); pinch = g;
  }
  function ground(dx, dy, k) { var c = look.name === '3d' ? Math.cos(36 * Math.PI / 180) : 1, a = dx / k, b = dy / k / c, t = view.turn; return t === 1 ? [b, -a] : t === 2 ? [-b, a] : [a, b]; }
  function keep(v) { v.x = Math.max(0, Math.min(G.W, v.x)); v.z = Math.max(0, Math.min(G.H, v.z)); return v; }
  function pan(dx, dy) { var d = ground(dx, dy, view.k); setView(keep(Object.assign({}, view, { x: view.x - d[0], z: view.z - d[1] }))); }
  function zoom(f, x, y) { var k = Math.max(home.k, Math.min(home.k * 4, Math.max(view.k * f, home.k))); if (k <= home.k * 1.02) return whole(); var a = ground(x - W / 2, y - H / 2, view.k), b = ground(x - W / 2, y - H / 2, k); setView(keep(Object.assign({}, view, { k: k, x: view.x + a[0] - b[0], z: view.z + a[1] - b[1] }))); }
  function wheel(e) { e.preventDefault(); var p = spot(e); zoom(Math.exp(-e.deltaY * .0016), p[0], p[1]); }
  function up(e) {
    var p = pts[e.pointerId], n = Object.keys(pts).length; delete pts[e.pointerId]; pinch = 0; if (!p || n > 1 || moved >= 9 || e.type === 'pointercancel') return; var best = null, d = 1e9; list.forEach(function (m) { var q = Math.hypot(m.at[0] - p[0], m.at[1] - p[1]); if (q < d) { d = q; best = m; } });
    if (best && (d <= Math.max(26, view.k * .75) || best.kind === 'tile' && d < view.k * 4)) return B.onmark && B.onmark(best); var c = null; d = 1e9; for (var r = 0; r < G.H; r++) for (var x = 0; x < G.W; x++) { if (G.cell[r][x] === ' ') continue; var z = cen(r, x), g = Math.hypot(z[0] - p[0], z[1] - p[1]); if (g < d) { d = g; c = [r, x]; } } if (B.ontap) B.ontap(c && d < view.k ? c : null);
  }
  Object.assign(B, { start: start, use: use, size: size, reset: reset, show: show, marks: marks, cross: cross, whole: whole, finish: function () { look.finish(); }, ghost: function (s) { look.ghost(s); paint(); }, look: function () { return look; }, list: function () { return list; }, at: cen });
  return B;
})();
