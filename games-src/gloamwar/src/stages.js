/* The first game in four visible stages (FIRST-GAME.md): the bar "Stage 1 of 4: Walk the relic", an opening and a closing card each, the ringed cities that score,
   the two halves of a card, the points at the end. One real war all the way: nothing here changes a rule, a die or a move. State: G.first {stage, card, b}. Loaded after turn.js. */
FG.STAGES = 4;
FG.ST = {   // name, the dice it is about, what is new, my goal, and the round after its start in which it ends at the latest
  D: [null,
    { n: 'Walk the relic', f: 'C', x: 'An Envoy die walks the relic one step. Dice in his Watch look for it.', g: 'walk the relic one step.', lim: 1 },
    { n: 'Call a nation', f: 'MX', x: 'A Levy or Legion die calls a nation one step nearer to war. Only nations at war attack and raise troops.', g: 'call one nation.', lim: 2 },
    { n: 'March and fight', f: 'XE', x: 'A Legion die marches or attacks. In battle a 5 or 6 hits. A card\'s lower half helps there, free.', g: 'march once, see one battle.', lim: 2 },
    { n: 'Win the war', f: '', x: 'Choose your way: the relic to the Furnace, or 4 points of his cities. He needs corruption 12 or 10 points.', g: 'win the war.' }],
  G: [null,
    { n: 'Look for the relic', f: 'Y', x: 'Before the roll you send dice to the Watch. They look for the relic at every step it walks.', g: 'let your Watch search once.', lim: 1 },
    { n: 'Call a nation', f: 'MX', x: 'A Levy or Legion die calls a nation one step nearer to war. Only nations at war attack and raise troops.', g: 'call one nation.', lim: 2 },
    { n: 'March and fight', f: 'AX', x: 'A March or Legion die marches or attacks. In battle a 5 or 6 hits. A card\'s lower half helps there, free.', g: 'march once, see one battle.', lim: 2 },
    { n: 'Win the war', f: '', x: 'Choose your way: corruption to 12, or 10 points of his cities. He needs the Furnace or 4 points.', g: 'win the war.' }]
};
FG.held = function (sd) { return REGIONS.filter(function (q) { return VP[q.set] && ownerSide(q.id) !== sd && controller(G, q.id) === sd; }).map(function (q) { return rn(q.id) + ' ' + VP[q.set]; }).join(', '); };
FG.stage = function () { return FG.on() && G.first.stage || 0; };
FG.name = function (s, side) { return FG.ST[side || T2.me()][s].n; };
FG.pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
FG.times = function (n) { return n === 1 ? 'once' : n + ' times'; };
FG.steps = function (n) { return G.pol[n].s; };
FG.base = function () {   // the table as the stage began: the closing card tells the difference
  var me = T2.me(), p = {}; NAT_ORDER.forEach(function (n) { if (natSide(n) === me) p[n] = FG.steps(n); });
  G.first.b = { t: G.turn, at: G.log.length, w: SIMPLE.track().w, c: G.F.taint, v: vpOf(G, me), o: vpOf(G, other(me)), p: p };
};
FG.since = function (k, side, re) { if (!G.first.b) FG.base(); return G.log.slice(G.first.b.at).filter(function (e) { return e.k === k && (!side || e.s === side) && (!re || re.test(e.x)); }).length; };
FG.count = function () {   // what I did in this stage, read from the war's own log
  var me = T2.me(), b = G.first.b;
  return { walk: FG.since('company', null, /moves on|Road step/), found: FG.since('hunt', null, /finds them/), look: FG.since('hunt', null, /finds|misses/), call: Object.keys(b.p).filter(function (n) { return FG.steps(n) < b.p[n]; }), march: FG.since('move', me), fight: FG.since('battle', null, /attacks|storms|sallies/) };
};
FG.met = function (s, c) { var D = T2.me() === 'D'; return s === 1 ? D ? c.walk > 0 : c.look > 0 : s === 2 ? c.call.length > 0 : s === 3 ? c.march > 0 && c.fight > 0 : false; };
FG.did = function (s, c) {
  var D = T2.me() === 'D', t = SIMPLE.track(), b = G.first.b, L = [], up = G.F.taint - b.c, cor = 'Corruption: ' + G.F.taint + ' of ' + TAINT_MAX + (up > 0 ? ', up ' + up : '') + '.', sc = 'City points: you ' + vpOf(G, T2.me()) + ' of ' + VPWIN[T2.me()] + ', he ' + vpOf(G, other(T2.me())) + ' of ' + VPWIN[other(T2.me())] + '.';
  if (s === 1) L = D ? [c.walk ? 'The relic walked ' + FG.pl(c.walk, 'step') + ': now ' + Math.max(0, t.w) + ' of ' + t.n + '.' : 'The relic stood still. Any Envoy die can still walk it.', c.walk ? c.found ? 'His Watch found it.' : 'His Watch did not find it.' : '', cor]
    : [c.look ? 'Your Watch searched ' + FG.times(c.look) + (c.found ? ' and found the relic.' : ' and found nothing.') : 'The relic did not walk, so nobody searched.', cor, 'The relic is at step ' + Math.max(0, t.w) + ' of ' + t.n + '.'];
  if (s === 2) L = c.call.length ? c.call.map(function (n) { var k = FG.steps(n); return NATIONS[n].n + ': ' + (k ? FG.pl(k, 'step') + ' from war.' : 'at war now.'); }) : ['No nation called yet. Any Levy or Legion die can do it.'];
  if (s === 2) L.push('Your nations at war: ' + Object.keys(b.p).filter(function (n) { return atWar(G, n); }).length + ' of ' + Object.keys(b.p).length + '.');
  if (s === 3) L = [c.march ? 'Your armies marched ' + FG.times(c.march) + '.' : 'No army of yours marched yet. A Legion die moves one.', c.fight ? FG.pl(c.fight, 'battle') + ' fought.' : 'No battle yet. Bring a nation to war, then attack.', sc];
  return L.filter(Boolean);
};
FG.can = function () { return FG.stage() && !UI.fast && !G.win && !document.body.classList.contains('scr-on') && T2.active() && T2.myTurn() && !G.pend && !SIMPLE.pending && !DIR.busy() && !DIR.moving && !DIR.homing && !DIR.settling && !PH.pick && !PH.whole && T2.sel < 0 && !T2.from && !T2.lamp && !T2.pop && !T2.auto() && !document.getElementById('t2zoom'); };
FG.dice = function (f) { return f ? '<p class="stdice">' + f.split('').map(function (x) { return '<span>' + T2.dieHtml(x, T2.me() === 'G' ? 'r' : '', '', 26) + '<b>' + T2.esc(DICE.word(x)) + '</b></span>'; }).join('') + '</p>' : ''; };
FG.go = function (s) { var F = G.first; F.stage = s; F.card = 'open'; FG.base(); saveGame(); };
FG.show = function (kind) {   // kind given = the bar was touched: the card is read again
  var F = G.first, s = F.stage, k = kind || F.card, S = FG.ST[T2.me()][s], h, z; if (!F.b) FG.base();
  var btn = function (id, f) { var e = document.getElementById(id); if (e) e.onclick = function (ev) { ev.stopPropagation(); T2.sfx('card'); f(); }; };
  if (k === 'done') {
    h = '<div class="scard stc done"><p class="sth">Stage ' + s + ' of ' + FG.STAGES + ' done</p><h3>' + T2.esc(S.n) + '</h3><ul>' + FG.did(s, FG.count()).map(function (x) { return '<li>' + T2.esc(x) + '</li>'; }).join('') + '</ul><p>Next: <b>Stage ' + (s + 1) + ' of ' + FG.STAGES + ': ' + T2.esc(FG.name(s + 1)) + '</b></p><button type="button" class="phdo" id="stGo">Go on</button></div>';
    F.card = 'done'; T2.zoom(h, null); btn('stGo', function () { FG.go(s + 1); FG.show(); }); FG.hold(); return;   // the stage goes on at the button: a window that comes in between loses nothing
  }
  var head = '<p class="sth">Stage ' + s + ' of ' + FG.STAGES + ': ' + T2.esc(S.n) + '</p>', body = '<div class="strow1">' + FG.dice(S.f) + '<p class="stx">' + T2.esc(S.x) + '</p></div><p class="stgoal"><b>Your goal:</b> ' + T2.esc(S.g) + '</p>', end = function () { F.card = ''; T2.zoomClose(); saveGame(); render(); };
  var skip = s < FG.STAGES ? '<button type="button" class="stskip" id="stKnow">I know this: skip this stage</button>' : '';
  if (s === 1 && !kind) {   // the aim of the whole war and the first stage are one card
    TN.aim(); z = document.querySelector('#t2zoom .aimw'); z.classList.add('st1'); z.insertAdjacentHTML('afterbegin', head); document.getElementById('warGo').insertAdjacentHTML('beforebegin', body); document.getElementById('warGo').textContent = 'Start'; document.getElementById('warGo').insertAdjacentHTML('afterend', skip); btn('warGo', end);
  } else { T2.zoom('<div class="scard stc">' + head + body + '<button type="button" class="phdo" id="stGo">' + (kind ? 'Back to the table' : s === FG.STAGES ? 'Play on' : 'Start') + '</button>' + skip + '</div>', null); btn('stGo', end); }
  btn('stKnow', function () { FG.go(s + 1); FG.show(); }); FG.hold();
};
FG.hold = function () {   // a stage card goes only by its own buttons, and not by a touch that was already on its way
  var z = document.getElementById('t2zoom'), t = Date.now(); if (!z) return; z.onclick = null; z.addEventListener('click', function (e) { if (Date.now() - t < 700) { e.stopPropagation(); e.preventDefault(); } }, true);
};
FG.tick = function () {   // a card comes only when the table rests and the move is mine
  if (!FG.can()) return; var F = G.first; if (!F.b) FG.base(); if (F.card) return FG.show(); if (F.stage >= FG.STAGES) return;
  if (FG.met(F.stage, FG.count()) || G.turn >= F.b.t + FG.ST[T2.me()][F.stage].lim) FG.show('done');
};
setInterval(FG.tick, 150);
FG.bar = function () { var s = FG.stage(); if (s) document.body.setAttribute('data-stage', s); else document.body.removeAttribute('data-stage'); return s ? '<u class="stg">Stage ' + s + ' of ' + FG.STAGES + ': ' + T2.esc(FG.name(s)) + '</u>' : ''; };
// ---------------------------------------------------------------- the places that score, ringed on the board with their points
FG.vp = function () {
  var L = TB.layer('gwV', 'gwN'); if (!L) return; var on = !DIR.cur && T2.myTurn() && (FG.rings || FG.ringT > Date.now() || FG.stage() && (T2.from || /[AX]/.test(FG.lift()))), foe = other(T2.me()), k = 1 / (MV.k || 1), h = '';
  if (on) REGIONS.forEach(function (r) { if (!VP[r.set] || controller(G, r.id) !== foe) return; var c = setPos(r); h += '<g class="vp ' + foe + '" transform="translate(' + c[0] + ',' + (c[1] - 12) + ') scale(' + k + ')"><circle class="o" r="30"/><circle class="n" cx="21" cy="-21" r="13"/><text x="21" y="-15">' + VP[r.set] + '</text></g>'; });
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
};
(function () {
  var nt = FG.note; FG.note = function () { FG.rings = 0; if (FG.on()) { var v = vpOf(G, 'G'), F = G.first; if (v > (F.hp || 0)) F.told.points = 0; F.hp = v; } /* every new point of his is told */ return nt.apply(this, arguments); };
  var pt = T2.paint; T2.paint = function () { var r = pt.apply(this, arguments); if (PH.on && G && T2.active()) FG.vp(); return r; };
  var lb = MV.labels; MV.labels = function () { var r = lb.apply(this, arguments); if (PH.on && G && T2.active()) FG.vp(); return r; };
  var ex = PH.explain; PH.explain = function (k) { if (k === 'goal' && !(G.scn && G.scn.goal)) { FG.ringT = Date.now() + 12000; FG.vp(); setTimeout(FG.vp, 12100); } return ex.apply(this, arguments); };   // the points were touched: the places shine behind and after the window
  var cz = T2.cardZoom; T2.cardZoom = function () {   // the first card I read: what its two halves are for
    var r = cz.apply(this, arguments), z = FG.stage() && !G.first.told.halves && document.querySelector('#t2zoom .card .eff'); if (z) { G.first.told.halves = 1; z.insertAdjacentHTML('beforebegin', '<p class="sthalf">Upper half: play it with a die.</p>'); document.querySelector('#t2zoom .card .cb').insertAdjacentHTML('beforebegin', '<p class="sthalf">Lower half: only in a battle, free.</p>'); } return r;
  };
  var sr = showResult; showResult = function () {   // the last card: how it ended, row by row, then the full war
    var s = FG.stage(), r = sr.apply(this, arguments), at = document.getElementById('rStats'), row = document.getElementById('resRow'); if (!s || !at || document.getElementById('stEnd')) return r;
    var t = SIMPLE.track(), me = T2.me(), D = me === 'D', w = G.win.why, li = function (n, v, m, x, hit) { return '<li' + (hit ? ' class="hit"' : '') + '><b>' + n + '</b><span>' + v + ' of ' + m + '</span><em>' + x + '</em></li>'; };
    var held = function (sd) { return FG.held(sd) || 'none taken'; };
    var rows = [li('The relic\'s road', Math.max(0, t.w), t.n, 'The Empire wins at the Furnace.', w === 'kiln'), li('Corruption', G.F.taint, TAINT_MAX, 'The Night Court wins at ' + TAINT_MAX + '.', /taint|joke/.test(w)), li((D ? 'Your' : 'His') + ' city points', vpOf(G, 'D'), VPWIN.D, held('D'), w === 'vp' && G.win.side === 'D'), li((D ? 'His' : 'Your') + ' city points', vpOf(G, 'G'), VPWIN.G, held('G'), w === 'vp' && G.win.side === 'G')];
    at.insertAdjacentHTML('afterbegin', '<div id="stEnd"><h4>Stage ' + FG.STAGES + ' of ' + FG.STAGES + ': how it ended</h4><ul>' + rows.join('') + '</ul></div>');
    row.querySelectorAll('.pri').forEach(function (b) { b.classList.remove('pri'); }); var b = document.createElement('button'); b.type = 'button'; b.className = 'btn big pri'; b.id = 'stFull'; b.textContent = 'Play the full war'; b.onclick = function () { startWar(null); }; document.getElementById('stEnd').appendChild(b); return r;
  };
})();
