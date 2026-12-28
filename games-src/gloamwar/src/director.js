/* Basileia director (loaded late). Presentation only: every move is still a legal engine move (the AI's own choice or the player's); the
   director decides WHEN it is applied and WHERE the camera looks.
   EVERY EVENT IS A SHOT: the map glides ONCE (same zoom) if the place is not in view, the move is applied (figures walk, dice tumble, a flag
   rises), it comes to REST, and it stays until the player taps anywhere (DIR.rest -> DIR.go). One tap = at most one rival move; a tap
   while something still moves only finishes that motion. "Skip to my turn" applies the rest at once. Menu > Speed: Slow / Fast go on by
   themselves after 2.6 / 1.5 s of rest. A roll is two shots: my dice, then the rival's dice and its Watch dice.
   One plain sentence per shot (<= 10 words), and under it why a number changed. A drag or pinch takes the camera until the next tap.
   ?dir=0 turns it off; ?dirclock=N runs every director wait N times faster (DIR.log keeps virtual ms). */
var DIR = { log: [], q: [], cur: null, waiting: null, mine: null, cap: '', off: /[?&]dir=0/.test(location.search), stretch: 0, lastTurn: [], turnShots: [], carry: null };
DIR.clock = +((location.search.match(/[?&]dirclock=([\d.]+)/) || [])[1]) || 1;
DIR.on = function () { return !!(!DIR.off && window.T2 && T2.active() && !UI.fast && G && (!G.win || SIMPLE.pending)); };   // a result still on the table is read first, also when it ended the game
DIR.auto = function (s) {   // ms a rested move stays by itself, longer for longer words; 0 = until your tap (Speed: Your tap, and the first game's stages)
  var m = PACE.mode(); if (T2.bagHeld()) return m === 'fast' ? 4000 : 0; if (m === 'tap') return 0; if (T2.bs && s && (s.battle2 || s.kind === 'result')) return m === 'fast' ? 900 : s.battle2 ? 1500 : 1700; var n = String((s && s.cap) || '').length + String((s && s.note) || '').length + (s && s.card && CARD[s.card] ? CARD[s.card].text.length : 0);
  return (m === 'fast' ? 1500 : 1900) + n * (m === 'fast' ? 12 : 30) + (s && s.side === T2.me() && !s.roll ? 700 : 0);
};
DIR.ms = function (x) { return Math.max(1, x / DIR.clock); };
DIR.vt = function () { return Math.round(performance.now() * DIR.clock); };
DIR.wait = function (x, f) { clearTimeout(DIR.tm); if (DIR.freeze) { DIR.frozen = f; return; } DIR.tm = setTimeout(function () { if (DIR.freeze) { DIR.frozen = f; return; } f(); }, DIR.ms(x)); };   // DIR.freeze: a scenario holds a shot still
DIR.L = function (o) { o.t = DIR.vt(); DIR.log.push(o); if (DIR.log.length > 4000) DIR.log.shift(); return o; };
DIR.busy = function () { return !!(DIR.cur || DIR.q.length || DIR.homing || DIR.settling); };
// ---------------------------------------------------------------- what the player can see: the board minus the printed rim, never under the tray or the line
DIR.view = function () {
  var b = document.getElementById('board'); if (!b) return null; var q = b.getBoundingClientRect(), rim = document.getElementById('t2rim'), l = Math.max(0, q.left), r = Math.min(innerWidth, q.right), t = Math.max(0, q.top), bt = Math.min(innerHeight, q.bottom);
  if (rim) { var rq = rim.getBoundingClientRect(); if (rq.height && rq.bottom > t && rq.bottom < t + 80) t = rq.bottom; }
  var tr = document.getElementById('t2tray'); if (tr && innerWidth < 900) { var th = tr.getBoundingClientRect().height; if (th < 170) bt -= 170 - th; }   // the phone tray may grow (cards, a lifted die): frame above its tallest size
  return { l: l, t: t, r: r, b: bt, w: r - l, h: bt - t, cx: (l + r) / 2, cy: (t + bt) / 2 };
};
DIR.rect = function (rids) { var u = null; rids.forEach(function (rid) { var g = document.getElementById('rg-' + rid); if (!g) return; var o = g.getBoundingClientRect(); if (!o.width) return; u = u ? { l: Math.min(u.l, o.left), t: Math.min(u.t, o.top), r: Math.max(u.r, o.right), b: Math.max(u.b, o.bottom) } : { l: o.left, t: o.top, r: o.right, b: o.bottom }; }); return u; };
DIR.ctr = function (rid) { var g = document.getElementById('rg-' + rid); if (!g) return null; var o = g.getBoundingClientRect(); return o.width ? { x: o.left + o.width / 2, y: o.top + o.height / 2, s: Math.sqrt(o.width * o.height) } : null; };
DIR.where = function (rid, V) { var p = DIR.ctr(rid); V = V || DIR.view(); if (!p || !V) return 'none'; if (p.x < V.l || p.x > V.r || p.y < V.t || p.y > V.b) return 'off'; var mx = V.w * .15, my = V.h * .15; return p.x >= V.l + mx && p.x <= V.r - mx && p.y >= V.t + my && p.y <= V.b - my ? 'c70' : 'edge'; };
DIR.raw = function (k, tx, ty) { var m = document.getElementById('map'); if (m) m.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')'; };
DIR.kWhole = function () { return MV.minK || MV.k; };
DIR.regPx = function () { var s = 0, n = 0; ['rg-' + (G.F && G.F.loc), 'rg-' + (G.scn && G.scn.cam)].forEach(function (id) { var g = document.getElementById(id); if (g) { var o = g.getBoundingClientRect(); if (o.width) { s += Math.sqrt(o.width * o.height); n++; } } }); if (!n) { var g = document.querySelector('#map [id^="rg-"]'); if (g) { var o = g.getBoundingClientRect(); s = Math.sqrt(o.width * o.height); n = 1; } } return n ? s / n : 60; };
/* the camera that frames these regions: their box spans at most FR of the view (so it sits inside the central 70%), centred.
   Measured on the drawn regions (the tilt makes the projection non-linear), a few corrections, nothing painted in between. */
