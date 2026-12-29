/* Clockwork Cadets: the yard on the page. Holds one look (CCFlat, or CCYard when 3D is ready), zoom and pan, the lit spaces, tags and chalk. window.CCBoard */
window.CCBoard = (function () { 'use strict';
  var E = CC_ENGINE, host, svg, tags, look = null, view = null, home = null, W = 0, H = 0, G = null, list = [], chalk = [], pts = {}, moved = 0, pinch = 0, gl = 0, goingTo = null, B = { onmark: null, ontap: null, busy: false, me: 0 };
  function start(el, g) { host = el; host.innerHTML = '<div class="look"></div><div class="tags"></div><svg class="marks" aria-label="Yard" data-gx-skip></svg><div class="edges"></div><button type="button" class="whole" hidden>Whole yard</button>'; svg = host.querySelector('.marks'); tags = host.querySelector('.tags'); G = g; mount(window.GXL3 && GXL3.state === 'ready' && window.CCYard && !B.flat ? CCYard : CCFlat);
    svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', drag); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('wheel', wheel, { passive: false }); host.querySelector('.whole').onclick = function () { B.wide = !zoomed() ? false : true; if (B.wide || !close()) whole(); else { setView(near(mine())); } };
    host.querySelector('.edges').onclick = function (e) { var b = e.target.closest('button'); if (b) { B.wide = false; see([[+b.dataset.r, +b.dataset.c]]); } }; }
  function mount(F) { if (window.CCNight) { cancelAnimationFrame(gl); goingTo = null; } var old = look, v = view; try { look = F(); look.mount(host.querySelector('.look'), G); } catch (e) { if (F === CCFlat) throw e; look = CCFlat(); host.querySelector('.look').innerHTML = ''; look.mount(host.querySelector('.look'), G); old = null; } if (old) old.dispose(); look.onlost = function () { B.flat = true; mount(CCFlat); }; view = null; if (W) size(W, H); }
  function use(three) { B.flat = !three; if (host && three && window.CCYard && look.name !== '3d') mount(CCYard); if (host && !three && look.name !== 'flat') mount(CCFlat); }
  function size(w, h) { if (!w || !h) return; if (view && w === W && h === H) return; var old = view && zoomed() ? view : null; W = w; H = h; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); home = look.fit(W, H); setView(old && !(look.free && old.turn !== home.turn) ? Object.assign({}, old) : close() && !B.wide ? near(mine()) : Object.assign({}, home)); }   /* a dock that grows by a few px must not move what I am looking at */
  /* a phone cannot hold a big yard at a readable size: open close up (a space about 34 px or more) and say at the edges what lies outside */
  function close() { return W < 700 && home.k < (look.close || 24); }
  function free() { return look.free ? look.free(W, H) : { t: 0, b: H }; }   /* the night yard lies under the panels too */
  function zoomed() { return view.k > home.k * 1.02; }
  function mine() { var s = G.suits[B.me]; return [s.r, s.c]; }
  function near(p, far) { var F = free(), k = look.near && look.near * (far || 1) || (look.name === '3d' ? 46 : 42), t = home.turn, c = look.name === '3d' ? Math.cos(36 * Math.PI / 180) : 1, a = W / 2 / k - .8, b = (F.b - F.t) / 2 / k / c - .8, hx = t ? b : a, hz = t ? a : b, cl = function (x, n, h) { h -= look.free ? .3 : 1.4; return h * 2 >= n ? n / 2 : Math.max(h, Math.min(n - h, x)); }; var to = look.aim && look.aim(p, k, t); return to ? { k: k, x: to.x, z: to.z, turn: t } : { k: k, x: cl(p[1] + .5, G.W, hx), z: cl(p[0] + .5, G.H, hz), turn: t }; }
  var seen = function (p, m) { var q = look.project(p[1] + .5, 0, p[0] + .5); m = m > 1 ? m : view.k * .7; var F = free(); return q.x > m && q.x < W - m && q.y > F.t + m && q.y < F.b - m && !(q.x > W - 124 && (look.free ? q.y > F.b - 70 : q.y < 70)); };   /* the corner is under the Whole yard button */
  /* glide only when what matters is out of sight; any: one of them in sight is enough */
  function see(pts, any, inner) {
    if (!view || !close() || B.wide || !pts.length) return; var z = zoomed(); var ok = function (p) { return seen(p, inner ? 72 : 0); }; var some = z && any && pts.some(ok); if (z && pts.every(ok) || some && !look.free) return;   /* the night yard lies under the panels: one lit space may be half under a bar, so show all when one view can */
    var rs = pts.map(function (p) { return p[0]; }), cs = pts.map(function (p) { return p[1]; }), mid = [(Math.min.apply(0, rs) + Math.max.apply(0, rs)) / 2, (Math.min.apply(0, cs) + Math.max.apply(0, cs)) / 2], was = view, to, fits = false; (look.aim ? any ? [1, .88, 0] : [1, .88] : [1]).forEach(function (far) { if (fits) return; view = to = far ? near(mid, far) : Object.assign({}, home);   /* 0: things to touch that do not fit close up are shown with the whole yard, never under a panel */
      look.setView(to, W, H); fits = pts.every(function (p) { return seen(p); }); }); view = was; look.setView(was, W, H); if (!fits) { if (some || z && seen(pts[0])) return; to = near(pts[0]); } glide(to);
  }
  function glide(to) { cancelAnimationFrame(gl); goingTo = null; var a = Object.assign({}, view), t0 = performance.now(); if (B.still || matchMedia('(prefers-reduced-motion: reduce)').matches) return setView(to); goingTo = to; (function step(now) { var u = Math.min(1, Math.max(0, now - t0) / 350), e = u * u * (3 - 2 * u); setView({ k: a.k + (to.k - a.k) * e, x: a.x + (to.x - a.x) * e, z: a.z + (to.z - a.z) * e, turn: to.turn, y: to.y === undefined ? a.y : a.y === undefined ? to.y : a.y + (to.y - a.y) * e }); if (u < 1) gl = requestAnimationFrame(step); else { goingTo = null; if (to.y === undefined) view.y = undefined; } })(t0); }
  /* night look, phone: a move, a push, a bite is seen from near by. The camera only goes when what matters is not in the picture */
  function watch(P) {
    if (!P.length) return; var F = free(), ok = function (p) { var q = look.project(p[1] + .5, 0, p[0] + .5), k = view.k; return q.x > k * .5 && q.x < W - k * .5 && q.y > F.t + k * 1.3 && q.y < F.b - k * .3 && !(q.x > W - 124 && q.y > F.b - 60); }, was = view, to = null, r = P.map(function (p) { return p[0]; }), c = P.map(function (p) { return p[1]; }), m = [(Math.min.apply(0, r) + Math.max.apply(0, r)) / 2, (Math.min.apply(0, c) + Math.max.apply(0, c)) / 2];
    if (goingTo) { view = goingTo; look.setView(view, W, H); }   /* a camera on its way is judged by where it will stand */
    var fine = view.k > look.near * 1.2 && P.every(ok) && !look.covered(G, P); if (fine) { view = was; look.setView(was, W, H); return; } var S = look.sides(), fits = [0, 1].some(function (any) { return [1.75, 1.5, 1.25].some(function (far) { return S.some(function (y) { view = to = look.mid(m, far, home.turn, y); look.setView(to, W, H); return P.every(ok) && (any || !look.covered(G, P)); }); }); }); view = was; look.setView(was, W, H); if (fits) glide(to); else see(P);
  }
  function goals() { var M = E.D.MISSION[G.m]; return G.m === 5 ? M.pads.slice(G.pads).map(function (p, n) { return [p, 'pad ' + (G.pads + n + 1)]; }) : G.m === 8 ? [[M.deploy, 'goal']] : G.m === 1 ? [[[3, 9], 'goal']] : []; }
  function edges() {
    var el = host.querySelector('.edges'); if (!zoomed() || look.watch && view.k > look.near * 1.2 && !list.length) { el.innerHTML = ''; return; } var F = free(), S = {}, add = function (r, c, kind, pic) { var q = look.project(c + .5, 0, r + .5), o = [-q.x, q.x - W, F.t - q.y, q.y - F.b], i = o.indexOf(Math.max.apply(0, o)); if (o[i] <= 0) return; var s = S[i] = S[i] || { x: 0, y: 0, n: 0, k: {}, at: null, d: 1e9 }, d = o[i] + (kind === 'heart' ? -1e5 : kind === 'lit' ? -2e5 : 0); s.x += q.x; s.y += q.y; s.n++; (s.k[kind] = s.k[kind] || { pic: pic, n: 0 }).n++; if (d < s.d) { s.d = d; s.at = [r, c]; } };
    list.forEach(function (m) { if (m.kind !== 'way') add(m.r, m.c, 'lit', '<b class="lit"></b>'); });
    if (G.bomb) add(G.bomb.r, G.bomb.c, 'heart', CCPics.icon('heart'));
    if (G.boss) add(G.boss.r + .5, G.boss.c + .5, 'king', CCPics.kingFace());
    if (!look.free) for (var k in G.bt) { var p = k.split(',').map(Number); add(p[0], p[1], 'beetle', CCPics.beetle()); }
    G.suits.forEach(function (s, i) { add(s.r, s.c, 'suit' + i, CCPics.face(s.id)); });
    (G.shards || []).forEach(function (s) { if (s.st === 'board' || s.st === 'locked') add(s.r, s.c, 'glass', CCPics.icon(G.m === 0 || G.m === 6 || G.m === 10 ? 'heart' : 'glass')); });
    goals().slice(0, 1).forEach(function (g) { add(g[0][0], g[0][1], 'goal', '<em>' + g[1] + '</em>'); });
    if (G.wall < G.H) add(G.wall, mine()[1], 'slag', CCPics.icon('slag'));
    el.innerHTML = Object.keys(S).map(function (i) { var s = S[i]; return '<button type="button" class="off e' + i + '" data-r="' + s.at[0] + '" data-c="' + s.at[1] + '" aria-label="Look ' + ['left', 'right', 'up', 'down'][i] + '"><i>' + '◀▶▲▼'[i] + '</i>' + Object.keys(s.k).map(function (n) { return '<span>' + s.k[n].pic + (s.k[n].n > 1 ? s.k[n].n : '') + '</span>'; }).join('') + '</button>'; }).join('');
    /* each sign stands at its edge, as near to what it points at as it can without crowding anything lit (a finger beside a lit space must not land on a sign) */
    var me = look.aim && W < 700 && G.suits[B.me].r >= 0 ? look.project(mine()[1] + .5, 0, mine()[0] + .5) : null;   /* a sign keeps off me too, but a lit thing comes first */
    Object.keys(S).forEach(function (i, n) { var b = el.children[n], w = b.offsetWidth, h = b.offsetHeight, side = +i < 2, len = side ? F.b - F.t - h : W - w, want = Math.max(0, Math.min(len, (side ? S[i].y / S[i].n - F.t - h / 2 : S[i].x / S[i].n - w / 2))), fix = +i === 0 ? 2 : +i === 2 ? F.t + 2 : (side ? W - w - 2 : F.b - h - 2), best = null, d = 1e9;
      for (var p = 0; p <= len; p += 8) { var x = side ? fix : p, y = side ? F.t + p : fix, hit = x + w > W - 124 && (look.free ? y + h > F.b - 56 : y < 62) || list.some(function (m) { return m.at && m.at[0] > x - 30 && m.at[0] < x + w + 30 && m.at[1] > y - 30 && m.at[1] < y + h + 30; }), onme = me && me.x > x - .7 * view.k && me.x < x + w + .7 * view.k && me.y > y && me.y - 1.9 * view.k < y + h, q = Math.abs(p - want) + (hit ? 1e4 : 0) + (onme ? 3e3 : 0); if (q < d) { d = q; best = [x, y]; } }
      if (best) { b.style.left = best[0] + 'px'; b.style.top = best[1] + 'px'; } });
  }
  function setView(v) { view = v; var z = zoomed(), b = host.querySelector('.whole'); b.hidden = !z && !close(); b.textContent = z ? 'Whole yard' : 'Close up'; if (look.free) b.style.top = free().b - 50 + 'px'; look.setView(v, W, H); paint(); }
  function whole() { setView(Object.assign({}, home)); }
  function reset(g) { G = g; look.show(g, { ms: 0 }); view = null; B.wide = false; size(W, H); }
  function show(g, o) { var was = G && mine().join(), ev = look.close && o && o.ev, watched = ev && look.watch ? look.watch(ev, g) : null, near0 = look.night; G = g; paintTags(); var done = look.show(g, o); var W1 = ev && look.watch && close() && !B.wide && zoomed() && near0; if (W1) { var pw = watched; if (!pw) { if (/^(new|beetle)$/.test(ev.e) && view.k > look.near * 1.05) glide(near(mine())); } else watch(pw); } else if (ev) { var a = G.suits[ev.who], P = []; if (/^(hit|smash|kinghit)$/.test(ev.e) && ev.r >= 0) P.push([ev.r, ev.c]); if (a && a.r >= 0) P.push([a.r, a.c]); if (G.over && G.bomb) P = [[G.bomb.r, G.bomb.c]]; if (G.suits[B.me].r >= 0) P.push(mine()); see(P); } else if (mine().join() !== was && G.suits[B.me].r >= 0) see([mine()]); if (look.aim && G.phase === 'draft' && phase !== 'draft') turnBegins(); phase = G.phase; return done; }
  var phase = '';   /* night look, phone: once a round, when it is my pick, the picture follows me if I have walked into its upper half; else half of it is the road behind me */
  function turnBegins() { if (!view || !close() || !zoomed() || B.wide || G.suits[B.me].r < 0) return; var F = free(), q = look.project(mine()[1] + .5, 0, mine()[0] + .5); if (view.k > look.near * 1.05 || q.y < F.t + (F.b - F.t) * .56) glide(near(mine())); }

  /* lit spaces: {i, r, c, t (text on it), kind: 'space' | 'hit' | 'go' | 'way' (an arrow round r,c towards d) | 'tile', d} */
  function marks(L) {
    list = L || []; paint(); var w = look.aim && list.find(function (m) { return m.kind === 'way'; });   /* four arrows round a suit at the edge of the picture lie on one another: give them room */
    if (w && view && close() && !B.wide && !seen([w.r, w.c], 95)) glide(Object.assign(near([w.r, w.c]), { x: w.c + .5, z: w.r + .5 }));
  }
  function cross(L) { chalk = L || []; paint(); }
  var cen = function (r, c) { var p = look.space(r, c), x = 0, y = 0; p.forEach(function (q) { x += q[0] / 4; y += q[1] / 4; }); return [x, y]; };
  function paint() {
    if (!view) return; var s = '', small = Math.min(1, view.k / 34), big = Math.max(1, Math.min(1.6, view.k / 62));
    list.forEach(function (m, n) {
      if (m.kind === 'way') { var a = cen(m.r, m.c), b = cen(m.r + E.DR[m.d], m.c + E.DC[m.d]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, far = Math.max(l * (m.big ? 1.6 : 1), 40), x = Math.max(20, Math.min(W - 20, a[0] + dx / l * far)), F = free(), y = Math.max(F.t + 20, Math.min(F.b - 20, a[1] + dy / l * far)); if (look.free && W < 700 && x > W - 144) y = Math.min(y, F.b - 74); m.at = [x, y]; s += '<g class="mk way" data-law="lit" data-n="' + n + '" role="button" aria-label="' + (m.t || 'this way') + '" transform="translate(' + x + ' ' + y + ') scale(' + big + ')"><circle r="19"/><path transform="rotate(' + Math.atan2(dy, dx) * 180 / Math.PI + ')" d="M-9-5H1V-11L12 0 1 11V5H-9Z"/></g>'; return; }
      var P = look.space(m.r, m.c); if (m.kind === 'tile') { var q = [look.space(m.r, m.c)[0], look.space(m.r, m.c + 5)[1], look.space(m.r + 5, m.c + 5)[2], look.space(m.r + 5, m.c)[3]]; P = q; }
      var x0 = 0, y0 = 0; P.forEach(function (p) { x0 += p[0] / 4; y0 += p[1] / 4; }); m.at = [x0, y0];
      s += '<g class="mk ' + m.kind + '" data-law="lit" data-n="' + n + '" role="button" aria-label="' + (m.t || (m.kind === 'hit' ? 'target' : 'space')) + '"><polygon points="' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>' + (m.kind === 'hit' ? '<circle cx="' + x0 + '" cy="' + y0 + '" r="' + (13 * small + 3) + '"/><path d="M' + x0 + ' ' + (y0 - 20 * small - 2) + 'v' + 9 * small + 'm0 ' + 23 * small + 'v' + 9 * small + 'M' + (x0 - 20 * small - 2) + ' ' + y0 + 'h' + 9 * small + 'm' + 23 * small + ' 0h' + 9 * small + '"/>' : m.t && m.kind === 'go' ? '<circle cx="' + x0 + '" cy="' + y0 + '" r="' + 12 * big + '"/><text x="' + x0 + '" y="' + (y0 + 5.5 * big) + '" style="font-size:' + 16 * big + 'px">' + m.t + '</text>' : '') + '</g>'; });
    chalk.forEach(function (c) { var p = cen(c[0], c[1]), z = Math.max(6, view.k * .26); s += '<path class="chalk" d="M' + (p[0] - z) + ' ' + (p[1] - z) + 'l' + 2 * z + ' ' + 2 * z + 'm0 ' + -2 * z + 'l' + -2 * z + ' ' + 2 * z + '"/>'; });
    svg.innerHTML = s; paintTags();
  }
  function paintTags() {   /* numbers that belong to a figure hang on it */
    if (!view || !look) return; edges(); var h = '', t = function (p, c, x) { h += '<span class="tag ' + c + '" style="left:' + p.x.toFixed(1) + 'px;top:' + p.y.toFixed(1) + 'px">' + x + '</span>'; };
    goals().forEach(function (g) { if (g[0][0] < G.wall && !(G.bomb.r === g[0][0] && G.bomb.c === g[0][1]) && E.see.suitAt(G, g[0][0], g[0][1]) < 0) { var c = cen(g[0][0], g[0][1]); if (look.spot) { var sp = W < 700 && view.k > look.near * 1.2 && !list.length ? null : look.spot(G, g[0][0], g[0][1], g[1].length * 8 + 16, 22); if (look.mark) look.mark(sp); if (sp) { var dx = sp.px - sp.x, dy = sp.py - sp.y, l = Math.hypot(dx, dy); if (l > sp.k * .4) h += '<i class="lead" style="left:' + sp.x.toFixed(1) + 'px;top:' + sp.y.toFixed(1) + 'px;width:' + (l - sp.k * .3).toFixed(1) + 'px;transform:rotate(' + Math.atan2(dy, dx).toFixed(3) + 'rad)"></i>'; t(sp, 'goal at', g[1]); } } else t({ x: c[0], y: c[1] - Math.max(view.k * .42, 15) }, 'goal', g[1]); } });
    if (G.bomb) { var hb = look.up(G.bomb.r, G.bomb.c); if (E.see.suitAt(G, G.bomb.r - 1, G.bomb.c) >= 0) hb = { x: hb.x, y: hb.y + view.k * 1.25 }; }   /* never over a suit behind the heart */
    if (G.bomb) t(hb, 'hp', CCPics.icon('heart') + G.bomb.hp);
    if (G.boss) { var p = look.project(G.boss.c + 1, 2.7, G.boss.r + 1); if (!zoomed() || p.x > 0 && p.x < W && p.y > -20 && p.y < H) t({ x: p.x, y: Math.max(26, p.y) }, 'king', G.m === 10 && !E.see.superOff(G) ? 'safe behind glass' : CCPics.icon('heart') + G.boss.hp + '<i>' + 'RGYB'.split('').map(function (c) { return '<b class="sh ' + (G.rune[c] ? 'on' : '') + '" style="--c:' + CCPics.C[CCPics.RE[c]] + '">' + '</b>'; }).join('') + '</i>'); }
    var gh = B.gh; if (gh && gh.heart && G.bomb) { var e = gh.heart[gh.heart.length - 1]; if (gh.heart.length > 1 || gh.hp !== G.bomb.hp) t(look.up(e[0], e[1]), 'hp chalked', CCPics.icon('heart') + gh.hp); }
    tags.innerHTML = h;
  }
  var spot = function (e) { var r = host.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  function down(e) { pts[e.pointerId] = spot(e); try { svg.setPointerCapture(e.pointerId); } catch (x) { } if (Object.keys(pts).length === 1) moved = 0; else pinch = gap(); }
  function gap() { var a = Object.values(pts); return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
  function drag(e) {
    if (!pts[e.pointerId]) return; var p = spot(e), o = pts[e.pointerId], n = Object.keys(pts).length; if (n === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved < 9) { return; } pts[e.pointerId] = p; if (view.k > home.k * 1.02) pan(p[0] - o[0], p[1] - o[1]); return; }
    pts[e.pointerId] = p; moved = 99; var g = gap(), a = Object.values(pts); if (pinch) zoom(g / pinch, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); pinch = g;
  }
  function ground(dx, dy, k) { if (look.slide) return look.slide(dx, dy, k, view.turn); var c = look.name === '3d' ? Math.cos(36 * Math.PI / 180) : 1, a = dx / k, b = dy / k / c, t = view.turn; return t === 1 ? [b, -a] : t === 2 ? [-b, a] : [a, b]; }
  function keep(v) { v.x = Math.max(0, Math.min(G.W, v.x)); v.z = Math.max(0, Math.min(G.H, v.z)); return v; }
  function pan(dx, dy) { var d = ground(dx, dy, view.k); setView(keep(Object.assign({}, view, { x: view.x - d[0], z: view.z - d[1] }))); }
  function zoom(f, x, y) { var k = Math.max(home.k, Math.min(home.k * 4, Math.max(view.k * f, home.k))); if (k <= home.k * 1.02) return whole(); var a = ground(x - W / 2, y - H / 2, view.k), b = ground(x - W / 2, y - H / 2, k); setView(keep(Object.assign({}, view, { k: k, x: view.x + a[0] - b[0], z: view.z + a[1] - b[1] }))); }
  function wheel(e) { e.preventDefault(); var p = spot(e); zoom(Math.exp(-e.deltaY * .0016), p[0], p[1]); }
  function up(e) {
    var p = pts[e.pointerId], n = Object.keys(pts).length; delete pts[e.pointerId]; pinch = 0; if (!p || n > 1 || moved >= 9 || e.type === 'pointercancel') return; var best = null, d = 1e9; list.forEach(function (m) { var q = Math.hypot(m.at[0] - p[0], m.at[1] - p[1]); if (q < d) { d = q; best = m; } });
    if (best && (d <= Math.max(26, view.k * .75) || best.kind === 'tile' && d < view.k * 4)) return B.onmark && B.onmark(best); var c = null; d = 1e9; for (var r = 0; r < G.H; r++) for (var x = 0; x < G.W; x++) { if (G.cell[r][x] === ' ') continue; var z = cen(r, x), g = Math.hypot(z[0] - p[0], z[1] - p[1]); if (g < d) { d = g; c = [r, x]; } } if (B.ontap) B.ontap(c && d < view.k ? c : null);
  }
  Object.assign(B, { start: start, use: use, size: size, reset: reset, show: show, marks: marks, cross: cross, whole: whole, finish: function () { look.finish(); }, ghost: function (s) { B.gh = s; look.ghost(s); if (s) see([[s.r, s.c]]); paint(); }, see: see, look: function () { return look; }, list: function () { return list; }, at: cen });
  return B;
})();
