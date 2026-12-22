/* Gloamwar battles: field battle, siege (garrison in the stronghold box), sortie. Combat cards, leader re-rolls, casualties, retreat, advance.
   Battle state lives in G.pend = {h:'battle', side: who decides, d: B}. Stages: choose (defender: field or into the walls), acard, dcard, cont, retreat, extend, advance. */
function bArmies(G, B) {   // {att, def} army objects (live references)
  if (B.stage === 'pre') { var at = B.siege || B.sortie ? B.to : B.from, w = atWarPart(G, (B.sortie ? G.IN : G.A)[at]); return { att: B.rear ? subArmy(w, B.rear) : w, def: (B.siege ? G.IN : G.A)[B.to] }; }   // the page looks at a battle that has not begun
  if (B.siege) return { att: G.A[B.to], def: G.IN[B.to] };
  if (B.sortie) return { att: G.IN[B.to], def: G.A[B.to] };
  return { att: G.A[B.from], def: G.A[B.to] };
}
function startBattle(G, s, from, to, u, o) {
  o = o || {}; G.stats.battles++;
  var B = { back: o.back || null, as: s, ds: other(s), from: from, to: to, siege: from === to && !o.sortie, sortie: !!o.sortie, round: 0, cards: {}, last: null, lead: !!o.lead, evt: !!o.evt, ext: 0, rear: {}, rearC: [] };
  var ar = bArmies(G, B); if (!ar.att || !ar.def) return;
  var may = B.evt ? copyArmy(ar.att) : atWarPart(G, ar.att), go = u && units(u) && hasArmy(may, u) ? copyArmy(u) : may, k = B.sortie ? 'IN' : 'A', at = B.sortie || B.siege ? to : from;
  if (!units(go)) return;
  B.rear = subArmy(ar.att, go); if (o.cs) B.rearC = charsAt(G, at, s).filter(function (c) { return o.cs.indexOf(c) < 0; }); if (!units(B.rear) && s === 'D' && leaders(B.rear)) { addTo(go, B.rear); B.rear = {}; }
  G[k][at] = go; ar = bArmies(G, B);
  if (!ar.def) { // garrison-only target from an adjacent region: the walls are already manned and nobody outside: treat as a siege from outside -> move in
    return;
  }
  attackedNations(G, ar.def, 'attacked');
  log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + (B.siege ? ' storms the walls of ' : B.sortie ? ' sallies out at ' : ' attacks ') + REG[to].n, 'battle');
  ev(G, { k: 'battle', from: from, to: to, s: s });
  G.pend = { h: 'battle', side: B.ds, d: B };
  if (!B.siege && !B.sortie && REG[to].set === 'strong' && controller(G, to) === B.ds && !inAt(G, to)) { B.stage = 'choose'; return; }
  newRound(G, B);
}
function addTo(a, b) { for (var n in b) { var x = a[n] || (a[n] = [0, 0, 0]); for (var i = 0; i < 3; i++) x[i] += b[n][i]; } }
function rearBack(G, B) {   // the rearguard stands in its region again
  var r = B.rear; B.rear = {}; B.rearC = []; if (r && Object.keys(r).length) addArmy(G, B.sortie ? 'IN' : 'A', B.sortie || B.siege ? B.to : B.from, r);
}
function newRound(G, B) { B.round++; B.cards = {}; B.stage = 'acard'; G.pend.side = B.as; if (!G.hand[B.as].some(function (c) { return combatOK(G, B, B.as, c); })) { B.stage = 'dcard'; G.pend.side = B.ds; if (!G.hand[B.ds].some(function (c) { return combatOK(G, B, B.ds, c); })) resolveRound(G, B); } }
function bChars(G, B, side) { var rid = side === B.as && !B.siege && !B.sortie ? B.from : B.to; return charsAt(G, rid, side).filter(function (c) { return (CHARS[c].ld > 0 || c === 'vael') && !(side === B.as && B.rearC && B.rearC.indexOf(c) >= 0); }); }
function battleMoves(G) {
  var B = G.pend.d, s = G.pend.side, out = [];
  if (B.stage === 'choose') { out.push({ t: 'field' }); out.push({ t: 'walls' }); }
  else if (B.stage === 'acard' || B.stage === 'dcard') { out.push({ t: 'bcard', c: null }); G.hand[s].forEach(function (c) { if (combatOK(G, B, s, c)) out.push({ t: 'bcard', c: c }); }); }
  else if (B.stage === 'cas') casOpts(G, B, B.casr).forEach(function (o) { out.push(o); });
  else if (B.stage === 'cont') { out.push({ t: 'cont' }); out.push({ t: 'cease' }); }
  else if (B.stage === 'retreat') { out.push({ t: 'stand' }); retreatTargets(G, B).forEach(function (r) { out.push({ t: 'retreat', to: r }); }); if (REG[B.to].set === 'strong' && controller(G, B.to) === B.ds && !inAt(G, B.to) && !B.sortie) out.push({ t: 'walls' }); }
  else if (B.stage === 'extend') { out.push({ t: 'stop' }); var ea = bArmies(G, B).att; natsIn(ea).forEach(function (n) { if (ea[n][1]) out.push({ t: 'extend', n: n }); }); }
  else if (B.stage === 'advance') { out.push({ t: 'stay' }); out.push({ t: 'adv' }); splits(G, B.as, B.from, G.A[B.from]).slice(1).forEach(function (q) { out.push({ t: 'adv', u: q.u, cs: q.cs.filter(function (c) { return !B.rearC || B.rearC.indexOf(c) < 0; }) }); }); }
  return out;
}
function bElites(a) { var e = 0; for (var n in a || {}) e += a[n][1]; return e; }
function retreatTargets(G, B) { if (B.siege) return []; return adj(B.to).filter(function (r) { return !armyAt(G, r, B.as) && (!(isSettle(r) && controller(G, r) === B.as) || inAt(G, r) && !!armyAt(G, r, B.ds)); }); }   // any free neighbour; more than 10 there afterwards: the owner takes the rest off the map
function battleMove(G, mv) {
  var B = G.pend.d;
  switch (mv.t) {
    case 'field': newRound(G, B); return;
    case 'walls': intoWalls(G, B); return;
    case 'bcard':
      if (mv.c) { G.hand[G.pend.side].splice(G.hand[G.pend.side].indexOf(mv.c), 1); B.cards[G.pend.side === B.as ? 'att' : 'def'] = mv.c; }
      if (B.stage === 'acard') { B.stage = 'dcard'; G.pend.side = B.ds; if (!G.hand[B.ds].some(function (c) { return combatOK(G, B, B.ds, c); })) resolveRound(G, B); }
      else resolveRound(G, B);
      return;
    case 'cas': casOne(G, B, B.casr, mv.k, mv.n); casualties(G, B); return;
    case 'cont': B.stage = 'retreat'; G.pend.side = B.ds; return;
    case 'cease': endBattle(G, B, 'cease'); return;
    case 'stand': newRound(G, B); return;
    case 'retreat': retreatArmy(G, B, mv.to); return;
    case 'extend': var a = bArmies(G, B).att, n = mv.n || natsIn(a).filter(function (m) { return a[m][1] > 0; })[0]; if (!a[n] || !a[n][1]) return; stepDown(G, a, n); if (!units(a)) { endBattle(G, B, 'siege-over'); return; } B.ext++; newRound(G, B); return;
    case 'stop': endBattle(G, B, 'siege-over'); return;
    case 'stay': endBattle(G, B, 'done'); return;
    case 'adv': advance(G, B, mv.u, mv.cs); endBattle(G, B, 'done'); return;
  }
}
function intoWalls(G, B) {
  G.IN[B.to] = G.A[B.to]; delete G.A[B.to]; clean(G, B.to);   // at most 5 units fit: the owner says who does not (stackAsk)
  log(G, B.ds, 'The defenders fall back behind the walls of ' + REG[B.to].n, 'siege'); ev(G, { k: 'siege', rid: B.to });
  // the attack ends; the attacker may move into the region and lay siege
  B.stage = 'advance'; G.pend.side = B.as; B.won = true; stackAsk(G);
}
function armyStrength(G, B, side, a, mods) {
  var u = units(a), cs = bChars(G, B, side), h = charMods(G, B, side);
  var dice = Math.min(5, mods.max || 5, u + (h.dice || 0) + (mods.dice || 0)), lead = Math.max(0, leaders(a) + cs.reduce(function (t, c) { return t + CHARS[c].ld; }, 0) + (h.lead || 0) + (mods.lead || 0));
  if (B.kindledNull && side === 'G') lead = Math.max(0, lead - leaders(a)); lead = Math.min(5, lead);
  return { u: u, dice: dice, lead: mods.nolead ? 0 : lead };
}
function rollSide(G, n, need, lead, reroll, lplus) {   // a 1 always misses, a 6 always hits; re-rolls hit on the same number (lplus: a card for the re-roll only)
  var r = [], hits = 0; for (var i = 0; i < n; i++) r.push(d6(G));
  var ok = function (x) { return x === 6 || x !== 1 && x >= need; }, late = 0;
  var rr = []; for (var j = 0; j < r.length && lead > 0; j++) if (!ok(r[j])) { r[j] = d6(G); rr.push(j); lead--; if (lplus && !ok(r[j]) && r[j] !== 1 && r[j] >= need - lplus) late++; }
  if (reroll) for (var k = 0; k < r.length; k++) if (!ok(r[k])) r[k] = d6(G);
  r.forEach(function (x) { if (ok(x)) hits++; }); return { r: r, hits: hits + (reroll ? 0 : late), need: need, rr: rr };
}
function resolveRound(G, B) {
  var ar = bArmies(G, B), m = cardOps(G, B);
  var A = armyStrength(G, B, B.as, ar.att, m.att), D = armyStrength(G, B, B.ds, ar.def, m.def);
  var fortBonus = B.round === 1 && !B.sortie && !B.siege && (REG[B.to].set === 'city' || REG[B.to].set === 'fort');   // whoever holds the walls has them
  var needA = (B.siege && !m.att.siege && !(B.as === 'G' && tableHas(G, 'ladders'))) || fortBonus ? 6 : 5;   // Siege Ladders is a Gloam card: it helps Gloam attackers only
  needA = Math.max(2, needA - m.att.plus + m.att.minus); var needD = Math.max(2, 5 - m.def.plus + m.def.minus);
  var ra = rollSide(G, A.dice, needA, A.lead, m.att.reroll, m.att.lplus), rd = rollSide(G, D.dice, needD, D.lead, m.def.reroll, m.def.lplus);
  if (B.luck) {   // the player's scripted first battle (set by the UI only, never by the engine or the AI sims): their dice all hit, the rival lands at most one
    var fav = B.luck === B.as ? ra : rd, foe = fav === ra ? rd : ra;
    fav.r = fav.r.map(function () { return 6; }); fav.hits = fav.r.length; fav.rr = [];
    if (foe.hits > 1) { var seen = 0; foe.r = foe.r.map(function (x) { if (x !== 1 && x >= foe.need) { seen++; return seen > 1 ? 2 : x; } return x; }); foe.hits = 1; }
  }
  var ca = charMods(G, B, B.as), cd = charMods(G, B, B.ds);
  var hA = ra.hits + m.att.hit + (ca.hit || 0), hD = rd.hits + m.def.hit + (cd.hit || 0);   // hits scored BY each side
  var takenA = Math.max(0, hD - m.att.shield - (ca.shield || 0));
  var takenD = Math.max(0, hA - m.def.shield - (cd.shield || 0));
  B.hits = { att: takenA, def: takenD }; B.mstop = !!(m.def.stop || m.att.stop);   // casualties are chosen after the round is shown (casualties: attacker first)
  B.last = { round: B.round, ra: ra, rd: rd, hA: hA, hD: hD, takenA: takenA, takenD: takenD, cards: { att: B.cards.att || null, def: B.cards.def || null }, A: A, D: D };
  ['att', 'def'].forEach(function (r) { if (B.cards[r]) G.disc.push(B.cards[r]); }); var usedCards = B.cards; B.cards = {};
  if (B.round === 1 && (usedCards.att || usedCards.def)) { var ms = G.C.marshal; if (ms && (ms === B.to || ms === B.from) && usedCards[B.as === 'G' ? 'att' : 'def']) { drawCard(G, 'G', G.deck.GC.length ? 'GC' : 'GS'); } }
  log(G, null, 'Round ' + B.round + ': ' + (B.as === 'D' ? 'Empire' : 'Night Court') + ' ' + hA + ' hit' + (hA === 1 ? '' : 's') + ', ' + (B.ds === 'D' ? 'Empire' : 'Night Court') + ' ' + hD, 'round');
  ev(G, { k: 'round', B: JSON.parse(JSON.stringify(B.last)), to: B.to, from: B.from, as: B.as });
  casualties(G, B);
}
function casNats(G, B, role) { return natsIn(bArmies(G, B)[role]).filter(function (n) { var x = bArmies(G, B)[role][n]; return x[0] + x[1] > 0; }); }
function casOpts(G, B, role) {   // the owner chooses each casualty, by nation: lose a skutatos, step a cataphract down, or (2 hits) lose a cataphract
  var a = bArmies(G, B)[role], ns = casNats(G, B, role), h = B.hits[role], o = []; if (h <= 0 || h >= units(a) + bElites(a)) return [];   // everybody falls: nothing to choose
  ns.forEach(function (n) { if (a[n][0]) o.push({ t: 'cas', k: 'r', n: n }); if (a[n][1]) { o.push({ t: 'cas', k: 'e', n: n }); if (h >= 2) o.push({ t: 'cas', k: 'E', n: n }); } });
  return o.length > 1 ? o : [];
}
function casOne(G, B, role, k, n) {   // one casualty of kind k ('r' | 'e' | 'E') of nation n
  var a = bArmies(G, B)[role], ki = k === 'r' ? 0 : 1; n = n || casNats(G, B, role).filter(function (x) { return a[x][ki] > 0; }).sort(function (x, y) { return a[y][ki] - a[x][ki]; })[0];
  if (!n || !a[n] || !a[n][ki]) return false;
  if (k === 'e') stepDown(G, a, n); else { a[n][ki]--; loseUnit(G, n, ki); }
  B.hits[role] = Math.max(0, B.hits[role] - (k === 'E' ? 2 : 1)); return true;
}
function casAuto(G, B, role) {   // nothing to choose: skutatoi first, then cataphracts step down
  var guard = 40;
  while (B.hits[role] > 0 && guard-- > 0) { var a = bArmies(G, B)[role], r = 0; if (!units(a)) { B.hits[role] = 0; break; } for (var n in a) r += a[n][0]; casOne(G, B, role, r ? 'r' : B.hits[role] >= 2 ? 'E' : 'e'); }
}
function casualties(G, B) {
  var roles = ['att', 'def'];
  for (var i = 0; i < 2; i++) { var role = roles[i]; if (B.hits[role] > 0 && casOpts(G, B, role).length) { B.stage = 'cas'; B.casr = role; G.pend.side = role === 'att' ? B.as : B.ds; return; } casAuto(G, B, role); }
  afterCas(G, B);
}
function afterCas(G, B) {
  B.casr = null; var ar = bArmies(G, B), ua = units(ar.att), ud = units(ar.def);
  if (ud === 0) { wipe(G, B, false); if (ua === 0) { wipe(G, B, true); endBattle(G, B, 'won'); return; } if (!B.siege && !B.sortie) { B.stage = 'advance'; G.pend.side = B.as; B.won = true; return; } if (B.siege) captureSiege(G, B); endBattle(G, B, 'won'); return; }
  if (ua === 0) { wipe(G, B, true); endBattle(G, B, 'lost'); return; }
  if (B.mstop) { endBattle(G, B, 'stopped'); return; }
  if (B.siege) { B.stage = 'extend'; G.pend.side = B.as; return; }
  B.stage = 'cont'; G.pend.side = B.as;
}
function takeHits(G, a, h) {   // hits from a card, no battle: skutatoi first, then cataphracts step down
  while (a && h > 0 && units(a)) { var ns = natsIn(a), r = ns.filter(function (n) { return a[n][0] > 0; })[0], e = ns.filter(function (n) { return a[n][1] > 0; })[0]; if (r) { a[r][0]--; loseUnit(G, r, 0); } else if (h >= 2) { a[e][1]--; loseUnit(G, e, 1); h--; } else stepDown(G, a, e); h--; }
}
function wipe(G, B, att) {   // all units of one side died: its leaders and characters there fall
  var rid = att ? (B.siege ? B.to : B.sortie ? B.to : B.from) : B.to, side = att ? B.as : B.ds, k = att ? (B.sortie ? 'IN' : 'A') : (B.siege ? 'IN' : 'A');
  var wk = 'w' + other(side); G.stats[wk] = (G.stats[wk] || 0) + 1;   // battles won (the side that wiped the other out; chapter stars)
  var a = G[k][rid]; if (a) for (var n in a) if (a[n][2] > 0) { if (natSide(n) === 'G') G.R[n][2] += a[n][2]; else G.dead[n][2] += a[n][2]; a[n][2] = 0; }
  charsAt(G, rid, side).forEach(function (c) { if (!(k === 'A' && inAt(G, rid) && armySide(G.IN[rid]) === side) && !(att && B.rearC && B.rearC.indexOf(c) >= 0)) killChar(G, c, 'battle'); });
  clean(G, rid);
}
function captureSiege(G, B) { if (inAt(G, B.to)) return; capture(G, B.to, B.as); }
function retreatArmy(G, B, to) {
  evictLone(G, to, B.ds); var a = G.A[B.to]; var dst = G.A[to] || (G.A[to] = {});
  for (var n in a) { var y = dst[n] || (dst[n] = [0, 0, 0]); y[0] += a[n][0]; y[1] += a[n][1]; y[2] += a[n][2]; }
  delete G.A[B.to];
  charsAt(G, B.to, B.ds).forEach(function (c) { if (CHARS[c].lv > 0 && !(c === 'vael')) G.C[c] = to; });
  clean(G, B.to); log(G, B.ds, 'The defenders retreat to ' + REG[to].n, 'retreat'); ev(G, { k: 'move', from: B.to, to: to, s: B.ds });
  B.stage = 'advance'; G.pend.side = B.as; B.won = true;
}
function advance(G, B, u, cs) {   // the winner moves in with all or part of the attacking army; the rearguard stays where it is
  if (B.siege || B.sortie) return; var a = G.A[B.from]; if (!a || !units(a) || armyAt(G, B.to, B.ds)) return;
  var all = !u || !hasArmy(a, u) || !units(u), go = all ? copyArmy(a) : copyArmy(u), hs = charsAt(G, B.from, B.as).filter(function (c) { return CHARS[c].lv > 0 && B.rearC.indexOf(c) < 0 && (all || (cs || []).indexOf(c) >= 0); });
  if (B.as === 'D' && units(go) === units(a) && !units(B.rear)) go = copyArmy(a);
  rearBack(G, B); moveArmy(G, B.as, B.from, B.to, go, hs);
}
function endBattle(G, B, why) {
  if (B.luck) G.firstWon = B.luck === B.as ? why === 'won' : why !== 'won';   // scripted first battle: did the player come out on top
  rearBack(G, B);
  // garrison comes out when nobody besieges it
  clean(G, B.to); clean(G, B.from); ['to', 'from'].forEach(function (k) { releaseSiege(G, B[k]); });   // clean first: lone leaders left by a wiped besieger fall before the garrison comes out
  if (B.siege) { if (B.as === 'G') tableDrop(G, 'ladders'); if (B.ds === 'D') tableDrop(G, 'walls'); }
  clean(G, B.to); clean(G, B.from);
  G.pend = B.back || null;
  ev(G, { k: 'battleEnd', why: why, to: B.to });
  if (stackAsk(G)) return;
  if (G.pend && G.pend.h === 'effect') { runEffects(G); }
  if (!G.pend && !G.win && G.phase === 'act') afterAction(G);
}
