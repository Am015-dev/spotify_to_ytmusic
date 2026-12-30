// ===== GX journey: the story as a drawn place you travel through (opt-in; see CAMPAIGN.md 5) =====
// Used by gx-campaign.js when a game passes GXC.init({journey: {...}}). It draws the map, the stop card and the result; rules, saves and
// unlocks stay in gx-campaign.js. The game supplies the scenery (SVG strings), the figures and a few hooks; there is nothing game-specific here.
(function (root) {
  'use strict';
  var GXJ = {}, doc = root && root.document, A = null, BUSY = false, W = null, SHOWN = null;   // W: what is on screen now
  var LV = ['easy', 'medium', 'hard'], AI = ['easy', 'normal', 'hard'], STRENGTH = { easy: 'Easy rival', normal: 'Good rival', hard: 'Tough rival' };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function btn(cls, html, on) { var b = el('button', cls, html); b.type = 'button'; b.addEventListener('click', on); return b; }
  function J() { return A.opts().journey; }
  function st(c) { return A.progress().ch[c.id] || {}; }
  function level() { var l = A.progress().level; return LV.indexOf(l) < 0 ? 'medium' : l; }
  function current() { var l = A.chapters(); for (var i = 0; i < l.length; i++) if (!st(l[i]).beaten) return i; return -1; }
  function actOf(c) { return A.data().acts.filter(function (a) { return a.act === c.act; })[0] || {}; }
  function wide() { return root.innerWidth >= 900 && root.innerWidth > root.innerHeight; }
  function marks(n) { return '<span class="gxj-marks" role="img" aria-label="' + n + ' of 3 ' + J().markName + 's">' + [0, 1, 2].map(function (i) { return '<svg viewBox="0 0 24 20" aria-hidden="true">' + J().mark(i < n) + '</svg>'; }).join('') + '</span>'; }
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  GXJ.attach = function (api) { A = api; };

  // the chapter as it is really played: the easier offer, then the level of the whole journey, then the game's own changes
  GXJ.prepare = function (c, easy, lv) {
    var d = A.resolve(c, easy), l = lv || level(), i = AI.indexOf(d.opponent.aiLevel) + LV.indexOf(l) - 1;
    d.level = l; d.opponent.aiLevel = AI[Math.max(0, Math.min(2, i))];
    if (J().levelSetup) J().levelSetup(d, l);
    return d;
  };

  // ------------------------------------------------------------------ the road: one smooth curve through every stop
  function segs(p) {
    var out = [];
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      out.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]);
    }
    return out;
  }
  GXJ.segs = segs;
  function path(s) { return s.map(function (q, i) { return (i ? '' : 'M' + q[0].join(' ')) + 'C' + [q[1], q[2], q[3]].map(function (v) { return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join(' '); }).join(''); }

  // ------------------------------------------------------------------ pieces
  function puck(x, y, r, cls) { return '<g class="gxj-puck ' + cls + '"><ellipse class="sh" cx="' + (x + 3) + '" cy="' + (y + r * .42) + '" rx="' + r * 1.08 + '" ry="' + r * .86 + '"/><ellipse class="rim" cx="' + x + '" cy="' + (y + r * .24) + '" rx="' + r + '" ry="' + r * .78 + '"/><ellipse class="top" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * .78 + '"/><ellipse class="in" cx="' + x + '" cy="' + y + '" rx="' + r * .8 + '" ry="' + r * .6 + '"/></g>'; }
  function figure(f, x, y, h) {   // a cut-out that stands with its feet on (x, y)
    if (!f) return '';
    var w = h * f.ar, m = h * 1.25; if (w > m) { w = m; h = w / f.ar; }
    return '<ellipse class="gxj-sh" cx="' + x + '" cy="' + y + '" rx="' + w * .36 + '" ry="' + w * .11 + '"/><image href="' + esc(f.src) + '" x="' + (x - w / 2) + '" y="' + (y - h * .97) + '" width="' + w + '" height="' + h + '"/>';
  }
  function stopSVG(L, c, i, cur, at) {
    var p = L.stops[i], x = p[0], y = p[1], u = L.u, s = st(c), done = !!s.beaten, next = i === cur, here = i === at, r = (next || here ? 40 : c.boss ? 33 : 28) * u, h = '';
    var cls = done ? 'done' : next ? 'next' : 'locked';
    h += '<circle class="gxj-hit" cx="' + x + '" cy="' + y + '" r="' + 34 * u + '"/>' + puck(x, y, r, cls);
    if (done && !here) h += figure(J().figure(c.opponent.cast), x, y + 6 * u, (c.boss ? 84 : 62) * u);
    if (!done && !here) h += '<text class="gxj-num" x="' + x + '" y="' + (y + 7.5 * u) + '" font-size="' + 21 * u + '">' + (i + 1) + '</text>';
    if (done) {   // a small plate: the number and what was earned
      var pw = 92 * u, py = y + r * .78 + 7 * u;
      h += '<g><rect class="gxj-plate" x="' + (x - pw / 2) + '" y="' + py + '" width="' + pw + '" height="' + 25 * u + '" rx="' + 9 * u + '"/><text class="gxj-num d" x="' + (x - pw / 2 + 15 * u) + '" y="' + (py + 18.5 * u) + '" font-size="' + 17 * u + '">' + (i + 1) + '</text>' +
        [0, 1, 2].map(function (k) { return '<svg x="' + (x - pw / 2 + (28 + k * 20) * u) + '" y="' + (py + 5 * u) + '" width="' + 18 * u + '" height="' + 15 * u + '" viewBox="0 0 24 20">' + J().mark(k < s.stars) + '</svg>'; }).join('') + '</g>';
    }
    return '<g class="gxj-stop ' + cls + (c.boss ? ' boss' : '') + '" data-stop="' + i + '" role="button" tabindex="0" aria-label="Stop ' + (i + 1) + ', ' + esc(c.title) + (c.boss ? ', boss' : '') + (done ? ', done, ' + s.stars + ' of 3 ' + J().markName + 's' : next ? ', next' : ', not open yet') + '">' + h + '</g>';
  }

  // ------------------------------------------------------------------ the map
  // o.at: the stop my piece stands on when it is not the next one (just after a game); then there is no callout
  GXJ.map = function (o) {
    o = o || {};
    var list = A.chapters(), cur = current(), at = o.at != null ? o.at : cur < 0 ? list.length - 1 : cur, isW = wide(), L = isW ? J().wide : J().tall, got = 0;
    L.u = isW ? Math.max(1.15, .96 * L.w / root.innerWidth) : 1;   // pieces and numbers stay readable on a small laptop
    list.forEach(function (c) { got += st(c).stars || 0; });
    var s = A.screen(), head = el('header', 'gxj-head');
    var back = btn('gxj-ib', BACK, function () { A.exit(); }); back.setAttribute('aria-label', 'Back to the title'); back.setAttribute('data-gxc-esc', ''); head.appendChild(back);
    head.appendChild(el('div', 'gxj-t', '<h2>' + esc(A.data().title) + '</h2><p><span>' + (cur < 0 ? 'All ' + list.length + ' stops done' : 'Stop ' + (cur + 1) + ' of ' + list.length) + '</span><span>' + got + ' of ' + list.length * 3 + ' ' + J().markName + 's</span></p>'));
    var lv = el('div', 'gxj-lv'); lv.setAttribute('role', 'group'); lv.setAttribute('aria-label', 'How hard the whole journey is');
    LV.forEach(function (k) { var b = btn('', cap(k), function () { A.progress().level = k; A.save(); lv.querySelectorAll('button').forEach(function (e) { e.setAttribute('aria-pressed', e === b); }); }); b.setAttribute('aria-pressed', k === level()); lv.appendChild(b); });
    head.appendChild(lv);
    if (J().buttons) { var bx = el('div', 'gxj-bx'); J().buttons().forEach(function (b) { bx.appendChild(b); }); head.appendChild(bx); }
    s.appendChild(head);

    var pts = (L.start ? [L.start] : []).concat(L.stops), off = L.start ? 1 : 0, sg = segs(pts), walked = sg.slice(0, at + off), ahead = sg.slice(at + off), full = path(sg), h = L.under();
    h += '<g class="gxj-road"><path class="edge" d="' + full + '"/><path class="base" d="' + full + '"/>' + (ahead.length ? '<path class="ahead" d="' + path(ahead) + '"/>' : '') + (walked.length ? '<path class="walk-e" d="' + path(walked) + '"/><path class="walk" d="' + path(walked) + '"/>' : '') + '</g>' + L.over();
    list.forEach(function (c, i) { var b = L.boss[i]; if (c.boss && !st(c).beaten && b) h += '<g class="gxj-bossfig" data-boss="' + i + '">' + figure(J().figure(c.opponent.cast), b[0], b[1], b[2]) + '</g>'; });
    list.map(function (c, i) { return i; }).sort(function (a, b) { return L.stops[a][1] - L.stops[b][1]; }).forEach(function (i) { h += stopSVG(L, list[i], i, o.at != null ? -1 : cur, at); });
    var me = J().me(), mh = (isW ? 84 : 86) * L.u;
    h += '<g class="gxj-me" aria-hidden="true">' + figure(me, 0, 8 * L.u, mh) + '</g>';
    var map = el('div', 'gxj-map ' + (isW ? 'wide' : 'tall')), world = el('div', 'gxj-world', '<svg class="gxj-svg" viewBox="0 0 ' + L.w + ' ' + L.h + '" role="group" aria-label="Map of the journey">' + h + '</svg>');
    if (L.bleed) map.style.background = L.bleed;
    map.appendChild(world); s.appendChild(map);
    var svg = world.firstChild, mg = svg.querySelector('.gxj-me'), put = function (q) { mg.setAttribute('transform', 'translate(' + q[0] + ' ' + q[1] + ')'); };
    put(L.stops[at]);
    svg.querySelectorAll('.gxj-stop').forEach(function (g) {
      var go = function () { GXJ.card(list[+g.dataset.stop]); };
      g.addEventListener('click', go); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    W = { L: L, wide: isW, svg: svg, world: world, map: map, head: head, back: back, put: put, sg: sg, off: off, at: at, o: o };
    signs(); if (!isW) map.scrollTop = L.stops[at][1] / L.h * svg.getBoundingClientRect().height - map.clientHeight * .6;
    if (o.at == null) callout(cur);
    SHOWN = { w: root.innerWidth, h: root.innerHeight, l: world.offsetWidth };
  };

  // where a point of the drawing is, in pixels of the world element
  function px(x, y) { var m = W.svg.getScreenCTM(), b = W.world.getBoundingClientRect(), z = b.width / W.world.offsetWidth || 1; return [(x * m.a + m.e - b.left) / z, (y * m.d + m.f - b.top) / z, m.a / z]; }   // z: the root zoom of gx-wide.js
  function signs() {
    A.data().acts.forEach(function (a, i) {
      var q = W.L.signs[i], p = px(q[0], q[1]), e = el('div', 'gxj-sign', '<b>' + esc(a.title) + '</b>'); W.world.appendChild(e);
      var w = e.offsetWidth, x = Math.max(8, Math.min(p[0] - w / 2, W.world.clientWidth - w - 8));
      e.style.left = x + 'px'; e.style.top = Math.min(p[1] - e.offsetHeight, W.world.clientHeight - e.offsetHeight - 10) + 'px';
    });
  }
  // the next stop's plate: beside the stop, on the side where it hides least
  function callout(cur) {
    var list = A.chapters(), c = list[cur], L = W.L, e = el('div', 'gxj-call');
    if (!c) { e.innerHTML = '<small>Journey done</small><b>' + esc(J().done || 'You walked the whole road.') + '</b>'; cur = list.length - 1; }
    else { e.innerHTML = '<small>Stop ' + (cur + 1) + (c.boss ? ', boss' : '') + '</small><b>' + esc(c.title) + '</b>'; e.appendChild(btn('gxj-go', 'Play', function () { GXJ.card(c); })); }
    W.world.appendChild(e);
    var p = px(L.stops[cur][0], L.stops[cur][1]), k = p[2] * L.u, w = e.offsetWidth, h = e.offsetHeight, R = 50 * k, up = 100 * k, best = null, bw = W.world.clientWidth, top = W.wide ? 0 : W.map.scrollTop, bh = W.wide ? W.world.clientHeight : top + W.map.clientHeight, keep = [];
    L.stops.forEach(function (q, i) { var a = px(q[0], q[1]), near = Math.abs(i - cur) < 3 ? 3 : 2; keep.push([a[0] - 38 * k, a[1] - (st(list[i]).beaten ? 60 : 28) * k, a[0] + 38 * k, a[1] + 46 * k, i === cur ? 9 : near]); });
    keep.push([p[0] - 52 * k, p[1] - up, p[0] + 52 * k, p[1] + 36 * k, 9]);
    Object.keys(L.boss).forEach(function (i) { if (st(list[i]).beaten) return; var b = L.boss[i], a = px(b[0], b[1]), hh = b[2] * p[2]; keep.push([a[0] - hh * .5, a[1] - hh, a[0] + hh * .5, a[1], 2]); });
    W.world.querySelectorAll('.gxj-sign').forEach(function (n) { keep.push([n.offsetLeft, n.offsetTop, n.offsetLeft + n.offsetWidth, n.offsetTop + n.offsetHeight, 2]); });
    (L.quiet || []).forEach(function (q) { var a = px(q[0], q[1]), z = px(q[2], q[3]); keep.push([a[0], a[1], z[0], z[1], 6]); });   // scenery that must stay in sight
    for (var n = 0; n < 72; n++) {   // places round the stop, near ones first
      var an = (n % 24) / 24 * Math.PI * 2, far = 1 + Math.floor(n / 24) * .45, cx = p[0] + Math.cos(an) * (R + 8 + w / 2) * far, cy = p[1] - 30 * k + Math.sin(an) * (66 * k + 8 + h / 2) * far;
      var x = Math.max(8, Math.min(cx - w / 2, bw - w - 8)), y = Math.max(top + 8, Math.min(cy - h / 2, bh - h - 8)), cost = Math.floor(n / 24) * (L.near || 500) + Math.abs(Math.sin(an)) * 120;
      keep.forEach(function (b) { cost += Math.max(0, Math.min(x + w, b[2]) - Math.max(x, b[0])) * Math.max(0, Math.min(y + h, b[3]) - Math.max(y, b[1])) * b[4]; });
      if (!best || cost < best[0]) best = [cost, x, y];
    }
    e.style.left = best[1] + 'px'; e.style.top = best[2] + 'px';
  }

  // my piece walks from one stop to the next
  function walk(from, to) {
    return new Promise(function (done) {
      var s = W && W.sg[from + W.off], still = root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (!s || to !== from + 1 || still) return done();
      var q = doc.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', path([s])); var len = q.getTotalLength(), t0 = null, ms = 900;
      var trail = W.svg.querySelector('.gxj-road'), grow = q.cloneNode(); grow.setAttribute('class', 'walk'); grow.setAttribute('stroke-dasharray', len + ' ' + len); trail.appendChild(grow);
      var end = setTimeout(done, ms + 600);   // a hidden tab gets no frames: never wait for them
      requestAnimationFrame(function f(t) {
        if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3), a = q.getPointAtLength(len * e);
        W.put([a.x, a.y - Math.abs(Math.sin(e * Math.PI * 3)) * 9]); grow.setAttribute('stroke-dashoffset', len * (1 - e));
        if (k < 1) requestAnimationFrame(f); else { clearTimeout(end); done(); }
      });
    });
  }

  // ------------------------------------------------------------------ a card over the map
  function sheet(label, html, buttons, onShut) {
    shut(); if (!W) GXJ.map();
    var sc = el('div', 'gxj-scrim'), c = el('section', 'gxj-card'), body = el('div', 'gxj-cb', html), row = el('div', 'gxj-row');
    c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', label); c.appendChild(body);
    buttons.forEach(function (b) { row.appendChild(b); }); c.appendChild(row);
    if (onShut) { var x = btn('gxj-x', X, onShut); x.setAttribute('aria-label', 'Close'); x.setAttribute('data-gxc-esc', ''); c.appendChild(x); W.back.removeAttribute('data-gxc-esc'); sc.addEventListener('click', function (e) { if (e.target === sc) onShut(); }); }
    else W.back.removeAttribute('data-gxc-esc');
    sc.appendChild(c); W.map.parentNode.appendChild(sc); W.head.inert = W.map.inert = true;
    if (row.firstChild) row.firstChild.focus();
  }
  function shut() { if (!W) return; var s = W.map.parentNode && W.map.parentNode.querySelector('.gxj-scrim'); if (s) s.remove(); W.head.inert = W.map.inert = false; W.back.setAttribute('data-gxc-esc', ''); }
  GXJ.sheet = sheet; GXJ.shut = shut;
  function reward(c) { return (c.unlock || []).filter(function (u) { return J().showReward ? J().showReward(u) : u.type !== 'act' && u.type !== 'portrait' && u.type !== 'title'; }).map(function (u) { return u.text; }); }
  function face(c) { var f = (J().face || J().figure)(c.opponent.cast); return f ? '<img class="gxj-face" src="' + esc(f.src) + '" alt="">' : ''; }

  GXJ.card = function (c) {
    if (!W || !W.svg.isConnected) GXJ.map();
    var list = A.chapters(), i = list.indexOf(c), open = A.isOpen(c), s = st(c), d = GXJ.prepare(c), n = (c.setup && c.setup.n) || 2;
    var start = [c.stop.also, J().startLine && J().startLine(d)].filter(Boolean).join(' '), rw = s.beaten ? [] : reward(c), more = c.stars.slice(1).map(function (x) { return low(x.text); });
    var h = '<p class="gxj-k">Stop ' + (i + 1) + ', ' + esc(actOf(c).title) + '</p><h3>' + esc(c.title) + '</h3><div class="gxj-who">' + face(c) + '<div><b>' + esc(c.opponent.name) + '</b><span>' + (c.boss ? 'Boss. ' : '') + (J().whoLine ? esc(J().whoLine(d)) : STRENGTH[d.opponent.aiLevel] + (n > 2 ? ' and ' + (n - 2) + ' more ' + (J().extra || 'rival') + (n > 3 ? 's' : '') : '')) + '</span></div></div>' +
      '<p class="gxj-line">' + esc(c.stop.line) + '</p><dl><dt>Goal</dt><dd>' + esc(d.goal.text) + '</dd><dt>New</dt><dd>' + esc(c.stop.new) + '</dd>' + (start ? '<dt>Start</dt><dd>' + esc(start) + '</dd>' : '') + (rw.length ? '<dt>Prize</dt><dd>' + esc(rw.join('. ')) + '</dd>' : '') + '</dl>' +
      '<div class="gxj-more">' + marks(s.stars || 0) + '<span>' + (s.beaten && s.lv ? 'Won on ' + cap(s.lv) + '. ' : '') + (s.stars === 3 ? 'All three ' + J().markName + 's.' : '1 for the goal. More: ' + esc(more.join(', ')) + '.') + '</span></div>';
    var b = [];
    if (open) { b.push(btn('gxj-go', s.beaten ? 'Play again' : 'Play', function () { GXJ.play(c.id); })); if (s.losses >= 2 && !s.beaten) { b.push(btn('gxj-sec', 'Easier game', function () { GXJ.play(c.id, { easy: true }); })); if (list[i + 1]) b.push(btn('gxj-sec', J().passL || 'Go on', function () { pass(c); shut(); GXJ.map(); GXJ.card(list[i + 1]); })); } }
    else h += '<p class="gxj-lock">Win stop ' + i + ' first.</p>';
    if (J().cardButtons) b = b.concat(J().cardButtons(c));   // the game's own buttons, e.g. free extra games at a stop that is done
    sheet(c.title, h, b, shut);
  };

  function pass(c) { var s = A.rec(c.id); s.beaten = s.passed = true; s.stars = s.stars || 0; A.save(); }   // never stuck: after two losses the road goes on; a later win still brings the prize

  GXJ.play = function (id, opt) {
    var c = A.byId(id); if (BUSY || !c || !A.isOpen(c)) return Promise.resolve();
    BUSY = true;
    var d = GXJ.prepare(c, opt && opt.easy), s = A.rec(c.id); s.tries = (s.tries || 0) + 1; A.progress().last = c.id; A.save();
    return Promise.resolve().then(function () { return J().beforeStop && J().beforeStop(d); }).catch(function () { }).then(function () { BUSY = false; W = null; A.start(d); });
  };

  // after a game: what came of it, on the map; a first win ends with my piece walking on. Resolves next | map | retry | easier
  GXJ.result = function (r) {
    if (!J().afterStop) return result(r);
    return Promise.resolve().then(function () { return J().afterStop(r.def, r); }).catch(function () { }).then(function () { return result(r); });
  };
  function result(r) {
    var list = A.chapters(), i = list.indexOf(A.byId(r.def.id)), c = list[i], n = i + 2, last = i === list.length - 1, rw = reward({ unlock: r.unlocks });
    GXJ.map({ at: i });
    return new Promise(function (done) {
      var once = false, pick = function (v) { return function () { if (once) return; once = true; shut(); (r.won && r.first ? walk(i, i + 1) : Promise.resolve()).then(function () { done(v); }); }; };
      var more = c.stars.map(function (x, k) { return r.got && !r.got[k] ? low(x.text) : null; }).filter(Boolean);
      var h = '<p class="gxj-k">' + esc(c.title) + '</p><h3>' + (r.won ? 'Stop ' + (i + 1) + ' done' : 'Not this time') + '</h3><div class="gxj-who res">' + face(c) + (r.won ? marks(r.stars) : '') + (r.won && J().built ? J().built(r.def, r) : '') + '</div>' +
        '<p class="gxj-line">' + esc(r.won ? c.stop.after : (J().lostLine ? J().lostLine(c) : (c.boss || c.setup.n < 3 ? c.opponent.name + ' keeps' : 'The rivals keep') + ' the road closed for now.')) + '</p><dl>' + (r.won ? '' : '<dt>Goal</dt><dd>' + esc(c.goal.text) + '</dd>') + (rw.length ? '<dt>Prize</dt><dd>' + esc(rw.join('. ')) + '</dd>' : '') + (J().earned && J().earned(r) ? '<dt>Earned</dt><dd>' + esc(J().earned(r)) + '</dd>' : '') + (r.won && more.length ? '<dt>Next time</dt><dd>' + esc(cap(more.join(', '))) + '.</dd>' : '') + '</dl>';
      var b = r.won ? [btn('gxj-go', last ? 'See the map' : 'On to stop ' + n, pick(last ? 'map' : 'next'))] : [btn('gxj-go', 'Try again', pick('retry'))];
      if (!r.won && r.losses >= 2) { b.push(btn('gxj-sec', 'Easier game', pick('easier'))); if (!last && !st(c).beaten) b.push(btn('gxj-sec', J().passL || 'Go on', function () { if (once) return; once = true; pass(c); shut(); walk(i, i + 1).then(function () { done('next'); }); })); }
      if (!last || !r.won) b.push(btn('gxj-sec', 'Map', pick('map')));
      sheet(r.won ? 'Stop done' : 'Stop lost', h, b);
    });
  }

  if (root && root.addEventListener) root.addEventListener('resize', function () {
    if (!W || !W.svg.isConnected || !SHOWN || (SHOWN.w === root.innerWidth && SHOWN.h === root.innerHeight && SHOWN.l === W.world.offsetWidth) || W.map.parentNode.querySelector('.gxj-scrim')) return;
    GXJ.map(W.o);
  });
  if (doc) root.GXJ = GXJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = GXJ;
})(typeof window !== 'undefined' ? window : this);
