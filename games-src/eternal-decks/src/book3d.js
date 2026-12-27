/* ?look=3d, part 2: the table as an open pop-up book. The page lies exactly under today's table: the camera looks straight down through a shifted lens, so
   cards, words, spaces and buttons stay today's own elements, sharp and where the finger expects them, and only what stands on the page has height.
   What lies is information, what stands up is what matters now: beds at the end of a row, the woken Sleepers before the wall, the spaces my card may go to.
   It reads the drawn table (#bd) after every change and never touches the rules. Everything is released when the table is left. */
(function () { 'use strict';
  var T = THREE, P = POP3D, U = window.EDUI, D = document, de = D.documentElement, bd = D.getElementById('bd'), tb = D.getElementById('tb');
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), R = null, S = null, cam, sun, cv, raf = 0, dirty = 0, tick = 0, due = 0, pace = 45, base = null, ppl = {}, bits = [], sig = '', V = {}, waterM = null, spin = [], lost = false;
  var FIGS = ' ash bones brew clay count crown dust ember fox lantern maze mirror ruff salt snow ', MORE = ' coil pond wind c1 ', A = 'media/jr-', kids = function (q) { return bd.querySelectorAll(q); };
  var css = D.createElement('style'); css.textContent = [
    '#book3d{position:fixed;left:0;top:0;pointer-events:none}body.edj-on #book3d,body:has(.gxc:not([hidden])) #book3d{visibility:hidden}',
    '.b3 #bd .board,.b3 #bd .riverbed{background:none;border-color:transparent;box-shadow:none}',
    '.b3 #bd .slot:not(.tgt){border:1.5px solid rgba(178,140,86,.5);background:rgba(255,252,243,.75);box-shadow:inset 0 3px 4px rgba(120,80,40,.2)}.b3 #bd .slot.rs:not(.tgt){background:rgba(247,252,248,.42);border-color:rgba(255,255,255,.75);box-shadow:inset 0 3px 4px rgba(20,70,80,.22)}.b3 #bd .slot.rs .mark{stroke:#2d6a72}',
    '.b3 #bd .slot.wk.wk{background:none;border:0;box-shadow:none;padding:0;display:block}.b3 #bd .slot.wk b{position:absolute;left:2px;right:2px;bottom:var(--b3n);line-height:var(--b3l);text-align:center;color:#5a3b28;font-weight:700}',
    '.b3 #bd .wcap{background:none;color:#4a2f1c;margin-top:1px}',
    '.b3 #bd .slot.tgt.b3up{background:none;border-color:#8a5f0c}.b3 #bd .slot.tgt.b3up.dead{border-color:#a4564a}',
    '.b3 #bd .eternal.b3e{background:none;box-shadow:none;overflow:visible;justify-content:flex-end}.b3 #bd .eternal.b3e>.art,.b3 #bd .eternal.b3e>.emb{position:absolute;opacity:0}.b3 #bd .eternal.b3e>.gem{visibility:hidden}',
    '.b3 #bd .eternal.b3e .curse{position:relative;z-index:1}.b3 #bd .eternal.sleep.b3e .curse{opacity:1;filter:none}.b3 #bd .eternal.haskey.b3e::before{z-index:2}',
    '.b3 #bd .rec.b3up{background:none;box-shadow:0 0 0 2.5px #2f9fd0}.b3 #bd .rec.b3up:not(:has(.star)){padding-left:12px}.b3 #bd .tray,.b3 #bd .spanel{background:none;border-color:transparent;box-shadow:none}',
    '.b3 #bd .plaque.b3up{background:none}.b3 #bd .plaque.b3up:not(.tgt){box-shadow:none}.b3 #bd .card:not(.mini):not(.on):not(.tgt):not(.can):not([data-what=bonus]){box-shadow:0 3px 0 #d8c49c,0 5px 6px rgba(74,45,50,.38)}',
    // one step at a time: what cannot be used in this step steps back (it can still be touched and read)
    '.b3 #bd.b3step :is(.rec:not(.tgt),.ghead,.favor.quiet,.stone.quiet,.ptag.on-felt.quiet,.seat:not(.give):not(.tgt):not(.active),.spanel){opacity:.7}',
    '.b3 #bd .ptag:not(.on-felt){color:#143238;opacity:1}',
    '.b3 #bd .src .star{visibility:hidden}.b3 #bd .src.cr .star{visibility:visible}.b3 #bd .ghead .gem{visibility:hidden}'].join('\n'); D.head.appendChild(css);

  function box(e) { return { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }; }
  function at(o, x, y, z) { o.position.set(x, -y, z || 0); return o; }
  function rise(y) { return (V.cy - y) / V.H; }   // how far a thing of height 1 reaches up on the screen
  function tall(px, y) { return px / (rise(y) + px / V.H); }   // the height that looks px high on the screen when it stands at y

  // ---- the book itself: built again only when the table gets another shape
  function book() {
    var b = bd.querySelector('.board'), rv = bd.querySelector('.riverbed'), wk = bd.querySelector(':scope>.slot.wk,:scope>.eternal.woke'), pl = [].filter.call(kids('.plaque'), function (e) { return e.dataset.plaque !== '3'; }), g = new T.Group(), M = P.M; base = g; S.add(g); waterM = null; if (!b) return;
    var q = box(b), w = wk && box(wk), port = V.port, floor = port ? 36 : 44, top = w ? w.y + w.h - floor : q.y, r = rv && box(rv), h = q.y + q.h - top, x = q.x, W = q.w; V.floor = floor;
    var hole = r && { x: r.x - x, y: q.y + q.h - r.y - r.h, w: r.w, h: r.h, r: 9 }, lanes = pl.map(function (e) { var p = box(e); return { x: p.x - x - 3, y: p.y - top - 2, w: W - 2 * (p.x - x) + 6, h: p.h + 4 }; });
    if (w) { var nine = [].map.call(kids('.slot.wk,:scope>.eternal.woke'), box).sort(function (a, b) { return a.x - b.x; }); for (var j = 0; j + 2 < nine.length; j += 3) lanes.push({ x: nine[j].x - x - 3, y: 5, w: nine[j + 2].x + w.w - nine[j].x + 6, h: floor - 8 }); nine.forEach(function (n) { lanes.push({ x: n.x - x + 3, y: 5, w: n.w - 6, h: port ? 15 : 19, r: port ? 7 : 9, c: '#fffaf0' }); }); }   // three times three places, each group before its Star
    var tx = P.pageTex(W, h, lanes); tx.repeat.set(1 / W, 1 / h);
    var page = P.mesh(P.slab(W, h, 9, 7, hole), [P.lam(0xffffff, { map: tx }), M.edge], 0, 1); page.position.set(x, -(q.y + q.h), -9);
    var cover = P.mesh(P.slab(W + 8, h + 4, 7, 9), M.cover, 0, 1); cover.position.set(x - 4, -(q.y + q.h) - 4, -17); g.add(page, cover);
    [].forEach.call(kids('.tray,.spanel'), function (e) { var p = box(e), n = P.mesh(P.slab(p.w, p.h, 7, 12), [P.M.leaf, P.M.edge], 0, 1); n.position.set(p.x, -p.y - p.h, -7); g.add(n); });   // the loose leaves beside the book
    if (r) { var wt = P.water(r.w + 6, r.h + 6); wt.position.set(r.x + r.w / 2, -(r.y + r.h / 2), -8); waterM = wt.material; g.add(wt); }
    if (w) {   // the upright page: the garden of the house at night, folded up behind the woken Sleepers
      var up = top - q.y - (port ? 0 : 2), ht = tall(up, top), wall = P.mesh(P.slab(W, ht, 5, 10), M.cream, 1, 1); wall.rotation.x = Math.PI / 2; at(wall, x, top, 0); g.add(wall);
      P.picture(A + 'r-gate.webp', function (im) {
        if (base !== g) return; var k = 2, iw = W - 10, ih = ht - 5, c = P.canvas(iw * k, ih * k), e = c.getContext('2d'), s = c.height / 440, one = 1680 * s, i; e.fillStyle = '#fdf3df'; e.fillRect(0, 0, c.width, c.height); e.beginPath(); e.roundRect(0, 0, c.width, c.height, 14); e.clip();
        for (i = 0; i * one < c.width; i++) { e.save(); e.translate((i + i % 2) * one, 0); e.scale(i % 2 ? -1 : 1, 1); e.drawImage(im, 0, 215, 1680, 440, 0, 0, one + 1, c.height); e.restore(); }
        var f = P.mesh(P.keep(new T.PlaneGeometry(iw, ih)), P.lam(0xffffff, { map: P.tex(c) }), 0, 1); f.rotation.x = Math.PI / 2; at(f, x + W / 2, top + 5.2, ih / 2); g.add(f); draw();
      });
    }
  }

  // ---- everything that comes and goes, read from the drawn table
  function person(e) {
    var id = e.dataset.eid, woke = e.classList.contains('woke'), im = e.querySelector('.art'), src = im && im.getAttribute('src'), q = box(e), own = !/media\/sl-/.test(src || ''); if (!src) return null;
    var key = [woke, src, q.w, q.h].join(), p = ppl[id], lab = e.querySelector('.curse'), lh = lab ? lab.offsetHeight : 0, feet = woke ? q.y + q.h - (port() ? 17 : 22) : q.y + q.h - lh - 4;
    if (!p) p = ppl[id] = { a: 1, x: q.x + q.w / 2, y: feet };
    if (p.key !== key) {
      var old = p.o, wasBed = p.key && !p.woke; if (old) S.remove(old); p.key = key;
      if (woke) {
        var up = q.h - (port() ? 17 : 22) + (port() ? 2 : 0), h = tall(up, feet), mood = e.querySelector('.gem') ? 'happy' : 'grump', w = up * 2 / 3 * .97, more = MORE.indexOf(' ' + id + ' ') >= 0, there = !own && (more || FIGS.indexOf(' ' + id + ' ') >= 0), J = more ? 'models/jr-' : A;
        p.o = P.stand(w, h, function (ok) { if (there) P.cutout(J + 'f-' + id + '-' + mood + '.webp', /lantern|coil/.test(id) ? null : J + 'a-' + id + '.webp', up * V.s * R.getPixelRatio(), ok); else P.framed(src, ok); });
        if (e.querySelector('.gem')) { var G = P.gem(port() ? 6.5 : 10); G.rotation.x = -Math.PI / 2; at(G, 0, -h * .06, 7); p.o.fold.add(G); }
        p.hi = Math.PI / 2; p.lo = wasBed ? .1 : p.woke ? p.hi : .1;
      } else {
        var th = .62, k = rise(feet), px = feet - q.y + 2, d = px / (Math.cos(th) + k * Math.sin(th)); p.o = P.bed(q.w - 4, d, src, d / px); p.hi = p.lo = th;
      }
      p.woke = woke; p.an = p.hi; S.add(p.o); if (wasBed || (woke && !p.first)) move(p, wasBed);
      p.first = 1;
    }
    p.tx = q.x + q.w / 2; p.ty = feet; if (!p.t0) { p.x = p.tx; p.y = p.ty; }
    if (!woke) { var lift = e.classList.contains('tgt') || e.classList.contains('stir'); p.o.back.material = lift ? P.M.gold : P.M.cream; p.o.back.scale.set(lift ? 1.09 : 1, lift ? 1.05 : 1, 1); p.an = lift ? .92 : p.hi; }
    p.seen = 1; e.classList.add('b3e'); return p;
  }
  function port() { return V.port; }
  function move(p, far) { if (still()) return; p.t0 = performance.now(); p.x0 = far ? p.x : null; p.y0 = p.y; }
  function still() { return calm.matches || !U.anim; }
  function put(o) { bits.push(o); S.add(o); return o; }
  function lift(e, z, m) {   // a piece of the table gets a block under it and moves up with it; asked again for the same piece it stands where it stood
    var q = box(e); q.y -= parseFloat(e.style.marginTop) || 0; var t = P.mesh(P.slab(q.w, q.h, z, 8), m, 1, 1); t.position.set(q.x, -q.y - q.h, 0); put(t);
    e.style.marginTop = -z * rise(q.y + q.h / 2) + 'px'; e.classList.add('b3up'); return q;
  }
  function sync() {
    if (!R) return; var r = tb.getBoundingClientRect(), s = r.width / tb.offsetWidth, b = bd.querySelector('.board'); V.port = tb.classList.contains('port');
    var now = [innerWidth, innerHeight, r.left, r.top, s, b && [b.offsetTop, b.offsetHeight], kids('.plaque').length, !!bd.querySelector(':scope>.slot.wk,:scope>.eternal.woke'), !!bd.querySelector('.riverbed'), [].map.call(kids('.tray,.spanel'), function (e) { return e.offsetTop + ',' + e.offsetHeight; })].join();
    if (now !== sig) { sig = now; lens(r.left, r.top, s); if (base) S.remove(base); Object.keys(ppl).forEach(function (k) { S.remove(ppl[k].o); }); ppl = {}; book(); }
    bits.forEach(function (o) { S.remove(o); }); bits = []; spin = [];
    Object.keys(ppl).forEach(function (k) { ppl[k].seen = 0; });
    kids(':scope>.eternal').forEach(person);
    Object.keys(ppl).forEach(function (k) { if (!ppl[k].seen) { S.remove(ppl[k].o); delete ppl[k]; } });
    kids('.slot.tgt').forEach(function (e) {   // where my card may go: the space folds up out of the page
      if (e.classList.contains('dpile') || e.classList.contains('cs')) return; var dead = e.classList.contains('dead');
      lift(e, V.port ? 6 : 7, dead ? P.M.deadTop || (P.M.deadTop = P.lam(0xf4c4b8)) : [P.M.gold, P.M.goldSide]);
    });
    kids('.plaque').forEach(function (e) {   // the names of the rows are wooden signs
      lift(e, V.port ? 4 : 5, e.classList.contains('river') ? [P.M.pool, P.M.poolSide] : [P.M.wood, P.M.woodSide]);
    });
    var step = !!bd.querySelector('.slot.tgt,.eternal.tgt'); bd.classList.toggle('b3step', step);
    kids('.src:not(.cr)').forEach(function (e) { var q = box(e), st = e.querySelector('.star'), n = V.port ? 10.5 : 16, aim = e.classList.contains('aim') || (st && st.classList.contains('aim')); put(at(P.star(aim ? n * 1.25 : n, aim || (st && st.classList.contains('lit'))), q.x + q.w / 2, q.y + q.h - n * .4, n * .95)); });
    var gh = bd.querySelector('.ghead .gem'); if (gh) { var hb = box(gh), pb = box(gh.parentNode); spin.push(put(at(P.gem(9), pb.x + hb.x + hb.w / 2, pb.y + hb.y + hb.h, 0))); }
    kids(step ? '.rec.tgt' : '.rec.can,.rec.tgt').forEach(function (e) {   // a Gem I can pay for: its slip folds up and the stone stands on it
      var z = 5, q = lift(e, z, [P.M.slip, P.M.slipSide]);
      spin.push(put(at(P.gem(V.port ? 5.5 : 8), q.x + (V.port ? 8 : 16), q.y + q.h / 2 + (V.port ? 6 : 8), z)));
    });
    draw();
  }
  function lens(ox, oy, s) {   // straight down, but the eye stands far below the page's foot: the page is seen true to scale, everything that stands shows its front
    var land = !V.port; V.H = land ? 1500 : 1000; V.cx = land ? 640 : 200; V.cy = land ? 1640 : 1130; V.s = s;
    var n = 200, k = n / V.H, l = -ox / s, t = -oy / s; cam.position.set(V.cx, -V.cy, V.H); cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective((l - V.cx) * k, (l + innerWidth / s - V.cx) * k, (V.cy - t) * k, (V.cy - t - innerHeight / s) * k, n, V.H + 100); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    R.setPixelRatio(Math.max(1.5, Math.min(2, devicePixelRatio || 1))); R.setSize(innerWidth, innerHeight);
    var c = sun.shadow.camera, z = land ? 520 : 330; c.left = -z; c.right = z; c.top = z; c.bottom = -z; c.near = 100; c.far = 1600; c.updateProjectionMatrix(); var mx = land ? 640 : 200, my = land ? 290 : 240; sun.target.position.set(mx, -my, 0); sun.position.set(mx - 330, -my - 300, 800); sun.target.updateMatrixWorld();
  }

  // ---- drawing: only when something changed; between that the water ticks, and slower and slower on a machine that cannot follow
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function draw() { dirty = 1; if (!raf && R) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0; clearTimeout(tick); if (!R || lost) return; if (due && now - due > 70) pace = Math.min(8000, pace * 2); due = 0; var flow = waterM && !still(), run = false;
    if (D.hidden) return;
    Object.keys(ppl).forEach(function (k) {
      var p = ppl[k], o = p.o, t = 1, a = p.an;
      if (p.t0) { t = Math.min(1, (performance.now() - p.t0) / (850 / Math.max(1, U.speed))); if (t < 1) run = true; else p.t0 = 0; }
      if (p.woke && t < 1) { var e = ease(t); if (p.x0 != null) { p.x = p.x0 + (p.tx - p.x0) * e; p.y = p.y0 + (p.ty - p.y0) * e; } else { p.x = p.tx; p.y = p.ty; } a = p.lo + (p.hi - p.lo) * e + Math.sin(t * Math.PI) * .12; }
      else { p.x = p.tx; p.y = p.ty; }
      at(o, p.x, p.y, p.woke ? .5 + Math.sin(t * Math.PI) * 14 : 1.5); o.fold.rotation.x = a;
    });
    if (waterM) waterM.uniforms.t.value = flow ? performance.now() / 1000 : 0; if (flow) spin.forEach(function (g) { g.rotation.z = performance.now() / 2600; });
    R.shadowMap.needsUpdate = !!(dirty || run); dirty = 0; R.render(S, cam);
    if (run) draw(); else if (flow) tick = setTimeout(function () { due = performance.now(); if (!raf && R) raf = requestAnimationFrame(frame); }, pace);
  }

  // ---- open and close: the table is on the screen, or everything is given back
  function open() {
    if (R || lost) return; cv = D.createElement('canvas'); cv.id = 'book3d'; cv.setAttribute('aria-hidden', 'true');
    try { R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { R = null; return; }
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (R) { lost = true; close(); } });
    S = new T.Scene(); cam = new T.PerspectiveCamera(); S.add(new T.AmbientLight(0xffffff, 2.45)); sun = new T.DirectionalLight(0xffffff, 1.05); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.002; sun.shadow.normalBias = .6; sun.shadow.radius = 3; S.add(sun, sun.target);
    P.mats(); P.onload = draw; tb.before(cv); de.classList.add('b3'); V.tall = innerHeight / innerWidth > 1.15; de.style.setProperty('--b3n', V.tall ? '16px' : '20px'); de.style.setProperty('--b3l', V.tall ? '15px' : '19px'); sig = ''; U.b3 = true; U.fit(); plain(); eye.observe(bd, { childList: true }); sync();
  }
  function plain() { var a = U.anim; U.anim = false; U.render(); U.anim = a; }
  function close() {
    if (!R) return; eye.disconnect(); cancelAnimationFrame(raf); clearTimeout(tick); raf = 0; var r = R; R = null; P.free(); r.dispose(); if (!lost) r.forceContextLoss(); cv.remove(); S = base = waterM = null; ppl = {}; bits = []; spin = [];
    de.classList.remove('b3'); bd.classList.remove('b3step'); U.b3 = false; U.fit(); plain();
  }
  var eye = new MutationObserver(sync);
  function look() { var away = getComputedStyle(tb).visibility === 'hidden'; if (away) close(); else open(); }
  new MutationObserver(look).observe(D.body, { childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  D.addEventListener('visibilitychange', function () { if (!D.hidden && R) draw(); });
  window.BOOK3D = { info: function () { return R && { calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures, ratio: R.getPixelRatio() }; }, lose: function () { if (R) R.forceContextLoss(); }, get on() { return !!R; } };
  look();
})();