DIR.fit = function (rids, FR, kMin, kMax) {
  var V = DIR.view(), m = document.getElementById('map'); rids = (rids || []).filter(function (r) { return REG[r]; }); if (!V || !m || !rids.length) return null;
  var s0 = { k: MV.k, tx: MV.tx, ty: MV.ty }, tr = m.style.transition; m.style.transition = 'none';
  var k = MV.k, tx = MV.tx, ty = MV.ty, bq = document.getElementById('board').getBoundingClientRect();
  for (var it = 0; it < 4; it++) {
    DIR.raw(k, tx, ty); var u = DIR.rect(rids); if (!u) break;
    var f = Math.min(V.w * FR / Math.max(20, u.r - u.l), V.h * FR / Math.max(20, u.b - u.t)), k1 = Math.max(kMin, Math.min(kMax, k * f));
    var cx = (u.l + u.r) / 2 - bq.left, cy = (u.t + u.b) / 2 - bq.top; tx = cx - (cx - tx) * k1 / k; ty = cy - (cy - ty) * k1 / k; k = k1;
    DIR.raw(k, tx, ty); u = DIR.rect(rids); if (!u) break; tx += V.cx - (u.l + u.r) / 2; ty += V.cy - (u.t + u.b) / 2;
  }
  DIR.raw(k, tx, ty); var ok = rids.every(function (r) { return DIR.where(r, V) === 'c70'; });
  DIR.raw(s0.k, s0.tx, s0.ty); void m.offsetWidth; m.style.transition = tr;
  return { k: k, tx: tx, ty: ty, ok: ok };
};
DIR.kRead = function () { var px = DIR.regPx(), want = innerWidth < 700 ? 64 : 72; return MV.k * want / Math.max(10, px); };   // the zoom where a region reads (>= 64 px phone, 72 px PC)
DIR.kMax = function () { return Math.min(MV.maxK || 3, DIR.kWhole() * (innerWidth < 700 ? 3.4 : 2.6)); };
// glide the camera there (CSS transform transition on the map, one label pass at the end)
DIR.landX = function () {   // the outermost region edges in map units: the overview never shows painted frame or bare table beside the land
  if (!DIR._land) { var x0 = 1e9, x1 = -1e9; REGIONS.forEach(function (r) { (r.poly || []).forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }); }); DIR._land = [x0, x1]; } return DIR._land;
};
DIR.clampHome = function (cam) {
  var V = DIR.view(), b = document.getElementById('board'); if (!cam || !V || !b) return cam; var bl = b.getBoundingClientRect().left, L = DIR.landX();
  if (!(window.TB && TB.on && TB.on())) { var bt = b.getBoundingClientRect().top, mh = MAPH * cam.k; if (mh > V.h) cam.ty = Math.min(V.t - bt, Math.max(V.b - bt - mh, cam.ty)); }   // flat board: no band of bare table above or below the map
  var m = window.TB && TB.on && TB.on() && !(TB.flat && TB.flat()) ? V.w * .1 : 0;   // a tilted table narrows toward the top: keep a margin so no wedge of bare table shows
  if ((L[1] - L[0]) * cam.k + m < V.w) { cam.tx = V.cx - bl - (L[0] + L[1]) / 2 * cam.k; return cam; }   // the whole land fits: centre it
  var hi = V.l - bl - L[0] * cam.k, lo = V.r + m - bl - L[1] * cam.k; cam.tx = Math.max(lo, Math.min(hi, cam.tx)); return cam;   // west of the land is painted sea (fine); east of it the map ends at once
};
DIR.glide = function (cam, ms, why, done) {
  var m = document.getElementById('map'); if (!cam || !m) { if (done) done(); return; }
  var same = Math.abs(cam.k - MV.k) < .002 && Math.abs(cam.tx - MV.tx) < 2 && Math.abs(cam.ty - MV.ty) < 2; if (same) { if (done) done(); return; }
  var d = Math.round(DIR.ms(ms)), e = DIR.L({ ev: 'cam', why: why, ms: Math.round(ms), from: [+MV.k.toFixed(3), Math.round(MV.tx), Math.round(MV.ty)], to: [+cam.k.toFixed(3), Math.round(cam.tx), Math.round(cam.ty)] });
  m.style.transition = 'transform ' + d + 'ms cubic-bezier(.33,0,.2,1)'; DIR.moving = true;
  MV.k = cam.k; MV.tx = cam.tx; MV.ty = cam.ty; DIR.raw(cam.k, cam.tx, cam.ty);
  clearTimeout(DIR.gt); DIR.gt = setTimeout(function () { try { m.getAnimations().forEach(function (an) { if (an.transitionProperty === 'transform') an.finish(); }); } catch (x) { } m.style.transition = ''; void m.offsetWidth; DIR.moving = false;   /* a transition that did not run (throttled rendering) lands now */ e.t1 = DIR.vt(); DIR.inCam = true; try { MV.apply(); MV.labels(); MV.edge(); } catch (x) { } finally { DIR.inCam = false; } DIR.pin(); if (done) done(); }, d + 30);
};
DIR.pin = function () { DIR.saved = { k: MV.k, tx: MV.tx, ty: MV.ty, w: innerWidth, h: (document.getElementById('board') || {}).clientHeight, g: G && G.seed, turn: G && G.turn }; DIR.pin0(); };
DIR.pin0 = function () {   // remember which region sits mid-view and where: a board resize (the tray grows) keeps it there instead of jumping
  var V = DIR.view(); if (!V || !window.REGIONS) return; var best = null, bd = 1e12;
  REGIONS.forEach(function (r) { var p = DIR.ctr(r.id); if (!p) return; var d = (p.x - V.cx) * (p.x - V.cx) + (p.y - V.cy) * (p.y - V.cy); if (d < bd) { bd = d; best = { rid: r.id, x: p.x, y: p.y }; } });
  DIR.anchor = best;
};
DIR.repin = function () { var a = DIR.anchor, V = DIR.view(); if (!a || !V || DIR.moving) return; var p = DIR.ctr(a.rid); if (!p) return; var dx = a.x - p.x, dy = a.y - p.y; if (Math.abs(dx) + Math.abs(dy) < 1) return; if (DIR.dec) DIR.L({ ev: 'camInDecide', why: 'repin ' + a.rid + ' ' + Math.round(dx) + ',' + Math.round(dy) }); DIR.inCam = true; MV.tx += dx; MV.ty += dy; try { MV.apply(); } finally { DIR.inCam = false; } };
DIR.camMoving = function () { return !!DIR.moving; };
// ---------------------------------------------------------------- the overview: where this chapter is played (relic road, goals, fronts, what you can do now)
DIR.homeRids = function () {
  var on = {}, add = function (r) { if (REG[r]) on[r] = 1; }, sc = G.scn || {};
  if (G.pend && G.pend.h === 'battle' && REG[G.pend.d.to]) { add(G.pend.d.to); add(G.pend.d.from); return Object.keys(on); }   // a battle waits for you: the battle is the overview
  if (T2.small()) Object.keys(T2.core()).forEach(add);
  else {
    add(sc.cam); if (sc.goal) { (sc.goal.rids || []).forEach(add); add(sc.goal.rid); } (sc.marks || []).forEach(function (m) { add(m.region); });
    if (G.F && G.F.road < 0) add(G.F.loc);
    var seed = Object.keys(on), me = T2.me(), fr = [];   // fronts near the chapter's places: my army next to an enemy army
    Object.keys(G.A || {}).forEach(function (r) { var s = armySide(G.A[r]); if (!s || !REG[r]) return; adj(r).forEach(function (x) { var t = G.A[x] && armySide(G.A[x]); if (t && t !== s && (s === me || t === me)) fr.push(r); }); });
    fr.filter(function (r) { return !seed.length || seed.some(function (q) { return dist(q, r) <= 2; }); }).slice(0, 8).forEach(add);
  }
  var tg = T2.tg; if (tg && tg.r) { var ks = Object.keys(tg.r); if (ks.length <= 6) ks.forEach(add); }
  var bt = T2.bestTarget || ''; if (bt.indexOf('r:') === 0) add(bt.slice(2)); if (bt === 'relic' && G.F) add(G.F.loc);
  var ks2 = Object.keys(on); return ks2.length ? ks2 : (G.F && REG[G.F.loc] ? [G.F.loc] : []);
};
DIR.homeCam = function () {
  var r = DIR.homeRids(); if (!r.length) return null; var kMin = Math.max(DIR.kWhole(), Math.min(DIR.kRead() * .82, DIR.kMax())); return DIR.clampHome(DIR.fit(r, r.length > 1 ? .86 : .5, kMin, DIR.kWhole() * (innerWidth < 700 ? 2.6 : 2.2))); };
