// stage3d.js (part of the lazy 3D file): the bridge from match.js to the stage of look/ (STAGE.md). Same driver as flat.js: open, play, more, pause, speed, skip, close, and hit() for a touch on a figure.
// RCV is what look/film.js gets instead of its own page; build.py puts the calls in.
var RCV = (function () { 'use strict';
  var spare = {}, last = null; function box(n) { return spare[n] = spare[n] || document.createElement('div'); }
  return { el: function (q) { if (q === '#film') { var c = box('host').firstChild; if (!c) { c = document.createElement('canvas'); c.className = 'film3'; box('host').appendChild(c); } return c; } return q === '#line' ? { offsetHeight: 0, style: {} } : box(q); }, host: function () { RCV.el('#film'); return box('host'); },
    pad: function (tall) { if (document.body.dataset.scr === 'match' || !last) { var R = function (s) { return document.querySelector(s).getBoundingClientRect(); }, up = R('#top').bottom, low = innerHeight - R('#line').top; last = tall ? [up + 12, 4, low + 4, 4] : [Math.max(24, innerHeight * .045), 30, low + 6, 30]; } return last; } }; // top, right, bottom, left: what my strips cover
})();
function RCStage3D() { 'use strict';
  var K = RCEngine.K, o = null, o3 = null, map = [], list = [], key = '', ended = true;
  // every engine event becomes at least one of the stage's, so that each has its line; map[j] = the engine event behind stage event j
  function tell() { var A = { me: 0, round: o.round, id: o.id, card: function (i) { return K[i]; } }, all = RC.adapter.fromEngine(o.ev, A), n = 0; list = []; map = []; o.ev.forEach(function (e, i) { var to = RC.adapter.fromEngine(o.ev.slice(0, i + 1), A).length, part = all.slice(n, to); n = to; if (!part.length && /start|skip|pass|turn/.test(e.e)) part = [{ e: 'effect', text: ' ' }]; part.forEach(function (x) { list.push(x); map.push(i); }); }); return list; }
  function ready(f) { var q = o; (function look() { if (o !== q || !o3) return; if (RC.stage.state().ready) f(); else requestAnimationFrame(look); })(); } // the figures of a match are made one a picture
  function on(j) { var i = map[j]; if (i == null || i === o.at) return; o.at = i; o.on(i, RCTale.at(o.ev, i, function (c) { return K[o.id(c)].name; })); }
  function end() { if (ended) return; ended = true; o.idle = true; o.end(); }
  var open_ = RC.stage.open; RC.stage.open = function (f, x) { var p = f.pace; f.pace = function () { p(); GXL3.frame(); }; open_(f, x); };
  var D = { three: true, // the stage makes its own sounds
    open: function (h) { var c = RCV.host(); c.className = 'host3'; if (c.parentNode !== h) h.appendChild(c); c.hidden = false; var k = innerWidth + 'x' + innerHeight; if (o3 && k !== key) { LOOK.close(); o3 = null; } key = k; RC.sound.set(!RCTitle.prefs.mute); },
    play: function (q) { o = q; o.at = -1; ended = false; D.want = true; var L = tell(), sc = q.score || [0, 0]; if (!o3) { o3 = { score: sc, events: [], onEvent: on, onHit: function () { o.hit(); }, onEnd: end }; LOOK.start(o3); } o3.score = sc; RC.stage.speed(D.v || 1); RC.stage.play(L, RC.adapter.crew(q.cards || []));
      if (q.from < 0) return; o3.held = true; ready(function () { // back in the middle: the film goes on at the beginning of that event, once its first picture stands
        if (q.from >= q.ev.length - 1) { RC.stage.jump(L.length); on(L.length - 1); return end(); } var j = map.findIndex(function (i) { return i >= q.from; }); RC.stage.seek(RC.stage.state().start[Math.max(0, j)] + .045); requestAnimationFrame(function () { requestAnimationFrame(function () { if (o === q && D.want && !o.idle) RC.stage.resume(); }); }); }); },
    more: function (ev) { var n = list.length; o.ev = ev; ended = false; o.idle = false; D.want = true; o3.held = false; var L = tell().slice(n); if (L.length) RC.stage.add(L); else end(); }, pause: function (b) { D.want = !b; if (b) RC.stage.pause(); else if (RC.stage.state().ready) RC.stage.resume(); else o3.held = false; }, speed: function (v) { D.v = v; if (o3) RC.stage.speed(v); }, skip: function () { if (!ended) ready(function () { if (!ended) { o3.held = false; RC.stage.skip(); } }); }, fit: function () { },
    close: function () { if (o3) { o3.held = true; RC.stage.pause(); } ended = true; RCV.host().hidden = true; },
    hit: function (x, y) { if (!o3 || !o) return null; var X = RC.stage.build(list, LOOK.plan(), innerWidth < innerHeight * 1.05, [0, 0]), t = RC.stage.state().t, V = new RC.T.Vector3(), best = null, d = Math.max(46, innerHeight * .06), cam = LOOK.look().cam; Object.keys(X.cast).forEach(function (c) { var q = RC.stage.pose(X, c, t); if (!q.on) return; V.set(q.x, q.y + .75 * q.k, q.z).project(cam); var e = Math.hypot((V.x + 1) / 2 * innerWidth - x, (1 - V.y) / 2 * innerHeight - y); if (e < d) { d = e; best = c; } }); return best == null ? null : o.id(best); } };
  return D;
}
