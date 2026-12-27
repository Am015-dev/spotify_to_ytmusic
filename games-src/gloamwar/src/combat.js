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
  var B = { back: o.back || null, as: s, ds: other(s), from: from, to: to, siege: from === to && !o.sortie, sortie: !!o.sortie, round: 0, cards: {}, last: null, lead: !!o.lead, evt: !!o.evt, ext: 0, rounds: o.rounds || 0, nod: o.nod || 0, less: o.less || 0, toEnd: o.toEnd || 0, rear: {}, rearC: [] }; if (G.sg) B.sg = 1;
  var ar = bArmies(G, B); if (!ar.att || !ar.def) return;
  var may = B.evt ? copyArmy(ar.att) : atWarPart(G, ar.att), go = u && units(u) && hasArmy(may, u) ? copyArmy(u) : may, k = B.sortie ? 'IN' : 'A', at = B.sortie || B.siege ? to : from;
  if (!units(go)) return;
  B.rear = subArmy(ar.att, go); if (o.cs) B.rearC = charsAt(G, at, s).filter(function (c) { return o.cs.indexOf(c) < 0; }); if (!units(B.rear) && s === 'D' && leaders(B.rear)) { addTo(go, B.rear); B.rear = {}; }
  G[k][at] = go; ar = bArmies(G, B);
  if (!ar.def) { // garrison-only target from an adjacent region: the walls are already manned and nobody outside: treat as a siege from outside -> move in
    return;
  }
  if (G.mp) mpTouch(G, natsIn(go), at);
  attackedNations(G, ar.def, 'attacked', to); if (o.rider) riderIn(G, B, at, go);
  log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + (B.siege ? ' storms the walls of ' : B.sortie ? ' sallies out at ' : ' attacks ') + REG[to].n, 'battle');
  ev(G, { k: 'battle', from: from, to: to, s: s });
  G.pend = { h: 'battle', side: B.ds, d: B };
  if (!B.siege && !B.sortie && REG[to].set === 'strong' && controller(G, to) === B.ds && !inAt(G, to)) { B.stage = 'choose'; return; }
  newRound(G, B);
}
function addTo(a, b) { for (var n in b) { var x = a[n] || (a[n] = [0, 0, 0]); for (var i = 0; i < 3; i++) x[i] += b[n][i]; } }
function rearBack(G, B) {   // the rearguard stands in its region again
  var r = B.rear, at = B.sortie || B.siege ? B.to : B.from, x = G.A[at]; B.rear = {}; B.rearC = []; if (!r || !Object.keys(r).length) return;
  if (B.as === 'D' && !B.sortie && x && x.pt && !units(x)) { G.N[at] = (G.N[at] || 0) + x.pt[2]; delete G.A[at]; }   // Wraiths beside an Empire army whose attackers all fell: the region is not theirs, the rearguard still holds it
  addArmy(G, B.sortie ? 'IN' : 'A', at, r);
}
function newRound(G, B) { if (G.pp && !B.round && !B.gl && tableHas(G, 'glory') && bChars(G, B, 'D').length) { B.gl = 1; B.stage = 'glory'; G.pend.side = 'D'; return; } if (G.pp) B.ship2 = B.over = 0; B.round++; if (B.must) B.must = 0; B.cards = {}; B.stage = 'acard'; G.pend.side = B.as; if (!battleCards(G, B, B.as).length) { B.stage = 'dcard'; G.pend.side = B.ds; if (!battleCards(G, B, B.ds).length && !sgDeeds(G, B).length) resolveRound(G, B); } }
function bChars(G, B, side) { var rid = side === B.as && !B.siege && !B.sortie ? B.from : B.to; return charsAt(G, rid, side).filter(function (c) { return (CHARS[c].ld > 0 || c === 'vael' || c === 'oak') && !(side === 'D' && sgOut(B, c)) && !(side === B.as && B.rearC && B.rearC.indexOf(c) >= 0); }); }
function battleMoves(G) {
  var B = G.pend.d, s = G.pend.side, out = [];
  if (B.stage === 'choose') { out.push({ t: 'field' }); out.push({ t: 'walls' }); }
  else if (B.stage === 'glory') { out.push({ t: 'glory', v: 0 }, { t: 'glory', v: 1 }); }
  else if (B.stage === 'acard' || B.stage === 'dcard') { out.push({ t: 'bcard', c: null }); battleCards(G, B, s).forEach(function (c) { out.push({ t: 'bcard', c: c }); }); if (s === 'D' && B.stage === 'dcard') out = out.concat(sgDeeds(G, B)); }
  else if (B.stage === 'cbq') out = cbMoves(G, B);
  else if (B.stage === 'cas') casOpts(G, B, B.casr).forEach(function (o) { out.push(o); });
  else if (B.stage === 'cont') { out.push({ t: 'cont' }); if (!B.toEnd) out.push({ t: 'cease' }); }
  else if (B.stage === 'retreat') { if (!(B.must && B.ds === 'D')) out.push({ t: 'stand' }); retreatTargets(G, B).forEach(function (r) { out.push({ t: 'retreat', to: r }); }); if (REG[B.to].set === 'strong' && controller(G, B.to) === B.ds && !inAt(G, B.to) && !B.sortie) out.push({ t: 'walls' }); if (!out.length) out.push({ t: 'stand' }); }
  else if (B.stage === 'extend') { out.push({ t: 'stop' }); if (G.sp && kpFree(G, B)) out.push({ t: 'extend', free: 1 }); if (G.sg && sgExtend(G, B)) out.push({ t: 'extend', free: 4 }); if (G.gv && gvExtend(G, B)) out.push({ t: 'extend', free: 3, n: gvExtend(G, B) }); if (B.ship2 && ppHere(G, 'ships', B.to)) out.push({ t: 'extend', free: 2 }); var ea = bArmies(G, B).att; natsIn(ea).forEach(function (n) { if (ea[n][1]) out.push({ t: 'extend', n: n }); }); }
  else if (B.stage === 'advance') { out.push({ t: 'stay' }); out.push({ t: 'adv' }); splits(G, B.as, B.from, G.A[B.from]).slice(1).forEach(function (q) { out.push({ t: 'adv', u: q.u, cs: q.cs.filter(function (c) { return !B.rearC || B.rearC.indexOf(c) < 0; }) }); }); }
  return out;
}
function bElites(a) { var e = 0; for (var n in a || {}) e += a[n][1]; return e; }
function retreatTargets(G, B) { if (B.siege) return []; return adj(B.to).filter(function (r) { return !armyAt(G, r, B.as) && (!(isSettle(r) && controller(G, r) === B.as) || inAt(G, r) && !!armyAt(G, r, B.ds)); }); }   // any free neighbour; more than 10 there afterwards: the owner takes the rest off the map
function battleMove(G, mv) {
  var B = G.pend.d;
  switch (mv.t) {
    case 'cbq': if (B.q) cbAnswer(G, B, mv); return;
    case 'field': newRound(G, B); return;
    case 'walls': intoWalls(G, B); return;
    case 'bcard':
      if (mv.c) { takeBattleCard(G, G.pend.side, mv.c); B.cards[G.pend.side === B.as ? 'att' : 'def'] = mv.c; }
      if (B.stage === 'acard') { B.stage = 'dcard'; G.pend.side = B.ds; if (!battleCards(G, B, B.ds).length && !sgDeeds(G, B).length) resolveRound(G, B); }
      else resolveRound(G, B);
      return;
    case 'cas': casOne(G, B, B.casr, mv.k, mv.n); casualties(G, B); return;
    case 'cont': B.stage = 'retreat'; G.pend.side = B.ds; return;
    case 'cease': endBattle(G, B, 'cease'); return;
    case 'stand': newRound(G, B); return;
    case 'retreat': retreatArmy(G, B, mv.to); return;
    case 'glory': if (mv.v) { B.glory = 1; tableDrop(G, 'glory'); } newRound(G, B); return;
    case 'deed': if (B.stage !== 'dcard' || !sgDeedOK(G, B, mv)) return; sgDeed(G, B, mv); resolveRound(G, B); return;
    case 'extend': if (mv.free === 4) { if (!sgExtend(G, B)) return; G.sg.at[B.to].t--; B.ext++; log(G, 'G', 'A siege tower is given up for one more round', 'siege'); newRound(G, B); return; } if (mv.free === 3) { var gn = gvExtend(G, B); if (!gn) return; B.gvx = 1; var ga = bArmies(G, B).att; ga[gn][0]--; loseUnit(G, gn, 0); log(G, 'G', 'The lost governor weakens the walls: a skutatos buys one more round', 'siege'); if (!units(ga)) { endBattle(G, B, 'siege-over'); return; } B.ext++; newRound(G, B); return; } if (mv.free === 2) { if (!B.ship2 || !ppLose(G, 'ships', B.to, 1)) return; B.ext++; newRound(G, B); return; } if (mv.free) { if (!kpFree(G, B)) return; B.free = 1; B.ext++; log(G, 'G', CHARS.voice.short + ' drives them on: one more round', 'siege'); newRound(G, B); return; } var a = bArmies(G, B).att, n = mv.n || natsIn(a).filter(function (m) { return a[m][1] > 0; })[0]; if (!a[n] || !a[n][1]) return; stepDown(G, a, n); if (!units(a)) { endBattle(G, B, 'siege-over'); return; } B.ext++; newRound(G, B); return;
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
function resolveRound(G, B) { cbRound(G, B); }   // the round itself, with both cards: effects.js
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
  if (B.r) cbNext(G, B); else afterCas(G, B);
}
function afterCas(G, B) {
  B.casr = null; var ar = bArmies(G, B), ua = units(ar.att), ud = units(ar.def);
  if (ud === 0) { wipe(G, B, false); if (ua === 0) { wipe(G, B, true); endBattle(G, B, 'won'); return; } if (!B.siege && !B.sortie) { B.stage = 'advance'; G.pend.side = B.as; B.won = true; return; } if (B.siege) captureSiege(G, B); endBattle(G, B, 'won'); return; }
  if (ua === 0) { wipe(G, B, true); endBattle(G, B, 'lost'); return; }
  if (B.over && B.siege) { endBattle(G, B, 'siege-over'); return; } if (B.siege && B.round < B.rounds) { newRound(G, B); return; }
  if (B.siege) { B.stage = 'extend'; G.pend.side = B.as; return; }
  if (B.over) { endBattle(G, B, 'cease'); return; }   // the drowned or the wood end the battle
  if (B.must && B.as === 'D') { endBattle(G, B, 'cease'); return; }   // the ordered withdrawal of the attacker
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
  if (G.pp && side === 'G' && !(att && units(B.rear)) && !(k === 'A' && inAt(G, rid) && armySide(G.IN[rid]) === 'G')) ppFall(G, rid);
  clean(G, rid);
}
function captureSiege(G, B) { if (inAt(G, B.to)) return; capture(G, B.to, B.as); }
function retreatArmy(G, B, to) {
  evictLone(G, to, B.ds); var a = G.A[B.to]; var dst = G.A[to] || (G.A[to] = {});
  for (var n in a) { var y = dst[n] || (dst[n] = [0, 0, 0]); y[0] += a[n][0]; y[1] += a[n][1]; y[2] += a[n][2]; }
  delete G.A[B.to];
  charsAt(G, B.to, B.ds).forEach(function (c) { if (CHARS[c].lv > 0 && !(c === 'vael')) G.C[c] = to; });
  if (G.pp && B.ds === 'G') ppGo(G, B.to, to, 99); clean(G, B.to); log(G, B.ds, 'The defenders retreat to ' + REG[to].n, 'retreat'); ev(G, { k: 'move', from: B.to, to: to, s: B.ds });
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
  rearBack(G, B); if (B.rider) riderOut(G); if (G.hillcv) ppHillsBack(G, B);
  // garrison comes out when nobody besieges it
  clean(G, B.to); clean(G, B.from); ['to', 'from'].forEach(function (k) { releaseSiege(G, B[k]); });   // clean first: lone leaders left by a wiped besieger fall before the garrison comes out
  clean(G, B.to); clean(G, B.from); if (G.sg && B.siege) sgDoomUp(G, B.to);
  G.pend = B.back || null;
  ev(G, { k: 'battleEnd', why: why, to: B.to });
  if (stackAsk(G)) return;
  if (G.pend && G.pend.h === 'effect') { runEffects(G); }
  if (!G.pend && !G.win && G.phase === 'act') afterAction(G);
}
