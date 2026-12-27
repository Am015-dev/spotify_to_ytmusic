/* The table: one screen for the laptop and the phone, laid out like the real thing.
     far edge   #t2rim    the rival's dice and cards, the hunt box, the relic's road, corruption, city points
     middle     #board    the map: the largest thing at both sizes. A wide screen shows all of it, a phone one front (drag, or the small map)
     my edge    #phSheet  the one line, my dice, at most four choices, and my things: cards, decks, heroes, the nations' road to war
   I act on the table: tap a die, the pieces and places it can use light up, tap one. A choice that is a place is always made on the map.
   Presentation only: every move is a legal move from validMoves(G), played through T2.play / T2.tapRegion.
   The first game's stages (first.js) use the same edge for their two or three orders. Loaded after tab2.js and director.js. */
var TW = { rows: [] };   // every meaningful order of this turn, weighed: the aim line and the stages read it
var PH = { on: false, pick: null, fkey: '', rang: [] };
PH.want = function () { return true; };
PH.wide = function () { return innerWidth > innerHeight; };
PH.cap1 = function (s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
PH.free = function () { return TW.mine(); };   // my free choice of a die in the full game or a chapter
PH.sync = function () {   // the parts of my edge
  var on = T2.active(), app = document.getElementById('app'); if (!app || !document.getElementById('t2tray')) return;
  if (on !== PH.on || (on && !document.getElementById('phSheet'))) {
    PH.on = on; document.body.classList.toggle('gwp', on); PH.pick = null; PH.fkey = ''; var sh = T2.el('phSheet', 'div', app); sh.setAttribute('data-tbl-chrome', '1');
    ['t2mat', 'dkAim', 't2tray', 'twActs', 'dkObj'].forEach(function (id) { sh.appendChild(T2.el(id, id === 'dkAim' ? 'button' : 'div', app)); }); if (!on) PH.mark(null);
  }
  document.body.classList.toggle('dkfull', on);
};
PH.lay = function () {   // the board is laid the way the screen lies, exactly as wide as the free table
  var w = 0, V; if (PH.wide()) { V = PH.view(); if (V.h < 120) return; w = Math.round(Math.max(1300, Math.min(2500, BOARD_H * V.w / V.h))); }
  if (MV.laid != null && Math.abs(MV.laid - w) < 12) return false; layBoard(w); MV.draw(); PH._avg = 0; DIR._land = null; DIR.mrKey = null; PH.zoomed = false; MV.k = MV.minK = PH.minK();
  if (G) MV.render(G, { regions: [], tokens: [] }, UI.side); return true;
};
// ---------------------------------------------------------------- the camera, from map data
PH.avg = function () { if (!PH._avg) { var s = 0; REGIONS.forEach(function (r) { var b = PH.box([r.id]); s += Math.sqrt((b.r - b.l) * (b.b - b.t)); }); PH._avg = s / REGIONS.length; } return PH._avg; };
PH.box = function (rids) { var u = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }; rids.forEach(function (id) { (REG[id].poly || [[REG[id].x, REG[id].y]]).forEach(function (q) { u.l = Math.min(u.l, q[0]); u.r = Math.max(u.r, q[0]); u.t = Math.min(u.t, q[1]); u.b = Math.max(u.b, q[1]); }); }); return u; };
PH.view = function () {   // the part of the map nothing covers: between the two edges of the table
  var top = document.getElementById('t2rim'), sh = document.getElementById('phSheet'), W = innerWidth, H = document.getElementById('board').clientHeight || innerHeight;
  var t = Math.max(0, top.getBoundingClientRect().bottom), b = PH.whole ? H - 68 : Math.max(t + 120, sh.getBoundingClientRect().top); return { l: 0, t: t, r: W, b: b, w: W, h: b - t, cx: W / 2, cy: (t + b) / 2 };
};
PH.minK = function () { var V = PH.view(); return PH.wide() || !PH.whole ? Math.max(V.w / MAPW, V.h / MAPH) : Math.min(V.w / MAPW, V.h / MAPH); };   // the map always fills its place; 'whole map' on the phone shows all of it
PH.clamp = function (c) {
  var V = PH.view(), mw = MAPW * c.k, mh = MAPH * c.k;
  var e = PH.wide() || PH.whole ? 0 : 84;   // a phone may pull the northern edge out from under the top bar, and the west coast and the southern edge out from under the small map, for a finger
  c.tx = mw <= V.w ? V.cx - mw / 2 : Math.min(V.l + e, Math.max(V.r - mw, c.tx)); c.ty = mh <= V.h ? V.cy - mh / 2 : Math.min(V.t + e / 2, Math.max(V.b - mh - e, c.ty)); return c;
};
PH.read = function () { return PH.wide() ? PH.minK() : 96 / PH.avg(); };   // the zoom where a region is about two fingers wide (computer: the whole map, it never moves by itself)
PH.cam = function (rids, share, kMin, kMax) {   // kMin >= the zoom where the map spans the view
  rids = (rids || []).filter(function (r) { return REG[r]; }); if (!rids.length) return null;
  var V = PH.view(), u = PH.box(rids), k = Math.max(kMin, Math.min(kMax, V.w * share / (u.r - u.l), V.h * share / (u.b - u.t)));
  var up = 20;   // the figures stand up out of their regions
  return PH.clamp({ k: k, tx: V.cx - (u.l + u.r) / 2 * k, ty: V.cy + up - (u.t + u.b) / 2 * k });
};
PH.look = function (rids, share) {
  if (rids.every(function (r) { return DIR.where(r) !== 'off'; })) return;   // the map holds still unless the place is out of view
  var cam = PH.cam(rids, share || .7, Math.max(PH.minK(), PH.read() * .82), PH.wide() ? PH.minK() : PH.read() * 1.25); if (!cam) return;
  DIR.closeDecide(); DIR.glide(cam, 380, 'look', function () { DIR.openDecide(); }); PH.mark(PH.marked);   // the outline and name are sized for the zoom it lands on
};
PH.follow = function () {   // a new question or a new choice: a phone goes to where it happens (once; after that the player may drag it away)
  if (!PH.on || PH.wide() || PH.whole || T2.myTurn() && T2.auto() || !DIR.on() || !DIR.ready || DIR.busy() || !(T2.myTurn() || SIMPLE.pending)) return;
  var tg = T2.tg || {}, key = [PH.state(), SIMPLE.pending, PH.pick && PH.pick.id, tg.kind, T2.as, T2.who, T2.cm, T2.recK].join('|'); if (key === PH.fkey) return; PH.fkey = key;
  var p = PH.pick && PH.pick.o, r = p ? (p.rids || []).concat(p.from || []) : null;
  if (!r) { var ks = Object.keys(tg.r || {}), rank = PH.good && PH.good.length ? PH.good : ks; r = T2.from ? [T2.from].concat(ks) : T2.sel >= 0 || G.pend ? rank : DIR.homeRids(); if (T2.all() && !T2.from && (T2.sel >= 0 || G.pend && G.pend.d && G.pend.d.n > 0)) return;   // a lifted die never moves the map: lit places out of sight shine on the small map
  if (tg.relic && T2.sel >= 0) r = [G.F.loc]; if (T2.sel >= 0 && r.some(function (x) { return REG[x] && DIR.where(x) !== 'off'; })) return; if (r.length > 6) r = r.slice(0, 1); }
  if (r.length) PH.look(r, .8);
};
PH.state = function () { return G ? [G.turn, G.phase, G.log.length, G.pend && G.pend.h, G.pend && JSON.stringify(G.pend.d || '').length, T2.from, T2.sel, T2.split ? 1 : 0, T2.as, (G.used[T2.me()] || []).join('')].join(':') : ''; };
// ---------------------------------------------------------------- every order of this turn, weighed
TW.me = function () { return T2.me(); };
TW.left = function (s) { return G.dice[s].filter(function (f, k) { return !G.used[s][k]; }).length; };
TW.mine = function () { return !!(G && !G.win && G.phase === 'act' && !G.pend && !SIMPLE.pending && T2.myTurn()); };
TW.odds = function (r) { return r >= 1.5 ? 'likely win' : r >= 1.05 ? 'even fight' : r >= 0.7 ? 'long shot' : 'hopeless'; };
TW.key = function (m, o) {   // one row per distinct action: per nation for a levy, per card, per attack target
  if (m.a === 'dip') return 'dip' + m.n; if (m.a === 'card') return 'card' + m.c;
  if (o.atk) return 'atk' + o.atk.to; if (m.a === 'lmove' || m.a === 'amove') return 'march'; return m.a;
};
TW.opts = function () {
  var s = TW.me(), allow = SIMPLE.cats(), best = {}, per = {};
  var ms = validMoves(G).filter(function (m) { return m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m) && true; });
  AI._memo = {};
  ms.forEach(function (m) {
    var c = sCat(m); if (!allow[c]) return; var o = { m: m, c: c }, v;
    if (m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie') { o.atk = sAtk(s, m); if (!o.atk) return; }
    try { v = scoreTop(G, s, m, 'hard'); } catch (e) { v = -9; } if (m.as) v -= 0.01; o.v = v;
    var k = TW.key(m, o); if (!best[k] || v > best[k].v) best[k] = o;
  });
  var ord = SIMPLE.CAT_ORD, list = Object.keys(best).map(function (k) { return best[k]; }).filter(function (o) { return o.v > -3; });
  list.sort(function (a, b) { return b.v - a.v; });   // the strongest levy and card of each kind survive the cut; the shown order is neutral (below)
  list = list.filter(function (o) { var k = o.m.a === 'dip' ? 'dip' : o.c === 'card' ? 'card' : ''; if (!k || !per[k]) { per[k] = 1; return true; } return false; }).slice(0, 7);   // one levy, one card: room for every kind
  list.sort(function (a, b) { return (ord.indexOf(a.c) - ord.indexOf(b.c)) || (a.m.i - b.m.i); });
  list.forEach(function (o) {
    if ((o.m.a === 'amove' || o.m.a === 'lmove') && !o.mv) o.mv = sMarch(s, o.m);
    var L = SIMPLE.label(o); o.t = L[0]; o.s = TW.say(o, L[1]); o.rid = L[2];
    if (o.atk) { var b = battleOdds(G, s, o.m.from || o.atk.from, o.atk.to); o.s = 'your ' + o.atk.ua + ' vs ' + o.atk.ud + ': ' + TW.odds(b ? b.r : o.atk.ua / Math.max(1, o.atk.ud)); }
    if (o.mv) o.rid = o.mv.to;
    o.f = G.dice[s][o.m.i];
  });
  return list;
};
TW.say = function (o, d) {   // the consequence in at most 8 words (UI-BAR 5)
  var m = o.m, F = G.F;
  switch (m.a) {
    case 'cmove': return F.road >= 0 ? 'one step up; the Watch rolls' : '+1 step; Watch finds it ' + Math.round(riskOfMove(G) * 100) + '%';
    case 'chide': return 'hidden again, safe to walk';
    case 'amove': case 'lmove': return o.mv ? 'from ' + rn(o.mv.from) + ' to ' + rn(o.mv.to) : 'move up to two armies';
    case 'dip': return G.pol[m.n].s <= 1 ? 'it goes to war' : 'one step nearer war';
    case 'recruit': return 'new troops in your cities';
    case 'draw': return 'one more card in hand';
    case 'minion': case 'hero': return CHARS[m.c].x === 'gov' ? CHARS[m.c].side ? 'leads one of your armies' : 'a hero now, safe from the Court' : '+1 action die from now on';
    case 'csep': return 'wakes a nation, leaves the relic';
    case 'charmove': return 'heroes lead your armies';
    case 'card': return String(CARD[m.c].text || '').split('. ')[0].split(/\s+/).slice(0, 7).join(' ').replace(/[,;:.]$/, '');
  }
  return String(d || '').split(/\s+/).slice(0, 8).join(' ').replace(/[,;:]$/, '');
};
TW.log = function () {   // the rival's last 3 moves in the player's words
  var rv = other(TW.me()), out = [];
  for (var i = G.log.length - 1; i >= 0 && out.length < 3; i--) { var e = G.log[i]; if (e.s !== rv) continue; var t = ''; try { t = T2.sum1(e); } catch (x) { } if (t && out.indexOf(t) < 0) out.push(t); }
  return out;
};
TW.go = function (k) {
  var o = TW.rows[k]; if (!o || !TW.mine()) return;
  var c0 = SIMPLE.choose; SIMPLE.choose = function (x) { SIMPLE.choose = c0; x.atk = o.atk; x.mv = o.mv; x.c = o.c; c0(x); };
  try { T2.play(o.m, o.atk ? { from: o.m.from, to: o.atk.to } : o.mv ? { from: o.mv.from, to: o.mv.to } : null); } finally { SIMPLE.choose = c0; }
};
// ---------------------------------------------------------------- the situation: what threatens me and what the rival is after. My own plan is mine: nothing is suggested, advice comes when I ask (PH.hint)
PH.threats = function () {   // asked anew only when the table changed
  if (!PH.free()) return []; var k = G.turn + ':' + G.log.length + ':' + (G.used[T2.me()] || []).join('') + (G.dice[T2.me()] || []).join(''); if (PH._pk === k) return PH._th; PH._pk = k; PH.adv = null;
  try { WAR.fresh(); PH._th = WAR.threats(G, T2.me()).slice(0, 3); } catch (e) { PH._th = []; } return PH._th;
};
PH.askAtk = function (m, rid, from) {   // the field of battle opens: both armies, the odds, my cards. My throw is the order, until then nothing is spent
  var me = T2.me(), so = m.a === 'sortie' || rid === (from || m.from) && inAt(G, rid) && armySide(G.IN[rid]) === me, f = so ? rid : from || m.from || rid;
  var o, more = function () { return o.u ? { u: o.u, cs: o.ucs } : {}; };
  PH.pick = { id: 'atk' + rid, o: o = { m: m, t: 'Attack ' + rn(rid), s: '', atk: 1, rids: [rid], from: f !== rid ? [f] : [], pre: { as: me, ds: other(me), from: f, to: rid, siege: !so && f === rid, sortie: so, round: 0, stage: 'pre', cards: {} }, go: function () { if (m.t === 'die' && m.a !== 'sortie') T2.play(m, Object.assign({ to: rid, from: f }, more())); else T2.play(Object.assign({}, m, more())); } } };
  T2.sfx('lift'); render();
};
PH.PLAN = { cmove: 'Every step brings it nearer to the Furnace.', chide: 'Then it can walk again.', attack: 'A beaten army threatens nobody.', lattack: 'A beaten army threatens nobody.', sortie: 'Break the siege before the walls fall.', amove: 'From there they guard or strike next.', lmove: 'From there they guard or strike next.', dip: 'Only a nation at war can attack and raise troops.', recruit: 'More troops hold more cities.', minion: 'One more die every round.', hero: 'One more die every round.', draw: 'Cards win battles and bend rules.', card: 'It is worth most now.', csep: 'A hero wakes nations and leads armies.', charmove: 'A hero wakes nations and leads armies.', nzmove: 'Beside the relic they search a second time.' };
PH.plan = function () {   // what a strong player would do now: what, why, with which die, where
  try { var me = T2.me(), ms = validMoves(G).filter(function (m) { return m.t === 'die' && T2.inPlayMove(m); }), x = WAR.rank(G, me, ms)[0], h = WAR.hint(G, ms), m = x && x.m; if (!h || !m || !PH.PLAN[m.a]) return null;
    return { t: PH.cap1(h.t.replace(/^I would /, '').replace(/\.$/, '')), gain: PH.PLAN[m.a], dice: [m.i], rids: [m.from, m.to, h.rid].filter(function (q, i, a) { return q && REG[q] && a.indexOf(q) === i; }) }; } catch (e) { return null; }
};
PH.hint = function () {   // asked for: the plan in words, its places ringed, its die marked. Nothing is played
  var p = PH.plan(); if (!p) return; PH.threats(); PH.adv = 'A plan: ' + p.t.charAt(0).toLowerCase() + p.t.slice(1) + '. ' + p.gain; PH.advDie = p.dice;
  T2.rings = {}; p.rids.forEach(function (q) { T2.rings[q] = Date.now() + 6000; }); if (p.rids.length) PH.look(p.rids, .6); T2.sfx('card'); render(); T2.later(6100);
};
PH.brink = function () {   // the war hangs on this round: city points count when the round ends
  if (!G || G.scn || G.phase !== 'act') return ''; var me = T2.me(), rv = other(me); if (vpOf(G, rv) >= VPWIN[rv]) return T2.rival() + ' has ' + vpOf(G, rv) + ' points. Take one back before the round ends, or you lose.';
  return vpOf(G, me) >= VPWIN[me] ? 'You have ' + vpOf(G, me) + ' points. Hold them until the round ends and you win.' : '';
};
PH.foe = function () { return G && G.plan && G.plan[other(T2.me())] && !G.scn ? G.plan[other(T2.me())].k : ''; };
PH.foeWin = function () {   // what he is after, how near he is, how to spoil it
  var k = PH.foe(), me = T2.me(), rv = other(me), th = WAR.threats(G, me)[0], t = '<h3>' + T2.esc(WAR.PLAN_TEXT[k] || T2.rival()) + '</h3>', s = '';
  if (me === 'D') { if (k === 'hunt') s = 'He keeps many dice in the Watch, so few are left for war. Rest the relic a round, or strike while his armies stand still.'; else { var l = (WAR.FRONTS[k] || []).filter(function (r) { return controller(G, r) === me; }); s = l.length ? 'He wants ' + l.map(rn).join(', ') + '. ' + (th ? 'Nearest is his army at ' + rn(th.from) + ', next to ' + rn(th.to) + '. Put troops there, or strike him first.' : 'No army of his stands next to your cities yet.') : ''; } }
  else s = 'The relic has ' + Math.max(0, SIMPLE.track().n - SIMPLE.track().w) + ' steps to go. More dice in the Watch find it sooner, but they are missing for war.' + (th ? ' His army at ' + rn(th.from) + ' can strike ' + rn(th.to) + '.' : '');
  T2.zoom('<div class="scard">' + t + '<p>' + T2.esc(s) + '</p><p>' + T2.esc(T2.rival()) + ' has ' + vpOf(G, rv) + ' of ' + VPWIN[rv] + ' city points and ' + TW.left(rv) + ' dice left this round.</p></div>', null);
};
PH.SAY = { G: { hunt: ['Keep your walls. I will have your lamp instead.', 'I smell oil and smoke. The bearer is near.'], front: ['Enough watching. Your gates will do.', 'I have changed my mind about which of your cities burns first.'], took: ['Count your bells tonight. One is missing.', 'They opened the gates sooner than you hoped.'], lost: ['You will not keep it long.', 'A wall is only stone. I have more men than you have stones.'], hurt: ['It grows heavier. Does he still sleep?', 'It has begun to call me by name.'], road: ['So. You have come to my door.', 'Climb, then. Everyone falls on the last steps.'] },
  D: { war: ['We stop hiding. Look to your walls.', 'The bells are ringing for war.'], relic: ['While you count armies, we walk.', 'Watch the roads. You will not see us.'], took: ['That city was ours. It is again.', 'Your garrison ran.'], lost: ['We will remember that city.', 'You took walls, not hearts.'], hurt: ['He is tired. He walks on.', 'It hurts him. It will not stop him.'], road: ['We see the Furnace.', 'Five steps, and it is over.'] } };
