/* Gloamwar simple play (the default): a turn rail with the real turn steps, the Lantern's road as a hero strip, ONE primary
   button and at most two secondary choices. The engine, the AI and the full controls stay underneath ("Full controls").
   Every option is a legal move ranked by the AI's own scoring (ai.js scoreTop), so the label and the move always match. */
var SIMPLE = { on: true, pending: null, cur: null, checkT: 0, rollT: 0, skip: false, intent: null, sb: null, round: null, key: '' };
try { SIMPLE.on = localStorage.getItem('gw-full') !== '1' && !/[?&]full=1/.test(location.search); } catch (e) { }
try { if (localStorage.getItem('gw-lv') == null) localStorage.setItem('gw-lv', '"easy"'); } catch (e) { }   // Easy is the default difficulty
SIMPLE.active = function () { return !!(SIMPLE.on && typeof UI !== 'undefined' && UI.mode !== 'tut' && UI.mode !== 'lesson'); };
var RAIL = [['lantern', 'Relic', 'lantern'], ['roll', 'Roll', 'hourglass'], ['act', 'You', 'swords'], ['rival', 'Rival', 'eye'], ['check', 'Check', 'crown']];
var S_WHY = { cmove: 'The relic reaching the Furnace wins the war.', chide: 'A hidden relic can walk again.', nzmove: 'Riders near the relic make the Watch stronger.',
  attack: 'Beaten armies cannot defend your cities.', lattack: 'Beaten armies cannot defend your cities.', sortie: 'Break the siege before the walls fall.',
  amove: 'Armies close to the enemy can strike next.', lmove: 'Armies close to the enemy can strike next.', dip: 'Only nations at war can attack and raise troops.',
  recruit: 'More troops win more battles.', minion: 'Every champion gives you one more die.', hero: 'Every champion gives you one more die.', card: 'Cards bend the rules once.',
  draw: 'More cards, more options next turn.', csep: 'A hero at home wakes his nation.', charmove: 'Heroes lead armies and wake nations.', lamp: 'The Lamp turns a die into the one you need.',
  pass: 'Let the rival spend dice first.', skip: 'Nothing useful for this die now.', hunt: 'More Watch dice find the relic more often, but leave fewer for war.',
  taint: 'Corruption 12 loses the game.', absorb: 'A hero can take the blow instead of the relic.', cdone: 'Hidden, the relic walks without being seen.', road: 'From the Furnace Road the relic climbs to the Furnace.',
  declare: 'Banking puts the hidden relic on the map; in a friendly city it heals 1 corruption.', bcard: 'A combat card changes this round only.', cont: 'Fight on while you are stronger.', cease: 'Stop before you lose more troops.',
  field: 'In the field both sides roll.', walls: 'Behind walls the enemy hits less often.', stand: 'Standing keeps the region.', retreat: 'Retreat saves the army.' };
