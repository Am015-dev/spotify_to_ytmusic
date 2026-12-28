/* The Great Crumb Robbery, film quality. The set is one path traced picture, every figure a path traced pose with alpha, taken where it stands.
   The page only lays them on top of each other: no WebGL, nothing is drawn at rest. The film is a pure function of time.
   ?t=12.5 one still, ?still=1 nothing runs by itself, ?reduce=1 stills. A tap skips the great moment. */
var FILM = (function () { 'use strict';
  var Q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); }, LEN = 26.4, FPS = 24, MO = [20.1, 0];
  var reduce = Q.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches, tall, A, atlas, front, ctx, tr, says, last = -1, cur = 0, t0 = 0, vid = $('#moment'), useVid = false, draws = 0;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, out = function (u) { return 1 - Math.pow(1 - u, 3); }, add = function (p, x, y, z) { return [p[0] + x, p[1] + (y || 0), p[2] + (z || 0)]; };
  var PLAN = [['hattie', 'climb', 2.6], ['dumpling', 'bonk', 6.3], ['sackville', 'grab', 10.4], ['toots', 'cork', 13.6], ['cat', 'stand', 17.9]], WORD = ['Climb', 'Bonk', 'Grab', 'Cork', 'Cat'], COL = ['#e8352b', '#ff7fb6', '#2f8ff0', '#ffc21f', '#c9703a'];
  var INK = ['M20 66V26M8 40L20 24L32 40M8 100L20 116L32 100M20 74V114', 'M112 18l5 14 14-5-7 13 13 7-15 3 2 15-12-10-9 12-1-15-15 0 12-10-9-12 14 3z', 'M104 60h6M116 60h6', 'M14 22v14M7 29h14M124 112v14M117 119h14', 'M36 128H10M20 118L8 128L20 138M104 128H130M120 118L132 128L120 138']; INK = [INK[0], INK[1], INK[3], INK[2], INK[4]];

  /* the camera of the bake: world -> picture */
  function eye(p) { var c = A.cam, d = [p[0] - c.o[0], p[1] - c.o[1], p[2] - c.o[2]], q = function (a) { return d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; }, z = -q(c.z), k = c.ht / 2 / c.h / z; return [c.w / 2 + q(c.x) * k, c.ht / 2 - q(c.y) * k, k]; }

  /* ---- the story: [start, picture or pictures, options]; to = walks there in d seconds with n hops of height h, r = pictures a second */
  function script() {
    var S = A.s, at = function (n) { return S[n].p; }, m = tall ? 1 : -1, C2 = A.C[2], C1 = A.C[1], lad = at('h_climb1'), low = [lad[0], C2[1] + .5, lad[2]], top = [lad[0], C2[1] + 1.95, lad[2]], d0 = at('d_stand'), d1 = add(d0, m * .28), s0 = at('s_stand'), bag = at('bag'), c0 = at('c_sleep'), cs = at('c_boo'), r0 = at('h_roof');
    var run = tall ? [[19.25, ['c_run1', 'c_run2'], { r: 8, to: add(c0, 2.75), d: .8, n: 3, h: .1 }], [20.06, null]] : [[19.25, ['c_run1', 'c_run2'], { r: 8, to: add(c0, 1.5), d: .65, n: 3, h: .1 }], [19.95, ['c_run1', 'c_run2'], { r: 8, to: cs, d: .5, n: 1, h: .22 }]];
    tr = {
      hattie: [[0, 'h_stand'], [3.3, 'h_hop', { to: low, d: tall ? .55 : .75, h: .35, bulge: tall ? 0 : .5 }], [4.1, ['h_climb1', 'h_climb2'], { r: 6, to: top, d: 1.05 }], [5.2, 'h_hop', { to: r0, d: .5, h: .5 }], [5.7, 'h_roof'], [9.0, ['h_ha1', 'h_ha2'], { r: 7 }], [10.6, 'h_roof'], [21.75, 'h_eek', { h: .12, d: .3, to: r0 }], [23.1, 'h_roof']],
      dumpling: [[0, 'd_stand'], [7, 'd_wind'], [7.9, 'd_wind', { to: add(d0, -m * .08), d: .15 }], [8.1, 'd_hit', { to: d1, d: .12 }], [8.3, ['d_spin0', 'd_spin1', 'd_spin2', 'd_spin3'], { r: 15 }], [8.85, ['d_spin0', 'd_spin1', 'd_spin2', 'd_spin3'], { r: 9 }], [9.3, 'd_sit'], [9.9, ['d_sit2', 'd_sit'], { r: 1.6 }], [12.2, 'd_stand', { to: d0, d: .2, h: .06 }], [20.62, 'd_eek', { to: d0, d: .22, h: .08 }], [21.15, 'd_jump', { to: at('d_roof'), d: .55, h: .85, bulge: 1.1 }], [21.7, 'd_wob'], [22.7, 'd_roof']],
      sackville: [[0, 's_stand'], [11, 's_duck'], [11.42, ['s_got1', 's_got2'], { r: 4.5, to: s0, d: 1.35, n: 6, h: .07 }], [12.8, 's_got1'], [15.4, 's_hit', { to: s0, d: .4, h: .24 }], [15.8, ['s_stars1', 's_stars2'], { r: 2.5 }], [19.8, 's_stars1'], [20.66, 's_eek', { to: s0, d: .22, h: .05 }], [21.28, 's_jump', { to: at('s_roof'), d: .6, h: .95, bulge: 1.1 }], [21.88, 's_wob'], [22.9, 's_roof']],
      toots: [[0, 't_stand'], [14.2, 't_in'], [15.1, 't_blow', { to: add(at('t_stand'), -m * .12), d: .1 }], [15.55, 't_in'], [16.4, 't_stand', { to: at('t_stand'), d: .2, h: .05 }], [21, 't_eek', { to: at('t_stand'), d: .2, h: .06 }], [23.6, 't_stand']],
      lank: [[0, 'l_stand'], [21, 'l_eek'], [23.8, 'l_stand']], pip: [[0, 'p_stand'], [18.35, 'p_toot', { to: at('p_stand'), d: .9, n: 3, h: .1 }], [19.4, 'p_stand']],
      cat: [[0, 'c_sleep'], [18.85, 'c_wake', { to: c0, d: .25, h: .1 }]].concat(run, [[20.45, 'c_boo', { to: cs, d: 0 }], [21.8, 'c_up'], [23.95, ['c_eat1', 'c_eat2'], { r: 4 }]]),
      bag: [[0, 'bag', { to: bag, d: 0 }], [11.38, null], [15.4, 'bag', { from: add(s0, m * .1, 1.1, .1), to: bag, d: .5, h: .35, spin: -m * 6.283 }], [23.95, null]],
      cork: [[0, null], [15.1, 'cork', { from: add(at('t_stand'), m * 1.1, .85, .1), to: add(s0, -m * .2, .75, .3), d: .3, h: .03 }], [15.4, 'cork', { to: add(s0, -m * .75, -.05, .5), d: .6, h: .7, spin: 14 }], [16.05, null]],
      puff: [[0, null], [15.08, 'puff', { from: at('puff'), to: add(at('puff'), m * .1, .12), d: .5, grow: 1 }], [15.58, null]], down: [[0, null], [8.16, 'down', { from: at('down'), to: add(at('down'), m * .12, -.42), d: 1.5, grow: 1 }], [9.7, null]], door: [[0, null]].concat(tall ? [] : [[20.38, 'door'], [21.1, null]])
    };
    says = [[0, 'Five plans. No changing your mind now.'], [2.7, 'Hattie climbs to the roof.'], [6.4, 'The pillow is for Hattie, but Hattie has gone.'], [8.4, 'Whoosh! The pillow hits nobody at all.'], [10.5, 'Sackville grabs a bag of cookies.'], [13.7, 'Toots blows a cork out of the trumpet.'], [15.4, 'Pop! Sackville sits down and sees stars.'], [18, 'Pip whistles, and the guard wakes up.'], [20.5, 'The guard is in here. Everybody up!'], [22.3, 'Three on one roof!'], [23.95, 'And the cat keeps the cookies.']];
  }
  var CUTS = [0, 4.6, 6.6, 8.6, 9.4, 12.9, 14.8, 16.4, 18.7, 20.9, 22.95, 24.2];
  function state(id, t) {   // where, which picture, how squashed
    var L = tr[id], p, i, e, o, u = 1, y = 0, sy = 1, rz = 0, a = 1, k = 1, z = 0;
    for (i = 0; i < L.length && t >= L[i][0] - 1e-6; i++) { e = L[i]; o = e[2] || {}; var f = o.from || p || (e[1] && A.s[[].concat(e[1])[0]].p); u = o.d ? clamp((t - e[0]) / o.d) : 1; if (o.to) p = f.map(function (v, j) { return v + (o.to[j] - v) * (o.d ? u : 1); }); else p = f; }
    if (!e[1]) return null; o = e[2] || {}; var dt = t - e[0], c = [].concat(e[1]), n = o.n || 1;
    if (o.h && u < 1) { var v = u * n % 1; y = o.h * 4 * v * (1 - v); sy = 1 + .10 * Math.min(1, 6 * v, 6 * (1 - v)) - .05; } if (o.bulge) z = o.bulge * Math.sin(3.1416 * u); if (o.spin) rz = o.spin * (u - 1); if (o.grow) { k = .45 + .75 * out(u); a = 1 - u * u; }
    var q = t - e[0] - (o.h ? o.d || 0 : 0); if (!o.grow && !o.spin && id !== 'door' && id !== 'cork' && (c.length < 2 || o.h) && e[0] > 0 && q >= 0 && q < .34) sy *= 1 - .15 * Math.exp(-9 * q) * Math.cos(q * 24);   // it lands, gives way, and settles
    return { s: c[Math.floor(dt * (o.r || 1) + 1e-6) % c.length], p: add(p, 0, y, z), sy: sy, rz: rz, a: a, k: k };
  }
  function stamp(q, sh) {
    var s = A.s[q.s], R = sh ? s.sr : s.r, B = sh ? s.sb : s.b; if (!R) return; var a = eye(s.p), b = eye(q.p), lift = sh ? Math.max(0, q.p[1] - s.p[1]) : 0, k = b[2] / a[2] * q.k, w = Math.pow(q.sy, -.5); ctx.save(); ctx.globalAlpha = q.a * Math.max(0, 1 - lift * 1.6); ctx.translate(b[0], b[1] + lift * b[2]); if (q.rz) ctx.rotate(q.rz); ctx.scale(k * w, k * q.sy); ctx.drawImage(atlas, R[0], R[1], R[2], R[3], B[0] - a[0], B[1] - a[1], R[2], R[3]); ctx.restore();
  }
  function paint(t) {
    var mo = tall && useVid && t >= MO[0] && t < MO[1], ids = ['door', 'cat', 'sackville', 'dumpling', 'hattie', 'toots', 'lank', 'pip', 'bag', 'puff', 'cork', 'down'], L = [], v = A.box; ctx.clearRect(0, 0, A.cam.w, A.cam.ht); draws++;
    ids.forEach(function (id) { if (mo && /hattie|dump|sack|cat|bag/.test(id)) return; var q = state(id, t); if (q) { q.f = A.s[q.s].f || q.p[2] - A.C[2][2] > .85; L.push(q); } }); if (!tall && t > 20.4) L.sort(function (a, b) { return a.p[2] - b.p[2]; });
    L.forEach(function (q) { if (!q.f) stamp(q, 1); }); L.forEach(function (q) { if (!q.f) stamp(q); }); ctx.drawImage(front, 0, 0); if (mo) ctx.clearRect(v[0] + 8, v[1] + 8, v[2] - v[0], v[3] - v[1] - 16); L.forEach(function (q) { if (q.f) stamp(q, 1); }); L.forEach(function (q) { if (q.f) stamp(q); }); vid.style.opacity = mo ? 1 : 0;
    var y; says.forEach(function (x) { if (t >= x[0] - 1e-6) y = x[1]; }); if ($('#say').textContent !== y) $('#say').textContent = y;
    document.querySelectorAll('.card').forEach(function (e, j) { var a = PLAN[j][2], f = clamp((t - a) / .4), on = t >= a && t < (PLAN[j + 1] ? PLAN[j + 1][2] : LEN), z = on ? 1 : 0; if (reduce) f = t >= a ? 1 : 0; e.classList.toggle('up', f > .5); e.classList.toggle('done', t >= a && !on); e.style.transform = 'translateY(' + (-z * 5 - 14 * Math.sin(f * 3.1416)) + '%) scale(' + Math.max(.03, Math.abs(Math.cos(f * 3.1416))) * (1 + .06 * z) + ',' + (1 + .06 * z) + ')'; e.style.zIndex = z; });
    var g = $('#tag'), show = t > 11.8 && t < 13.5; g.style.display = show ? 'block' : 'none'; if (show) { var s = eye([A.s.s_stand.p[0], A.C[2][1] + 2.12, A.C[2][2] + .8]), w = A.cam.w / (tall ? 402 : 2048); g.style.left = s[0] / w + 'px'; g.style.top = s[1] / w + 'px'; }
    $('#cut').className = !reduce && t > LEN - .3 ? 'on' : '';
  }
  function tick(now) {
    if (document.hidden) { t0 = 0; return; } if (!t0) t0 = now - cur * 1000; cur = (now - t0) / 1000; if (cur >= LEN) { cur = 0; t0 = now; }
    if (reduce) { var c = 0; CUTS.forEach(function (x, i) { if (cur >= x) c = i; }); if (c !== last) { last = c; paint(CUTS[c]); } requestAnimationFrame(tick); return; }
    if (tall && useVid) { var on = cur >= MO[0] && cur < MO[1]; if (on && vid.paused && !vid.ended && vid.readyState > 2) { vid.currentTime = cur - MO[0]; vid.play().catch(function () { useVid = false; }); } if (!on && (vid.currentTime > 0 || !vid.paused)) { vid.pause(); vid.currentTime = 0; } }
    var n = Math.floor(cur * FPS); if (n !== last) { last = n; paint(n / FPS); } requestAnimationFrame(tick);
  }
  function fit() { var w = A.cam.w / (tall ? 2 : 1), h = A.cam.ht / (tall ? 2 : 1), k = Math.max(innerWidth / w, innerHeight / h); $('#stage').style.cssText = 'width:' + w + 'px;height:' + h + 'px;transform:translateX(-50%) scale(' + k + ')'; $('#ui').style.cssText = 'width:' + Math.min(w, innerWidth / k) + 'px;transform:translateX(-50%) scale(' + k + ')'; }
  function img(src) { var i = new Image(); i.src = src; return i.decode().then(function () { return i; }); }
  function stage() {
    tall = innerWidth < innerHeight * 1.05; var d = 'art/' + (tall ? 'phone' : 'laptop'); document.body.className = tall ? 'tall' : 'wide'; last = -1;
    return Promise.all([fetch(d + '.json').then(function (r) { return r.json(); }), img(d + '-set.webp'), img(d + '-figures.webp'), img(d + '-front.webp')]).then(function (r) {
      A = r[0]; $('#set').src = d + '-set.webp'; atlas = r[2]; front = r[3]; var c = $('#film'); c.width = A.cam.w; c.height = A.cam.ht; ctx = c.getContext('2d'); script(); fit();
      if (tall && A.box && !reduce && !Q.has('novideo')) { var b = A.box; MO[1] = MO[0] + A.frames / FPS; vid.style.cssText = 'left:' + b[0] / 2 + 'px;top:' + b[1] / 2 + 'px;width:' + (b[2] - b[0]) / 2 + 'px;height:' + (b[3] - b[1]) / 2 + 'px'; if (!vid.src) fetch('art/moment.' + (vid.canPlayType('video/mp4; codecs="avc1.64001f"') ? 'mp4' : 'webm')).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { vid.src = URL.createObjectURL(b); vid.oncanplay = function () { useVid = true; }; }).catch(function () {}); }   // one piece in memory: jumps to any picture on any server; until it is there the poses play the scene
     
      paint(reduce ? 0 : +(Q.get('t') || 0));
    });
  }
  function start() {
    $('#cards').innerHTML = PLAN.map(function (p, i) { return '<div class="card" style="--c:' + COL[i] + '"><img alt="" src="art/cards/' + p[0] + '_' + p[1] + '.webp"><svg viewBox="0 0 140 140" aria-hidden="true"><path d="' + INK[i] + '"/></svg><b>' + WORD[i] + '</b><i class="' + (i === 1 || i === 3 ? 'dark' : '') + '">' + (i + 1) + '</i></div>'; }).join('');
    stage().then(function () {
      document.documentElement.dataset.ready = 1; if (!Q.has('still') && !Q.has('t')) { requestAnimationFrame(tick); document.addEventListener('visibilitychange', function () { if (!document.hidden) requestAnimationFrame(tick); }); }
      addEventListener('pointerdown', function () { if (useVid && cur >= MO[0] && cur < MO[1]) { cur = MO[1]; t0 = 0; } }); var w; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { if ((innerWidth < innerHeight * 1.05) !== tall) stage(); else fit(); }, 150); });
    });
  }
  return { start: start, seek: paint, state: state, LEN: LEN, MO: MO, CUTS: CUTS, get draws() { return draws; }, get says() { return says; } };
})();