PH.voice = function () {   // one sentence of his at a turning point, at most once a round
  if (!G || G.scn || !G.plan) return; var me = T2.me(), rv = other(me), k = PH.foe(), n = { g: G.turn, k: k, a: vpOf(G, rv), b: vpOf(G, me), t: G.F.taint, r: G.F.road >= 0, id: G.rs0 || (G.rs0 = G.log.length + ':' + Math.abs(G.rs)) }, o = PH._v; PH._v = n; if (!o || o.id !== n.id || PH._vt === n.g) return;
  var w = n.r && !o.r ? 'road' : n.a > o.a ? 'took' : n.b > o.b || n.a < o.a ? 'lost' : n.t >= o.t + 3 ? 'hurt' : o.k && k && k !== o.k ? rv === 'G' ? k === 'hunt' ? 'hunt' : 'front' : k : ''; if (rv === 'D' && w === 'took') w = 'took';
  var L = PH.SAY[rv][w]; if (!L) return; PH._vt = n.g; PH.vsay = L[(G.turn + n.a + n.t) % 2]; clearTimeout(PH.vT); PH.vT = setTimeout(function () { PH.vsay = ''; PH.plate(); }, 6000); PH.plate();
};
PH.plate = function () {   // his plan beside his dice; when he speaks, his words
  var e = T2.el('dkPlan', 'button', document.getElementById('app')), k = PH.foe(), t = PH.vsay ? '<q>' + T2.esc(PH.vsay) + '</q>' : 0 ? '<b>' + T2.esc(T2.rival()) + '</b> ' + T2.esc(WAR.PLAN_TEXT[k].replace(/^./, function (c) { return c.toLowerCase(); })) : ''; e.type = 'button'; e.hidden = !t || !PH.on || G.win || document.body.classList.contains('bsc'); if (e._h !== t) { e._h = t; e.innerHTML = t; } e.onclick = function (v) { v.stopPropagation(); if (!DIR.busy()) PH.foeWin(); };
};
PH.danger = function () {   // his armies that can strike next: an arrow and the odds
  var L = TB.layer('gwT', 'gwP'); if (!L) return; var h = '', k = MV.k || 1, on = PH.free() && !DIR.cur && T2.sel < 0 && !T2.lamp && !PH.pick && !G.scn; if (on) PH.threats();
  if (on) (PH._th || []).forEach(function (t) { var a = REG[t.from], c = REG[t.to]; if (t.from !== t.to) { var d = Math.hypot(c.x - a.x, c.y - a.y) || 1, ux = (c.x - a.x) / d, uy = (c.y - a.y) / d, s = 13 / k, x0 = a.x + ux * d * .24, y0 = a.y + uy * d * .24, x1 = a.x + ux * d * .74, y1 = a.y + uy * d * .74; h += '<path class="tw" style="stroke-width:' + 5 / k + ';stroke-dasharray:' + 10 / k + ' ' + 6 / k + '" d="M' + x0 + ',' + y0 + 'L' + x1 + ',' + y1 + '"/><path class="tt" d="M' + (x1 + ux * s * 1.3) + ',' + (y1 + uy * s * 1.3) + 'L' + (x1 - uy * s) + ',' + (y1 + ux * s) + 'L' + (x1 + uy * s) + ',' + (y1 - ux * s) + 'Z"/>'; }
    var w = (REG[t.to].set === 'strong' && t.from !== t.to ? 'beaten ' : 'falls ') + WAR.pc(t.p), W = w.length * 7.4 + 16; h += '<g transform="translate(' + c.x + ',' + (c.y - (62 + 14) * Math.max(1, .84 / k)) + ') scale(' + PH.ns() / k + ')"><rect x="' + -W / 2 + '" y="-12" width="' + W + '" height="24" rx="12"/><text y="5.5" font-size="15">' + w + '</text></g>'; });
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
};
PH.odds = function (m, to) {   // how often this attack takes the place: fought 40 times on a copy
  try { if (m.a === 'sortie') return null; var c = aiClone(G); if (m.t === 'die') performMove(c, m); var x = validMoves(c).filter(function (q) { return (q.t === 'atk' || q.t === 'eatk') && q.to === to && (!q.from || !m.from || q.from === m.from); })[0], r = x && ADV.sim(x, 40, c); return r ? r.p : null; } catch (e) { return null; }
};
// ---------------------------------------------------------------- the choices: at most four, and never a list of places (places light up on the map)
PH.of = function (m, t, s, extra) { return Object.assign({ id: JSON.stringify(m), t: t, s: s || '', go: function () { T2.play(m); } }, extra || {}); };
PH.back = function () { return { id: 'back', t: 'Put it back', s: '', quiet: 1, go: function () { if (PH.pick) PH.pick = null; else if (T2.from && (G.pend || T2.sel >= 0)) T2.from = null; else if (T2.as) { T2.as = null; T2.kind = null; } else { T2.sel = -1; T2.kind = null; } T2.sfx('knock'); render(); } }; };
PH.KIND = { army: ['Armies', 'army', 'March or attack'], raise: ['Raise troops', 'muster', 'In your cities'], nation: ['Call a nation', 'bell', 'One step nearer war'], hero: ['Heroes', 'char', 'Send or move them'], call: ['Call a champion', 'crown', 'One more die a turn'] };
PH.TROOP = { t: ['A siege tower', 'At a siege: 1 more roll again'], c: ['A catapult', 'At a siege: spreads despair'], r: ['2 foot soldiers', 'Skutatoi, in 2 cities'], e: ['1 rider', 'A cataphract, takes 2 hits'], l: ['2 leaders', 'Strategoi: they roll misses again'] };
PH.chips = function () {
  var tg = T2.tg || {}, P = SIMPLE.pending, p = G.pend, me = T2.me(), out = [], cards = Object.keys(tg.card || {}), add = function (o) { out.push(o); };
  if (tg.bdice) { if (cards.length) add({ id: 'bcards', t: cards.length === 1 ? 'Play ' + CARD[cards[0]].cb.t : 'Play a battle card', s: cards.length === 1 ? CARD[cards[0]].cb.text : 'You have ' + cards.length + ' for this battle', go: function () { if (cards.length === 1) T2.cardZoom(cards[0]); else PH.handWin(cards); } }); add({ id: 'bd', t: tg.bdice.cont ? 'Go on' : cards.length ? 'Roll without a card' : 'Roll the battle dice', gold: 1, go: function () { if (tg.bdice.cont) SIMPLE.act('cont'); else T2.play(tg.bdice.m); } }); return out; }
  if (tg.wbox) { add({ id: 'wb', t: T2.bagHeld() ? 'Draw a tile' : 'Go on', gold: 1, go: function () { SIMPLE.act('cont'); } }); return out; }
  if (P || !T2.myTurn() || T2.auto()) return out;
  if (PH.pick) { var o = PH.pick.o; add({ id: 'do', t: o.cta, s: o.s, gold: 1, atk: 1, go: function () { PH.pick = null; o.go(); } }); add({ id: 'no', t: 'Not this one', quiet: 1, go: function () { PH.pick = null; T2.sfx('knock'); render(); } }); return out; }
  if (T2.split && TR.on() && TR.march()) return TR.chips();
  if (T2.split) return T2.split.map(function (m) { var k = units(m.u), all = units(G.A[m.from]), rest = all - k; return { id: 'sp' + k, t: rest ? k + ' of ' + all + ' march' : 'All ' + all + ' march', s: rest ? rest + (rest === 1 ? ' stays' : ' stay') + ' in ' + rn(m.from) : rn(m.from) + (REG[m.from].set ? ' is left empty' : ' is free again'), gold: !rest, go: function () { T2.play(m); } }; });
  if (G.phase === 'company' && !p) {
    validMoves(G).forEach(function (m) { if (m.t === 'cdone') add({ id: 'cdone', t: 'Roll your dice', s: G.F.hid || G.F.road >= 0 ? 'The relic stays where it is' : '', gold: 1, go: function () { PH.rollNow = G.turn; T2.play(m); } }); else if (m.t === 'road') add(PH.of(m, 'Enter the Furnace Road', 'Five steps left, a tile is drawn at each', { gold: 1 })); });
    var gt = me === 'D' && validMoves(G).filter(function (m) { return m.t === 'declare' && gateDist(m.to) === 0; })[0]; if (gt) out.unshift({ id: 'gate', t: 'Enter the Furnace Road', s: 'Five steps left, a tile is drawn at each', gold: 1, go: function () { PH.toRoad = G.turn; T2.play(gt); } });
    if (Object.keys(tg.r).length && G.F.taint > 0) { var h = Object.keys(tg.r).filter(function (r) { return dawnHold(G, r); }).sort(function (a, b) { return gateDist(a) - gateDist(b); })[0]; if (h) { var rp = DIR.preview(tg.r[h][0].m, me), rw = rp && rp.note.match(/Relic road (\d+) to (\d+)/); add(PH.of(tg.r[h][0].m, 'Rest in ' + rn(h), 'Heals 1 corruption, the Watch sees where' + (rw && +rw[2] < +rw[1] ? '. The relic road goes back from ' + rw[1] + ' to ' + rw[2] : ''), { rid: h })); } }
    return out;
  }
  if (p) {
    if (p.h === 'damage') { var dm = p.d.dmg || 0, mx = window.TAINT_MAX || 12; return validMoves(G).map(function (m) { return m.t === 'taint' ? PH.of(m, 'The relic takes ' + dm, 'Corruption ' + G.F.taint + ' to ' + Math.min(mx, G.F.taint + dm) + ' of ' + mx) : m.c === 'random' ? PH.of(m, 'A hero by lot falls', 'Saves corruption up to his level') : PH.of(m, CHARS[m.c].short + ' falls for it', 'Gone for good, saves ' + Math.min(dm, CHARS[m.c].lv) + ' of ' + dm); }); }
    (tg.recK || []).length > 1 && tg.recK.forEach(function (k) { add({ id: 'k' + k, t: PH.TROOP[k][0], s: PH.TROOP[k][1], on: T2.recK === k, go: function () { T2.recK = k; T2.sfx('knock'); render(); } }); });
    if ((tg.who || []).length > 1) { var wh = tg.who.slice().sort(function (a, b) { return (b === T2.who) - (a === T2.who); }).slice(0, 3); tg.who.filter(function (c) { return wh.indexOf(c) >= 0; }).forEach(function (c) { add({ id: 'w' + c, t: CHARS[c].short, s: CHARS[c].nat ? 'Wakes the ' + NATIONS[CHARS[c].nat].short : 'Wakes any nation', on: T2.who === c, go: function () { T2.who = c; T2.sfx('knock'); render(); } }); }); if (tg.who.length > 3) add({ id: 'wm', t: 'Another hero', s: (tg.who.length - 3) + ' more', go: PH.heroWin }); }
    (tg.btok || []).forEach(function (o) { var L = SIMPLE.label({ m: o.m }), named = L[0] !== o.m.t; add(PH.of(o.m, named ? L[0] : o.w, o.s || (named ? PH.cap1(L[1]) : ''))); });
    if (T2.from || T2.cm && (tg.cm || []).length > 1) add({ id: 'other', t: T2.from ? 'Another army' : 'Another hero', quiet: 1, go: function () { T2.from = null; T2.cm = null; T2.sfx('knock'); render(); } });
    if (cards.length) add({ id: 'disc', t: 'Choose a card to discard', s: p.h === 'pdiscard' ? 'You may hold ' + ppLimit(G, me) + ' of the peoples' : 'You may hold 6', gold: 1, go: function () { PH.handWin(cards); } });
    if (tg.die) add({ id: 'done', t: 'Done', s: '', gold: !Object.keys(tg.r || {}).length, quiet: 1, go: function () { T2.play(tg.die.m); } });
    return out;
  }
  if (!TW.mine()) return out;
  if (T2.lamp) return out;
  if (T2.sel < 0) { if (tg.die) add(PH.of(tg.die.m, 'Set a die aside', 'No die has a use now', { gold: 1 })); return out; }
  if (T2.from) { if (!PH.wide()) add(PH.back()); return out; }   // the big table has it beside the army (#dkWhere)
  if (tg.faces && !T2.as) { tg.faces.forEach(function (f) { add({ id: 'f' + f, t: f === 'W' ? 'Champion' : DICE.word(f), s: { C: 'Relic, heroes', A: 'March, attack', M: 'Troops, nations', E: 'Cards', W: 'One more die a turn' }[f], f: f === 'W' ? null : f, go: function () { T2.as = f; T2.kind = null; T2.sfx('lift'); render(); } }); }); return out; }
  if (T2.all()) { if (!Object.keys(tg.r).length && !tg.relic && !tg.sep && !cards.length && !Object.keys(tg.deck).length && !Object.keys(tg.nat).length && !(tg.btok || []).length) add(PH.of((tg.dish || {}).m, 'Set this die aside', 'It has no use now', { gold: 1 })); else if (tg.dish) add({ id: 'aside', t: 'Set it aside', s: '', quiet: 1, go: function () { TN.ask({ id: 'aside', rids: [], t: 'Give this die away?', cta: 'Yes, unused', y: 'It does nothing this round. Then the rival acts.', go: function () { T2.play(tg.dish.m); } }); } }); return out; }   // what it can do lies lit on the table
  if (tg.relic) { var m = tg.relic.m, rk = Math.round(riskOfMove(G) * 100); add(m.a === 'chide' ? PH.of(m, 'Hide the relic', 'It can walk again after that', { ic: 'hidden' }) : PH.of(m, G.F.road >= 0 ? 'Climb the road' : 'Walk the relic', G.F.road >= 0 ? 'The Watch strikes at every step' : rk ? 'Found ' + rk + ' times in 100' : 'No die looks for it now', { ic: 'lantern' })); }
  var ks = tg.kinds || []; ks.forEach(function (k) { add({ id: 'k' + k, t: PH.KIND[k][0], s: PH.KIND[k][2], ic: PH.KIND[k][1], on: tg.kind === k, go: function () { T2.kind = k; T2.sfx('knock'); render(); } }); });
  ['C', 'S'].forEach(function (d) { if (tg.deck[d]) add(PH.of(tg.deck[d].m, d === 'C' ? 'Draw a hero card' : 'Draw a war card', d === 'C' ? 'Relic and heroes' : 'Armies and nations', { ic: 'raven' })); }); if (tg.deck.P) add(PH.of(tg.deck.P.m, 'Draw a card of the peoples', 'The third deck', { ic: 'raven' }));
  if (cards.length) add({ id: 'cards', t: 'Play a card', s: cards.length === 1 ? CARD[cards[0]].n : cards.length + ' fit this die', ic: 'event', go: function () { if (cards.length === 1) T2.cardZoom(cards[0]); else PH.handWin(cards); } });
  if (out.length > 4) out = out.slice(0, 4);
  if (!out.length) add(PH.of((tg.dish || {}).m, 'Set this die aside', 'It has no use now', { gold: 1 }));
  return out;
};
// ---------------------------------------------------------------- the one line, and the line of reason under it
PH.say = function (old) {
  if (T2.myTurn() && T2.auto() && !(DIR.cap && DIR.on())) return G.pend && G.pend.h === 'damage' ? 'A watch tile is drawn' : 'Your order is carried out'; var tg = T2.tg || {}, p = G.pend, P = SIMPLE.pending, n, k, w, x;
  if (DIR.cap && DIR.on()) return DIR.cap; if (P === 'roll') return 'Tap your dice to roll them'; if (P === 'round' || P === 'hunt') return old.call(T2).replace(/: tap .*$/, ''); if (!T2.myTurn() || P || G.win) return old.call(T2);
  if (PH.pick) return PH.pick.o.t;
  if (T2.split) return 'Who marches to ' + rn(T2.split[0].to) + '? Touch a figure to leave it behind';
  if (p) {
    n = Object.keys(tg.r || {}).length;
    if (p.h === 'reveal') return 'The Watch saw the relic. Tap where it stands';
    if (p.h === 'damage') return 'Found! Who takes the ' + (p.d.dmg || 0) + ' corruption?';
    if (p.h === 'recruit' && /[tc]/.test(T2.recK)) return 'Tap the siege: ' + (T2.recK === 't' ? 'a tower' : 'a catapult') + ' is built there';
    if (p.h === 'recruit') return 'Tap a lit city: ' + { r: 'a foot soldier', e: 'a rider', l: 'a leader' }[T2.recK] + ' joins there';
    if (p.h === 'sep' && TR.hs.length) return TR.names(TR.hs) + (TR.hs.length > 1 ? ' leave' : ' leaves') + ' the relic. Tap where to';
    if (p.h === 'guide') return 'Who guides the relic now?';
    if (p.h === 'trim') { var mx = p.d.k === 'IN' ? 5 : 10 - (G.pp ? ppHuge(G, p.d.rid) : 0); return rn(p.d.rid) + (p.d.k === 'IN' ? ' shelters ' : ' holds ') + mx + ': ' + (units(G[p.d.k][p.d.rid]) - mx) + ' must go. Who?'; }
    if (p.h === 'charmove') return T2.cm ? 'Tap where ' + (TR.hs.length > 1 ? TR.names(TR.hs) + ' go' : CHARS[T2.cm].short + ' goes') : 'Tap the hero who moves';
    if (p.h === 'nzmove') return T2.from ? 'Tap where the Wraith flies' : 'Tap a Wraith, then where it flies';
    if (p.h === 'amove' || p.h === 'lmove') return T2.from ? 'Tap where the army from ' + rn(T2.from) + ' marches' : p.d.n ? 'One more army may march with this die' : 'Tap the army that marches';
    if (p.h === 'battle' && /card/.test(p.d.stage)) return 'Battle at ' + rn(p.d.to) + ': ' + (Object.keys(tg.card || {}).length ? 'play a lit card, or roll' : 'roll your dice');
    if (p.h === 'battle' && p.d.stage === 'cas') { x = p.d.hits[p.d.casr]; return (x === 1 ? '1 hit' : x + ' hits') + ' on you. Choose who takes ' + (x === 1 ? 'it' : 'the next'); }
    if (p.h === 'battle' && p.d.stage === 'retreat') return 'They attack again. Stand, or fall back?';
    if (p.h === 'effect' && n) return 'Tap a lit place for the card';
    return old.call(T2);
  }
  if (G.phase === 'company') return Object.keys(tg.r || {}).length ? 'Roll, or rest the relic in a lit place' : 'Round ' + G.turn + ': roll your dice';
  if (G.phase === 'hunt') return old.call(T2);
  if (T2.lamp) return 'Turn this die into:';
  if (T2.fateOk() && T2.sel < 0) return 'A fate card lies here: tap it'; if (T2.sel < 0) { n = TW.left(T2.me()); return n ? 'Your move: pick a die, ' + n + ' left' : 'No dice left'; }
  if (T2.from) return Object.keys(tg.r).some(function (r) { return tg.r[r][0].kind === 'atk'; }) ? 'From ' + rn(T2.from) + (PH.wide() ? ': gold is a march, red an attack' : ': march, or red attack') : 'From ' + rn(T2.from) + ': tap where to march';
  if (T2.all()) return TN.line();
  w = DICE.word(T2.as && T2.as !== 'W' ? T2.as : G.dice[T2.me()][T2.sel]); if (tg.faces && !T2.as) return 'Which die shall it be?';
  k = { army: 'tap a lit army', raise: 'tap a lit city', nation: 'tap a lit capital', hero: 'tap a lit hero', call: 'tap a lit place' }[tg.kind];
  return w + ': ' + (tg.relic && k ? k + ', or walk the relic' : k || (tg.relic ? 'tap the relic' : 'choose')).replace('walk the relic', tg.relic && tg.relic.m.a === 'chide' ? 'hide the relic' : 'the relic');
};
PH.why = function () {   // the line of reason: what my best aim is, or what the choice on the table costs
  if (!G || G.win || DIR.cur) return ''; var p = G.pend, tg = T2.tg || {};
  if (PH.pick) return PH.pick.o.y || '';
  if (T2.split && T2.split.length && T2.all() && T2.myTurn() && !SIMPLE.pending) { var tm = TR.on() && TR.march(), nn = tm ? units(TR.u(tm)) : units(T2.split[0].u); return nn ? TN.gain(T2.split[0].from, T2.split[0].to, nn, units(G.A[T2.split[0].from])) : ''; }
  if (!SIMPLE.pending && T2.huntNow && T2.huntNow()) { var hn = T2.huntN(), g0 = G.hb.g, hp; G.hb.g = hn; hp = riskOfMove(G); G.hb.g = g0; return hn ? 'A step of the relic is then found ' + WAR.pc(hp) + '. ' + (diceCount(G, 'G') - hn) + ' dice are left for war.' : 'They seek the relic and miss the war.'; }
  if (SIMPLE.pending || !T2.myTurn() || T2.auto()) return '';
  if (p && p.h === 'reveal') { var b = PH.good && PH.good[0], t = SIMPLE.track(), n = b ? PH.road(b) : 0; return 'It walked ' + G.F.prog + (G.F.prog === 1 ? ' step' : ' steps') + ' unseen, now choose where it stands. Gold keeps ' + n + ' of ' + t.n + ' steps, \u22121 loses one.' + (Object.keys(tg.r || {}).some(function (r) { return PH.badge(r) === '+1 tile'; }) ? ' The others pass his stronghold: one more tile is drawn.' : ''); }
  if (p && p.h === 'damage') return 'At ' + (window.TAINT_MAX || 12) + ' corruption you lose. A fallen hero never helps you again.';
  if (p && p.h === 'battle' && p.d.stage === 'cas') return 'A rider (cataphract, gold crest) takes two hits: the first makes him a foot soldier (skutatos).';
  if (p && p.h === 'recruit') return 'One die raises 2 foot soldiers (skutatoi), or 1 armoured rider (cataphract), or 2 leaders (strategoi).';
  if (p && p.h === 'sep' && TR.hs.length) return (TR.hs.length === 1 ? CHARS[TR.hs[0]].out + ' ' : 'A group walks as far as its best. ') + 'No hero returns to the relic.';
  if (p) return '';
  if (T2.lamp) return T2.me() === 'D' ? 'Tap a face. Then this Lamp belongs to the Night Court.' : 'Tap a face. Then this Lamp is gone.';
  if (G.phase === 'company' && G.turn === 1 && !G.scn) return T2.me() === 'D' ? 'You are the Empire. Carry the relic to the Furnace, or take cities worth 4 points.' : 'You are the Night Court. Corrupt the relic to 12, or take cities worth 10 points.';
  if (G.phase === 'company' && G.turn === 1 && G.scn && G.scn.goal) return (window.ARC && ARC.goalLine && ARC.goalLine(G)) || G.scn.goal.text;
  if (G.phase === 'company') return G.F.prog ? 'Resting puts the relic there for real. It walked ' + G.F.prog + (G.F.prog === 1 ? ' step' : ' steps') + ' unseen.' : 'Your dice come back every turn. The rival first sends some to the Watch, to find the relic.';
  if (TW.mine()) { if (PH.adv && T2.sel < 0) return PH.adv; var end = PH.brink(), me0 = T2.me(); if (T2.sel < 0 && me0 === 'D' && G.F.road < 0 && gateDist(G.F.loc) - G.F.prog <= 0 && !end) end = 'The relic is at the gate. Next round it can enter the Furnace Road.'; if (end && T2.sel < 0) return end; return T2.sel < 0 ? G.turn > 1 ? '' : 'Lift a die: the board lights what it can do. Then the rival answers with one of his.' : ''; } return '';
};
// ---------------------------------------------------------------- where the relic really stands: what each place keeps of the road
PH.road = function (rid) { var d0 = gateDist('lanternvale'); return Math.max(0, d0 - gateDist(rid)); };
PH.places = function () {   // reveal: gold = the places that lose no step and meet no stronghold of the Court
  PH.good = []; if (!G || !G.pend || G.pend.h !== 'reveal' || !T2.myTurn()) return; var ks = Object.keys(T2.tg.r || {}), sp = strongPath(G, G.F.loc, G.F.prog), best = -1;
  ks.forEach(function (r) { if (!sp[r]) best = Math.max(best, PH.road(r)); }); if (best < 0) ks.forEach(function (r) { best = Math.max(best, PH.road(r)); });
  PH.good = ks.filter(function (r) { return PH.road(r) === best && (!sp[r] || ks.every(function (x) { return PH.road(x) < best || sp[x]; })); });
};
PH.badge = function (rid) {   // what a tap on this lit place does, in two or three words
  var a = (T2.tg.r[rid] || [])[0]; if (!a) return ''; var m = a.m;
  if (m.t === 'place' && G.pend && G.pend.h === 'reveal') { var s = strongPath(G, G.F.loc, G.F.prog)[rid] || 0; n0 = PH.good.length ? PH.road(PH.good[0]) : 0, g = PH.good.indexOf(rid) >= 0; return g ? 'keeps ' + n0 : (PH.road(rid) < n0 ? '\u2212' + (n0 - PH.road(rid)) : '+1 tile'); }
  if (m.t === 'retreat') return 'fall back';
  if (m.t === 'declare') return dawnHold(G, rid) && G.F.taint > 0 ? 'heals 1' : '';
  if (m.a === 'dip' || a.kind === 'nat') { var n = m.n; return G.pol[n].s === 1 ? 'to war' : G.pol[n].s + ' to ' + (G.pol[n].s - 1); }
  if (a.kind === 'atk') { var u = armyAt(G, rid, other(T2.me())) || inAt(G, rid), f = T2.from || m.from; if (!u || !f || !G.A[f]) return ''; var o = null; try { o = WAR.odds(G, T2.me(), f, rid); } catch (e) { } return units(G.A[f]) + ' against ' + units(u) + (o && o.p != null ? ', wins ' + WAR.pc(o.p) : ''); }
  return '';
};
PH.badges = function () {   // the unlit board steps back; every lit place says what it is worth
  var L = TB.layer('gwB'), D = TB.layer('gwD', 'dyn'); if (!L || !D) return; var tg = T2.tg || {}, ks = Object.keys(tg.r || {}), h = '', d = '', k = 1 / (MV.k || 1), pill = function (x, y, t, c) { var w = t.length * 7.7 + 16; y = Math.max(16 * k, Math.min(MAPH - 16 * k, y)); return '<g class="bg ' + c + '" transform="translate(' + x + ',' + y + ') scale(' + k * PH.ns() + ')"><rect x="' + -w / 2 + '" y="-12" width="' + w + '" height="24" rx="12"/><text y="5.5" font-size="15">' + T2.esc(t) + '</text></g>'; };
  if (T2.myTurn() && !DIR.cur && !PH.pick) {
    if (ks.length || tg.relic && T2.sel >= 0) d = '<path fill-rule="evenodd" d="M0,0H' + MAPW + 'V' + MAPH + 'H0Z' + ks.map(function (r) { return polyD(REG[r].poly); }).join('') + '"/>';
    ks.forEach(function (r) { var t = PH.badge(r), g = PH.good.length ? PH.good.indexOf(r) >= 0 ? 'good' : 'poor' : tg.r[r][0].kind === 'atk' ? 'atk' : ''; if (t) h += pill(REG[r].x, REG[r].y - (REG[r].set || armyAt(G, r, 'D') || armyAt(G, r, 'G') ? 62 * Math.max(1, .84 * k) : 26 * k), t, g); });
    if (tg.relic && T2.sel >= 0 && G.F.road < 0 && tg.relic.m.a === 'cmove') { var c = TB.coPos(G), rk = Math.round(riskOfMove(G) * 100); h += pill(c[0], c[1] - 62 * Math.max(1, .84 * k), rk ? 'found ' + rk + ' in 100' : 'safe now', 'good'); }
  }
  if (D._h !== d) { D._h = d; D.innerHTML = d; } if (L._h !== h) { L._h = h; L.innerHTML = h; }
  document.querySelectorAll('#t2L .t2g').forEach(function (e) { var r = (e.getAttribute('data-tap') || '').slice(2); e.classList.toggle('poor', PH.good.length > 0 && PH.good.indexOf(r) < 0); });
};
PH.did = function () { return PH.on && G && !G.win && !DIR.cur && T2.myTurn() && !PH.traceOff && !G.pend ? (DIR.lastTurn || []).filter(function (x) { return x.cap; }) : []; };   // his moves since my last one
PH.didAt = function () { var r = (((PH.did().slice(-1)[0] || {}).rids) || []).slice(-1)[0]; return REG[r] ? r : ''; };   // where the last of them happened
PH.didSay = function (c) { return /attack|strike|storm/i.test(c) ? 'He attacked here' : /takes? /i.test(c) ? 'He took this place' : /march|moves? /i.test(c) ? 'He marched here' : /raise|troops/i.test(c) ? 'He raised troops here' : / to war\b/i.test(c) ? 'He called them to war' : /back from war/i.test(c) ? 'He held them back from war' : /wakes for war/i.test(c) ? 'They woke for war' : / war\b/i.test(c) ? 'One step closer to war' : 'He acted here'; };
PH.arrow = function (a, c, way, tip) { var k = MV.k || 1, d = Math.hypot(c.x - a.x, c.y - a.y) || 1, ux = (c.x - a.x) / d, uy = (c.y - a.y) / d, s = 15 / k, ex = c.x - ux * s, ey = c.y - uy * s; return '<path class="' + way + '" style="stroke-width:' + 5 / k + '" d="M' + a.x + ',' + a.y + 'L' + ex + ',' + ey + '"/><path class="' + tip + '" d="M' + (c.x + ux * s) + ',' + (c.y + uy * s) + 'L' + (ex - uy * s * .8) + ',' + (ey + ux * s * .8) + 'L' + (ex + uy * s * .8) + ',' + (ey - ux * s * .8) + 'Z"/>'; };
PH.trace = function () {   // what the rival changed stays ringed until I make my move, with his last move in words
  var L = TB.layer('gwK', 'dyn'), e = T2.el('dkLast', 'button', document.getElementById('app')); var hm = document.getElementById(PH.wide() ? 'phSheet' : 'app'); if (hm && e.parentNode !== hm) hm.appendChild(e);   // a laptop has room for it at my edge, off the map
  if (!L) return; e.type = 'button';
  var S = PH.did(), on = S.length, last = on && S[on - 1], seen = {}, h = on && T2.sel < 0 ? S.map(function (x) { var r = (x.rids || []).slice(-1)[0]; if (seen[r] || !REG[r]) return ''; seen[r] = 1; return '<path d="' + polyD(REG[r].poly) + '"/>'; }).join('') : '';
  var at = on && T2.sel < 0 && !PH.pick && !PH.whole && !T2.pop ? PH.didAt() : '', mv = at && (last.moves || []).slice(-1)[0], g = T2.el('dkDid', 'div', document.getElementById('app')); if (mv && REG[mv.from] && REG[mv.to] && mv.from !== mv.to) h += PH.arrow(REG[mv.from], REG[mv.to], 'did', 'didtip');
  if (at && !PH.wide() && DIR.where(at) === 'off') at = ''; g.hidden = !at; if (at) { g.textContent = PH.didSay(last.cap); TN.at(g, at); PH.offNames(g); }
  if (L._h !== h) { L._h = h; L.innerHTML = h; } if (PH.wide() && (T2.sel >= 0 || PH.pick || (PH.list || []).length)) last = 0;   // never on a button
  e.hidden = !last; if (!last) return; var t = '<span>' + T2.esc(last.cap) + '</span><b>Show again</b>'; if (e._h !== t) { e._h = t; e.innerHTML = t; e.title = last.cap; e.onclick = function (ev) { ev.stopPropagation(); DIR.replay(); }; }
};
// ---------------------------------------------------------------- my edge of the table
PH.mode = function () {
  if (!G || G.win && !DIR.cur && !SIMPLE.pending) return 'wait'; if (DIR.cur) return 'shot'; if (SIMPLE.pending === 'roll' || (T2.huntNow && T2.huntNow())) return 'tray';
  if (PH.pick) return 'pick'; if (TW.mine()) return 'dice'; return PH.chips().length ? 'ask' : 'wait';
};
PH.left = function () { var me = T2.me(); return G.dice[me].filter(function (f, i) { return !G.used[me][i] && T2.faceInPlay(f); }).length; };
PH.playable = function (cid) { return validMoves(G).filter(function (x) { return x.t === 'die' && x.a === 'card' && x.c === cid; })[0]; };
PH.paint = function () {
  var el = document.getElementById('twActs'), aim = document.getElementById('dkAim'), sh = document.getElementById('phSheet'), st = PH.state(), h = '', list;
  if (PH.st !== st) { PH.st = st; PH.pick = null; } var md = PH.mode();
  list = md === 'shot' || md === 'tray' ? [] : PH.chips();
  PH.list = list;
  h = list.map(function (x, i) { return '<button type="button" class="twr' + (x.gold ? ' gold' : '') + (x.atk ? ' atk' : '') + (x.on ? ' on' : '') + (x.quiet ? ' quiet' : '') + '" data-k="' + i + '"' + (x.on != null ? ' aria-pressed="' + !!x.on + '"' : '') + (x.rids && x.rids[0] ? ' data-rid="' + x.rids[0] + '"' : '') + '>' + (x.f ? T2.dieHtml(x.f, 'twd' + (T2.me() === 'G' ? ' r' : ''), '', 22) : x.ic ? '<i class="ci">' + ico(x.ic, 'currentColor', 22) + '</i>' : '')
    + '<span class="twt"><b>' + T2.esc(x.t) + '</b>' + (x.s ? '<em>' + T2.esc(x.s) + '</em>' : '') + (x.r ? '<em class="rk">' + T2.esc(x.r) + '</em>' : '') + '</span>' + (x.do ? '<strong>' + x.do + '</strong>' : '') + '</button>'; }).join('');
  var who = md === 'ask' && T2.split && TR.on() && TR.march(), at = (md === 'pick' || who) && PH.wide() && PH.pt; if (at) h = '<p class="slt"><b>' + T2.esc(who ? T2.caption() : PH.pick.o.t) + '</b>' + T2.esc(who ? PH.why() : PH.pick.o.y || '') + '</p>' + (who ? '<div class="trin"></div>' : '') + h; document.body.classList.toggle('slipat', !!at);
  sh.setAttribute('data-mode', md); sh.setAttribute('data-n', list.length === 1 && list[0].quiet ? 0 : list.length); el.hidden = !h; el.className = list.length === 1 && list[0].quiet ? 'lone' : ''; if (el._h !== h) { el._h = h; el.innerHTML = h; }
  el.querySelectorAll('.twr').forEach(function (b) { b.onclick = function () { var x = PH.list[+b.getAttribute('data-k')]; if (!x) return; x.go(); }; });
  var ck = FG.note(), y = ck || PH.why(), hb = T2.el('dkSide', 'div', sh); aim.hidden = !y; aim.classList.toggle('coach', !!ck); if (aim._h !== y) { aim._h = y; aim.textContent = y; } sh.classList.toggle('longy', md === 'pick' && y.length > 110);
  aim.disabled = true; var free = PH.free() && T2.sel < 0 && !PH.pick && !T2.lamp, seat = (T2.tg || {}).seat, hh = !free ? '' : (seat ? '<button type="button" data-h="wait">Wait</button>' : '') + (PH.adv ? '' : '<button type="button" data-h="hint">A plan?</button>');
  hb.hidden = !hh; if (hb._h !== hh) { hb._h = hh; hb.innerHTML = hh; } hb.querySelectorAll('button').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var k = b.getAttribute('data-h'); if (k === 'hint') PH.hint(); else T2.play(seat.m); }; });
  document.querySelectorAll('#t2tray .t2d[data-i]').forEach(function (d) { d.classList.toggle('pl', !!PH.adv && (PH.advDie || []).indexOf(+d.getAttribute('data-i')) >= 0); d.setAttribute('data-w', DICE.word(G.dice[T2.me()][+d.getAttribute('data-i')])); });
  var hm = document.getElementById('t2mat'), hl = PH.free() && !PH.pick; hm.classList.toggle('hl', hl); hm.onclick = hl ? function (e) { if (!e.target.closest('.t2say')) return; T2.sfx('card'); PH.war(); } : null;   // the line opens it, the bare wood beside it does nothing
  TR.paint(sh); var tin = el.querySelector('.trin'); if (tin && !tin.firstChild) tin.appendChild(document.getElementById('dkTroop')); PH.slipAt(el, at, who ? { rids: [who.to], from: [who.from] } : PH.pick && PH.pick.o); PH.objects(); PH.size();
  var wh = T2.el('dkWhere', 'div', document.getElementById('app')), wt = PH.wide() && T2.from && !T2.split && !PH.pick && !DIR.cur && T2.myTurn() && T2.tg; wh.hidden = !wt; if (wt) { var wq = (Object.keys(wt.r).some(function (r) { return wt.r[r][0].kind === 'atk'; }) ? 'March or attack where?' : 'March where?') + (T2.sel >= 0 && !G.pend ? '<button type="button">Put it back</button>' : ''); if (wh._h !== wq) { wh._h = wq; wh.innerHTML = wq; } if (wh.children[0]) wh.children[0].onclick = function (e) { e.stopPropagation(); PH.back().go(); }; PH.slipAt(wh, [MV.tx + REG[T2.from].x * MV.k, MV.ty + REG[T2.from].y * MV.k], { rids: Object.keys(wt.r), from: [T2.from] }); PH.offNames(wh); }
  var cup = document.getElementById('t2cup'); if (cup && T2.huntNow()) { var hn = T2.huntN(); cup.textContent = hn ? 'Send ' + hn + (hn === 1 ? ' die' : ' dice') : 'Send no dice'; }
  var mk = PH.pick ? PH.pick.o : T2.split && T2.split.length ? { rids: [T2.split[0].to], from: [T2.split[0].from] } : DIR.cur ? PH.shotMk : G.pend && G.pend.h === 'battle' ? { rids: [G.pend.d.to], from: REG[G.pend.d.from] && G.pend.d.from !== G.pend.d.to ? [G.pend.d.from] : [], atk: 1 } : null;
  document.body.classList.toggle('phpick', !!mk && !DIR.cur); PH.mark(mk); PH.trace(); PH.danger(); PH.voice(); PH.plate();
  if (PH.toRoad === G.turn && G.phase === 'company' && !G.pend && !DIR.busy() && !SIMPLE.pending) { var rm = validMoves(G).filter(function (q) { return q.t === 'road'; })[0]; if (rm) { PH.toRoad = 0; setTimeout(function () { T2.play(rm); }, 30); } }   // to the gate and onto the road is one order
  if (!document.querySelector('#t2zoom .aimw')) { SEATS.ask(); if (G.sp) KUI.ask(); if (G.pp) PPL.ask(); }   // how to win is read first, then the questions of the boxes
  if (G.pend && /^p?discard$/.test(G.pend.h) && T2.myTurn() && !DIR.busy() && !SIMPLE.pending && PH.zx !== st && Object.keys((T2.tg || {}).card || {}).length && !document.querySelector('#t2zoom .phcard')) { PH.handWin(Object.keys((T2.tg || {}).card || {})); }   // one card too many: my hand lies open at once
};
document.addEventListener('pointerdown', function (e) { if (!e.target.closest || !e.target.closest('#twActs')) PH.pt = [e.clientX, e.clientY]; }, true);
PH.slipAt = function (el, at, o) {   // on the big table the slip opens beside what I touched: the eye stays there
  if (!at) { el.style.left = el.style.top = ''; return; } var w = el.offsetWidth, h = el.offsetHeight, V = PH.view(), seen = (o.rids || []).concat(o.from || []).map(function (r) { return [MV.tx + REG[r].x * MV.k, MV.ty + REG[r].y * MV.k]; }).concat([at]);
  var L = [[at[0] + 60, at[1] - h / 2], [at[0] - 60 - w, at[1] - h / 2], [at[0] - w / 2, at[1] + 60], [at[0] - w / 2, at[1] - 90 - h]].map(function (p) { return [Math.max(V.l + 8, Math.min(V.r - w - 8, p[0])), Math.max(V.t + 8, Math.min(V.b - h - 8, p[1]))]; });
  var hid = function (p) { return seen.filter(function (q) { return q[0] > p[0] - 30 && q[0] < p[0] + w + 30 && q[1] > p[1] - 20 && q[1] < p[1] + h + 50; }).length; }, b = L.slice().sort(function (x, y) { return hid(x) - hid(y); })[0]; el.style.left = Math.round(b[0]) + 'px'; el.style.top = Math.round(b[1]) + 'px';
};
PH.offNames = function (el) {   // a small note moves off the names and the strengths printed on the map, to the nearest free spot
  var V = PH.view(), w = el.offsetWidth, h = el.offsetHeight, x0 = parseFloat(el.style.left) || 0, y0 = parseFloat(el.style.top) || 0, best = null, bv = 1e9, top = document.getElementById('dkLast'), T = [];
  document.querySelectorAll('#gwN .nm:not(.cut), #map .plq, #gwB .bg').forEach(function (e) { T.push(e.getBoundingClientRect()); }); if (top && !top.hidden && !PH.wide()) T.push(top.getBoundingClientRect());
  for (var i = -6; i <= 6; i++) for (var j = -7; j <= 7; j++) { var x = Math.max(V.l + 8, Math.min(V.r - w - 8, x0 + i * 26)), y = Math.max(V.t + 6, Math.min(V.b - h - 6, y0 + j * 20)), v = Math.abs(x - x0) + Math.abs(y - y0);
    T.forEach(function (q) { var a = Math.min(x + w + 3, q.right) - Math.max(x - 3, q.left), b = Math.min(y + h + 3, q.bottom) - Math.max(y - 3, q.top); if (a > 0 && b > 0) v += 300 + a * b; }); if (v < bv) { bv = v; best = [x, y]; } }
  if (best) { el.style.left = Math.round(best[0]) + 'px'; el.style.top = Math.round(best[1]) + 'px'; }
};
PH.size = function () { var sh = document.getElementById('phSheet'); if (!sh) return; if (!sh._ro) { sh._ro = 1; try { new ResizeObserver(PH.size).observe(sh); } catch (e) { } } document.body.style.setProperty('--shh', Math.round(sh.offsetHeight) + 'px'); };
PH.tok = function (c, cls) { return window.PC && PC.face ? PC.face(c, cls || '') : '<i class="ht ' + (cls || '') + '">' + ico((CHARS[c] || PEOPLE[c]).icon, 'currentColor', 20) + '</i>'; };
PH.objects = function () {   // my cards, the two decks, the heroes with the relic, the nations' road to war: always on the table, a tap reads them large
  var e = document.getElementById('dkObj'); if (!e) return; if (!G.pol) { e.hidden = true; return; } e.hidden = false;
  var me = T2.me(), tg = T2.tg || {}, D = me === 'D', hand = handOf(G, me), comp = companions(G), mine = NAT_ORDER.filter(function (n) { return natSide(n) === me; }), war = mine.filter(function (n) { return atWar(G, n); }).length, h = '', c = T2.has('cards'), lit = Object.keys(tg.card || {}), rally = SIMPLE.cats().rally, free = TW.mine() && T2.sel < 0;   // with a die in my hand only what that die can do is lit
  var pic = function (id) { var i = window.CARDART && CARDART[id] && CARDIMG[CARDART[id]]; return i ? ' style="background-image:url(' + i + ')"' : ''; };
  if (c) h += '<div class="ob hand' + (lit.length ? ' tgt' : '') + '" data-ob="hand"><h4>Your cards <i>' + hand.length + '</i></h4><div class="fan">' + (hand.map(function (id) { return '<button type="button" class="hc' + (tg.card && tg.card[id] ? ' tgt' : '') + (free && PH.playable(id) && !PH.noUse(id) ? ' can' : '') + (id[0] === 'g' ? ' g' : '') + '" data-c="' + id + '" aria-label="Card: ' + T2.esc(CARD[id].n) + '"><i' + pic(id) + '></i><b>' + T2.esc(CARD[id].n) + '</b></button>'; }).join('') || '<p>No cards</p>') + '</div></div>'
    + '<div class="ob decks"><h4>Decks</h4><div class="dk2' + (G.pp ? ' dk3' : '') + '">' + (G.pp ? ['C', 'S', 'P'] : ['C', 'S']).map(function (d) { return '<button type="button" class="dkb' + (tg.deck && tg.deck[d] ? ' tgt' : '') + '" data-d="' + d + '" aria-label="' + PH.DECK[d] + ' cards: ' + G.deck[me + d].length + ' left"><b>' + PH.DECK[d] + '</b><i>' + G.deck[me + d].length + '</i></button>'; }).join('') + '</div></div>';
  h += '<div class="ob heroes' + (tg.sep ? ' tgt' : '') + '" data-ob="hero"><h4>' + (D ? '<span class="lg">With the relic</span><span class="sm">Heroes ' + comp.length + '</span>' : 'Champions') + '</h4><div class="hts">' + (D ? comp.map(function (x) { return PH.tok(x, x === guideOf(G) ? 'guide' : ''); }).join('') : champs(G).map(function (x) { return PH.tok(x, isOnMap(G, x) ? 'g' : 'g out'); }).join('')) + '</div>' + (D && comp.length ? '<p>' + CHARS[guideOf(G)].short + ' guides it</p>' : '') + '</div>';
  if (rally) h += '<div class="ob nats' + (Object.keys(tg.nat || {}).length ? ' tgt' : '') + '" data-ob="nat"><h4>' + '<span>Your nations: </span>' + war + ' of ' + mine.length + ' at war</h4><div class="road">' + [3, 2, 1, 0].map(function (s) { return '<span class="st' + (s ? '' : ' war') + '"><em>' + (s || 'War') + '</em><span>' + NAT_ORDER.filter(function (n) { return G.pol[n].s === s; }).map(function (n) { return '<i class="nt ' + (natSide(n) === 'D' ? 'd' : 'g') + (G.pol[n].a ? '' : ' asleep') + (tg.nat && tg.nat[n] ? ' tgt' : '') + '" title="' + NATIONS[n].n + '" data-n="' + n + '">' + PH.emb(n) + '</i>'; }).join('') + '</span></span>'; }).join('') + '</div></div>';
  if (e._h !== h) { var f = e.querySelector('.fan'), sl = f ? f.scrollLeft : 0; e._h = h; e.innerHTML = h; f = e.querySelector('.fan'); if (f) f.scrollLeft = sl; }
  e.querySelectorAll('.hc').forEach(function (b) { b.onclick = function (ev) { if (!PH.wide()) return; ev.stopPropagation(); T2.sfx('card'); T2.cardZoom(b.getAttribute('data-c')); }; });
  e.querySelectorAll('.dkb').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); PH.deckTap(b.getAttribute('data-d')); }; });
  if (PH.wide()) e.querySelectorAll('.nt[data-n]').forEach(function (b) { b.onclick = function (ev) { if (T2.all() && TN.free() && TN.nation(b.getAttribute('data-n'))) ev.stopPropagation(); }; });
  e.querySelectorAll('.ob[data-ob]').forEach(function (b) { b.setAttribute('role', 'button'); b.tabIndex = 0; b.onclick = function () { T2.sfx('card'); PH[{ hand: 'handWin', hero: 'heroWin', nat: 'natWin' }[b.getAttribute('data-ob')]](); }; b.onkeydown = function (ev) { if (ev.key === 'Enter' && ev.target === b) b.click(); }; });
};
PH.DECK = { C: 'Hero', S: 'War', P: 'Peoples' };
PH.EMB = { gr: 'bell', df: 'hammer', au: 'dome', hl: 'wheat', va: 'horse', pt: 'eye', cv: 'lamp', sh: 'fire' };
PH.emb = function (n, s) { return ico(ICONS[PH.EMB[n]] ? PH.EMB[n] : 'shield', '#fff', s || 18); };
PH.deckTap = function (d) {
  var tg = T2.tg || {}; if (T2.all() && TN.free() && TN.deck(d)) return; if (tg.deck && tg.deck[d]) { T2.play(tg.deck[d].m); return; } T2.sfx('card');
  if (d === 'P') { PPL.win(); return; }
  T2.zoom('<div class="scard"><h3>' + (d === 'C' ? 'Hero cards' : 'War cards') + '</h3><p>' + (d === 'C' ? 'They help the relic and your heroes.' : 'They raise armies, call nations and strike.') + '</p><p>A Decree die draws one card. At the start of each turn you draw one from each deck. You may hold 6.</p></div>', null);
};
PH.handWin = function (only) {   // my hand, large: the lit cards can be used now
  var me = T2.me(), tg = T2.tg || {}, ids = Array.isArray(only) ? only : handOf(G, me), dis = ids.some(function (c) { return tg.card && tg.card[c] && tg.card[c].discard; });
  if (!dis && ids.length > 6 && TW.mine()) ids = ids.filter(PH.playable).concat(ids.filter(function (c) { return !PH.playable(c); }));   // many cards: those I can play now lie on top
  T2.zoom('<div class="scard dkwin"><h3>' + (dis ? 'Discard one card' : ids.length ? 'Touch a card to read it' : 'Your cards') + '</h3>' + '<div class="phhand">' + (ids.map(function (c) { var bt = tg.card && tg.card[c] && tg.card[c].battle; return PH.face(c, bt ? CARD[c].cb.text : dis ? 'Discard' : TW.mine() && PH.playable(c) ? PH.noUse(c) ? 'No corruption to heal yet' : 'Can play now' : 'Keep for later'); }).join('') || '<p>No cards yet. You draw two every turn.</p>') + '</div>' + (!dis && T2.all() && TN.free() && TN.moves(function (m) { return m.a === 'draw'; }).length ? '<div class="dkdraw">' + [['C', 'Draw a hero card'], ['S', 'Draw a war card'], ['P', 'Draw a card of the peoples']].map(function (x) { return TN.moves(function (m) { return m.a === 'draw' && m.d.slice(1) === x[0]; }).length ? '<button type="button" class="phdo" data-draw="' + x[0] + '">' + x[1] + '</button>' : ''; }).join('') + '</div>' : '') + '</div>', null);
  document.querySelectorAll('#t2zoom [data-draw]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); TN.deck(b.getAttribute('data-draw'), 1); }; });
  document.querySelectorAll('#t2zoom .phcard').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var c = b.getAttribute('data-c'); T2.sfx('card'); if (dis) T2.play(tg.card[c].m); else T2.cardZoom(c); }; });   // one card too many: a tap lays it down
};
PH.heroWin = function () {
  var D = T2.me() === 'D', tg = T2.tg || {}, gm = G.phase === 'company' && !G.pend && T2.myTurn() ? validMoves(G).filter(function (m) { return m.t === 'guide'; }) : [], ids = D ? HEROES.filter(function (c) { return G.C[c] && G.C[c] !== 'out' && !(CHARS[c].gov && G.gv); }).concat(G.C.tame === 'F' ? ['tame'] : []) : champs(G), sm = D && T2.all() && TN.free() && TN.moves(function (m) { return m.a === 'csep'; })[0], sep = sm ? companions(G) : G.pend && G.pend.h === 'sep' ? tg.who || [] : [];
  T2.zoom('<div class="scard dkwin"><h3>' + (sep.length ? 'Who leaves the relic?' : D ? 'Your heroes' : 'Your champions') + '</h3><p>' + (sep.length ? 'Touch Send beside a hero. Then you tap the place on the map he walks to, to wake a nation or lead its army. He does not come back to the relic.' : D ? 'The strongest guides the relic. A hero can fall to stop corruption, or leave to wake a nation and lead its army.' : G.gv ? CHARS.vael.short + ', ' + CHARS.marshal.short + ' and ' + CHARS.voice.short + ' each bring one more die a turn. A warlord brings the governor\'s die.' : 'Each champion on the map gives you one more die a turn.') + '</p>' + ids.map(function (c) {
    var l = G.C[c], g = l === 'F' && c === guideOf(G), w = g ? 'Guides the relic' : l === 'F' ? 'With the relic' : l === 'dead' ? c === 'orrin' && G.C.kindled !== 'out' && G.C.kindled !== 'dead' ? 'Came back as the Kindled, at ' + rn(G.C.kindled) : 'Fallen' : l === 'out' ? 'Not yet in the war' : 'At ' + rn(l), m = gm.filter(function (x) { return x.c === c; })[0];
    return '<div class="hrow' + (l === 'dead' ? ' gone' : '') + '">' + PH.tok(c, (g ? 'guide' : '') + (D ? '' : ' g')) + '<span><b>' + CHARS[c].short + '</b> ' + w + '<em>' + T2.esc((l === 'F' && CHARS[c].guide && !g ? 'As guide: ' : '') + charText(G, c, l === 'F').replace(/^Guide: (.)/, function (x, a) { return a.toUpperCase(); })) + '</em></span>' + (m ? '<button type="button" class="phdo" data-guide="' + c + '">Let guide</button>' : sep.indexOf(c) >= 0 ? '<button type="button" class="phdo" data-who="' + c + '">Send</button>' : '') + '</div>'; }).join('') + '</div>', null);
  if (G.gv) { var gv0 = document.querySelector('#t2zoom .scard'), gvh = '<h3>The governors</h3>' + GUI.rows(); if (D) gv0.insertAdjacentHTML('beforeend', gvh); else gv0.innerHTML = gvh + gv0.innerHTML; }
  if (G.pp) { var hb0 = document.querySelector('#t2zoom .scard'); hb0.insertAdjacentHTML('beforeend', '<h3>The peoples</h3>' + PPL.rows()); }
  document.querySelectorAll('#t2zoom [data-guide]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); T2.play({ t: 'guide', c: b.getAttribute('data-guide') }); }; });
  document.querySelectorAll('#t2zoom [data-who]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var c = b.getAttribute('data-who'); T2.zoomClose(); if (sm) { T2.play(sm); TR.hkey = ''; } T2.who = c; render(); }; });
};
PH.natWin = function () {
  var tg = T2.tg || {}, me = T2.me(), row = function (n) { var p = G.pol[n], x = tg.nat && tg.nat[n] || T2.all() && TN.free() && TN.moves(function (m) { return m.a === 'dip' && m.n === n; })[0]; return '<div class="hrow"><i class="nt big ' + (natSide(n) === 'D' ? 'd' : 'g') + (p.a ? '' : ' asleep') + '">' + PH.emb(n, 24) + '</i><span><b>' + T2.esc(NATIONS[n].n) + '</b> ' + (p.s === 0 ? 'at war' : p.s + (p.s === 1 ? ' step' : ' steps') + ' from war' + (p.a ? '' : ', asleep')) + '<em>' + (!p.a && p.s === 1 ? 'Sleeps: a hero in its capital wakes it, or an attack. ' : '') + 'Capital: ' + rn(T2.capOf(n)) + '</em></span>' + (x ? '<button type="button" class="phdo" data-n="' + n + '">' + (p.s === 1 ? 'To war' : 'Call') + '</button>' : '') + '</div>'; };
  T2.zoom('<div class="scard dkwin"><h3>The nations\' road to war</h3><p>Only a nation at war can attack, raise troops and march abroad. A Levy die moves one of yours a step. An attack on it moves it too. One asleep stops a step short of war until a hero or an enemy wakes it.</p>' + NAT_ORDER.filter(function (n) { return natSide(n) === me; }).map(row).join('') + '<h3>' + T2.rival() + '</h3>' + NAT_ORDER.filter(function (n) { return natSide(n) !== me; }).map(row).join('') + '</div>', null);
  document.querySelectorAll('#t2zoom [data-n]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var n = b.getAttribute('data-n'); if (T2.all() && !G.pend) { T2.zoomClose(); TN.nation(n, 1); } else T2.play(tg.nat[n].m); }; });
};
PH.huntWin = function () {
  var n = G.hb.g, need = Math.max(2, 6 - G.hb.d), r = Math.round(riskOfMove(G) * 100), D = T2.me() === 'D';
  T2.zoom('<div class="scard"><h3>The Watch box</h3><p>' + (n ? n + (n === 1 ? ' die of the Night Court looks' : ' dice of the Night Court look') + ' for the relic this turn.' : 'No die looks for the relic now.') + '</p>' + (G.F.road >= 0 ? '<p>On the Furnace Road the Watch strikes at every step.</p>' : n ? '<p>When the relic walks, each of them rolls: ' + need + (need < 6 ? ' or more finds' : ' finds') + ' it. That happens <b>' + r + ' times in 100</b>.</p>' : '') + (D ? '<p>Each step you walk makes the next step of this turn easier to find. The box is emptied every turn.</p>' : '') + '</div>', null);
};
PH.face = function (cid, sub) {
  var c = CARD[cid], img = window.CARDART && CARDART[cid] && CARDIMG[CARDART[cid]];
  return '<button type="button" class="phcard' + (c.deck[0] === 'G' ? ' g' : '') + '" data-c="' + cid + '"><i' + (img ? ' style="background-image:url(' + img + ')"' : '') + '></i><b>' + T2.esc(c.n) + '</b><em>' + sub + '</em></button>';
};
PH.noUse = function (cid) { var e = CARD[cid].eff || []; return !G.F.taint && e.length > 0 && e.every(function (o) { return /^heal/.test(o.o); }); };   // it may be played, but there is nothing to heal
PH.cant = function (cid) {   // why this card cannot be played now
  var c = CARD[cid], me = T2.me(), k = { C: 'an Envoy', A: 'a Legion', M: 'a Levy or Legion' }[c.type] || 'a Decree', ds = G.dice[me].filter(function (f, i) { return !G.used[me][i]; });
  var ok = ds.some(function (f) { return f === 'E' || f === 'W' || f === c.type || f === 'X' && (c.type === 'A' || c.type === 'M'); }); return ok ? 'Not now: the first words of the card say what it needs, and that is not so yet.' : 'Needs ' + k + ' or a Decree die. You have none left.';
};
// ---------------------------------------------------------------- the marks on the map
PH.mark = function (o) {   // the chosen place: outlined, with an arrow from the army that goes there
  PH.marked = o; TB.layer('gwN'); var L = TB.layer('gwP', 'gwN'); if (!L) return; var h = '', k = MV.k || 1, fs = 15 / k;
  if (o) {
    var fr = (o.from || [])[0], to = (o.rids || [])[0]; if (fr && to && fr !== to) h += PH.arrow(REG[fr], REG[to], 'way', 'tip');
    h += (o.rids || []).map(function (r) { return '<path class="spot' + (o.atk ? ' atk' : '') + '" style="stroke-width:' + 5 / k + '" d="' + polyD(REG[r].poly) + '"/>'; }).join('');
  }
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
};
PH.names = function (kk) {   // text keeps its size at every zoom; a name that would touch another one waits until you zoom in (strongholds first)
  var L = TB.layer('gwN'); if (!L || !G || DIR.moving && !kk && L._k) return; var k = kk || MV.k || 1, goal = {}, h = '', put = [], fs = 15 * PH.ns() / k; T2.goals().forEach(function (o) { goal[o.rid] = o.ok ? 'ok' : 'no'; });
  var tr = T2.myTurn() && !DIR.cur && !PH.pick && T2.tg && T2.tg.r || {}, lit = PH.good.length ? PH.good.reduce(function (o, r) { o[r] = 1; return o; }, {}) : Object.keys(tr).length <= 24 ? Object.assign({}, tr) : {}; var told = {}; PH.did().forEach(function (x) { (x.rids || []).forEach(function (r) { if (x.cap.indexOf(rn(r)) >= 0) told[r] = 1; }); }); (PH.marked ? (PH.marked.rids || []).concat(PH.marked.from || []) : []).forEach(function (r) { if (REG[r]) lit[r] = 1; }); var key = k.toFixed(3) + MAPW + G.log.length + JSON.stringify(goal) + Object.keys(lit) + '/' + Object.keys(told) + PH.whole; if (L._k === key) return; L._k = key;
  var rank = function (r) { return lit[r.id] ? -1 : goal[r.id] || told[r.id] ? 0 : r.set === 'strong' ? 1 : r.set === 'city' ? 2 : 3; };
  var ts = PH.whole ? .6 / k : Math.max(1, .84 / k), obs = [], put2 = function (id, x, y, a, r) { obs.push({ l: x - 23 * a, r: x + 23 * a, t: y - 62 * a, b: y + 32 * a, w: r }); };   // a name looks for the spot where it hides the least
  document.querySelectorAll('#dyn .tok').forEach(function (e) { var m = /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)/.exec(e.getAttribute('transform') || ''); if (!m) return; put2(0, +m[1], +m[2], ts, 3); if (e.querySelector('.plq')) obs.push({ l: +m[1] - 22 * ts, r: +m[1] + (e.querySelectorAll('.plq').length > 1 ? 34 : 22) * ts, t: +m[2] - 2 * ts, b: +m[2] + 38 * ts, w: 9 }); });   // least of all the strength of an army
  REGIONS.forEach(function (r) { if (r.set) { var c = setPos(r); obs.push({ l: c[0] - 26, r: c[0] + 26, t: c[1] - 38, b: c[1] + 12, w: 1 }); } });
  REGIONS.filter(function (r) { return (PH.whole ? r.set === 'strong' : r.set) || lit[r.id] || goal[r.id] || told[r.id]; }).sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (r) {
    var n = rn(r.id), g = goal[r.id], w = n.length * fs * .53 + fs * (g ? 1.9 : .8), x0 = r.x, y0 = r.y + 8 + 32 * ts, best = null, bv = 1e9, set = r.set || G.A[r.id], x, y;
    (set ? [[0, 0], [-.3, 0], [.3, 0], [0, .7], [-.6, .3], [.6, .3], [-.35, .8], [.35, .8], [-.8, -1], [0, -(76 * ts + fs) / fs], [0, 1.4], [-.35, 1.5], [.35, 1.5], [.6, .9], [-.6, .9], [.8, -1]] : [[0, -(8 + 32 * ts) / fs], [0, -(2 + 32 * ts) / fs - 1]]).forEach(function (c, i) {
      var cx = Math.max(w / 2 + 4, Math.min(MAPW - w / 2 - 4, x0 + c[0] * w)), cy = Math.min(MAPH - fs, y0 + c[1] * fs), p = { l: cx - w / 2, r: cx + w / 2, t: cy - fs * .8, b: cy + fs * .8 }, v = i * .02; if (cy < fs || put.some(function (o) { return p.l < o.r && p.r > o.l && p.t < o.b && p.b > o.t; })) return;
      obs.forEach(function (o) { var ox = Math.min(p.r, o.r) - Math.max(p.l, o.l), oy = Math.min(p.b, o.b) - Math.max(p.t, o.t); if (ox > 0 && oy > 0) v += o.w * ox * oy / (w * fs * 1.6); }); if (v < bv) { bv = v; best = p; x = cx; y = cy; } });
    if (!best) return; put.push(best);
    w *= k / PH.ns(); h += '<g class="nm' + (g ? ' goal ' + g : '') + (lit[r.id] ? ' lit" data-tap="r:' + r.id : '') + '" data-rid="' + r.id + '" transform="translate(' + x + ',' + y + ') scale(' + PH.ns() / k + ')"><rect x="' + -w / 2 + '" y="' + -10.2 + '" width="' + w + '" height="' + 20.4 + '" rx="' + 3.75 + '"/>'
      + (g ? '<path transform="translate(' + (-w / 2 + 11) + ',0)" d="M0,-6.5L1.9,-2.2 6.5,-1.9 3,1.2 4.1,5.8 0,3.3 -4.1,5.8 -3,1.2 -6.5,-1.9 -1.9,-2.2Z"/>' : '') + '<text x="' + (g ? 7.5 : 0) + '" y="' + 5 + '" font-size="15">' + T2.esc(n) + '</text></g>';
  }); L.innerHTML = h; if (!DIR.moving) PH.cut();
};
PH.ns = function () { return PH.wide() ? 1.08 : 1; };   // 15 px print on the phone, 16 on the laptop
PH.cut = function () {   // a name or a troop count the edge of the view would cut in half is not printed
  var V = PH.view(), mn = document.getElementById('phMini'), mq = mn && !PH.whole && mn.offsetWidth ? mn.getBoundingClientRect() : { left: 1e4, right: 0, top: 1e4, bottom: 0 }; document.querySelectorAll('#gwN .nm, #dyn .plq').forEach(function (e) { e.classList.remove('cut'); var q = e.getBoundingClientRect(); if (e.classList.contains('nm') && q.left < mq.right && q.right > mq.left && q.top < mq.bottom && q.bottom > mq.top) { e.classList.add('cut'); return; } e.classList.toggle('cut', q.left < V.l || q.right > V.r || q.top < V.t - 4 || q.bottom > V.b + 4); });
};
PH.mini = function () {   // the phone: where am I on the board? The whole map in the corner, the part I see framed; tap = the whole map, tap a place on it to go there
  if (!PH.on || !G) return; var e = T2.el('phMini', 'button', document.getElementById('app')), own = { D: '', G: '', N: '' }, key = '' + MAPW;
  if (!e._w) { e._w = 1; e.type = 'button'; e.setAttribute('aria-label', 'Small map: tap to see the whole map'); e.onclick = function () { if (!DIR.busy()) PH.all(!PH.whole); }; }
  REGIONS.forEach(function (r) { var c = r.nat ? controller(G, r.id) : null; c = c === 'D' || c === 'G' ? c : 'N'; own[c] += polyD(r.poly); key += c; }); var lit = T2.myTurn() && !DIR.cur ? Object.keys((T2.tg || {}).r || {}).map(function (r) { return polyD(REG[r].poly); }).join('') : ''; key += G.F.loc + G.F.road + lit;   // lit places outside my view shine on the small map
  if (e._k !== key) { e._k = key; var p = TB.coPos(G); e.innerHTML = '<svg viewBox="0 0 ' + MAPW + ' ' + MAPH + '" aria-hidden="true"><path d="' + own.N + '" fill="#c9bb8e"/><path d="' + own.D + '" fill="#3f69b0"/><path d="' + own.G + '" fill="#a83a30"/><path d="' + lit + '" fill="#ffd76a" stroke="#ffd76a" stroke-width="14"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="46" fill="#ffd24a" stroke="#1b130c" stroke-width="16"/><rect id="phVw" fill="none" stroke="#fff" stroke-width="26"/></svg>'; }
  PH.frame();
};
document.addEventListener('pointerdown', function (e) { PH.fin = [e.clientX, e.clientY]; PH.eat = 0; }, true);
document.addEventListener('click', function (e) { if (PH.eat) { PH.eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);   // the touch that closed the whole map must not also press what comes back under it
PH.under = function () {   // the place whose middle is nearest to the finger: on the small whole map its neighbour's piece or name often lies on top of it
  if (!PH.fin) return null; var x = (PH.fin[0] - MV.tx) / MV.k, y = (PH.fin[1] - MV.ty) / MV.k, b = null, d = 1e9; REGIONS.forEach(function (r) { var q = Math.hypot(r.x - x, r.y - y); if (q < d) { d = q; b = r.id; } }); return b;
};
PH.all = function (on, rid, near) {   // the whole map: my edge steps down, the pieces get small; a tap on a place goes there
  PH.whole = on; document.body.classList.toggle('dkwhole', on); T2.sfx('knock'); if (!on && rid) { PH.eat = 1; var c = PH.cam(near ? [rid, near] : [rid], .4, PH.read(), PH.read()); MV.minK = PH.minK(); DIR.glide(c, 380, 'go'); T2.paint(); return; }
  if (on) { var V = PH.view(); PH.k0 = [MV.k, MV.tx, MV.ty]; MV.minK = PH.minK(); DIR.glide(PH.clamp({ k: MV.minK, tx: 0, ty: 0 }), 380, 'whole'); } else { MV.minK = PH.minK(); DIR.glide(PH.clamp({ k: PH.k0[0], tx: PH.k0[1], ty: PH.k0[2] }), 380, 'back'); } T2.paint();
};
PH.frame = function () { var q = document.getElementById('phVw'); if (!q || !PH.on) return; var V = PH.view(), a = Math.max(13, (V.l - MV.tx) / MV.k), b = Math.max(13, (V.t - MV.ty) / MV.k); q.setAttribute('x', a); q.setAttribute('y', b); q.setAttribute('width', Math.max(0, Math.min(MAPW - 13, (V.r - MV.tx) / MV.k) - a)); q.setAttribute('height', Math.max(0, Math.min(MAPH - 13, (V.b - MV.ty) / MV.k) - b)); };
PH.shot = function () {   // the rival's move in the sheet: the die it spends, and the card it plays with its words
  var s = DIR.cur, sh = document.getElementById('phSheet'); if (!sh) return; PH.foot(); PH.moment(s); var e = T2.el('phShot', 'div', sh), h = ''; if (s && s.card && CARD[s.card]) { var c = CARD[s.card], img = window.CARDART && CARDART[s.card] && CARDIMG[CARDART[s.card]]; h = (img ? '<i class="phart" style="background-image:url(' + img + ')"></i>' : '') ; }
  var w = [s && s.card && CARD[s.card] ? CARD[s.card].text : '', s && s.note ? s.card && CARD[s.card] ? s.note.replace(CARD[s.card].text, '').trim() : s.note : ''].filter(Boolean); if (w.length) h += '<p>' + T2.esc(w.join(' ')) + '</p>';   // the card's words, then which numbers changed and what it means for you
  if (s && s.die) h = '<span class="phdie">' + T2.dieHtml(s.die, s.side === T2.me() ? '' : 'r', '', 26) + '<em>' + T2.esc(DICE.word(s.die)) + '</em></span>' + h;
  if (e._h !== h) { e._h = h; e.innerHTML = h; } e.hidden = !h;
};
PH.moment = function (s) {   // a played card lies large in the middle of the table; the few great events get a plate of their own
  var e = T2.el('dkCard', 'div', document.getElementById('app')), h = '', c = s && s.card && CARD[s.card], x = s && s.cap || '', im = c && window.CARDART && CARDART[c.id] && CARDIMG[CARDART[c.id]];
  if (c) h = '<div class="big' + (c.deck[0] === 'G' ? ' g' : '') + '"><small>' + (s.drew ? 'You draw' : s.side === T2.me() ? 'You play' : T2.esc(T2.rival()) + ' plays') + '</small><i' + (im ? ' style="background-image:url(' + im + ')"' : '') + '></i><b>' + T2.esc(c.n) + '</b><p>' + T2.esc(c.text) + '</p></div>';
  else if (s) { var k = / to war/.test(x) ? 'bell' : / joins at /.test(x) && /Marshal|Voice|Hierax|Queen|Kindled/.test(x) ? 'crown' : / falls$/.test(x) ? 'skull' : /Furnace Road/.test(x) && /reach|set|walks down/.test(x) && G.F.road <= 0 ? 'volcano' : /takes? /.test(x) && s.to && REG[s.to] && REG[s.to].set === 'strong' ? 'strong' : ''; if (k && ICONS[k]) h = '<div class="ev' + (s.side === T2.me() ? '' : ' g') + '">' + (k === 'crown' ? '<svg class="who" viewBox="-50 -84 100 90" aria-hidden="true"><use href="#fg-' + (/Marshal/.test(x) ? 'shade' : s.side === 'G' ? 'minion' : 'hero') + '" style="color:' + (s.side === 'G' ? '#8a1c1c' : '#e9e4d6') + '"/></svg>' : ico(k, '#fff3d2', 54)) + '<b>' + T2.esc(x) + '</b></div>'; }
  e.hidden = !h; if (e._h !== h) { e._h = h; e.innerHTML = h; }
};
PH.foot = function () {   // while a move lies on the table: it goes on by itself (or at my tap, Speed); my own move can be taken back
  var e = T2.el('phFoot', 'div', document.getElementById('phSheet')), s = DIR.cur, wait = s && !DIR.auto(s), un = s && s.side === T2.me() && !s.roll && T2.canUndo();
  var h = '<span>' + (wait ? 'Tap to go on' : '') + '</span>' + (un ? '<button type="button" id="phUndo">Undo</button>' : '') + (s && !s.roll && (s.kind === 'mine' || s.side !== T2.me()) && s.side !== 'replay' ? '<button type="button" id="phSkip">Skip to my turn</button>' : '');
  if (e._h !== h) { e._h = h; e.innerHTML = h; } var b = document.getElementById('phSkip'), u = document.getElementById('phUndo'); if (b) b.onclick = function (v) { v.stopPropagation(); DIR.skipTurn(); }; if (u) u.onclick = function (v) { v.stopPropagation(); T2.undo(); };
};
// ---------------------------------------------------------------- the war table: a full page that answers "how do I win, what threatens me, what can I use"
PH.war = function () {
  var me = T2.me(), rv = other(me), t = SIMPLE.track(), mx = window.TAINT_MAX || 12, D = me === 'D', gn = T2.goalNum(), sc = G.scn && G.scn.goal, need = function (s) { return (window.VPWIN && VPWIN[s]) || (s === 'D' ? 4 : 10); };
  var bar = function (w, v, n, c) { return '<div class="wb ' + c + '"><b>' + T2.esc(w) + '</b><span>' + v + ' of ' + n + '</span><i><u style="width:' + Math.min(100, v / n * 100) + '%"></u></i></div>'; };
  var road = ['Relic reaches the Furnace', Math.max(0, t.w), t.n], tnt = ['Corruption fills up', G.F.taint, mx], vp = function (s) { return [s === me ? 'Your city points' : T2.rival() + ' city points', vpOf(G, s), need(s)]; };
  var win = sc ? '<p>' + T2.esc((window.ARC && ARC.goalLine && ARC.goalLine(G)) || sc.text) + '</p>' + bar(gn.w, gn.have, gn.need, 'good') : (D ? [road, vp('D')] : [tnt, vp('G')]).map(function (x) { return bar(x[0], x[1], x[2], 'good'); }).join('');
  var lose = (sc ? (D ? [tnt] : [road]) : D ? [tnt, vp('G')] : [road, vp('D')]).map(function (x) { return bar(x[0], x[1], x[2], 'bad'); }).join('');
  var spot = function (rid, a, b) { return '<button type="button" class="wr" data-go="' + rid + '"><b>' + T2.esc(a) + '</b><span>' + T2.esc(b) + '</span></button>'; };
  var th = []; try { th = ADV.threats().slice(0, 3); } catch (e) { }
  var dang = (D && G.F.road < 0 ? '<p>' + (G.hb.g ? 'The Watch has ' + G.hb.g + (G.hb.g === 1 ? ' die' : ' dice') + ' out. A relic step is found <b>' + Math.round(riskOfMove(G) * 100) + ' times in 100</b>.' : 'No Watch dice are out: a relic step is safe now.') + '</p>' : '')
    + (th.length ? '<p>Cities the enemy can overrun:</p>' + th.map(function (x) { return spot(x.rid, rn(x.rid), x.foe + ' enemies beside ' + x.mine + ' of yours'); }).join('') : '<p>No city of yours is outnumbered.</p>');
  var ds = (G.dice[rv] || []).filter(function (f, i) { return !G.used[rv][i]; }), did = TW.log();
  var foe = '<p>' + (!(G.dice[rv] || []).length ? 'Dice not rolled yet, ' : ds.length + (ds.length === 1 ? ' die' : ' dice') + ' left to act, ') + G.hand[rv].length + ' cards in hand.</p>' + (ds.length ? '<p class="wdice">' + ds.map(function (f) { return '<span>' + T2.dieHtml(f, 'r', '', 20) + T2.esc(DICE.word(f)) + '</span>'; }).join('') + '</p>' : '') + (did.length ? '<ul>' + did.map(function (x) { return '<li>' + T2.esc(x) + '</li>'; }).join('') + '</ul>' : '');
  var ns = NAT_ORDER.filter(function (n) { return natSide(n) === me; }).sort(function (a, b) { return G.pol[a].s - G.pol[b].s; });
  var nat = '<p>Only nations at war can attack. Levy brings one a step closer.</p>' + ns.map(function (n) { var p = G.pol[n]; return spot(T2.capOf(n), NATIONS[n].n, p.s === 0 ? 'At war' : p.s + (p.s === 1 ? ' step' : ' steps') + ' from war' + (p.a ? '' : ', still asleep')); }).join('');
  var sec = function (t2, x) { return '<section><h3>' + t2 + '</h3>' + x + '</section>'; };
  T2.zoom('<div class="scard phwar"><h2>The war, round ' + G.turn + (G.scn && G.scn.lim ? ' of ' + G.scn.lim : '') + '</h2><div class="wscroll">' + sec('You win when', win) + sec('You lose when', lose) + sec('Threats now', dang) + sec(T2.rival(), foe) + sec('Your nations', nat) + '<p class="wend"><button type="button" class="zbtn" id="phRules">Read the rules</button></p></div></div>', null);
  var z = document.getElementById('t2zoom'); z.classList.add('phfull'); z.setAttribute('aria-label', 'The war');
  z.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var r = b.getAttribute('data-go'); T2.zoomClose(); if (REG[r]) { PH.look([r], .5); T2.rings = {}; T2.rings[r] = Date.now() + 2400; T2.paint(); } }; });
  document.getElementById('phRules').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); if (window.BOOK) BOOK.open(T2.PAGE[T2.STEPS[T2.phase().i][0]] || 'turn'); };
};
PH.explain = function (k) {
  if (k === 'hunt') return PH.huntWin(); if (k === 'lamp') { T2.zoom('<div class="scard"><h3>The lamps</h3><p>A lamp turns one of your dice to another face, once a round. The Empire has ' + (G.lamps.D || 0) + ', the Night Court ' + (G.lamps.G || 0) + '.</p><p>A lamp the Empire uses goes over to the Night Court. One the Night Court uses is gone.</p></div>', null); return; } if (k !== 'goal') return T2.trackZoom(k);
  var g = T2.goalNum(), D = T2.me() === 'D';
  T2.zoom('<div class="scard"><h3>' + T2.esc(g.w) + ': ' + g.have + ' of ' + g.need + '</h3><p>' + T2.esc(G.scn && G.scn.goal ? (window.ARC && ARC.goalLine && ARC.goalLine(G)) || G.scn.goal.text : 'Take enemy cities and strongholds. A city gives 1 point, a stronghold 2. ' + g.need + ' points win the war' + (D ? ', even if the relic never gets home.' : '.') + ' The rival has ' + vpOf(G, other(T2.me())) + ' and needs ' + (D ? 10 : 4) + '.') + '</p></div>', null);
};
// ---------------------------------------------------------------- wiring: each table function keeps its PC behaviour when PH.on is false
(function () {
  if (!window.T2 || !window.DIR || !window.TW) return;
  var wrap = function (o, k, f) { var old = o[k]; o[k] = function () { return PH.on ? f.apply(this, [old, this].concat([].slice.call(arguments))) : old.apply(this, arguments); }; };
  wrap(MV, 'fit', function () { MV.minK = PH.minK(); if (PH.wide() && !PH.zoomed) MV.k = MV.minK; if (!(MV.k >= MV.minK && MV.k <= MV.maxK)) MV.k = Math.max(MV.minK, PH.read()); MV.clamp(); MV.apply(); MV.labels(); });
  document.addEventListener('wheel', function (e) { if (e.target.closest && e.target.closest('#board')) PH.zoomed = true; }, { passive: true, capture: true });   // the player's own zoom stays
  wrap(MV, 'minfix', function () { return false; });
  wrap(MV, 'vars', function (_o, _t, s) {   // a piece is about 60 px wide with a 19 px number on it: figures to look at, not markers
    var m = document.getElementById('map'), k = MV.k, ts = (PH.whole ? .6 / k : Math.max(1, .84 / k) * 1.24) * (s > .95 ? 1 : s); if (!m) return;
    [['--ik', (1 / k).toFixed(3)], ['--lf', (12.5 / k).toFixed(2)], ['--ts', ts.toFixed(3)], ['--tc', ts.toFixed(3)], ['--hr', (24 * ts).toFixed(1) + 'px'], ['--hro', (24 * ts).toFixed(1) + 'px'], ['--hrc', (20 * ts).toFixed(1) + 'px']].forEach(function (v) { m.style.setProperty(v[0], v[1]); });
  });
  wrap(MV, 'labels', function () { PH.names(); if (G && T2.tg && PH.good) PH.badges(); });
  var ed = MV.edge; MV.edge = function () { var r = ed.apply(this, arguments); if (PH.on) PH.cut(); return r; };
  var ap = MV.apply; MV.apply = function () { var r = ap.apply(this, arguments); PH.frame(); return r; };
  var gl = DIR.glide; DIR.glide = function (cam) { if (PH.on && cam) { PH.names(Math.min(MV.k, cam.k)); document.querySelectorAll('#map .cut').forEach(function (e) { e.classList.remove('cut'); }); } return gl.apply(this, arguments); };   // names never shrink under 15 px while the camera travels
  var rw = DIR.raw; DIR.raw = function () { rw.apply(this, arguments); PH.frame(); };
  var ac = DIR.act; DIR.act = function (s, rids) {   // the rival's move is drawn like yours: the place outlined and named, an arrow from where it comes
    var mv = (s.moves || [])[s.moves ? s.moves.length - 1 : 0], to = mv ? mv.to : s.to; PH.shotMk = PH.on && REG[to] && !s.battle2 ? { rids: [to], from: mv ? [mv.from] : [], atk: s.kind === 'attack' } : null; if (PH.on) PH.mark(PH.shotMk);
    return ac.apply(this, arguments);
  };
  var dn = DIR.done; DIR.done = function (s) { PH.moment(null); if (DIR.cur === s && PH.shotMk) { PH.shotMk = null; PH.mark(null); } return dn.apply(this, arguments); };
  var sc = DIR.setCap; DIR.setCap = function () { var r = sc.apply(this, arguments); if (PH.on) PH.shot(); return r; };
  wrap(MV, 'clamp', function () { PH.clamp(MV); });
  wrap(DIR, 'view', PH.view);
  wrap(DIR, 'ctr', function (_o, _t, rid) { var r = REG[rid]; if (!r) return null; var b = PH.box([rid]); return { x: MV.tx + (b.l + b.r) / 2 * MV.k, y: MV.ty + (b.t + b.b) / 2 * MV.k, s: Math.sqrt((b.r - b.l) * (b.b - b.t)) * MV.k }; });
  wrap(DIR, 'where', function (_o, _t, rid, V) { var p = DIR.ctr(rid); V = V || PH.view(); if (!p) return 'none'; if (p.x < V.l || p.x > V.r || p.y < V.t || p.y > V.b) return 'off'; return p.x > V.l + V.w * .07 && p.x < V.r - V.w * .07 && p.y > V.t + V.h * .07 && p.y < V.b - V.h * .07 ? 'c70' : 'edge'; });
  wrap(DIR, 'kRead', PH.read); wrap(DIR, 'kWhole', PH.minK);
  wrap(DIR, 'kMax', function () { return PH.read() * (PH.wide() ? 1 : 1.25); });
  wrap(DIR, 'fit', function (_o, _t, rids, share, kMin, kMax) { rids = (rids || []).filter(function (r) { return REG[r]; }); var c = PH.cam(rids, Math.max(share, .62), Math.max(PH.minK(), PH.read() * .55), Math.max(kMin, kMax)); if (!c) return null; var V = PH.view(); c.ok = rids.every(function (r) { var b = PH.box([r]), x = c.tx + (b.l + b.r) / 2 * c.k, y = c.ty + (b.t + b.b) / 2 * c.k; return x > V.l && x < V.r && y > V.t && y < V.b; }); return c; });
  wrap(DIR, 'homeRids', function (old) {
    if (!PH.wide() && G.phase === 'act' && !SIMPLE.pending && T2.sel < 0 && PH.didAt()) return [T2.me() !== 'D' ? PH.didAt() : G.F.road < 0 && REG[G.F.loc] ? G.F.loc : 'spire'];   // after his moves a phone comes back to my relic ("Show again" goes to where he acted), the Night Court stays where they met
    if (SIMPLE.pending === 'round' && SIMPLE.roundNow && SIMPLE.roundNow()) return [SIMPLE.roundNow().to]; if (SIMPLE.pending === 'hunt' && REG[G.F.loc]) return [G.F.loc];
    if (T2.split && T2.split.length) return [T2.split[0].from, T2.split[0].to];
    if ((G.phase === 'company' || SIMPLE.pending === 'roll') && !PH.wide() && REG[G.F.loc]) return [G.F.loc].concat(REG[G.F.loc].adj || []);   // a round begins where the relic stands
    var ks = T2.myTurn() && T2.tg && Object.keys(T2.tg.r || {}); return ks && ks.length && G.phase !== 'company' ? ks.concat(T2.from || []) : old();
  });
  wrap(DIR, 'homeCam', function () { return PH.cam(DIR.homeRids(), .8, Math.max(PH.minK(), PH.read() * .82), PH.wide() ? PH.minK() : PH.read()); });
  wrap(DIR, 'nudge', function () { }); wrap(DIR, 'repin', function () { }); wrap(T2, 'headroom', function () { }); wrap(T2, 'keepIn', function () { }); wrap(T2, 'camGuard', function () { });
  var fa = T2.fitAll; T2.fitAll = function () {
    PH.sync(); if (!PH.on) return fa.apply(this, arguments); PH.lay();
    if (!DIR.ready && !DIR.readyT) DIR.readyT = setTimeout(function () { DIR.ready = true; DIR.readyT = 0; try { T2.paint(); } catch (e) { } }, 700);
    T2.topExtra = 0; T2.wholeCam = null; MV.kf = 1; MV.fit(); if (!DIR.busy() && !DIR.moving && !(DIR.on() && DIR.dec)) { T2.tg = T2.targets(); DIR.home(true); } T2.allK = MV.k;
  };
  var fl = TB.flat; TB.flat = function () { return PH.want() || fl.apply(this, arguments); };
  var pt = T2.paint; T2.paint = function () { T2.build(); PH.sync(); var r = pt.apply(this, arguments); if (PH.on && G && T2.active()) { if (PH.lay()) { MV.fit(); T2.board(); } PH.places(); PH.paint(); document.body.classList.toggle('meG', T2.me() === 'G'); PH.names(); PH.mini(); PH.badges(); PH.follow(); } return r; };
  var rd = render; render = function () { var r = rd.apply(this, arguments); if (PH.on && !T2.active()) PH.sync(); return r; };
  wrap(T2, 'tapRegion', function (old, _t, rid) {   // an attack is the one thing asked twice: it cannot be taken back
    if (PH.whole) { PH.all(false, rid, PH.under()); return true; } if (T2.split && T2.split.length && T2.split[0].to === rid) { var tc = TR.on() && TR.chips()[0]; if (tc) tc.go(); else T2.play(T2.split[0]); return true; }   // the place again = they go
    var o = PH.pick && PH.pick.o; if (o) { if ((o.rids || [])[0] === rid) { PH.pick = null; o.go(); return true; } PH.pick = null; }
    var hit = function (r) { return T2.myTurn() && T2.tg && (T2.tg.r[r] || []).filter(function (x) { return x.kind === 'atk' && /^(die|atk|eatk)$/.test(x.m.t); })[0]; }, a = hit(rid), f0 = T2.from, one, r0;
    if (!a) { r0 = old.call(T2, rid); one = T2.from && T2.from !== f0 ? Object.keys(T2.tg.r) : []; if (one.length !== 1 || !(a = hit(one[0]))) return r0; rid = one[0]; }   // this army has one target: the field of battle opens at once
    var m = a.m, from = T2.from || m.from || G.pend && G.pend.d && G.pend.d.from, me = T2.me();
    if (m.t === 'die' && m.a !== 'sortie' && m.a !== 'attack' && m.a !== 'lattack') m = validMoves(G).filter(function (x) { return x.t === 'die' && (x.a === 'attack' || x.a === 'lattack') && x.from === from && G.dice[me][x.i] === G.dice[me][T2.sel]; })[0] || m;
    PH.askAtk(m, rid, from); return true;
  });
  var bs = T2.best; T2.best = function () { return PH.on && PH.free() ? null : bs.apply(this, arguments); };   // no move is ever marked as the best one
  wrap(T2, 'statusZoom', PH.war);
  wrap(T2, 'cardZoom', function (_o, _t, cid) {   // reading a card never plays it by accident: the button does
    var tg = T2.tg && T2.tg.card[cid], m = tg ? tg.m : TW.mine() && PH.playable(cid), h = cardHtml(cid), i = m && m.t === 'die' ? DICE.word(G.dice[T2.me()][m.i]) : '';
    T2.zoom(h + (m ? '<button type="button" class="phdo" id="phPlay">' + (tg && tg.discard ? 'Discard this card' : tg && tg.battle ? 'Play it in this battle' : 'Play it with the ' + i + ' die') + '</button>' : TW.mine() ? '<p class="cant">' + PH.cant(cid) + '</p>' : ''), null);
    var b = document.getElementById('phPlay'); if (b) b.onclick = function (e) { e.stopPropagation(); T2.play(m); };
  });
  wrap(T2, 'rimHtml', function () {   // the far edge
    var t = SIMPLE.track(), g = T2.goalNum(), tg = T2.tg || {}, mx = window.TAINT_MAX || 12, me = T2.me(), rv = other(me), roll = DIR.cur && DIR.cur.roll === 1 || SIMPLE.pending === 'roll' || G.phase !== 'act';
    var one = function (id, c, w, v, n, lit, pawn, v2) { return '<span class="t2tr ' + c + (lit ? ' tgt' : '') + '" id="' + id + '" role="button" tabindex="0" aria-label="' + T2.esc(w) + ' ' + v + ' of ' + n + ': tap to read"><em>' + T2.esc(w) + '</em><b class="tn">' + v + '/' + n + (v2 || '') + '</b><span class="phbar"><u style="width:' + Math.min(100, v / n * 100) + '%"></u>' + (pawn ? '<i class="pawn" style="left:' + Math.min(100, v / n * 100) + '%"></i>' : '') + '</span></span>'; };
    var D = G.dice[rv] || [], d = roll ? '' : D.map(function (f, k) { return T2.dieHtml(f, 'r' + (G.used[rv][k] ? ' used' : ''), '', 18); }).join(''), hn = T2.huntNow && T2.huntNow() ? T2.huntN() : G.hb.g, hu = ''; for (var i = 0; i < Math.min(hn, 7); i++) hu += T2.dieHtml('Y', me === 'D' ? 'r' : '', '', 18);
    var foe = '<span class="dkrv" id="dkRv" role="button" tabindex="0" aria-label="' + T2.esc(T2.rival()) + ': dice and cards"><b>' + T2.esc(T2.rival()) + '</b><span class="rd' + (DIR.cur && DIR.cur.roll === 2 && T2.rolling ? ' cast' : '') + '">' + (d || '<em>' + (roll ? 'not rolled yet' : 'no dice') + '</em>') + '</span><em class="nc">' + G.hand[rv].length + ' cards</em></span>'
      + '<span class="dkht" id="dkHt" role="button" tabindex="0" aria-label="Watch box: ' + hn + ' dice look for the relic"><b>Watch</b><span class="rd">' + (hu || '<em>no dice</em>') + '</span></span>';
    var lp = G.lamps ? [].concat(Array(G.lamps.D || 0).fill('d'), Array(G.lamps.G || 0).fill('g')) : []; if (lp.length || G.lamps) foe += '<span class="dklp" id="dkLp" role="button" tabindex="0" aria-label="Lamps: Empire ' + (G.lamps.D || 0) + ', Night Court ' + (G.lamps.G || 0) + '"><b>Lamps</b>' + (lp.map(function (q) { return '<i class="' + q + '">' + ico('lantern', '#fff', 15) + '</i>'; }).join('') || '<em>none</em>') + '</span>';
    return '<span class="dkfoe">' + foe + '</span><span class="dktr">' + one('t2road', 'road', 'Relic road', Math.max(0, t.w), t.n, tg.road, 1) + one('t2corr', 'corr', 'Corruption', G.F.taint, mx, tg.taint) + one('t2goal', 'goal', g.w === 'Points' ? 'City points' : g.w, g.have, g.need, 0, 0, G.scn && G.scn.goal ? '' : '<i> rival ' + vpOf(G, rv) + '/' + (rv === 'G' ? 10 : 4) + '</i>') + '</span>';
  });
  var wd = T2.wireDom; T2.wireDom = function () { wd.apply(this, arguments); if (!PH.on) return; var tg = T2.tg || {}; [['t2road', 'road', tg.road], ['t2corr', 'corr', tg.taint], ['t2goal', 'goal'], ['dkHt', 'hunt'], ['dkRv', 'rv'], ['dkLp', 'lamp']].forEach(function (x) { var e = document.getElementById(x[0]); if (e && !x[2]) e.onclick = function (ev) { ev.stopPropagation(); T2.sfx('card'); if (x[1] === 'rv') T2.seatZoom(); else PH.explain(x[1]); }; }); };
  wrap(T2, 'caption', function (old) { return PH.say(old); });
  var pl = T2.play; T2.play = function (m) { if (PH.on && m) { PH.pick = null; if (m.t !== 'lamp') PH.traceOff = G.turn + ':' + G.log.length; } return pl.apply(this, arguments); };
  var cs2 = DIR.closeStretch; DIR.closeStretch = function () { if (DIR.turnShots.length) PH.traceOff = ''; return cs2.apply(this, arguments); };
  var gs = step; step = function () {   // 'Roll your dice' is one tap: the rival's hunt dice go out, then all dice roll
    var r = gs.apply(this, arguments); if (PH.on && SIMPLE.pending === 'roll' && PH.rollNow === G.turn && !DIR.busy()) { PH.rollNow = 0; T2.sfx('rattle'); T2.rolling = true; SIMPLE.act('roll'); } return r;
  };
  wrap(T2, 'place', function (_o, _t, el, rid) {   // the battle dice lie beside the place, where they hide the least of both armies
    if (!REG[rid]) return; if (el.classList.contains('hasbag')) { var Vb = PH.view(); el.style.left = Math.round(Math.max(Vb.l + 4, Vb.cx - el.offsetWidth / 2)) + 'px'; el.style.top = Math.round(Math.max(Vb.t + 40, Vb.b - el.offsetHeight - 14)) + 'px'; return; }
    var V = PH.view(), w = el.offsetWidth || 150, h = el.offsetHeight || 90, d = G.pend && G.pend.d || {}, S = DIR.cur && DIR.cur.from || d.from, box = function (r) { var u = PH.box([r]); return { l: MV.tx + u.l * MV.k, r: MV.tx + u.r * MV.k, t: MV.ty + u.t * MV.k - 14, b: MV.ty + u.b * MV.k }; };
    var B = box(rid), all = [B].concat(REG[S] && S !== rid ? [box(S)] : []), cx = (B.l + B.r) / 2, cy = (B.t + B.b) / 2, best = null, bv = 1e9;
    [[cx - w / 2, B.b + 8], [B.r + 8, cy - h / 2], [B.l - w - 8, cy - h / 2], [cx - w / 2, B.t - h - 8], [V.l + 8, V.b - h - 8], [V.r - w - 8, V.b - h - 8], [V.l + 8, V.t + 8], [V.r - w - 8, V.t + 8]].forEach(function (c, i) {
      var x = Math.max(V.l + 8, Math.min(V.r - w - 8, c[0])), y = Math.max(V.t + 8, Math.min(V.b - h - 8, c[1])), v = i * 40; all.forEach(function (q) { var a = Math.min(x + w, q.r) - Math.max(x, q.l), b = Math.min(y + h, q.b) - Math.max(y, q.t); if (a > 0 && b > 0) v += a * b; }); if (v < bv) { bv = v; best = [x, y]; } });
    el.style.left = Math.round(best[0]) + 'px'; el.style.top = Math.round(best[1]) + 'px';
  });
  var sg = startGame; startGame = function () { PH.pick = null; PH._pk = ''; PH.adv = null; PH._v = null; PH._vt = 0; PH.vsay = ''; PH.fkey = ''; PH.zoomed = false; PH.whole = false; PH.traceOff = ''; PH.rollNow = 0; PH.good = []; document.body.classList.remove('dkwhole'); return sg.apply(this, arguments); };
  PH.good = [];
})();