function sJ(m) { var c = {}; for (var k in m) if (k[0] !== '_') c[k] = m[k]; return JSON.stringify(c); }
function sEq(a, b) { return !!a && !!b && sJ(a) === sJ(b); }
SIMPLE.chap = function () { try { if (!G || !G.scn) return 99; var ch = CAMPAIGN.chapters; for (var i = 0; i < ch.length; i++) if (ch[i].id === G.scn.id) return i + 1; } catch (e) { } return 99; };
// what the player may choose between: chapters 1-5 only the Lantern, battles and marches (plus what the chapter goal needs); the rest unlocks with the campaign
SIMPLE.cats = function () {
  var n = SIMPLE.chap(), ft = G.scn && G.scn.feat, has = function (f) { return !ft || ft.indexOf(f) >= 0; }, c = { lantern: 1, attack: 1, march: 1 };
  var g = G.scn && G.scn.goal ? G.scn.goal.k : '';
  if (g === 'war') c.rally = 1;
  if (has('politics') || has('muster')) c.rally = 1; if (has('cards')) c.card = 1; if (has('heroes')) c.heroes = 1; if (has('lamps')) c.lamp = 1;   // each chapter adds its own real component (ch4 the cards, ch5 politics...)
  return c;
};
function sCat(m) {
  if (m.t === 'lamp') return 'lamp'; if (m.t === 'pass') return 'pass'; if (m.t !== 'die') return null;
  return { cmove: 'lantern', chide: 'lantern', nzmove: 'lantern', csep: 'heroes', charmove: 'heroes', attack: 'attack', lattack: 'attack', sortie: 'attack', amove: 'march', lmove: 'march',
    dip: 'rally', recruit: 'rally', minion: 'rally', hero: 'rally', card: 'card', draw: 'card', skip: 'skip' }[m.a] || 'other';
}
// the attack target and the march the AI scoring had in mind (so the follow-up picks exactly what the button said)
function sAtk(s, m) {
  var best = null, bv = -1e9, ts = m.a === 'sortie' ? [m.from] : attackTargets(G, s, m.from, m.a === 'lattack');
  ts.forEach(function (to) { var o = battleOdds(G, s, m.from, to), v = (o.r - 1.35) * 6 + (o.r >= 1.2 ? settleVal(to) * 3 : 0); if (v > bv) { bv = v; best = { to: to, ua: o.ua, ud: o.ud }; } });
  if (best && m.a === 'sortie') { best.ua = units(G.IN[m.from]); best.ud = units(G.A[m.from]); }
  return best;
}
function sMarch(s, m) {
  var base = posVal(G, s), best = null, bv = -1e9, armies = m.a === 'lmove' ? [m.from] : armiesOf(G, s);
  armies.forEach(function (r) { moveArmyTargets(G, s, r, m.a === 'lmove').forEach(function (to) { var c = aiClone(G); moveArmy(c, s, r, to, G.A[r]); var g = posVal(c, s) - base; if (g > bv) { bv = g; best = { from: r, to: to }; } }); });
  return best;
}
SIMPLE.goalBonus = function (s, m) {   // a chapter goal makes its own moves the lit ones (war: rally those nations; walk: the lantern; take: attack those places)
  var g = G.scn && G.scn.goal; if (!g || !G.scn || G.scn.side !== s) return 0;
  switch (g.k) {
    case 'war': return m.a === 'dip' && (g.nats || [g.nat]).indexOf(m.n) >= 0 ? 4 : m.a === 'csep' ? 0.5 : 0;
    case 'walk': case 'road': return m.a === 'cmove' || m.a === 'chide' ? 2.5 : 0;
    case 'safe': return m.a === 'chide' ? 1.5 : 0;
    case 'taint': return m.a === 'nzmove' && !g.own ? 2 : 0;   // own-hunt chapters (goal.own): finding the riders is the player's job, not the lit button's
    case 'take': case 'clear': case 'vp': case 'hold':
      if (m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie') { var t = sAtk(s, m), rs = g.rids || (g.rid ? [g.rid] : []); return t && (rs.indexOf(t.to) >= 0 || g.k === 'vp' && settleVal(t.to) >= 1) ? 3 : 0.5; }
      return m.a === 'amove' || m.a === 'lmove' ? 0.5 : 0;
  }
  return 0;
};
// shown order (challenge pass 2): by kind, the slow builders first and the decisive moves (attack, the Relic walk) last, so tapping the first
// button every time is not a strategy (lit-follower 53% -> about 7% of chapter games); the order still says nothing about which is best
SIMPLE.CAT_ORD = ['march', 'rally', 'card', 'heroes', 'other', 'attack', 'lantern'];
SIMPLE.actOpts = function (ms) {
  var s = sideToAct(G), best = {}; AI._memo = {};
  if (G.scn && G.scn.calm && G.scn.side === s) { var cm = ms.filter(function (m) { var c = sCat(m); return !(m.t === 'die' && (c === 'attack' || c === 'march' || c === 'rally')); }); if (cm.length) ms = cm; }   // chapter 1 teaches only the Relic and the hunt: army and levy uses wait for chapter 2
  if (SIMPLE.dieF) { var fm = ms.filter(function (m) { return m.t === 'die' && G.dice[s][m.i] === SIMPLE.dieF; }); if (fm.length) ms = fm; else SIMPLE.dieF = null; }   // a tapped die: only its own uses
  ms.forEach(function (m) { var c = sCat(m); if (!c || c === 'skip') return; var v; try { v = scoreTop(G, s, m, 'hard'); } catch (e) { v = -9; } if (m.as) v -= 0.01; if (v > -0.5) v += SIMPLE.goalBonus(s, m); if (!best[c] || v > best[c].v) best[c] = { m: m, v: v, c: c }; });
  var list = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.v - a.v; });   // (score order only decides 'nothing useful'; the shown order is neutral, below)
  if (SIMPLE.dieF && (!list.length || list[0].v < -0.9)) { var sk0 = ms.filter(function (m) { return m.a === 'skip'; })[0]; return list.length ? list.slice(0, 3).concat(sk0 ? [{ m: sk0, v: -1, c: 'skip' }] : []).slice(0, 3) : [{ m: sk0 || ms[0], v: 0, c: 'skip' }]; }
  if (!list.length || list[0].v < -0.9) { var sk = ms.filter(function (m) { return m.t === 'pass'; })[0] || ms.filter(function (m) { return m.a === 'skip'; })[0] || ms[0]; return [{ m: sk, v: 0, c: 'skip' }]; }
  // GUIDANCE IS NOT THE SOLUTION (challenge pass): every useful use is shown in a fixed order of kinds (SIMPLE.CAT_ORD), then dice order, never by the
  // AI's score, and nothing about the order says which one is best; the first is lit only because a button must be first.
  var allow = SIMPLE.dieF ? { lantern: 1, attack: 1, march: 1, rally: 1, card: 1, heroes: 1 } : SIMPLE.cats();
  var shown = list.filter(function (o) { return allow[o.c] && o.v > -3 && o.c !== 'pass' && o.c !== 'lamp'; });
  if (!shown.length) shown = list.slice(0, 1);
  var dieAt = function (o) { return o.m.t === 'die' ? o.m.i : 99; }, CAT_ORD = SIMPLE.CAT_ORD;
  shown.sort(function (a, b) { return (CAT_ORD.indexOf(a.c) - CAT_ORD.indexOf(b.c)) || (dieAt(a) - dieAt(b)); });
  var out = shown.slice(0, 3);
  out.forEach(function (o) { var a = o.m.a; if (a === 'attack' || a === 'lattack' || a === 'sortie') o.atk = sAtk(s, o.m); if (a === 'amove' || a === 'lmove') o.mv = sMarch(s, o.m); });
  return out;
};
// a march that puts a 2+ unit Dawn army beside a Gloam city/stronghold makes the rival keep a hunt die home
function sThreat(s, v) {
  if (s !== 'D' || G.F.road >= 0) return '';
  var c = aiClone(G), a = G.A[v.from]; moveArmy(c, s, v.from, v.to, a);
  if (armyThreats(c) <= armyThreats(G)) return '';
  var t = adj(v.to).filter(function (x) { var r = REG[x].set; return (r === 'city' || r === 'strong') && controller(G, x) === 'G'; })[0];
  return t ? 'threatens ' + rn(t) + ', the hunt sends 1 die fewer' : '';
}
function sRisky(o) { return !!o && o.m && o.m.t === 'die' && o.m.a === 'cmove' && G.F.road < 0 && riskOfMove(G) > 0.5; }
// label: [title, benefit and cost in one line, region to show]
SIMPLE.label = function (o) {
  var m = o.m, s = UI.side, F = G.F, k = m.t === 'die' ? m.a : m.t, d = G.pend && G.pend.d;
  switch (k) {
    case 'cmove': return F.road >= 0 ? ['Climb the Furnace Road', 'one step nearer the Furnace, but the Watch rolls', F.loc] : ['Walk the relic', 'one step nearer the Furnace, but the Watch finds it ' + Math.round(riskOfMove(G) * 100) + '%', F.loc];
    case 'chide': return ['Hide the relic', 'it can walk unseen again, but uses this die', F.loc];
    case 'nzmove': return ['Riders hunt the relic', 'a stronger hunt near it, but uses this die', F.road < 0 ? F.loc : null];
    case 'attack': case 'lattack': case 'sortie': var a = o.atk || sAtk(s, m); return a ? ['Attack ' + rn(a.to), 'your ' + a.ua + ' troops vs ' + a.ud + ', but you may lose some', a.to] : ['Attack', 'fight a battle, but risk troops', m.from];
    case 'amove': case 'lmove': var v = o.mv || sMarch(s, m); return v ? ['March to ' + rn(v.to), sThreat(s, v) || 'ready to strike from ' + rn(v.from) + ', but exposed', v.to] : ['March', 'move an army, but it may be exposed', m.from];
    case 'dip': return ['Levy ' + NATIONS[m.n].n, (G.pol[m.n].s <= 1 ? 'it goes to war' : 'one step nearer war') + ', uses this die', null];
    case 'recruit': return ['Raise troops', 'new units in your cities, uses this die', null];
    case 'minion': case 'hero': return ['Call ' + CHARS[m.c].short, '+1 action die from now on, uses this die', m.to];
    case 'card': return ['Play ' + CARD[m.c].n, CARD[m.c].text.split('. ')[0].slice(0, 60).replace(/\.+$/, '') + ', uses the card', null];
    case 'draw': return ['Draw a card', 'more options later, uses this die', null];
    case 'csep': return ['A hero sets out', 'to wake a nation, but leaves the relic', F.loc];
    case 'charmove': return ['Move your heroes', 'they lead armies, uses this die', null];
    case 'lamp': return ['Make it ' + DICE.word(m.f), DICE.short(UI.side, m.f) + ', costs 1 lamp', null];
    case 'pass': return ['Wait', 'see the rival’s move first, but it acts first', null];
    case 'skip': return ['Rest this die', 'no risk, but no gain', null];
    case 'cdone': return ['Stay hidden', 'safe from the Watch, but no step now', F.loc];
    case 'declare': var dh = dawnHold(G, m.to); return ['Bank ' + F.prog + ' step' + (F.prog === 1 ? '' : 's') + ' at ' + rn(m.to), 'the relic stands there for real' + (dh && F.taint > 0 ? ' and heals 1 corruption' : dh ? ' and wakes ' + (NATIONS[REG[m.to].nat] || { n: 'its nation' }).n : '') + ', but the Watch sees it', m.to];
    case 'road': return ['Enter the Furnace Road', 'the last climb to the Furnace, but hunted every step', F.loc];
    case 'guide': return [CHARS[m.c].short + ' guides', 'a new guide', null];
    case 'hunt': return ['Watch with ' + m.n + ' dice', 'finds it ' + ADV.huntRisk(m.n) + '%, but only ' + (diceCount(G, 'G') - m.n) + ' dice for war', F.road < 0 ? F.loc : null];
    case 'taint': return ['Take ' + d.dmg + ' corruption', 'corruption ' + Math.min(12, F.taint + d.dmg) + ' of 12', F.loc];
    case 'absorb': return m.c === 'random' ? ['A random hero falls', 'no corruption this time', F.loc] : [CHARS[m.c].short + ' takes the blow', 'the hero leaves for good', F.loc];
    case 'bcard': return m.c ? ['Play ' + CARD[m.c].cb.t, CARD[m.c].cb.text, null] : ['Fight without a card', 'keep your cards, but no bonus', null];
    case 'cont': return ['Fight on', 'another round, but risk more troops', null];
    case 'cease': return ['Stop the attack', 'keep your troops, but no win', null];
    case 'field': return ['Fight in the field', 'both sides roll, no wall bonus', null];
    case 'walls': return ['Hold the walls', 'the enemy hits less, but you are besieged', null];
    case 'stand': return ['Stand and fight', 'keep the region, but risk the army', null];
    case 'retreat': return ['Retreat to ' + rn(m.to), 'the army lives, but the region is lost', m.to];
  }
  return [k, '', null];
};
SIMPLE.pair = function (ms, aiM, alts) {   // up to three legal choices of a different kind in the rules' own order (the AI's pick is one of them, never put first)
  var out = [], dup = function (m) { return out.some(function (o) { return sEq(o.m, m) || o.m.t === m.t && m.t !== 'hunt' && m.t !== 'absorb' && m.t !== 'retreat'; }); };
  (alts || ms).forEach(function (m) { if (out.length < 2 && !dup(m)) out.push({ m: m }); });
  if (aiM && !out.some(function (o) { return sEq(o.m, aiM); })) { if (dup(aiM)) out = out.filter(function (o) { return o.m.t !== aiM.t; }); out.push({ m: aiM }); }
  (alts || ms).forEach(function (m) { if (out.length < 3 && !dup(m)) out.push({ m: m }); });
  var key = function (o) { return o.m.t === 'hunt' ? o.m.n : 0; };
  if (out.every(function (o) { return o.m.t === 'hunt'; })) { var dn = G.scn && G.scn.goal && G.scn.goal.own ? -1 : 1; out.sort(function (a, b) { return dn * (key(a) - key(b)); }); }   // own-hunt chapters list the hard hunt first
  return out.length ? out : [{ m: aiM }];
};
SIMPLE.battleDec = function (ms) {
  var B = G.pend.d, st = B.stage, aiM = AI.move(G, 'hard'), noCard = { t: 'bcard', c: null };
  if (SIMPLE.qb) return { auto: SIMPLE.qbPick(ms, aiM) };
  if (B.ds === UI.side && window.ADV && ['dcard', 'retreat', 'choose'].indexOf(st) >= 0) {   // a hopeless defence (no choice wins 10%) plays itself as one board moment
    var ps = ms.filter(function (m) { return m.t !== 'retreat'; }).map(SIMPLE.bp), mx = ps.length ? Math.max.apply(null, ps) : -1;
    if (mx >= 0 && mx < 10) { SIMPLE.qbStart(B); return { auto: SIMPLE.qbPick(ms, aiM) }; }
  }
  if (st === 'acard' || st === 'dcard') {   // a battle card is offered only when it moves the win chance by 15 points or more
    var cards = ms.filter(function (m) { return m.c; }); if (!cards.length) return { auto: ms[0] };
    if (!window.ADV) return { auto: noCard };
    var p0 = SIMPLE.bp(noCard), bc = null, bp = -1;
    cards.forEach(function (m) { var p = SIMPLE.bp(m); if (p > bp) { bp = p; bc = m; } });
    if (!bc || bp - p0 < 15) return { auto: noCard };
    return { opts: [{ m: noCard }, { m: bc }], scene: 1 };
  }
  if (st === 'cont' && ((B.round || 0) >= 12 || units(B.as === UI.side ? bArmies(G, B).att : bArmies(G, B).def) === 0)) { var cz = ms.filter(function (m) { return m.t === 'cease'; })[0]; if (cz) return { auto: cz }; }   // leaders only, or 12 rounds without a result: stop the battle
  if (st === 'cont' || st === 'choose') return { opts: SIMPLE.pair(ms, aiM), scene: 1 };
  if (st === 'retreat') { var alt = aiM.t === 'stand' ? ms.filter(function (m) { return m.t === 'walls'; })[0] || ms.filter(function (m) { return m.t === 'retreat'; })[0] : { t: 'stand' }; return alt ? { opts: [{ t: 'stand' }, alt, aiM].filter(function (m, i, a) { return a.findIndex(function (x) { return sEq(x, m); }) === i && ms.some(function (y) { return sEq(y, m); }); }).slice(0, 2).map(function (m) { return { m: m }; }), scene: 1 } : { auto: aiM }; }   // Stand first (the rules' default), never the AI's pick first
  return { auto: aiM };
};
SIMPLE.bp = function (m) { try { var r = ADV.sim(m, 16); return r ? r.p : -1; } catch (e) { return -1; } };
// hopeless defence: no scene, no taps; the map shows the fight (losses float over the region), one toast tells the outcome
SIMPLE.qbStart = function (B) {
  SIMPLE.qb = { to: B.to, m0: SIMPLE.qb0 && SIMPLE.qb0.to === B.to ? SIMPLE.qb0.m0 : ADV.mine(G, UI.side) }; SIMPLE.pending = SIMPLE.pending === 'round' ? null : SIMPLE.pending; SIMPLE.round = null; SIMPLE.mround = false;
  UI.say = 'Hopeless defence at ' + rn(B.to);
};
SIMPLE.qbPick = function (ms, aiM) {   // the no-loss way out when there is one (retreat), never a card
  var rt = ms.filter(function (m) { return m.t === 'retreat'; });
  if (rt.length) return aiM && aiM.t === 'retreat' ? aiM : rt[0];
  if (ms.some(function (m) { return m.t === 'bcard'; })) return { t: 'bcard', c: null };
  return aiM || ms[0];
};
SIMPLE.qbEnd = function () {
  var q = SIMPLE.qb; SIMPLE.qb = null; if (!q || !G) return;
  var lost = Math.max(0, Math.round(q.m0 - ADV.mine(G, UI.side))), held = ADV.foe(G, q.to, UI.side) > 0;
  var t = held ? rn(q.to) + ' holds!' + (lost ? ' (' + lost + ' lost)' : '') : lost ? rn(q.to) + ' falls (' + lost + ' lost)' : 'You fall back from ' + rn(q.to) + ', no troops lost';
  UI.say = t; toast(t, !held);
};
SIMPLE.decide = function () {
  var ms = validMoves(G); if (!ms.length) return { auto: null };
  var p = G.pend;
  if (p && p.h === 'battle') return ms.length === 1 ? { auto: ms[0] } : SIMPLE.battleDec(ms);
  if (ms.length === 1) return { auto: ms[0] };
  var aiM = AI.move(G, 'hard');
  if (p) {
    if (p.h === 'damage') return { opts: SIMPLE.pair(ms, aiM) };
    var it = SIMPLE.intent;
    if (it && p.h === 'attack' && it.to) { var a = ms.filter(function (m) { return m.t === 'atk' && m.to === it.to; })[0]; SIMPLE.intent = null; if (a) return { auto: a }; }
    if (p.h === 'nzmove' && G.scn && G.scn.goal && G.scn.goal.own) { var nl = ms.filter(function (m) { return m.t === 'nz' && m.to === G.F.loc; })[0]; if (nl && !sentNear(G)) return { auto: nl }; }   // riders go where the button's label points (the Relic's last-seen place), not the AI's gate trick
    if (it && p.h === 'amove' && it.mv) { var b = ms.filter(function (m) { return m.t === 'mv' && m.from === it.mv.from && m.to === it.mv.to; })[0]; SIMPLE.intent = null; if (b) return { auto: b }; }
    return { auto: aiM };
  }
  SIMPLE.intent = null;
  if (G.phase === 'company') {
    var road = ms.filter(function (m) { return m.t === 'road'; })[0], heal = ms.filter(function (m) { return m.t === 'declare' && dawnHold(G, m.to) && G.F.taint > 0; });
    if (aiM.t === 'cdone' && !road && !heal.length) return { auto: aiM };
    return { opts: SIMPLE.pair(ms, aiM, [{ t: 'cdone' }].concat(road ? [road] : [], heal.slice(0, 1))) };
  }
  if (G.phase === 'hunt') { var hr = huntRange(G), lo = { t: 'hunt', n: hr[0] }, hi = { t: 'hunt', n: hr[1] }; return { opts: SIMPLE.pair(ms, aiM, [lo, hi]) }; }
  var o = SIMPLE.actOpts(ms);
  if (SIMPLE.dieF) return { opts: o, die: 1 };
  if (o.length === 1 && o[0].c === 'skip') return { auto: o[0].m, say: SIMPLE.label(o[0])[0] };   // only a useless die is spent for you; any real move waits for your tap
  return { opts: o };
};
SIMPLE.choose = function (o) {
  if (!o) return; try { sfx('tap'); } catch (e) { }
  if (o.atk) SIMPLE.intent = { to: o.atk.to }; else if (o.mv) SIMPLE.intent = { mv: o.mv };
  try { if (o.c) { var k = 'gw-new-' + o.c; if (!localStorage.getItem(k)) localStorage.setItem(k, '1'); } } catch (e) { }
  if (SIMPLE.mround) { SIMPLE.mround = false; SIMPLE.round = null; }
  SIMPLE.cur = null; SIMPLE.dieF = null; SIMPLE.lampSel = false; SIMPLE.lampDie = null; apply(o.m, false);
};
/* the dice tray in the dock: one chip per face (icon, how many, word, what it is for). It is ONE control (a radio group):
   tap a die and the buttons show only that die's uses; tap it again for the best move of any die. The lit move's die glows. */