DIR.home = function (instant, why) {
  if (!DIR.on() && !instant) return; var cam = DIR.homeCam(); if (!cam) return;
  if (instant) { var m = document.getElementById('map'); if (m) m.style.transition = ''; DIR.inCam = true; MV.k = cam.k; MV.tx = cam.tx; MV.ty = cam.ty; try { MV.apply(); MV.labels(); MV.edge(); } finally { DIR.inCam = false; } DIR.homeK = cam.k; DIR.pin(); return; }
  DIR.homing = true; DIR.glide(cam, 420, why || 'home', function () { DIR.homing = false; DIR.homeK = cam.k; DIR.openDecide(); });
};
DIR.spot = function () { var V = DIR.view(); if (!DIR.anchor || DIR.where(DIR.anchor.rid, V) === 'off') DIR.pin(); var a = DIR.anchor; if (!a) return null; var p = DIR.ctr(a.rid); return p ? { rid: a.rid, x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.s) } : null; };
DIR.openDecide = function () { var mp = document.getElementById('map'); if (mp && mp.getAnimations && mp.getAnimations().length) { clearTimeout(DIR.odT); DIR.odT = setTimeout(DIR.openDecide, 60); return; } if (DIR.dec || DIR.busy() || !DIR.ready || !T2.myTurn() || SIMPLE.pending) return; DIR.pin0(); DIR.dec = DIR.L({ ev: 'decide', k: MV.k, tx: Math.round(MV.tx), ty: Math.round(MV.ty), at: DIR.spot() }); DIR.nudge(); };
DIR.nudge = function () {   // your tap lit a place at the edge or off the view: slide (same zoom) just enough to bring it into the central 70%, once per lit place
  var bt = T2.bestTarget || '', rid = bt.indexOf('r:') === 0 ? bt.slice(2) : bt === 'relic' ? 'company' : null; if (!rid || (rid !== 'company' && !REG[rid]) || DIR.busy() || DIR.moving || DIR.userPanned || !T2.myTurn() || SIMPLE.pending) return;
  var key = G.log.length + ':' + T2.sel + ':' + rid + ':' + MV.k.toFixed(3) + ':' + Math.round(MV.tx) + ':' + Math.round(MV.ty);   // any camera move since: look again if (DIR.nudged === key) return; DIR.nudged = key;
  var V = DIR.view(), p = null, bd = document.getElementById('board'); if (!V || !bd) return;
  if (!(window.TB && TB.on && TB.on())) {   // flat board: from the map data and the camera (WebKit can report a region's box from before a camera move)
    var bq = bd.getBoundingClientRect(), mx0, my0, sz;
    if (rid === 'company') { var cp = TB.coPos(G); mx0 = cp[0]; my0 = cp[1] - 14; sz = 60; } else { var pl = REG[rid].poly || [[REG[rid].x, REG[rid].y]], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pl.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); mx0 = (x0 + x1) / 2; my0 = (y0 + y1) / 2; sz = Math.sqrt((x1 - x0) * (y1 - y0)); }
    p = { x: bq.left + MV.tx + mx0 * MV.k, y: bq.top + MV.ty + my0 * MV.k, s: sz * MV.k };
  } else { var el = document.getElementById(rid === 'company' ? 'company' : 'rg-' + rid), o = el && el.getBoundingClientRect(); if (!o || !o.width) return; p = { x: o.left + o.width / 2, y: o.top + o.height / 2, s: Math.sqrt(o.width * o.height) }; } if (p.x >= V.l + V.w * .15 && p.x <= V.r - V.w * .15 && p.y >= V.t + V.h * .15 && p.y <= V.b - V.h * .15) return;
  var mx = V.w * .15 + p.s / 2, my = V.h * .15 + p.s / 2, cl = function (v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); };
  var dx = cl(p.x, V.l + mx, V.r - mx) - p.x, dy = cl(p.y, V.t + my, V.b - my) - p.y; if (Math.abs(dx) + Math.abs(dy) < 4) return;
  var bq2 = bd.getBoundingClientRect(), tx1 = MV.tx + dx, ty1 = MV.ty + dy, mw = MAPW * MV.k, mh = MAPH * MV.k;   // never slide past the map's edge (no band of bare table)
  if (mw > V.w) tx1 = Math.min(V.l - bq2.left, Math.max(V.r - bq2.left - mw, tx1)); if (mh > V.h) ty1 = Math.min(V.t - bq2.top, Math.max(V.b - bq2.top - mh, ty1));
  if (Math.abs(tx1 - MV.tx) + Math.abs(ty1 - MV.ty) < 4) return;
  DIR.closeDecide(); DIR.homing = true; DIR.glide({ k: MV.k, tx: tx1, ty: ty1 }, 320, 'nudge', function () { DIR.homing = false; DIR.openDecide(); });   // a camera move caused by your tap: the decision window starts again after it
};
DIR.closeDecide = function () { if (DIR.dec) { var a = DIR.dec.at, p = a && DIR.ctr(a.rid); DIR.dec.at1 = p ? { x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.s) } : null; DIR.dec.t1 = DIR.vt(); DIR.dec.k1 = MV.k; DIR.dec.tx1 = Math.round(MV.tx); DIR.dec.ty1 = Math.round(MV.ty); DIR.dec.user = !!DIR.userPanned; DIR.dec = null; } DIR.userPanned = false; };
// ---------------------------------------------------------------- reading a move before it happens (the engine on a copy: same dice, same result)
DIR.names = null;
DIR.ridsIn = function (x) {
  if (!DIR.names) DIR.names = REGIONS.map(function (r) { return [r.n, r.id]; }).sort(function (a, b) { return b[0].length - a[0].length; });
  var out = []; x = String(x || ''); DIR.names.forEach(function (p) { var i = x.indexOf(p[0]); if (i >= 0 && !/[A-Za-z]/.test(x.charAt(i + p[0].length) || ' ')) { out.push(p[1]); x = x.split(p[0]).join('#'); } }); return out;
};
DIR.up = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
DIR.who = function (s) { return s === T2.me() ? 'You' : T2.rival(); };
DIR.w10 = function (s, fb) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s && s.split(' ').length <= 10 ? s : fb || s.split(' ').slice(0, 10).join(' '); };
DIR.say1 = function (e, side) {   // one log line as a present-tense sentence (<= 10 words), '' = nothing to say
  var x = String(e.x || ''), s = e.s || side, me = s === T2.me(), who = DIR.who(s), tail = function (re) { var m = x.match(re); return m ? m[1].replace(/\s*\(.*\)$/, '') : ''; };
  switch (e.k) {
    case 'gov': case 'govlost': return DIR.w10(x.split('. ')[0]); case 'engine': case 'deed': return DIR.w10(x);
    case 'move': return me ? 'Your army marches to ' + tail(/→ (.+)$/) : who + ' marches on ' + tail(/→ (.+)$/);
    case 'battle': return (me ? 'You attack ' : who + ' attacks ') + tail(/(?:attacks|walls of|sallies out at) (.+)$/);
    case 'capture': return (me ? 'You take ' : who + ' takes ') + tail(/takes (.+)$/);
    case 'company': if (/moves on/.test(x)) return 'The relic walks one step on'; if (/Road step/.test(x)) return 'The relic walks down the Furnace Road'; if (/hides/.test(x)) return 'The relic hides from the Watch'; if (/declared/.test(x)) return 'The relic rests at ' + tail(/at (.+)$/); if (/sets foot/.test(x)) return 'The relic reaches the Furnace Road!'; return '';
    case 'reveal': return 'The Watch spots the relic!';
    case 'hunt': if (/finds them/.test(x)) return 'The Watch finds the relic!'; if (/misses|finds nothing/.test(x)) return 'The Watch does not find the relic'; if (/to the Watch/.test(x)) { var n = x.match(/(\d+) dic?e/); return who + ' sends ' + (n ? T2.num(n[1]) + (n[1] === '1' ? ' die' : ' dice') : 'dice') + ' to the Watch'; } if (/sees them/.test(x)) return 'A stronghold spots the relic'; return '';
    case 'taint': var t = x.match(/\+(\d+)/); return 'The relic gains ' + (t ? T2.num(t[1]) + ' ' : '') + 'corruption';
    case 'heal': return 'The relic rests: corruption goes down';
    case 'card': return DIR.w10(who + (me ? ' play ' : ' plays ') + tail(/plays (.+)$/), who + (me ? ' play a card' : ' plays a card'));
    case 'pol': if (/steps toward war/.test(x) && s) return DIR.w10(who + (me ? ' bring ' : ' brings ') + tail(/^(.+) steps toward war/) + ' nearer war', 'A nation steps toward war'); if (/steps back from war/.test(x)) return DIR.w10(x, 'A nation steps back from war'); if (/wakes/.test(x)) return DIR.w10(tail(/^(.+?) wakes/) + ' wakes for war', 'A nation wakes for war'); return DIR.w10(who + (me ? ' call ' : ' calls ') + tail(/stir (.+)$/) + ' nearer war', who + (me ? ' call' : ' calls') + ' a nation nearer war');
    case 'war': var n0 = tail(/^(.+) goes to war/), by = side || s; if (by !== s) return DIR.w10((by === T2.me() ? 'Your attack' : T2.rival() + '\'s attack') + ' brings ' + n0 + ' to war', 'The attack brings a nation to war'); return DIR.w10(who + (me ? ' bring ' : ' brings ') + n0 + ' to war', 'A nation goes to war!');   // the log names the nation's side; who moved is `side`
    case 'recruit': return (me ? 'You raise troops' : who + ' raises troops') + (tail(/ at (.+)$/) ? ' at ' + tail(/ at (.+)$/) : '');
    case 'hit': return DIR.w10(tail(/^(.+) takes/) + ' is hit', 'A town is hit');
    case 'death': return / falls/.test(x) ? DIR.w10(tail(/^(.+?) falls/) + ' falls', 'A hero falls') : DIR.w10(x.split(': ')[0]);
    case 'hero': case 'minion': var j0 = x.match(/^(.+?) (?:rises|enters the war) at (.+)$/); return j0 ? DIR.w10(j0[1] + ' joins at ' + j0[2], 'A new hero joins the war') : DIR.w10(x.split(': ')[0], 'A new hero joins the war');   // a hidden people, a keeper or the mask: the log line has no place
    case 'charmove': return DIR.w10(tail(/^(.+) goes to/) + ' goes to ' + tail(/goes to (.+)$/), 'A hero moves');
    case 'retreat': return 'The defenders fall back to ' + tail(/retreat to (.+)$/);
    case 'siege': return 'The defenders fall back behind the walls';
  }
  return '';
};
DIR.PRI = { govlost: 9, gov: 6, engine: 5, deed: 6, capture: 9, war: 8, death: 8, reveal: 7, hunt: 7, battle: 6, taint: 5, card: 5, recruit: 4, move: 4, company: 4, pol: 4, hit: 4, retreat: 4, siege: 4, hero: 4, minion: 4, charmove: 2, heal: 3 };
DIR.on2 = function (c, f) { var g = G; G = c; try { return f(); } catch (e) { return null; } finally { G = g; } };   // read a copy of the game as if it were the table
DIR.why = function (c, evs, side) {   // which numbers change and what the rival's move means for you
  var me = T2.me(), rv = other(me), out = [], w = function () { var t = SIMPLE.track(); return [Math.max(0, t.w), t.n]; }, a = w(), b = DIR.on2(c, w) || a;
  if (c.F.taint !== G.F.taint) out.push('Corruption ' + G.F.taint + ' to ' + c.F.taint + ' of ' + (window.TAINT_MAX || 12) + '.');
  if (a[0] !== b[0]) out.push('Relic road ' + a[0] + ' to ' + b[0] + ' of ' + a[1] + '.');
  [me, rv].forEach(function (s) { var x = vpOf(G, s), y = vpOf(c, s); if (x !== y) out.push((s === me ? 'Your' : T2.rival()) + ' city points ' + x + ' to ' + y + '.'); });
  var m = side === me ? null : DIR.on2(c, function () { return PACE.mean({ side: side, evs: evs }); }); if (m && m.why) out.push(m.why);
  return out.join(' ');
};
DIR.fate = function (ents, k) {   // a hero fell or the relic was seen: which tile did it, and is the relic seen now
  var out = [], t = ents.filter(function (e) { return e.k === 'tile'; }).pop(); if (!t) for (var i = G.log.length - 1; i >= 0 && G.log[i].t === G.turn && !/^(card|company|battle|move)$/.test(G.log[i].k); i--) if (G.log[i].k === 'tile') { t = G.log[i]; break; }
  if (t && /^Watch tile/.test(t.x)) out.push(t.x.replace(/ \(.*\)$/, '').replace(' + reveal', '') + '.'); if (k !== 'reveal' && ents.some(function (e) { return e.k === 'reveal'; })) out.push('The relic is seen now.'); return out.join(' ');
};
DIR.preview = function (m, side) {
  var c; try { c = aiClone(G); var s0 = AI.s; performMove(c, m); AI.s = s0; } catch (e) { return null; }
  var ents = c.log || [], evs = c.ev || [], rids = [], add = function (r) { if (r && REG[r] && rids.indexOf(r) < 0) rids.push(r); };
  var best = null, bp = 0; ents.forEach(function (e) { var p = DIR.PRI[e.k] || 0, s = p ? DIR.say1(e, side) : ''; if (s && p > bp) { bp = p; best = { e: e, s: s }; } });
  var mv = T2.movesOf(ents); mv.forEach(function (x) { add(x.from); add(x.to); });
  if (best) DIR.ridsIn(best.e.x).forEach(add); evs.forEach(function (e) { if (e.k === 'people' && best && /^(hero|minion)$/.test(best.e.k)) add(e.to); });
  evs.forEach(function (e) { if ((e.k === 'capture' || e.k === 'hit') && e.rid) add(e.rid); if (e.k === 'battle') { add(e.from); add(e.to); } });
  var round = evs.filter(function (e) { return e.k === 'round' && e.B; })[0], hunt = evs.filter(function (e) { return e.k === 'hunt' && e.rolls && e.rolls.length; })[0];
  if (G.F && c.F && (c.F.loc !== G.F.loc || hunt || (best && (best.e.k === 'company' || best.e.k === 'reveal' || best.e.k === 'taint')))) { add(G.F.road < 0 ? G.F.loc : null); add(c.F.road < 0 ? c.F.loc : null); }
  if (round) { add(round.to || (G.pend && G.pend.d && G.pend.d.to)); }
  if (best && (best.e.k === 'war' || best.e.k === 'pol')) Object.keys(NATIONS).forEach(function (n) { if (best.e.x.indexOf(NATIONS[n].n) >= 0) { try { add(T2.capOf(n)); } catch (e) { } } });
  var win = ents.filter(function (e) { return e.k === 'win'; })[0];
  if (win || c.win) { (G.scn && G.scn.goal && (G.scn.goal.rids || [G.scn.goal.rid]) || []).forEach(add); best = { e: win || { k: 'win', x: '' }, s: DIR.w10(String((win && win.x) || '').replace(/\.$/, ''), (c.win && c.win.side === T2.me() ? 'You win this ' : T2.rival() + ' wins this ') + (G.scn ? 'chapter' : 'war')) }; bp = 9; }
  var cap = best ? DIR.w10(best.s) : '', loud = !!best && /^(death|reveal)$/.test(best.e.k);
  return { ents: ents, evs: evs, rids: rids.slice(0, 4), cap: cap, note: ((loud ? DIR.fate(ents, best.e.k) + ' ' : '') + DIR.why(c, evs, side)).trim(), loud: loud, pri: bp, round: round, hunt: hunt, moves: mv, battle: evs.some(function (e) { return e.k === 'battle'; }), c: c };
};
// ---------------------------------------------------------------- the shot queue
DIR.push = function (s) { s.id = (DIR.sid = (DIR.sid || 0) + 1); DIR.q.push(s); if (!DIR.cur) DIR.next(); };
DIR.next = function () {
  if (DIR.cur) return; var s = DIR.q.shift();
  if (!s) { DIR.settle(); return; }
  DIR.cur = s; DIR.closeDecide(); clearTimeout(DIR.st);
  document.body.classList.add('dirshot'); DIR.setCap(s.cap); if (s.roll) T2.rolling = true; T2.paint();
  var V = DIR.view(), cam = null, rids = (s.rids || []).filter(function (r) { return REG[r]; }), cut = false;
  if (rids.length && !DIR.userCam && !s.still && !rids.every(function (r) { return DIR.where(r, V) === 'c70'; })) {
    cam = DIR.frame(rids); if ((!cam || !cam.ok) && s.to && rids.length > 1) { cut = true; cam = DIR.frame([s.to]); }   // too far apart: frame the target, the origin is a ghost trail
  }
  s.log = DIR.L({ ev: 'shot', id: s.id, kind: s.kind, side: s.side, cap: s.cap, words: s.cap ? s.cap.split(' ').length : 0, rids: rids, stretch: DIR.stretch, cut: cut });
  if (!s.replay && !s.roll && (s.side !== T2.me() || s.loud && s.auto)) DIR.turnShots.push({ rids: rids, cap: s.cap, moves: s.moves || [], kind: s.kind });
  var go = function () { DIR.wait(s.glided ? 250 : 120, function () { DIR.act(s, rids, cut); }); };
  if (cam) { s.glided = true; DIR.glide(cam, 420, 'shot', go); } else go();
};
DIR.frame = function (rids) {   // at the zoom you have: the map slides; it zooms out only when two places need it, and in only when the map's edge would cut the place
  var at = function (k) { return DIR.fit(rids, .62, DIR.kWhole(), k); }, c = at(Math.max(MV.k, DIR.kRead() * .62)), s = [MV.k, MV.tx, MV.ty]; if (!c) return c;
  MV.k = c.k; MV.tx = c.tx; MV.ty = c.ty; var ok = rids.every(function (r) { return DIR.where(r) === 'c70'; }); MV.k = s[0]; MV.tx = s[1]; MV.ty = s[2];
  return ok ? c : at(Math.max(MV.k, DIR.kRead()));
};
DIR.act = function (s, rids, cut) {
  var V = DIR.view();
  if (rids.length && !DIR.userCam && !s.still) {   // something moved the camera since the glide (a refit, a window closing): cut back to the frame before anything moves
    var want = cut && s.to ? [s.to] : rids;
    if (!want.every(function (r) { return DIR.where(r, V) === 'c70'; })) { var c2 = DIR.frame(want); if (c2) { var mp = document.getElementById('map'); if (mp) mp.style.transition = ''; clearTimeout(DIR.gt); DIR.moving = false; DIR.inCam = true; MV.k = c2.k; MV.tx = c2.tx; MV.ty = c2.ty; try { MV.apply(); MV.edge(); } finally { DIR.inCam = false; } s.log.recut = 1; V = DIR.view(); } }
  }
  s.log.at = DIR.vt(); s.log.inView = rids.map(function (r) { return DIR.where(r, V); });
  if (s.moves && s.moves.length && !s.replay && !s.wide) T2.glide(s.moves);
  if (s.battle2) return DIR.beats(s);
  s.acted = true; if (s.m) DIR.doMove(s); if (!s.replay && !s.wide && !(s.moves && s.moves.length) && rids.length && !Object.keys(T2.rings || {}).length) { T2.rings = {}; T2.rings[s.to && REG[s.to] ? s.to : rids[rids.length - 1]] = Date.now() + 1600; try { T2.paint(); } catch (e) { } }   // the ONE gold pulse if ((s.replay || s.wide) && s.moves && s.moves.length) { T2.glide(s.moves); T2.rings = {}; T2.rings[s.to && REG[s.to] ? s.to : rids[rids.length - 1]] = Date.now() + 1800; T2.paint(); }
  DIR.wait(s.dur || 650, function () { DIR.rest(s); });
};
// ---------------------------------------------------------------- the rest: the move is done and lies on the table until you tap
DIR.needTap = function (s) {
  if (s.kind === 'event' && !s.card && s.side !== 'replay' && G && G.pend && G.pend.h !== 'battle' && !human(sideToAct(G))) return false;   // more troops of the same rival move: they follow each other, the last one rests
  return s.side !== T2.me() || /^(watch|result|battle|roll|mine)$/.test(s.kind) || !(G && !G.win && human(sideToAct(G))); };
