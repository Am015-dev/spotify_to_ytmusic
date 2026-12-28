/* Nightrun film look, round 2: what every enemy WANTS, and the body language that shows it. Drawing only: nothing here is written to the game, the place of an actor never moves more than MAXPX.
   Load after actor-fleet.js. ACTORS.intent(e, m, t, P) reads the game's own state of an enemy (tell, dive, cover, open ...) and says what it does and where it looks.
   ACTORS.pose(b, r, hits, t, dt, o) turns that and ONE list of hits into lean, look, wind-up, recoil and being thrown, all through FILM.track, FILM.spring's formula, FILM.knock and FILM.wobble.
   Needs opt.act = 1 (?act=1). Table of wants in words: proof/film/grey-WANTS.md. Test: node film/actor-act-test.js */
(function (ACTORS, FILM) { 'use strict';
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, lim = function (v, m) { return m * Math.tanh(v / m); }, wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  // w = quickness of the body (rad/s), z = damping under 1 rocks once, look = how far it turns to what it wants, wind = pull back before a shot, kick = recoil, m = mass (hits), gain = how far it leans
  var LIGHT = { w: 9, z: .5, look: .75, wind: 1, kick: .7, m: .7, gain: 1.35 }, MID = { w: 6, z: .44, look: .5, wind: .9, kick: .8, m: 1, gain: 1.35 }, HEAVY = { w: 4.4, z: .42, look: .26, wind: .8, kick: 1, m: 2.6, gain: 1.6 },
    BOSS = { w: 3.9, z: .42, look: .1, wind: .5, kick: .45, m: 7, gain: .6, boss: 1 }, SHIP = { w: 3.7, z: .42, look: 0, wind: 0, kick: 0, m: 3, gain: 1.9 };   // my ship is the slowest of all: it leans early (it knows where the finger is) and rocks once
  var of = function (b, o) { var c = o || {}; return Object.assign({}, b, c); }, K = { ship: SHIP, drone: MID, charger: of(LIGHT, { w: 7, look: .9, m: 1 }), flank: LIGHT, swarm: of(LIGHT, { w: 12, m: .5 }), 'fk-diver': of(LIGHT, { look: 0 }), kamikaze: of(LIGHT, { look: 1.2 }), einterceptor: of(LIGHT, { look: 1 }), zdrn: of(LIGHT, { w: 11, m: .5 }), efdrone: of(LIGHT, { m: .5 }),
    mine: of(MID, { look: 0, wind: .4, kick: 0 }), splitter: MID, sniper: of(MID, { look: .8, kick: 2, w: 5 }), healer: of(MID, { look: .15 }), 'fk-bait': of(MID, { look: .25 }), 'fk-crawler': of(MID, { look: .3 }), turret: of(HEAVY, { look: 0, w: 5.2, m: 1.8 }), shielder: of(HEAVY, { look: .35, w: 4.8, m: 2 }), gunship: HEAVY, ebomber: HEAVY, bomber: HEAVY, minelayer: HEAVY, carrier: of(HEAVY, { w: 4, look: .1, m: 4 }), ecarrier: of(HEAVY, { w: 4, look: .1, m: 4 }), ecruiser: of(HEAVY, { w: 3.9, look: .1, m: 5 }),
    gtank: of(HEAVY, { look: .06, foot: 1 }), gturret: of(HEAVY, { look: 0, foot: 1 }), gwalker: of(HEAVY, { look: .06, foot: 1 }), gate: of(HEAVY, { look: 0, wind: 0, foot: 1 }) };
  var STAND = Object.assign({}, BOSS, { foot: 1 }), GROUND = /tresor|bruecken|hoplite|talos/;   // bosses on the road (UIK.boss move) stay on their feet
  var feel = function (kind, boss) { return boss ? GROUND.test(kind) ? STAND : BOSS : K[kind] || (kind.slice(0, 4) === 'ship' ? SHIP : MID); };
  // own: every single one is up to 12 % quicker or slower, so that two of a kind never move in step
  // rows [second, value] of one shot and of one opened plate
  var RECOIL = [[0, 0], [.04, 1], [.15, .55], [.42, -.18], [.75, 0]], MAXPX = 6, BOSSPX = 9, FLEES = /^(drone|flank|swarm|splitter|healer|zdrn|efdrone|fk-bait|sniper)$/;

  /* what does it do now? {act, to: [x, y] in the game's pixels}. m = the drawing's own memory of this enemy */
  function intent(e, m, t, P, open) { var k = e.fk ? 'fk-' + e.fk : e.type, al = e.al, r = e.rx, a = 'hold', to = [P.x, P.y], dir = function (x, y) { to = [e.x + x, e.y + y]; }, low = FLEES.test(k) && t - m.t < .7 && (e.hp < e.max * .5);
    if (k === 'boss') { a = open ? 'open' : e.arm ? 'wind' : e.fireT > 0 ? 'fire' : m.vx < -30 && e.t < 4 ? 'in' : 'hold'; }
    else if (al && al.ph === 'tell') { a = 'aim'; to = [al.gx, al.gy]; } else if (al && al.ph === 'charge') { a = 'dive'; dir(al.vx, al.vy); }
    else if (r && r.dv > 0) { a = 'dive'; dir(r.vx, r.vy); } else if (r && r.tl > 0 && r.kind === 'dive') { a = 'aim'; to = [r.lx, r.ly]; }
    else if (k === 'kamikaze' && e.zst === 3) { a = 'dive'; dir(Math.cos(e.ang) * 99, Math.sin(e.ang) * 99); } else if (k === 'kamikaze' && e.tel) a = 'aim';
    else if (k === 'einterceptor' && e.fs === 3) { a = 'dive'; dir(Math.cos(e.ang || Math.PI) * 99, Math.sin(e.ang || Math.PI) * 99); } else if (k === 'einterceptor' && e.fs === 2) { a = 'aim'; to = [e.p[1].x, e.p[1].y]; }
    else if (k === 'fk-diver' && !e.ph) a = 'dive'; else if (k === 'charger' && e.aimL) a = 'aim'; else if (k === 'charger' && m.vx < -420) { a = 'dive'; dir(-99, 0); }
    else if (e.arm) a = 'wind'; else if (low) a = 'flee'; else if (r && r.role === 'bear' || k === 'shielder') a = 'cover';
    else if (al && al.dg) a = 'dodge'; else if (r && r.rt > 0 && e.x < 900 && m.vx > 60) a = 'back'; else if (al && (al.ph === 'in' || al.ph === 'back')) a = 'in'; else if (al && al.ph === 'out') a = 'out';
    if (isNaN(to[0] + to[1]) || to[0] == null) to = [P.x, P.y];
    if (a !== m.act) { m.was = m.act; m.act = a; m.at = t; }
    // the moment of a shot: the tell ends (every enemy), or one more shot of a burst (alive.js counts them down)
    var n = al && al.fs === 2 ? al.fn : 0; if (m.arm && !e.arm && (a !== 'dive') || n && m.fn && n < m.fn || k === 'boss' && e.fireT > (m.ft || 0) + .05) { m.sh = (m.sh || []).filter(function (s) { return t - s < 1; }); if (!m.sh.length || t - m.sh[m.sh.length - 1] > .05) m.sh.push(t); }
    m.arm = e.arm; m.fn = n; m.ft = e.fireT || 0; return { act: a, to: to }; }

  /* one body: b.p holds its springs. r.act, r.to (view pixels), r.sh (seconds of its shots), r.lead ([x, y] still to go: my ship only). side = seen from the side. hits = the list of film.js for this actor */
  function pose(b, r, hits, t, o) { var F = feel(r.kind, o.boss), me = r.id === 'me' || r.kind.slice(0, 4) === 'ship', s = b.p || (b.p = { look: [0, 0], wind: [0, 0], open: [0, 0], roll: [0, 0], nose: [0, 0], t: t, own: .88 + .24 * FILM.hash(String(r.id).split('').reduce(function (a, c) { return a * 31 + c.charCodeAt(0) | 0; }, 7), 11) }), dt = clamp(t - s.t, 0, .1), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, side = o.side, len = o.len, act = r.act || 'hold';
    s.t = t; var face = side ? Math.PI : Math.PI / 2, a = r.to ? wrap(Math.atan2(r.to[1] - r.y, r.to[0] - r.x) - face) : 0, dive = act === 'dive', aim = act === 'aim', flee = act === 'flee';
    if (Math.abs(a) > 2.4) a = 0;   // what it wants lies behind it: it does not turn on its heel
    var lk = F.look, L = lk && (dive || aim) ? Math.max(lk, F.m < 2 ? 1.2 : lk) : lk, along = side ? b.vx : b.vy, across = side ? b.vy : b.vx, ax = side ? b.ay : b.ax, g = F.gain;
    var want = { look: r.end != null ? s.look[0] : flee ? -Math.sign(a || 1) * .5 * (lk ? 1 : 0) : act === 'cover' ? clamp(a, -L, L) : clamp(a * (act === 'hold' || act === 'in' ? .7 : 1) + (lk > .2 && act === 'hold' ? .09 * FILM.noise1(t * .8 + s.own * 90, 6) : 0), -L, L), wind: aim || act === 'wind' ? 1 : 0, open: act === 'open' ? 1 : 0,
      roll: 0, nose: 0 };
    if (me) { var ld = r.lead || [0, 0], sd = side ? ld[1] : ld[0], fw = side ? ld[0] : -ld[1]; want.roll = clamp(sd / 80, -1, 1) * (side ? .5 : .7) + clamp(across / 420, -1, 1) * (side ? .25 : .35); want.nose = side ? -clamp(sd / 80, -1, 1) * .2 - clamp(across / 420, -1, 1) * .1 : -clamp(fw / 90, -1, 1) * .2; }
    else if (!o.still) { want.roll = clamp((side ? 1 : -1) * (ax / 5200 + across / 700) * g, -.75, .75) + (act === 'cover' ? .45 : 0) + (act === 'dodge' ? .5 * Math.sign(across || 1) : 0); want.nose = clamp((along * (side ? 1 : -1)) / 1500 * g, -.3, .3) + (dive ? -.12 : 0); }
    for (var i = 0; i < n; i++) for (var k in want) { var q = s[k], w = F.w * (me ? 1 : s.own) * (k === 'look' && dive ? 1.5 : k === 'wind' ? 2 : 1), z = k === 'wind' ? .75 : F.z; q[1] += (w * w * (want[k] - q[0]) - 2 * z * w * q[1]) * h; q[0] += q[1] * h; }
    var R = { turn: F.foot ? 0 : s.look[0], roll: s.roll[0], nose: s.nose[0], tail: clamp(-s.roll[0] * .35, -.25, .25), ox: 0, oy: 0, brk: 0, thrown: 0, sink: 0 }, dl = r.to ? Math.hypot(r.to[0] - r.x, r.to[1] - r.y) || 1 : 1, ux = r.to ? (r.to[0] - r.x) / dl : side ? -1 : 0, uy = r.to ? (r.to[1] - r.y) / dl : side ? 0 : 1;
    // wind-up: it draws back and lifts its nose; the shot: it is kicked back and swings through
    var back = s.wind[0] * F.wind * 4.5, kick = 0; (r.sh || []).forEach(function (q) { kick += FILM.track(RECOIL, (t - q) / (1 + .12 * F.m)); }); kick = lim(kick, 1.3); back += kick * F.kick * 6; R.nose += s.wind[0] * F.wind * .24 + kick * F.kick * .2 + s.open[0] * .2; R.roll += s.open[0] * .22;
    if (F.foot) { R.nose *= .3; R.roll *= .3; } else if (o.boss) R.roll *= .3;   // bosses are built in layers after the owner's picture: they pitch and stagger, but do not roll
    var px = -ux * back, py = -uy * back, tn = 0, rl = 0, ns = 0, end = null;
    // THE list: every hit is one row, and everything the body does about it comes from that row. Heavy = less and longer
    hits.forEach(function (q) { var a = t - q.t, pw = (q.power || .3) / F.m, d = Math.hypot(q.dx, q.dy) || 1, lv = clamp((side ? q.y - r.y : q.x - r.x) / (len * .22), -1, 1), u = a / (1 + .1 * F.m); if (q.end) { end = q; return; }
      var kn = FILM.knock(u) - FILM.knock(0) * Math.exp(-u * 30), wb = FILM.wobble(u); px += q.dx / d * kn * pw * 14; py += q.dy / d * kn * pw * 14; tn -= lv * wb * pw * .3; rl += (lv < 0 ? -1 : 1) * wb * pw * (o.boss ? .1 : .55); ns += kn * pw * .22; });
    R.turn += lim(tn, .4) * (F.foot ? .3 : 1); R.roll += lim(rl, .6) * (F.foot ? .3 : 1); R.nose += lim(ns, .3); var M = me ? 3 : o.boss ? BOSSPX : MAXPX * clamp(1.1 - F.m * .16, .4, 1), l = Math.hypot(px, py); if (l > 0) { l = lim(l, M) / l; R.ox = px * l; R.oy = py * l; }
    // the end: thrown along the last shot, turning over, then it breaks up; heavy ones stagger longer and fall slowly
    if (end) { var v = Math.max(0, t - end.t), e = Math.hypot(end.dx, end.dy) || 1, f = 90 / (.5 + F.m * .6), hold = o.boss ? .55 : clamp(.1 + F.m * .1, .12, .4), sg = FILM.hash(Math.round(end.t * 997), 3) < .5 ? -1 : 1; R.thrown = f * (1 - Math.exp(-2.4 * v)); R.ox += end.dx / e * R.thrown; R.oy += end.dy / e * R.thrown + (side ? 70 * v * v : 0); R.turn += sg * (F.foot ? .2 : 1) * (4.2 / (.6 + F.m)) * (1 - Math.exp(-1.6 * v)); R.roll += sg * 1.6 / (.6 + F.m) * v; R.sink = side ? 0 : .16 * v; R.brk = Math.max(0, v - hold); }
    return R; }

  ACTORS.intent = intent; ACTORS.pose = pose; ACTORS.feelOf = feel; ACTORS.KINDFEEL = K; ACTORS.MAXPX = MAXPX; ACTORS.BOSSPX = BOSSPX;
  if (typeof module !== 'undefined') module.exports = ACTORS;
})(typeof ACTORS === 'undefined' ? require('./actor-fleet.js') : ACTORS, typeof FILM === 'undefined' ? require('./actor-motion.js') : FILM);