SIMPLE.tray = function (cur) {
  var me = UI.side, dice = G.dice[me] || [], used = G.used[me] || [], by = {}, order = [], ms = validMoves(G), myTurn = human(sideToAct(G)) && !UI.hold && G.phase === 'act' && !G.pend;
  dice.forEach(function (f, i) { if (!by[f]) { by[f] = { n: 0, t: 0, idx: [] }; order.push(f); } by[f].t++; if (!used[i]) { by[f].n++; by[f].idx.push(i); } });
  var litF = cur && cur.opts && cur.opts[0] && cur.opts[0].m.t === 'die' ? dice[cur.opts[0].m.i] : null, prev = SIMPLE.dleft || {}; SIMPLE.dleft = {};
  var h = order.map(function (f) {
    var g = by[f], legal = myTurn && g.n && ms.some(function (m) { return m.t === 'die' && g.idx.indexOf(m.i) >= 0 && m.a !== 'skip'; }), sel = SIMPLE.dieF === f;
    var use = !g.n ? 'used' : myTurn && !legal ? 'no legal move' : DICE.short(me, f), spent = prev[f] != null && prev[f] > g.n && !UI.fast; SIMPLE.dleft[f] = g.n;
    return '<span class="stdie' + (!g.n ? ' used' : '') + (myTurn && g.n && !legal ? ' no' : '') + (sel ? ' sel' : '') + (!SIMPLE.dieF && litF === f && g.n ? ' lit' : '') + '" role="radio" aria-checked="' + sel + '" tabindex="' + (sel || (!SIMPLE.dieF && f === order[0]) ? 0 : -1) + '" data-f="' + f + '" data-is="' + g.idx.join(' ') + '" data-n="' + g.n + '" title="' + DICE.use(me, f) + '" aria-label="' + DICE.word(f) + ' die' + (g.n > 1 ? ', ' + g.n + ' left' : '') + ': ' + (use === DICE.short(me, f) ? DICE.use(me, f) : use) + '">'
      + '<span class="stf">' + ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 26) + (g.t > 1 && g.n ? '<em>×' + g.n + '</em>' : '') + (spent ? '<i class="ghost">' + ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 22) + '</i>' : '') + '</span><b>' + DICE.word(f) + '</b><small>' + use + '</small></span>';
  }).join('');
  var lamps = SIMPLE.lampsOn(myTurn, ms), lh = '';
  if (lamps) for (var li = 0; li < G.lamps[me]; li++) lh += li === 0 ? '<span class="stdie stlamp' + (SIMPLE.lampSel ? ' sel' : '') + '" role="button" tabindex="0" data-lamp="1" aria-pressed="' + !!SIMPLE.lampSel + '" aria-label="Lamp (' + G.lamps[me] + ' left): tap, then tap a die to turn it to any face"><span class="stf">' + ico('lantern', '#8a5a00', 26) + '</span><b>Lamp</b><small>' + (SIMPLE.lampSel ? 'tap a die' : 'any face') + '</small></span>'
    : '<span class="stdie stlamp more" aria-hidden="true"><span class="stf">' + ico('lantern', '#8a5a00', 26) + '</span><b>Lamp</b><small>spare</small></span>';
  return '<div class="stray' + (SIMPLE.lampSel ? ' lamping' : '') + '" role="radiogroup" aria-label="Your dice: tap one to see its uses">' + h + lh + '</div>';
};
SIMPLE.lampsOn = function (myTurn, ms) { return !!(myTurn && G.lamps && G.lamps[UI.side] > 0 && !G.lampUsed[UI.side] && SIMPLE.cats().lamp && (ms || validMoves(G)).some(function (m) { return m.t === 'lamp'; })); };
SIMPLE.lamp = function () {   // tap the lamp: the next die you tap gets a new face (tap the lamp again to put it back)
  try { sfx('tap'); } catch (e) { }
  SIMPLE.lampSel = !SIMPLE.lampSel; SIMPLE.dieF = null; SIMPLE.cur = SIMPLE.decide(); render();
};
SIMPLE.lampOpts = function (f) {   // the faces this die can become, best first (ai scoring), one button each
  var me = UI.side, i = (G.dice[me] || []).findIndex(function (x, k) { return x === f && !G.used[me][k]; });
  var ms = validMoves(G).filter(function (m) { return m.t === 'lamp' && m.i === i; }); if (!ms.length) return null;
  var o = ms.map(function (m) { var v; try { v = scoreTop(G, me, m, 'hard'); } catch (e) { v = 0; } return { m: m, v: v, c: 'lamp' }; }).sort(function (a, b) { return b.v - a.v; });
  return o.slice(0, 4);
};
SIMPLE.pickDie = function (f) {
  var me = UI.side, n = (G.dice[me] || []).some(function (x, i) { return x === f && !G.used[me][i]; });
  if (!n || !(human(sideToAct(G)) && !UI.hold && G.phase === 'act' && !G.pend)) { toast('That die is used'); return; }
  try { sfx('tap'); } catch (e) { }
  if (SIMPLE.lampSel) { var lo = SIMPLE.lampOpts(f); if (lo) { SIMPLE.lampDie = f; SIMPLE.cur = { opts: lo, lamp: 1 }; render(); return; } SIMPLE.lampSel = false; }
  SIMPLE.dieF = SIMPLE.dieF === f ? null : f; SIMPLE.cur = SIMPLE.decide(); if (!SIMPLE.cur.opts) { SIMPLE.dieF = null; SIMPLE.cur = SIMPLE.decide(); } render();
};
// ---------------------------------------------------------------- driver
var _gwStep = step, _gwRender = render, _gwApply = apply, _gwPlay = playEvents, _gwStart = startGame, _gwBR = battleRender, _gwRound = showRound, _gwMain = startMain, _gwResume = resumeGame;
step = function () {
  if (!SIMPLE.active() || !G) return _gwStep();
  if (SIMPLE.qb && (G.win || !(G.pend && G.pend.h === 'battle' && G.pend.d.to === SIMPLE.qb.to))) SIMPLE.qbEnd();
  if (SIMPLE.mround && !(G.pend && G.pend.h === 'battle')) { SIMPLE.mround = false; if (SIMPLE.round) SIMPLE.pending = 'round'; }   // the rival stopped after the round: its result keeps a Continue
  if (SIMPLE.pending) { render(); return; }
  if (G.win) { SIMPLE.cur = null; return _gwStep(); }
  if (SIMPLE.checkT < G.turn) { SIMPLE.checkT = G.turn; if (G.turn > 1 && !UI.fast) {   // the turn ends by itself after the last move: a turn banner, no tap
    SIMPLE.pending = 'check'; SIMPLE.skip = false; SIMPLE.cur = null; if (window.PACE && PACE.on()) PACE.flashBanner('Turn ' + G.turn + ' begins', null, 'turn', 1400); render(); var tc = G.turn;
    setTimeout(function () { if (SIMPLE.pending === 'check' && G && G.turn === tc) SIMPLE.act('next'); }, 1600); return; } }
  var s = sideToAct(G);
  if (!human(s)) {
    SIMPLE.cur = null;
    if (G.phase === 'hunt' && !G.pend && SIMPLE.rollT < G.turn) { SIMPLE.rollT = G.turn; SIMPLE.pending = 'roll'; render(); return; }
    UI.hold = true; render(); later(aiStep, SIMPLE.skip || UI.fast ? 20 : AIDELAY + 300); return;
  }
  UI.hold = false; SIMPLE.skip = false; SIMPLE.lampSel = false; SIMPLE.lampDie = null;
  var d = SIMPLE.decide();
  if (!d.opts) { SIMPLE.cur = null; if (d.say) UI.say = d.say; render(); if (d.auto) later(function () { apply(d.auto, false, true); }, UI.fast ? 20 : G.pend && G.pend.h === 'battle' ? 700 : 650); return; }
  SIMPLE.cur = d; render();
};
apply = function (m, byAI, auto) {
  SIMPLE.dieF = null;
  if (SIMPLE.active() && G && byAI && m && m.t === 'atk' && window.ADV && !SIMPLE.qb && ADV.foe(G, m.to, UI.side) > 0) {   // the rival strikes one of yours: a hopeless defence never opens the battle scene
    SIMPLE.qb0 = { to: m.to, m0: ADV.mine(G, UI.side) }; var r = null; try { r = ADV.sim(m, 16); } catch (e) { }
    if (r && r.p < 10) SIMPLE.qbStart({ to: m.to });
  }
  var l0 = G ? G.log[G.log.length - 1] : null, pre = !!SIMPLE.qb && !(G.pend && G.pend.h === 'battle');
  if (SIMPLE.active() && G && G.phase === 'hunt' && !G.pend) SIMPLE.rollT = Math.max(SIMPLE.rollT, G.turn);
  _gwApply(m, byAI, auto);
  if (pre && SIMPLE.qb && G && !G.log.slice(G.log.lastIndexOf(l0) + 1).some(function (l) { return l.k === 'battle'; })) SIMPLE.qb = null;   // no battle after all (the walls were empty)
  if (SIMPLE.active() && SIMPLE.pending) { clearTimeout(UI.timer); UI.due = 0; render(); }
};
playEvents = function (evs, byAI) {
  if (SIMPLE.active()) evs.forEach(function (e) {
    if (e.k === 'round') SIMPLE.onRound(e);
    if (e.k === 'hunt' && e.rolls && e.rolls.length && !SIMPLE.pending) { SIMPLE.hunt = { e: e, dmg: 0, tile: null }; SIMPLE.pending = 'hunt'; }
    if (e.k === 'tile' && SIMPLE.hunt && SIMPLE.pending === 'hunt') { SIMPLE.hunt.dmg = e.dmg; SIMPLE.hunt.tile = tileName(e.t); }
  });
  return _gwPlay(evs, byAI);
};
/* a round result: a hopeless defence shows nothing (the map floats the losses); a round the battle goes on after is shown with the
   next choice (result line above Stand / Retreat or Fight on / Stop, one screen); the last round keeps its Continue */