DIR.rest = function (s) {
  if (DIR.cur !== s) return; if (!DIR.needTap(s)) { DIR.wait(700, function () { DIR.done(s); }); return; }
  DIR.waiting = s; document.body.classList.add('dirwait'); if (window.PH && PH.foot) PH.foot(); if (DIR.auto(s)) DIR.wait(DIR.auto(s), DIR.go);
};
DIR.go = function () {   // the tap
  var s = DIR.waiting; if (s && T2.bagHeld()) { T2.bagDraw(); clearTimeout(DIR.tm); if (DIR.auto(s)) DIR.wait(3400, DIR.go); return; } if (!s || window.GWLIVE && GWLIVE.tap()) return;   // a hero's words are read first
  DIR.waiting = null; DIR.userCam = false; clearTimeout(DIR.tm); document.body.classList.remove('dirwait');
  if (s.next) { var f = s.next; s.next = null; f(); } else DIR.done(s);
};
DIR.drop = function () {   // undo: whatever lies on the table is taken away
  DIR.q = []; DIR.cur = null; DIR.waiting = null; DIR.mine = null; DIR.cap = ''; DIR.carry = null; DIR.homing = false; DIR.settling = false; clearTimeout(DIR.tm); clearTimeout(DIR.st); document.body.classList.remove('dirshot', 'dirwait');
};
DIR.skipTurn = function () { SIMPLE.skip = true; for (var g = 0; DIR.cur && g < 40; g++) DIR.skip(); };
DIR.doMove = function (s) {
  DIR.inAct = true; try { _dApply(s.m, s.byAI, s.auto); } finally { DIR.inAct = false; }
  if (s.byAI && G && !G.win) { clearTimeout(UI.timer); UI.due = 0; if (!SIMPLE.pending) later(step, DIR.ms(40)); }
};
DIR.done = function (s) {
  if (DIR.cur !== s) return; s.log.end = DIR.vt(); DIR.cur = null;
  if (SIMPLE.pending === 'hunt' || SIMPLE.pending === 'round' && (s.kind === 'result' && !SIMPLE.mround || G.win && !DIR.q.length)) {   // your tap was the Continue; nothing else asks for it once the war is over
    try { SIMPLE.act('cont'); } catch (e) { } }
  DIR.next();
};
DIR.settle = function () {   // the queue is empty: if the rival is still thinking, wait; when the decision is the player's, the sheet is yours at once and the map shows your places
  clearTimeout(DIR.st); DIR.settling = true; DIR.st = setTimeout(function () {
    DIR.settling = false; if (DIR.cur || DIR.q.length || !G) return;
    if (G.win) { DIR.closeStretch(); return; }
    if (!human(sideToAct(G)) && !SIMPLE.pending) { DIR.settle(); return; }
    DIR.closeStretch(); DIR.userCam = false; DIR.homing = true; document.body.classList.remove('dirshot');
    if (UI.hold && !SIMPLE.pending && human(sideToAct(G))) step();   // the rival is done but the table still holds: let the turn come to you
    DIR.setCap(''); var hr = DIR.homeRids(), cam = DIR.on() && !DIR.dec && !(hr.length && hr.every(function (r) { return DIR.where(r) !== 'off'; }) && !(window.PH && PH.on && !PH.wide() && !PH.whole && MV.k < PH.read() * .78)) && DIR.homeCam();   // a phone that zoomed out for a far move comes back to a zoom you can read
    var end = function () { DIR.homing = false; DIR.homeK = MV.k; try { T2.paint(); } catch (e) { } DIR.openDecide(); };
    if (cam) DIR.glide(cam, 420, 'home', end); else end();
  }, DIR.ms(140));
};
DIR.closeStretch = function () { if (DIR.turnShots.length) { DIR.lastTurn = DIR.turnShots; DIR.turnShots = []; } if (DIR.sOpen) { DIR.sOpen.t1 = DIR.vt(); DIR.sOpen = null; } };
DIR.setCap = function (c) { DIR.cap = c || ''; T2.say = DIR.cap || T2.caption(); var e = document.getElementById('t2say'); if (e && DIR.cap) e.textContent = DIR.cap; else if (e) { try { T2.paint(); } catch (x) { } } };
// ---------------------------------------------------------------- staging a move as shots
DIR.stage = function (m, byAI, auto) {
  var side = byAI ? sideToAct(G) : T2.me(), p = DIR.preview(m, side);
  if (byAI && !DIR.sOpen) { DIR.stretch++; DIR.sOpen = DIR.L({ ev: 'stretch', n: DIR.stretch }); }
  if (!p) return false;
  if (byAI && m.t === 'hunt') DIR.lastDie = null;
  if (byAI && m.t === 'die') { p.die = G.dice[side][m.i]; if (m.a === 'card') p.card = m.c; } else if (byAI && DIR.lastDie) p.die = DIR.lastDie;
  if (byAI) DIR.lastDie = p.die || null;
  var carry = DIR.carry; DIR.carry = null; var roll = p.evs.some(function (e) { return e.k === 'roll'; });
  if (roll) {   // the roll: my dice first, they stay; then the rival's dice and how many of them hunt the relic
    DIR.doMove({ m: m, byAI: true, auto: auto }); var n = G.hb.g, foe = T2.me() === 'D' ? T2.rival() + ' rolled. ' + (n ? DIR.up(T2.num(n)) + (n === 1 ? ' die looks' : ' dice look') : 'No dice look') + ' for your relic' : T2.rival() + ' rolled its dice';
    DIR.push({ kind: 'roll', roll: 1, side: T2.me(), cap: 'Your dice. They stay here until you use them', rids: [], dur: 1100 });
    DIR.push({ kind: 'roll', roll: 2, side: other(T2.me()), cap: foe, rids: [], dur: 1100 }); return true;
  }
  if (byAI && SIMPLE.skip) { if (p.cap && p.pri >= 4) DIR.turnShots.push({ rids: p.rids, cap: p.cap, moves: p.moves, kind: p.moves.length ? 'march' : 'event' }); return false; }   // Skip to my turn: the rest is applied at once, and still told by the banner
  if (p.round && p.round.B) {   // a battle round: 2 shots on the region (both sides roll / the losses)
    var to = p.round.to || (G.pend && G.pend.d && G.pend.d.to), B = p.round.B, as = p.round.as || (G.pend && G.pend.d && G.pend.d.as) || side, from = p.round.from || G.pend && G.pend.d && G.pend.d.from;
    var me = T2.me(), bb = T2.sceneB(null, { to: to, from: from, as: as, B: B }), ba = bb && bArmies(G, bb), cap2 = function (n, a) { return n == null || !a ? n : Math.min(n, units(a)); }, tA = cap2(B.takenA, ba && ba.att), tD = cap2(B.takenD, ba && ba.def), myLoss = as === me ? tA : tD, foeLoss = as === me ? tD : tA, nm = rn(to);
    var c2 = DIR.w10((myLoss == null ? '' : 'You lose ' + (myLoss ? T2.num(myLoss) : 'none') + ', ' + T2.rival() + ' loses ' + (foeLoss ? T2.num(foeLoss) : 'none')), 'The battle round is over');
    DIR.push({ kind: 'battle', side: side, cap: DIR.w10('Battle at ' + nm + ': both sides roll', 'Battle: both sides roll'), rids: [to].concat(from && REG[from] ? [from] : []), battle2: true, m: m, byAI: byAI, auto: auto, B: B, as: as, to: to, from: from, moves: p.moves });
    DIR.push({ kind: 'result', side: side, cap: c2, note: p.note, rids: [to], dur: 900 });
    return true;
  }
  if (byAI && m.t === 'die' && !p.cap && /^(draw|skip)$/.test(m.a)) {   // his small moves are seen too: which die, and what he did with it
    DIR.push({ kind: 'event', side: side, cap: T2.rival() + (m.a === 'draw' ? ' draws a card' : ' sets a die aside, unused'), rids: [], m: m, byAI: byAI, auto: auto, dur: 250, note: '', die: p.die, moves: [] }); return true;
  }
  var silent = !p.cap || (!p.rids.length && p.pri < 5) || p.battle && !byAI && T2.bs && T2.bs.threw;   // my attack: the field of battle is open already
  if (silent) {   // a die choice or a step nobody needs to watch: it starts the next shot (its actor joins that frame)
    if (byAI && m && (m.from || m.rid)) DIR.carry = [m.from || m.rid]; if (!byAI && !auto && p.cap) DIR.mine = { cap: p.cap, note: p.note, rids: p.rids };   // my own small move rests too: it can still be taken back
    return false;
  }
  if (!(p.moves.length || p.battle)) carry = null;
  var rids = (carry || []).concat(p.rids).filter(function (r, i, a) { return REG[r] && a.indexOf(r) === i; }).slice(0, 4);
  var dur = p.moves.length ? 1050 : p.hunt ? 800 : p.battle ? 550 : rids.length ? 450 : 250;
  if (!byAI && !(auto && p.loud) && !p.hunt && !p.battle && !p.evs.some(function (e) { return e.k === 'capture' || e.k === 'war'; })) {   // my own plain move: shown where I made it, unless it lands off the view
    var V = DIR.view(); if (rids.every(function (r) { return DIR.where(r, V) !== 'off'; })) { DIR.mine = { cap: p.cap, note: p.note, rids: rids }; return false; }
  }
  var to = p.moves.length ? p.moves[p.moves.length - 1].to : (m && (m.to || m.rid)) || rids[rids.length - 1];
  DIR.push({ kind: p.hunt ? 'watch' : p.battle ? 'attack' : p.moves.length ? 'march' : 'event', side: side, cap: p.cap, rids: rids, m: m, byAI: byAI, auto: auto, dur: dur, note: side === 'D' && T2.me() === 'D' && p.hunt ? '' : p.note, card: p.card, die: p.die, moves: p.moves, to: to, loud: p.loud });
  return true;
};
// battle beats: attacker dice, defender dice, hits (the engine has not moved yet: the round is read from the copy)
DIR.beats = function (s) {
  if (!s.thrown && !(T2.bs && T2.bs.threw) && (s.as === T2.me() || REG[s.to] && (s.from ? !!s.as : true) && T2.sceneB(null, s) && T2.sceneB(null, s).ds === T2.me())) {   // a battle of mine: I throw, also when nobody has a card to play
    s.thrown = 1; DIR.bprev = { to: s.to, from: s.from, B: null, round: s.B.round, as: s.as, hold: 1 }; try { T2.paint(); } catch (e) { } s.next = function () { DIR.beats(s); }; DIR.waiting = s; document.body.classList.add('dirwait'); if (PACE.mode() === 'fast') DIR.wait(4000, DIR.go); return;
  }
  DIR.bprev = { to: s.to, from: s.from, B: s.B, as: s.as }; try { T2.paint(); } catch (e) { } DIR.beat(s, 1); if (!T2.bs) T2.sfx('rattle');
  DIR.wait(1200, function () { DIR.beat(s, 2); if (!T2.bs) T2.sfx('rattle'); DIR.wait(1200, function () { DIR.hits(s); }); });
};
DIR.beat = function (s, k) { DIR.bstage = k; var e = document.getElementById('t2bt'); if (e) { e.classList.remove('b1', 'b2', 'b3', 'b4'); e.classList.add('dirb', 'b' + k); } s.log['b' + k] = DIR.vt(); if (T2.bs) T2.bbeat(k); };
DIR.hits = function (s) {   // both rolls lie on the table until your tap; then the losses
  DIR.beat(s, 3); T2.sfx('clack'); DIR.rest(s); s.next = function () { if (T2.bs) { T2.bs.threw = 0; T2.bs.card = null; }
    var lossA = s.B.takenA || 0, lossD = s.B.takenD || 0, ds = s.as === 'D' ? 'G' : 'D', pa = s.from && (TB.tpos('tok-' + s.from + '-' + s.as) || tokPos(s.from)), pd = TB.tpos('tok-' + s.to + '-' + ds) || tokPos(s.to);
    DIR.bprev = null; s.acted = true; DIR.doMove(s); DIR.beat(s, 4);
    if (!T2.bs) try { if (lossD > 0 && pd) TB.fall(s.to, ds, Math.min(4, lossD), pd, 0); if (lossA > 0 && pa) TB.fall(s.from, s.as, Math.min(4, lossA), pa, 0); } catch (e) { }
    DIR.done(s);
  };
};
// ---------------------------------------------------------------- skip, drag, replay
DIR.skip = function () {   // a tap: a rested move goes on; a moving one only comes to rest
  if (DIR.waiting) return DIR.go(); var s = DIR.cur; if (!s) return; DIR.L({ ev: 'skip', id: s.id }); clearTimeout(DIR.tm);
  if (DIR.moving) { clearTimeout(DIR.gt); DIR.moving = false; var m = document.getElementById('map'); if (m) m.style.transition = ''; DIR.inCam = true; try { MV.apply(); MV.labels(); MV.edge(); } catch (e) { } finally { DIR.inCam = false; } }
  if (s.log) s.log.skipped = true;
  if (s.battle2 && !s.acted) { if (!DIR.bprev || DIR.bprev.hold) { DIR.bprev = { to: s.to, from: s.from, B: s.B, as: s.as }; try { T2.paint(); } catch (e) { } } return DIR.hits(s); }
  if (!s.acted) { s.acted = true; if (s.m) DIR.doMove(s); } DIR.rest(s);
};
DIR.catcher = function () {
  if (DIR._c) return; DIR._c = 1; var st = null;
  var inUI = function (e) { return e.target && e.target.closest && e.target.closest((DIR.cur || DIR.q.length ? '' : '#phSheet button, ') + '#phFoot button, #t2top, #t2zoom, #sheetlayer, #setd, .gx-scrim, #gx-scrim, [role=dialog], .gxc-screen'); };   // while only the camera travels, my buttons work at the first tap
  document.addEventListener('pointerdown', function (e) { if (!DIR.busy() || inUI(e)) { st = null; return; } st = { x: e.clientX, y: e.clientY, n: 0 }; if (!e.target.closest('#board')) { e.stopPropagation(); } }, true);
  document.addEventListener('pointermove', function (e) { if (!st) return; if (Math.abs(e.clientX - st.x) + Math.abs(e.clientY - st.y) > 10 && !st.drag) { st.drag = true; DIR.userCam = true; DIR.userPanned = true; var m = document.getElementById('map'); if (m && DIR.moving) { clearTimeout(DIR.gt); m.style.transition = ''; DIR.moving = false; } DIR.L({ ev: 'usercam' }); } }, true);
  var up = function (e) { if (!st) return; var s = st; st = null; if (s.drag) return; e.stopPropagation(); e.preventDefault(); DIR.swallow = Date.now(); DIR.skip(); };
  document.addEventListener('pointerup', up, true);
  ['click', 'touchend', 'mouseup'].forEach(function (k) { document.addEventListener(k, function (e) { if ((DIR.busy() && !inUI(e) && !(st && st.drag)) || (DIR.swallow && Date.now() - DIR.swallow < 450)) { if (k !== 'touchend' || DIR.busy()) { e.stopPropagation(); if (k === 'click') e.preventDefault(); } } }, true); });
  var b = document.getElementById('board'); if (b) { b.addEventListener('wheel', function () { if (DIR.busy()) DIR.userCam = true; if (DIR.dec) DIR.userPanned = true; }, { passive: true }); var pd = null; b.addEventListener('pointerdown', function (e) { pd = { x: e.clientX, y: e.clientY }; }, { passive: true }); b.addEventListener('pointermove', function (e) { if (e.buttons && DIR.dec && pd && Math.abs(e.clientX - pd.x) + Math.abs(e.clientY - pd.y) > 10) DIR.userPanned = true; }, { passive: true });   /* a tap's tiny finger movement is not a pan */ ['pointerup', 'touchend', 'wheel'].forEach(function (k) { b.addEventListener(k, function () { setTimeout(function () { if (!DIR.moving) DIR.pin(); }, 90); }, { passive: true }); }); }
};
DIR.replay = function () {   // long-press Undo: the rival's last turn again, the same shots (camera, sentence, the moves as ghost trails)
  var L = DIR.lastTurn; if (!L || !L.length || DIR.busy()) return false;
  L.forEach(function (x) { DIR.push({ kind: x.kind, side: 'replay', replay: true, cap: x.cap, rids: x.rids, moves: x.moves, dur: 700, to: x.rids[x.rids.length - 1] }); });
  return true;
};
// ---------------------------------------------------------------- wiring
var _dApply = apply, _dAi = aiStep, _dStep = step;
aiStep = function () {
  if (!DIR.off && !UI.fast && window.T2 && T2.on && G && !G.win && (document.body.classList.contains('scr-on') || !T2.active() || !T2.fitted)) { later(aiStep, 250); return; }   // the table is covered or not drawn yet: the rival waits until you can see it
  if (!DIR.on()) return _dAi();
  if (DIR.cur) { later(aiStep, DIR.ms(60)); return; }   // a move still lies on the table: nothing changes under it
  if (SIMPLE.pending) { if (SIMPLE.skip && /round|hunt/.test(SIMPLE.pending)) SIMPLE.act('cont'); return; }   // a battle/Watch result is on the table: the rival goes on when you have read it (SIMPLE.act -> step)
  if (!G || G.win || human(sideToAct(G))) return _dAi();
  if (DIR.mine && !SIMPLE.skip) { var o = DIR.mine; DIR.mine = null; DIR.push({ kind: 'mine', still: true, side: T2.me(), cap: o.cap, note: o.note, rids: o.rids, dur: 700 }); later(aiStep, DIR.ms(60)); return; }   // my own move rests first; my tap hands the turn over
  var m = AI.move(G, UI.level); if (!m) return _dAi();
  if (DIR.stage(m, true, false)) return;
  DIR.inAct = true; try { _dApply(m, true); } finally { DIR.inAct = false; }   // a silent step: at once
  if (G && !G.win) { clearTimeout(UI.timer); UI.due = 0; if (!SIMPLE.pending) later(step, DIR.ms(40)); }
};
apply = function (m, byAI, auto) {
  if (!DIR.on() || byAI || DIR.inAct || !G || !m) return _dApply.apply(this, arguments);
  if (DIR.busy()) { var a = arguments, me = this; clearTimeout(DIR.rt); DIR.rt = setTimeout(function () { if (G) apply.apply(me, a); }, DIR.ms(120)); return; }   // a forced step during a shot waits for the shot; only the newest one waits
  if (auto && !validMoves(G).some(function (x) { return sEq(x, m); }) && !(m.u && G.pend && (m.t === 'atk' ? G.pend.h === 'attack' && okAttack(G, G.pend.side, G.pend.d, m) : m.t === 'mv' && G.pend.h === 'amove' && okMarch(G, G.pend.side, m, G.pend.d)))) return;   // any part of an army is a legal answer, the list holds only the usual ones
    // the table moved on while it waited: a stale step would roll a round twice
  DIR.closeDecide(); if (!G.pend) DIR.mine = null;
  if (DIR.stage(m, false, auto)) { DIR.mine = null; return; }
  return _dApply.apply(this, arguments);
};
step = function () {
  var r = _dStep.apply(this, arguments);
  if (DIR.on() && G && !G.win && !human(sideToAct(G)) && UI.hold && !SIMPLE.pending) later(aiStep, DIR.ms(60));   // the director paces the rival, not the old fixed delays
  return r;
};
(function () {
  if (!window.T2) return;
  var _mf = MV.fit; MV.fit = function () { var c0 = { k: MV.k, tx: MV.tx, ty: MV.ty }, r = _mf.apply(this, arguments); if (DIR.on() && T2.fitted && (DIR.busy() || DIR.dec) && T2.view === 'all') { DIR.inCam = true; MV.k = Math.max(MV.minK, c0.k); MV.tx = c0.tx; MV.ty = c0.ty; try { MV.apply(); } finally { DIR.inCam = false; } } return r; };
  var _mr = MV.render; MV.render = function (g, hl, viewer) { var key = null; try { key = (g && g.log ? g.log.length + ':' + g.turn + ':' + g.phase + ':' + (g.pend ? g.pend.h + JSON.stringify(g.pend.d || '').length : '') : '') + ':' + viewer + ':' + JSON.stringify(hl || '') + ':' + document.querySelectorAll('#dyn .tok').length; } catch (e) { }
    if (DIR.on() && key && key === DIR.mrKey) return;   // same state, same task: already drawn
    var r = _mr.apply(this, arguments); if (DIR.on() && key) { DIR.mrKey = key; clearTimeout(DIR.mrT); DIR.mrT = setTimeout(function () { DIR.mrKey = null; }, 0); } return r; };
  var _ma = MV.apply; MV.apply = function () { var a = [MV.k, MV.tx, MV.ty]; var r = _ma.apply(this, arguments); if (DIR.dec && !DIR.inCam && !DIR.userPanned && DIR.lastCam && (Math.abs(DIR.lastCam[0] - a[0]) > .002 || Math.abs(DIR.lastCam[1] - a[1]) > 2 || Math.abs(DIR.lastCam[2] - a[2]) > 2)) DIR.L({ ev: 'camInDecide', why: (new Error().stack || '').split('\n').slice(2, 8).map(function (x) { return x.trim().replace(/^at /, '').split(' (')[0]; }).join(' < ') }); DIR.lastCam = [MV.k, MV.tx, MV.ty]; return r; };
  if (window.TB && TB.after) { var _ta = TB.after; TB.after = function () { if (DIR.mute) TB.q = []; return _ta.apply(this, arguments); }; }
  var _best = T2.best; T2.best = function () { if (DIR.on() && DIR.busy()) return null; return _best.apply(this, arguments); };   // no pulse is drawn during a shot: skip the suggestion search
  var _cap = T2.caption; T2.caption = function () { if (DIR.cap && DIR.on()) return DIR.cap; return _cap.apply(this, arguments); };
  var _cg = T2.camGuard; T2.camGuard = function () { if (DIR.on() && T2.fitted) return; return _cg.apply(this, arguments); };   // the director owns the camera
  var _see = T2.seeTarget; T2.seeTarget = function () { if (DIR.on()) return; return _see.apply(this, arguments); };   // no camera jumps while you decide
  var _sb = T2.seeBattle; T2.seeBattle = function () { if (DIR.on()) return; return _sb.apply(this, arguments); };
  var _fit = T2.fitAll; T2.fitAll = function () { if (!DIR.ready && !DIR.readyT) DIR.readyT = setTimeout(function () { DIR.ready = true; DIR.readyT = 0; try { T2.paint(); } catch (e) { } }, 700); var c0 = { k: MV.k, tx: MV.tx, ty: MV.ty }, r = _fit.apply(this, arguments);
    if (DIR.on() && (DIR.cur || DIR.homing || DIR.moving || DIR.dec) && c0.k) { DIR.inCam = true; MV.k = c0.k; MV.tx = c0.tx; MV.ty = c0.ty; try { MV.apply(); } finally { DIR.inCam = false; } return r; }   /* a shot is running: the refit keeps its frame */
    if (DIR.on() && T2.view === 'all' && !DIR.cur) { var sv = DIR.saved, bh = (document.getElementById('board') || {}).clientHeight; DIR.L({ ev: 'refit', sv: sv ? [sv.w, sv.h, sv.turn] : null, bh: bh, w: innerWidth, turn: G.turn, act: T2.active(), cls: document.body.className.slice(0, 80) }); if (sv && sv.w === innerWidth && Math.abs(sv.h - bh) < 4 && sv.g === (G && G.seed) && G.turn - sv.turn <= 1) { DIR.inCam = true; MV.k = sv.k; MV.tx = sv.tx; MV.ty = sv.ty; try { MV.apply(); } finally { DIR.inCam = false; } } else { try { T2.tg = T2.tg || T2.targets(); } catch (e) { } DIR.home(true); } } return r; };
  var _rp = T2.replay; T2.replay = function () { if (DIR.on() && DIR.replay()) return; return _rp.apply(this, arguments); };
  var _bt = T2.battle; T2.battle = function () { var r = _bt.apply(this, arguments); var e = document.getElementById('t2bt'); if (e && e.className && DIR.cur && DIR.cur.battle2 && DIR.bstage) e.classList.add('dirb', 'b' + DIR.bstage); else if (e) e.classList.remove('dirb', 'b1', 'b2', 'b3', 'b4'); return r; };
  if (window.SIMPLE && SIMPLE.roundNow) { var _rn = SIMPLE.roundNow; SIMPLE.roundNow = function () { if (DIR.bprev) return DIR.bprev; return _rn.apply(this, arguments); }; }
  setInterval(function () {   // watchdog: the move is yours, nothing is moving, but the table still holds -> let the turn come to you (an empty tray under 'Pick up a die' was a stall)
    var stuck = !!(G && !G.win && DIR.on() && UI.hold && human(sideToAct(G)) && !SIMPLE.pending && !DIR.busy() && !document.body.classList.contains('scr-on'));
    if (stuck && DIR.holdSeen) { DIR.holdSeen = false; DIR.L({ ev: 'unhold' }); step(); } else DIR.holdSeen = stuck;
    var tr = document.getElementById('t2tray'); if (G && !G.win && DIR.on() && T2.myTurn() && !DIR.busy() && tr && !tr.innerHTML) { DIR.L({ ev: 'repaint' }); try { render(); } catch (e) { } }   // the turn came back without a repaint: the tray was left empty
  }, 1500);
  var _paint = T2.paint; T2.paint = function () { var r = _paint.apply(this, arguments); DIR.catcher(); if (DIR.cap && DIR.on()) { var e = document.getElementById('t2say'); if (e && e.textContent !== DIR.cap) e.textContent = DIR.cap; } if (!DIR.busy() && DIR.on()) { DIR.openDecide(); DIR.nudge(); } return r; };
  if (window.DR && DR.start) { var _ds = DR.start; DR.start = function () { if (DIR.busy()) return; return _ds.apply(this, arguments); }; }
  var _st = startGame; startGame = function () { DIR.freeze = false; DIR.ready = false; clearTimeout(DIR.readyT); DIR.readyT = 0; DIR.settling = false; DIR.saved = null; DIR.q = []; DIR.cur = null; DIR.waiting = null; DIR.mine = null; DIR.cap = ''; DIR.bprev = null; DIR.carry = null; DIR.dec = null; DIR.homing = false; DIR.lastTurn = []; DIR.turnShots = []; DIR.sOpen = null; clearTimeout(DIR.tm); clearTimeout(DIR.st); document.body.classList.remove('dirshot', 'dirwait'); return _st.apply(this, arguments); };
  // phone: a flat, top-down board by default (units are not foreshortened); Menu > Board: Tilted table brings the tilt back
  if (window.TB) { var _fl = TB.flat; TB.flat = function () { try { if (!/[?&]flat=/.test(location.search) && localStorage.getItem('gw-flat') == null && innerWidth < 900) return true; } catch (e) { } return _fl.apply(this, arguments); }; }
  try { var bh = 0; new ResizeObserver(function () { var b = document.getElementById('board'); if (!b || !DIR.on() || !T2.fitted) return; var h = b.clientHeight; if (bh && h !== bh) DIR.repin(); bh = h; }).observe(document.getElementById('board')); } catch (e) { }
  var ws = innerWidth + 'x' + innerHeight; addEventListener('resize', function () { var w2 = innerWidth + 'x' + innerHeight; if (w2 === ws) return; ws = w2; if (DIR.on() && !DIR.busy() && T2.fitted) setTimeout(function () { try { DIR.home(true); } catch (e) { } }, 60); });   // only a real size change (the table's own refit sends a synthetic resize)
})();