SIMPLE.onRound = function (e) {
  if (SIMPLE.qb) return;
  var B = G.pend && G.pend.h === 'battle' ? G.pend.d : null;
  SIMPLE.round = e; SIMPLE.roundK = 'b' + G.turn + ':' + e.to + ':' + ((e.B && e.B.round) || 0) + ':' + G.log.length;
  if (B && B.stage === 'cont' && !B.won && B.to === e.to) {
    if (B.ds === UI.side && window.ADV) { var r = null; try { r = ADV.sim({ t: 'cont' }, 16); } catch (x) { } if (r && r.p < 10) { SIMPLE.qbStart(B); return; } }
    SIMPLE.mround = true; return;
  }
  SIMPLE.mround = false; SIMPLE.pending = 'round';
};
SIMPLE.roundNow = function () { return SIMPLE.pending === 'round' || SIMPLE.mround && !SIMPLE.qb ? SIMPLE.round : null; };
battleRender = function (ms) { if (SIMPLE.active()) return; return _gwBR(ms); };
showRound = function (e) { if (SIMPLE.active()) { sfx('hit'); buzz(20); return; } return _gwRound(e); };
startGame = function (o) {
  o = o || {}; SIMPLE.pending = null; SIMPLE.cur = null; SIMPLE.checkT = 1; SIMPLE.rollT = 0; SIMPLE.sb = null; SIMPLE.round = null; SIMPLE.mround = false; SIMPLE.qb = null; SIMPLE.skip = false; SIMPLE.key = '';
  if (SIMPLE.on && o.mode !== 'tut' && o.mode !== 'lesson') o.noGoal = true;
  _gwStart(o);
};
resumeGame = function () { _gwResume(); if (G) { SIMPLE.checkT = G.turn; SIMPLE.rollT = G.phase === 'act' ? G.turn : 0; SIMPLE.pending = null; SIMPLE.qb = null; SIMPLE.mround = false; } };
startMain = function () { if (SIMPLE.on) { ls('gw-played', 1); if (window.CAMP && CAMP.open) CAMP.open(); else startGame({ side: UI.side, level: UI.level }); return; } _gwMain(); };
render = function () {
  _gwRender();
  var on = SIMPLE.active() && !!G;
  document.body.classList.toggle('gws', on);
  if (on) SIMPLE.paint(); else { var sc = document.getElementById('sscene'); if (sc) sc.classList.remove('on'); }
};
if (window.COACH) { var _ca = COACH.active; COACH.active = function () { return !SIMPLE.active() && _ca(); }; var _cd = COACH.draw; COACH.draw = function () { if (SIMPLE.active()) return COACH.hide(); return _cd(); }; }
if (window.ADV) { var _tn = ADV.turnNote; ADV.turnNote = function () { if (!SIMPLE.active()) _tn(); }; }
// ---------------------------------------------------------------- painting
function sEl(id, tag, parent, cls) { var e = document.getElementById(id); if (!e) { e = document.createElement(tag || 'div'); e.id = id; if (cls) e.className = cls; parent.appendChild(e); } return e; }
SIMPLE.build = function () {
  var tb = document.getElementById('tbar'), dock = document.getElementById('dock'); if (!tb || !dock) return false;
  sEl('shero', 'div', tb); sEl('srail', 'div', tb); sEl('sdock', 'div', dock); sEl('sscene', 'div', document.body);
  var sc = document.getElementById('sscene'); sc.setAttribute('role', 'dialog'); sc.setAttribute('aria-label', 'Battle');
  return true;
};
SIMPLE.railStep = function () {
  if (SIMPLE.pending === 'check') return 'check'; if (SIMPLE.pending === 'roll') return 'roll';
  if (G.pend && G.pend.h === 'battle') return human(G.pend.d.as) ? 'act' : 'rival';
  if (G.phase === 'company') return human('D') ? 'lantern' : 'rival';
  if (G.phase === 'hunt') return human('G') ? 'lantern' : 'roll';
  return human(sideToAct(G)) ? 'act' : 'rival';
};
SIMPLE.track = function () {   // the Lantern's road: steps walked toward the gates, then the Ashen Road to the Kiln
  var d0 = gateDist('lanternvale'), F = G.F, w = F.road >= 0 ? d0 + F.road : Math.max(0, d0 - Math.max(0, gateDist(F.loc) - F.prog));
  return { w: Math.min(w, d0 + ROAD_STEPS), n: d0 + ROAD_STEPS, gate: d0 };
};
SIMPLE.goal = function () {
  if (G.scn && window.CAMPX) try { return CAMPX.goalText(G.scn.goal, G.scn.lim, G.scn.side); } catch (e) { }
  return UI.side === 'D' ? 'Carry the relic to the Furnace, or take 4 points of Night Court cities.' : 'Push the relic\'s corruption to 12, or take 10 points of Empire cities.';
};
SIMPLE.hero = function () {
  var t = SIMPLE.track(), pips = '';
  for (var i = 0; i < t.n; i++) pips += '<i class="sp' + (i < t.w ? ' on' : '') + (i === t.gate ? ' gate' : '') + (i >= t.gate ? ' road' : '') + '"></i>';
  var lan = '<b class="slan" style="left:calc(12px + (100% - 32px) * ' + (t.w / t.n).toFixed(3) + ')">' + ico('lantern', '#2a1a05', 18) + '</b>';
  var tn = G.F.taint, tm = ''; for (var j = 0; j < TAINT_MAX; j++) tm += '<i class="' + (j < tn ? 'on' : '') + '"></i>';
  var lim = G.scn && G.scn.lim ? ' of ' + G.scn.lim : !G.scn && window.TURN_LIMIT ? ' of ' + TURN_LIMIT : '';
  return '<div class="shr"><div class="strk" aria-label="Relic ' + t.w + ' of ' + t.n + ' steps to the Furnace"><span class="stl">' + NAMES.tracks.road + '</span><div class="spath">' + pips + lan + '<em class="skiln">' + ico('volcano', '#7a1c10', 16) + '</em></div></div>'
    + '<div class="stnt" aria-label="Corruption ' + tn + ' of 12"><span class="stl">Corruption ' + tn + '/12</span><div class="smet">' + tm + '</div></div></div>'
    + '<p class="sgoal"><b>Turn ' + G.turn + lim + '</b> · ' + SIMPLE.goal() + '</p>';
};
SIMPLE.rail = function () {
  var cur = SIMPLE.railStep(), ci = RAIL.map(function (r) { return r[0]; }).indexOf(cur), h = '<ol class="srl">';
  RAIL.forEach(function (r, i) {
    var done = cur === 'act' || cur === 'rival' ? i < 2 : i < ci, on = r[0] === cur;
    var lab = r[1]; if (r[0] === 'act' && G.phase === 'act' && G.dice[UI.side]) lab += ' ' + left(G, UI.side);
    h += '<li class="' + (on ? 'on' : '') + (done ? ' done' : '') + '"' + (on ? ' aria-current="step"' : '') + '>' + (done ? '<span class="sk">✓</span>' : ico(r[2], on ? '#2a1a05' : '#f3e6c4', 16)) + '<span>' + lab + '</span></li>';
  });
  return h + '</ol><button type="button" class="rb sall" id="sall" aria-pressed="' + document.body.classList.contains('gws-all') + '" aria-label="Show everything on the map">All</button>';
};
// battle odds in plain words (the exact % only in the ? help): Likely win >= 65, Even fight 35-64, Long shot 10-34, Hopeless < 10
function sOdds(p) { return p >= 65 ? ['Likely win', 'laurel'] : p >= 35 ? ['Even fight', 'swords'] : p >= 10 ? ['Long shot', 'bow'] : ['Hopeless', 'skull']; }
function sOddsHtml(p) { var w = sOdds(p); return ' · <span class="sodd" style="white-space:nowrap;font-weight:700">' + ico(w[1], 'currentColor', 15).replace('<svg ', '<svg style="vertical-align:-2px" ') + ' ' + w[0] + '</span>'; }
function sTroops(n) { n = Math.max(1, Math.round(n)); return n + (n === 1 ? ' troop' : ' troops'); }
function sCost(m, lost) { var c = []; if (m.t === 'bcard' && m.c) c.push('costs this card'); if (lost >= 0.5) c.push('you may lose ' + sTroops(lost)); return c.length ? ' · ' + c.join(', ') : ''; }
function sBtn(o, i, pri) {
  var L = SIMPLE.label(o), nw = '';
  try { if (o.c && o.c !== 'lantern' && o.c !== 'attack' && o.c !== 'march' && !localStorage.getItem('gw-new-' + o.c)) nw = '<em class="snew">New</em>'; } catch (e) { }
  var df = o.m.t === 'die' && G.dice[UI.side] ? G.dice[UI.side][o.m.i] : null, di = df ? '<i class="sbd" title="uses your ' + DICE.word(df) + ' die">' + ico(FACE_ICON[df], FACE_INK[df] || '#1f1812', 20) + '</i>' : '';
  var od = ''; try { if (G.pend && G.pend.h === 'battle' && window.ADV && ['cont', 'stand', 'field', 'walls', 'retreat', 'bcard'].indexOf(o.m.t) >= 0) { var r = o._sim || ADV.sim(o.m, 16); if (r) od = o.m.t === 'retreat' ? ' · gives up ' + rn(G.pend.d.to) + (r.lost >= 0.5 ? ', you may lose ' + sTroops(r.lost) : ', no troops lost') : sOddsHtml(r.p) + sCost(o.m, r.lost); } } catch (e) { }
  return '<button type="button" class="sbtn ' + (pri ? 'pri' : 'sec') + (di ? ' hasd' : '') + '" data-o="' + i + '"' + (df ? ' data-f="' + df + '"' : '') + (pri ? ' data-primary="1"' : ' data-secondary="1"') + '>' + di + '<b>' + nw + L[0] + '</b><span class="sml">' + L[1] + od + '</span></button>';
}
SIMPLE.dock = function () {
  var el = document.getElementById('sdock'), q = '', sub = '', btns = '', dice = '', cur = SIMPLE.cur, P = SIMPLE.pending, me = UI.side;
  SIMPLE.why = '';
  if (G.win) { q = G.scn ? (G.win.side === me ? 'Chapter won!' : 'Chapter lost') : G.win.side === me ? 'Victory!' : 'Defeat'; sub = G.scn ? '' : 'The war is decided.'; }
  else if (P === 'check') { var t = SIMPLE.track(); q = 'Turn ' + G.turn + ' begins'; sub = (G.scn && window.CAMPX && G.scn.goal.k === 'walk' ? 'Steps ' + Math.min(G.scn.goal.n, CAMPX.walked(G)) + ' of ' + G.scn.goal.n : 'Relic ' + t.w + ' of ' + t.n + ' steps') + ' · corruption ' + G.F.taint + ' of 12 · you ' + vpOf(G, me) + ' points'; SIMPLE.why = 'Each turn: the relic, the dice, your moves, the rival\'s moves, then this check.'; }
  else if (P === 'roll') { q = 'Roll the dice'; sub = 'The rival sent its Watch dice. Now you both roll.'; btns = '<button type="button" class="sbtn pri" data-act="roll" data-primary="1"><b>Roll dice</b><span class="sml">each die is one action this turn</span></button>'; SIMPLE.why = 'Your dice decide what you can do this turn.'; }
  else if (P === 'round') { q = 'Battle'; sub = ''; }
  else if (P === 'hunt') { q = 'The Watch'; sub = ''; }
  else if (cur && cur.opts) {
    var o0 = cur.opts[0], L0 = SIMPLE.label(o0), k0 = o0.m.t === 'die' ? o0.m.a : o0.m.t;
    q = G.pend && G.pend.h === 'damage' ? 'The Watch found the relic' : G.phase === 'company' ? 'The relic' : G.phase === 'hunt' ? 'How hard do you hunt?' : 'Choose your move';
    sub = cur.opts.length > 1 ? 'Each choice has a cost. Read them.' : '';
    SIMPLE.why = S_WHY[k0] || '';
    btns = sBtn(o0, 0, true) + (cur.opts.length > 1 ? '<div class="ssec">' + cur.opts.slice(1).map(function (o, i) { return sBtn(o, i + 1, false); }).join('') + '</div>' : '');
  } else if (!human(sideToAct(G)) || UI.hold) { q = sideName(sideToAct(G)) + '’s move'; sub = UI.say || 'Thinking…'; btns = '<button type="button" class="sbtn pri" data-act="skip" data-primary="1"><b>Skip</b><span class="sml">play the rival’s moves fast</span></button>'; }
  else { q = UI.say || 'Your move'; sub = 'Playing it…'; }   // a follow-up of your own choice: no button that a second tap could hit
  var tray = G.phase === 'act' && G.dice[me] && G.dice[me].length && !P && !G.win ? SIMPLE.tray(cur) : '';
  if (tray && cur && cur.opts && G.phase === 'act' && !G.pend) { var o0f = cur.opts[0].m.t === 'die' ? G.dice[me][cur.opts[0].m.i] : null; q = SIMPLE.dieF ? DICE.word(SIMPLE.dieF) + ' die: pick one use' : o0f ? 'Lit move uses your ' + DICE.word(o0f) + ' die' : q; sub = SIMPLE.dieF ? 'Tap the die again for any die.' : 'Or tap a die to see its uses.';
    if (cur.lamp) { q = 'Lamp: turn your ' + DICE.word(SIMPLE.lampDie) + ' die into'; sub = 'Pick the face. Tap the lamp to keep the die.'; } else if (SIMPLE.lampSel) { q = 'Lamp: tap the die to change'; sub = 'Tap the lamp again to keep your dice.'; } }
  if ((G.pend && G.pend.h === 'battle') || P === 'round' || P === 'hunt') btns = '';
  var lg = innerWidth >= 1000 ? '<div class="slog"><h4>Last moves</h4>' + G.log.filter(function (l) { return l.k !== 'turn' && !/^Dice:/.test(l.x); }).slice(-3).reverse().map(function (l) { return '<p class="' + (l.s === 'G' ? 'g' : l.s === 'D' ? 'd' : '') + '">' + l.x + '</p>'; }).join('') + '</div>' : '';
  if (lg && G.scn && G.scn.goal) {   // PC: the chapter goal card fills the dock under the moves (goal, live progress, star goals)
    var gi = null; try { gi = window.TB && TB.goalInfo ? TB.goalInfo(G) : null; } catch (e) { }
    var chd = (window.CAMPAIGN && CAMPAIGN.chapters || []).filter(function (c) { return c.id === G.scn.id; })[0];
    lg = '<div class="slog sgoalc"><h4>' + (chd ? chd.title : 'This chapter') + '</h4><p>' + G.scn.goal.text + '</p>' + (gi && gi.parts.length ? '<p class="gp">' + gi.parts.join(' · ') + '</p>' : '')
      + (chd && chd.stars ? '<ul>' + chd.stars.map(function (st) { return '<li>' + st.text + '</li>'; }).join('') + '</ul>' : '') + '<p class="gt">Turn ' + G.turn + (G.scn.lim ? ' of ' + G.scn.lim : '') + '</p></div>' + lg;
  }
  el.innerHTML = '<div class="sql"><p class="sq">' + q + '</p>' + dice + '</div>' + tray + '<p class="ssub">' + sub + '</p><div class="sbtns">' + btns + '</div>' + lg;
  el.querySelectorAll('.stdie').forEach(function (d) { d.onclick = function () { if (d.getAttribute('data-lamp')) SIMPLE.lamp(); else if (d.getAttribute('data-f')) SIMPLE.pickDie(d.getAttribute('data-f')); }; d.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); d.click(); } }; });
  el.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { var c = SIMPLE.cur; if (c && c.opts) SIMPLE.choose(c.opts[+b.getAttribute('data-o')]); }; });
  el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { SIMPLE.act(b.getAttribute('data-act')); }; });
};
SIMPLE.act = function (a) {
  try { sfx('tap'); } catch (e) { }
  if (a === 'next') { SIMPLE.pending = null; step(); }
  else if (a === 'roll') { SIMPLE.pending = null; try { sfx('roll'); } catch (e) { } aiStep(); }
  else if (a === 'skip') { SIMPLE.skip = true; later(aiStep, 10); }
  else if (a === 'go') { if (UI.due > Date.now()) return; step(); }   // a move is already on its way: repeated taps must not keep restarting its timer
  else if (a === 'cont') { SIMPLE.pending = null; SIMPLE.round = null; SIMPLE.mround = false; SIMPLE.hunt = null; if (!(G.pend && G.pend.h === 'battle')) SIMPLE.sb = null; step(); }
};
SIMPLE.focus = function () {   // calm map: the step's places glow, the map pans there, only their tokens and names show
  var cur = SIMPLE.cur, rids = [], key = '';
  if (cur && cur.opts) cur.opts.forEach(function (o) { var r = SIMPLE.label(o)[2]; if (r && REG[r] && rids.indexOf(r) < 0) rids.push(r); });
  else if (G.pend && G.pend.h === 'battle') rids = [G.pend.d.to];
  key = G.turn + ':' + rids.join(',');
  var hl = { regions: rids.slice(0, 3), tokens: [] };
  MV.render(G, hl, UI.side);
  SIMPLE.fx = {}; rids.forEach(function (r) { SIMPLE.fx[r] = 1; adj(r).forEach(function (x) { if (rids.length === 1) SIMPLE.fx[x] = SIMPLE.fx[x] || 2; }); });
  if (G.F.road < 0 && (UI.side === 'D' || !G.F.hid)) SIMPLE.fx[G.F.loc] = SIMPLE.fx[G.F.loc] || 1;
  document.querySelectorAll('#dyn .tok').forEach(function (g) { var t = (g.getAttribute('data-tap') || '').split(':'), r = g.getAttribute('data-rid') || t[1]; g.classList.toggle('fx', !!SIMPLE.fx[r] || g.id === 'company'); });
  if (rids.length) MV.setTarget(rids[0], rids, false); else if (MV.target) MV.setTarget(null, []);
  if (key !== SIMPLE.key && rids.length) { SIMPLE.key = key; if (!MV.seen(rids[0]) || innerWidth < 700) MV.focus(rids[0], innerWidth < 700 ? Math.max(MV.k, 0.9) : 0, true); }
  SIMPLE.labels();
};
SIMPLE.labels = function () {
  if (document.body.classList.contains('gws-all') || !SIMPLE.active()) return;
  document.querySelectorAll('#map text.mlbl').forEach(function (t) { var r = t.getAttribute('data-rid'), keep = SIMPLE.fx && SIMPLE.fx[r] === 1; if (!keep) { t.classList.add('hid'); if (t._mp) t._mp.style.display = 'none'; } });
};
if (window.MV) { var _mvl = MV.labels; MV.labels = function () { _mvl(); try { if (document.body.classList.contains('gws')) SIMPLE.labels(); } catch (e) { } }; }
function sArt(names) { if (!window.CARDIMG) return ''; for (var i = 0; i < names.length; i++) for (var k in CARDIMG) if (k.indexOf(names[i]) >= 0) return CARDIMG[k]; return ''; }
SIMPLE.scene = function () {
  var el = document.getElementById('sscene'), B = G.pend && G.pend.h === 'battle' ? G.pend.d : null, R = SIMPLE.roundNow();
  if (SIMPLE.qb && B) B = null;   // a hopeless defence plays on the map, not in the scene
  if ((SIMPLE.pending === 'hunt' && SIMPLE.hunt) || B || R) { if (window.DICE) DICE.hide(); }   // the scene owns the screen: the roll tray and the dice card step aside
  if (SIMPLE.pending === 'hunt' && SIMPLE.hunt) return SIMPLE.huntScene(el);
  if (B) { var ar = bArmies(G, B); SIMPLE.sb = { as: B.as, ds: B.ds, to: B.to, from: B.from, round: B.round, ua: units(ar.att), ud: units(ar.def), ea: bElites(ar.att), ed: bElites(ar.def), la: leaders(ar.att), ld: leaders(ar.def), siege: !!B.siege }; }
  var sb = SIMPLE.sb; if (!sb || (!B && !R)) { el.classList.remove('on'); el.innerHTML = ''; return; }
  var meA = sb.as === UI.side, side = function (att) {
    var who = att ? sb.as : sb.ds, n = att ? sb.ua : sb.ud, e = att ? sb.ea : sb.ed, l = att ? sb.la : sb.ld;
    var hits = R && R.B ? (att ? R.B.takenA : R.B.takenD) : 0;
    return '<div class="sarmy ' + (who === 'D' ? 'd' : 'g') + '"><b class="swho">' + (who === UI.side ? 'You' : 'Rival') + ' · ' + (att ? 'attack' : 'defend') + '</b>'
      + '<p class="sun">' + unitRow('regular', Math.max(0, n - e)) + (e ? unitRow('elite', e) : '') + (l ? unitRow('leader', Math.min(l, 3)) : '') + (hits ? Array(Math.min(hits, 6) + 1).join('x').split('').map(function (_, i) { return '<i class="uic plost" style="animation-delay:' + (700 + i * 220) + 'ms">' + ico('regular', '#7a1c10', 22) + '</i>'; }).join('') : '') + '</p><b class="snum">' + (n + (l || 0)) + '<span class="slbl"> standing</span>' + (hits ? '<em class="shit">−' + hits + '</em>' : '') + '</b></div>';
  };
  var dice = '';
  if (R && R.B) { var mk2 = function (o, cls) { o = o || {}; return (o.r || []).map(function (v) { var hit = v !== 1 && v >= (o.need || 5); return '<span class="sd ' + cls + (hit ? ' hit' : '') + '">' + v + '</span>'; }).join(''); };
    var cd = R.B.cards || {}, nd = function (o, cd1) { var nn = (o || {}).need || 5; return (nn >= 6 ? 'hits on 6' : 'hits on ' + nn + '+') + (cd1 ? ' with card' : ''); };
    dice = '<div class="sdr"><div>' + mk2(meA ? R.B.ra : R.B.rd, 'm') + '</div><b>roll</b><div>' + mk2(meA ? R.B.rd : R.B.ra, 'f') + '</div></div>'
      + '<div class="sneed"><span>' + nd(meA ? R.B.ra : R.B.rd, meA ? cd.att : cd.def) + '</span><span>' + nd(meA ? R.B.rd : R.B.ra, meA ? cd.def : cd.att) + '</span></div>'; }
  var res = '';
  if (R && !B) { var won = SIMPLE.wonLast(); res = '<p class="sres ' + (won === true ? 'w' : won === false ? 'l' : '') + '">' + (won === true ? 'Victory at ' + rn(sb.to) + '!' : won === false ? 'Defeat at ' + rn(sb.to) : sb.ds === UI.side ? 'You hold ' + rn(sb.to) + '!' : 'The battle ends') + '</p>'; }
  else if (R) res = '<p class="sres">Round ' + (R.B.round || sb.round) + ': you lose ' + ((meA ? R.B.takenA : R.B.takenD) || 0) + ', they lose ' + ((meA ? R.B.takenD : R.B.takenA) || 0) + '</p>';
  var cur = SIMPLE.cur, btns;
  if (R && SIMPLE.pending === 'round') btns = '<button type="button" class="sbtn pri" data-act="cont" data-primary="1"><b>Continue</b><span class="sml">' + (B ? 'next step of the battle' : 'back to the map') + '</span></button>';
  else if (cur && cur.opts && cur.scene) {
    if (G.pend && G.pend.h === 'battle' && window.ADV && !cur._odds) {   // the lit battle choice is the one with the best odds (fewest losses on a tie)
      cur._odds = 1; cur.opts.forEach(function (o) { o._p = -1; o._l = 0; o._safe = o.m.t === 'cease'; if (['cont', 'stand', 'field', 'walls', 'bcard', 'retreat'].indexOf(o.m.t) >= 0) { try { var r = ADV.sim(o.m, 16); if (r) { o._sim = r; if (o.m.t === 'retreat') o._safe = r.lost < 0.5; else { o._p = r.p; o._l = r.lost || 0; } } } catch (e) { } } });
      // the odds are shown on each button; the order stays the rules' own (the best-odds choice is not lit)
      var sf = cur.opts.filter(function (o) { return o._safe; })[0];   // a long shot (under 20%) is never lit over a way out that loses nothing
      if (sf && cur.opts[0]._p < 20 && cur.opts[0] !== sf) cur.opts = [sf].concat(cur.opts.filter(function (o) { return o !== sf; }));
    }
    var ex = cur.opts.map(function (o) { var L = SIMPLE.label(o)[0]; return o._p >= 0 ? L + ' ' + o._p + '% win' + (o._l >= 0.5 ? ', about ' + sTroops(o._l) + ' lost' : '') : o._safe ? L + ': no troops lost' : null; }).filter(Boolean); if (ex.length) SIMPLE.why = 'Exact odds: ' + ex.join(' · ') + '.';
    btns = sBtn(cur.opts[0], 0, true) + '<div class="ssec">' + cur.opts.slice(1).map(function (o, i) { return sBtn(o, i + 1, false); }).join('') + '</div>';
  }
  else btns = '<button type="button" class="sbtn pri" data-act="go" data-primary="1"><b>Continue</b><span class="sml">the battle goes on</span></button>';
  el.innerHTML = '<div class="sbox"><h3>Battle at ' + rn(sb.to) + (sb.siege ? ' · siege' : '') + '</h3><div class="sfield">' + side(meA) + '<b class="svs">vs</b>' + side(!meA) + '</div>' + dice + res + '<div class="sbtns">' + btns + '</div></div>';
  el.classList.add('on');
  if (R && R.B && window.DICE) { var dv = el.querySelectorAll('.sdr > div'), k = SIMPLE.roundK || 'b' + G.turn + ':' + sb.to + ':' + (R.B.round || 0), mo = meA ? R.B.ra : R.B.rd, fo = meA ? R.B.rd : R.B.ra, me2 = UI.side;
    var fresh = !DICE.seen[k + '|' + me2], t1 = DICE.fill(dv[0], { kind: 'battle', key: k, side: me2, dice: (mo || {}).r || [], need: (mo || {}).need || 5, rr: (mo || {}).rr }), t2 = DICE.fill(dv[1], { kind: 'battle', key: k, side: other(me2), dice: (fo || {}).r || [], need: (fo || {}).need || 5, rr: (fo || {}).rr });
    var fld = el.querySelector('.sfield'), rs = el.querySelector('.sres'), shit = el.querySelectorAll('.shit');   // when the dice land: the armies clash, the losses pop
    if (fresh && (t1 || t2)) { if (rs) rs.style.opacity = '0'; shit.forEach(function (x) { x.style.opacity = '0'; }); setTimeout(function () { if (fld) fld.classList.add('clash'); if (rs) { rs.style.transition = 'opacity .2s'; rs.style.opacity = '1'; } shit.forEach(function (x) { x.style.opacity = ''; x.classList.add('pop'); }); try { sfx('hit'); buzz(25); } catch (x) { } }, Math.max(t1, t2) + 40); }
    else if (fld) fld.classList.add('clashed'); }
  el.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { var c = SIMPLE.cur; if (c && c.opts) SIMPLE.choose(c.opts[+b.getAttribute('data-o')]); }; });
  el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { SIMPLE.act(b.getAttribute('data-act')); }; });
};
SIMPLE.huntScene = function (el) {   // the Lantern's step: the Watch dice roll, then unseen or found (+taint)
  var h = SIMPLE.hunt, e = h.e, found = e.hits > 0, me = UI.side === 'D';
  var dice = e.rolls.map(function (v) { return '<span class="sd f' + (v >= e.need ? ' hit' : '') + '">' + v + '</span>'; }).join('');
  var res = found ? (me ? 'Found! ' : 'Found it! ') + (h.dmg > 0 ? '+' + h.dmg + ' corruption' : h.tile ? h.tile : '') : (me ? 'Unseen. The relic walks on.' : 'Missed. The relic slips past.');
  var good = found !== me;
  el.innerHTML = '<div class="sbox shunt" style="background-image:linear-gradient(rgba(20,12,6,.55),rgba(20,12,6,.88)),url(' + sArt(['site-drowned-hall', 'card-trail', 'bg-event']) + ')"><h3>' + (me ? 'The relic walks' : 'The Watch') + '</h3>'
    + '<div class="slanbig">' + ico('lantern', '#2a1a05', 54) + '</div><p class="ssub2">' + e.rolls.length + ' Watch ' + (e.rolls.length > 1 ? 'dice' : 'die') + ' · each ' + e.need + '+ finds it</p><div class="sdr sdrc"><div>' + dice + '</div></div>'
    + '<p class="sres ' + (good ? 'w' : 'l') + '">' + res + '</p><p class="ssub2">' + (found && h.dmg > 0 && me ? 'Next: take the corruption, or a hero takes the blow' : 'Corruption ' + G.F.taint + ' of 12') + '</p><div class="sbtns"><button type="button" class="sbtn pri" data-act="cont" data-primary="1"><b>Continue</b><span class="sml">back to the map</span></button></div></div>';
  el.classList.add('on');
  if (window.DICE) { var hk = 'h' + G.turn + ':' + G.log.length + ':' + e.rolls.join(''), sres = el.querySelector('.shunt .sres'); var hd = DICE.fill(el.querySelector('.sdrc > div'), { kind: 'hunt', key: hk, side: 'G', dice: e.rolls, need: e.need });
    if (hd && sres) { sres.style.opacity = '0'; setTimeout(function () { sres.style.transition = 'opacity .2s'; sres.style.opacity = '1'; try { sfx(found ? 'hunt' : 'move'); } catch (x) { } }, hd + 80); } }
  el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { SIMPLE.act(b.getAttribute('data-act')); }; });
};
SIMPLE.wonLast = function () {
  var sb = SIMPLE.sb; if (!sb) return null;
  var dAlive = !!armyAt(G, sb.to, sb.ds) || !!(inAt(G, sb.to) && armySide(G.IN[sb.to]) === sb.ds), aAlive = !!armyAt(G, sb.to, sb.as) || !!(sb.from && armyAt(G, sb.from, sb.as));
  if (!dAlive && aAlive) return sb.as === UI.side; if (dAlive && !aAlive) return sb.ds === UI.side; return null;
};
SIMPLE.paint = function () {
  if (!SIMPLE.build()) return;
  document.getElementById('shero').innerHTML = SIMPLE.hero();
  document.getElementById('srail').innerHTML = SIMPLE.rail();
  var a = document.getElementById('sall'); if (a) a.onclick = function () { document.body.classList.toggle('gws-all'); MV.labels(); render(); };
  SIMPLE.dock(); SIMPLE.focus(); SIMPLE.scene();
};
// the ? in simple play: one line on why the lit move is good, with the full rules one tap away
(function () {
  function why(e) {
    if (!SIMPLE.active() || !G || document.body.classList.contains('scr-on') || !SIMPLE.why) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var b = document.getElementById('swhy'); if (b) { b.remove(); return; }
    b = document.createElement('div'); b.id = 'swhy'; b.setAttribute('role', 'status');
    b.innerHTML = '<p>' + SIMPLE.why + '</p><button type="button" class="btn" id="swhyR">Rules</button> <button type="button" class="btn" id="swhyG">Glossary</button>'; document.body.appendChild(b);
    document.getElementById('swhyG').onclick = function () { b.remove(); try { glossary(); } catch (x) { } };
    document.getElementById('swhyR').onclick = function () { b.remove(); try { GXH.rules(phaseId() || undefined); } catch (x) { } };
    setTimeout(function () { var off = function (ev) { if (!b.contains(ev.target)) { b.remove(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }
  var hb = document.getElementById('helpB'); if (hb) hb.addEventListener('click', why, true);
})();
