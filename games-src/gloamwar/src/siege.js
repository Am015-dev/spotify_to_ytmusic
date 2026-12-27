/* Box "siege", Towers and catapults (2026). Rules and sources: EXPANSION-RULES.md. Everything hangs on G.sg, which exists only in a war with this box.
   G.sg = {at: {region: {t: towers, c: catapults, d: despair markers}}}. In a battle: B.sg = 1, B.deed = {l: strategoi, cs: heroes who left the army for the deed, r: the last throw}. */
XBOX.siege = { soon: 1, n: 'Towers and catapults', year: 2026, line: 'Engines for the Court before your walls, brave deeds for the besieged' };
var SGMAX = 6, SGDOOM = 12, SGHERE = 5, DEED = ['hit', 'hit', 'save', 'save', 'fall', ''];   // the six faces of the deed die are ours
// The two event cards that replace (read on the printed cards, 27 Dec): up to 2 engines of any kind join the siege, then a storm of the usual length. In its first round the Empire
// plays a battle card only with a companion there, and starts no brave deed (B.nod).
OPS.sgarm = { may: function () { return true; }, opts: function (G, s, op, d) {
  if (d.got.length >= 2) return []; var o = [];
  (d.got.length ? [d.got[0]] : cardAttacks(G, s, op.c ? { siege: 1, c: op.c } : { siege: 1, nat: op.nat }).map(function (m) { return m.to; })).forEach(function (r) { ['t', 'c'].forEach(function (k) { if (sgSum(G, k) < SGMAX) o.push({ t: 'eopt', v: r + ':' + k, rid: r, w: (k === 't' ? 'A siege tower at ' : 'A catapult at ') + REG[r].n }); }); }); return o; },
  take: function (G, s, op, d, m) { d.got.push(m.rid); sgRaise(G, m.rid, m.v.split(':')[1]); d.q[d.i + 1] = Object.assign({}, d.q[d.i + 1], { to: m.rid }); } };   // the storm is where the engines stand
XK('siege', 'gs02', 2, 'GS', 'A', 'Engines before the Walls', 'onslaught', 'gs20', 'ram:cv', [{ o: 'sgarm', nat: 'cv' }, { o: 'attack', siege: 1, nat: 'cv', nod: 1 }], 'With {vael} in play and {cv} troops at a siege: place up to 2 engines there, then storm. In the first round the Empire plays no battle card unless a companion is there, and starts no brave deed.');
XK('siege', 'gc20', 20, 'GC', 'C', 'The Ram and Its Towers', 'dread', 'gs14', 'ram:marshal', [{ o: 'sgarm', c: 'marshal' }, { o: 'attack', siege: 1, c: 'marshal', nod: 1 }], 'With the {marshal} at a siege: place up to 2 engines there, then storm. In the first round the Empire plays no battle card unless a companion is there, and starts no brave deed.');
function sgSetup(G) { G.sg = { at: {} }; }
function sgHere(G, r) { return G.sg && G.sg.at[r] || null; }
function sgSum(G, k) { var t = 0; for (var r in G.sg.at) t += G.sg.at[r][k]; return t; }
function sgSiege(G, r) { return REG[r].set === 'strong' && !!inAt(G, r) && armySide(G.IN[r]) === 'D' && !!armyAt(G, r, 'G'); }
function sgSpots(G) { return Object.keys(G.IN).filter(function (r) { return sgSiege(G, r); }); }
function sgOpts(G, s, d) {   // engines among the troops of a Levy die: alone, or as one half beside a skutatos or a Wraith
  if (s !== 'G' || d.evt || d.got.length > 1 || d.got.some(function (x) { return /[etc]/.test(x.k); })) return []; var o = [];
  sgSpots(G).forEach(function (r) { ['t', 'c'].forEach(function (k) { if (sgSum(G, k) < SGMAX) o.push({ t: 'rec', rid: r, k: k }); }); }); return o;
}
function sgAt(G, r) { return G.sg.at[r] || (G.sg.at[r] = { t: 0, c: 0, d: 0 }); }
function sgRaise(G, r, k) { sgAt(G, r)[k]++; log(G, 'G', 'The Court builds a ' + (k === 't' ? 'siege tower' : 'catapult') + ' at ' + REG[r].n, 'engine'); ev(G, { k: 'engine', rid: r, u: k }); }
function sgTrack(G) { for (var r in G.sg.at) { var x = G.sg.at[r]; if (sgSiege(G, r)) { if (!x.t && !x.c && !x.d) delete G.sg.at[r]; continue; } delete G.sg.at[r]; if (x.t + x.c) log(G, 'G', 'The siege of ' + REG[r].n + ' is over: the engines are gone', 'engine'); } }   // after every move
function sgDoomUp(G, r) { var x = G.sg.at[r]; if (!x || !x.c || !sgSiege(G, r)) return; var n = Math.min(x.c, SGHERE - x.d, SGDOOM - sgSum(G, 'd')); if (n <= 0) return; x.d += n; log(G, 'G', 'The catapults spread despair at ' + REG[r].n + ': ' + x.d + ' marker' + (x.d > 1 ? 's' : ''), 'engine'); }   // a storm is over
// ---------------------------------------------------------------- a catapult throws alone
function sgActs(G, s, k, f) {
  if (s !== 'G' || k.indexOf('A') < 0 && f !== 'C') return []; return Object.keys(G.sg.at).filter(function (r) { var x = G.sg.at[r]; return x.c && x.d && sgSiege(G, r) && canAttackFrom(G, 'G', r) && (k.indexOf('A') >= 0 || hasLeader(G, r, 'G')); }).map(function (r) { return { a: 'bomb', from: r }; });
}
function sgAct(G, mv) {
  if (mv.a !== 'bomb') return false; var r = mv.from, x = sgHere(G, r); if (!x || !x.c || !x.d) return true; x.c--; if (G.mp) mpTouch(G, natsIn(G.A[r]), r);
  log(G, 'G', 'A catapult throws at the walls of ' + REG[r].n, 'engine'); hitArmy(G, 'in:' + r, hitsOf(dRoll(G, Math.min(5, x.d)), 6), 'G'); return true;
}
// ---------------------------------------------------------------- in a storm
function sgTowers(G, B) { var x = B.siege && B.as === 'G' && sgHere(G, B.to); return x ? x.t : 0; }
function sgExtend(G, B) { return B.siege && B.as === 'G' && sgTowers(G, B) > 0; }
function sgOnes(G, B) { var x = sgHere(G, B.to), r = B.r; if (!x || !x.d || B.siege && B.as !== 'G' || !B.siege && !B.sortie || !r.dG) return 0; return Math.min(x.d, r.dG.filter(function (v) { return v === 1; }).length); }
function sgSpend(G, B, n) { if (!n) return; var r = B.r, i = 0, k = n; G.sg.at[B.to].d -= n; while (k && i < r.dG.length) { if (r.dG[i] === 1) { r.dG[i] = 6; r.hG++; k--; } i++; } log(G, 'G', 'Despair: ' + n + (n > 1 ? ' ones become sixes' : ' one becomes a six'), 'round'); }
// ---- the brave deed: strategoi and heroes behind the walls leave the army for up to 3 deed dice
function sgLead(G, B, d) { return d.l + d.cs.filter(function (c) { return isOnMap(G, c); }).reduce(function (t, c) { return t + CHARS[c].ld; }, 0); }
function sgWho(G, B) { var a = G.IN[B.to], l = 0; for (var n in a || {}) l += a[n][2]; return { l: l, cs: charsAt(G, B.to, 'D').filter(function (c) { return CHARS[c].ld > 0; }) }; }
function sgDeeds(G, B) {   // the usual choices; any part is legal (sgDeedOK)
  if (!G.sg || !B.siege || B.as !== 'G' || B.deed || B.nod && B.round <= 1 || B.stage && B.stage !== 'dcard' && B.stage !== 'acard') return []; var w = sgWho(G, B), o = [], add = function (l, cs) { if ((l || cs.length) && !o.some(function (m) { return m.l === l && m.cs.join() === cs.join(); })) o.push({ t: 'deed', l: l, cs: cs }); };
  for (var i = 1; i <= Math.min(3, w.l); i++) add(i, []); w.cs.forEach(function (c) { add(0, [c]); }); if (w.cs.length + w.l > 1) add(w.l, w.cs); return o;
}
function sgDeedOK(G, B, m) { var w = sgWho(G, B); return !B.deed && m.l >= 0 && m.l <= w.l && m.l === Math.floor(m.l) && m.l + m.cs.length > 0 && m.cs.every(function (c, i) { return w.cs.indexOf(c) >= 0 && m.cs.indexOf(c) === i; }); }
function sgDeed(G, B, m) { B.deed = { l: m.l, cs: m.cs.slice() }; log(G, 'D', 'A brave deed at ' + REG[B.to].n + ': ' + Math.min(3, sgLead(G, B, B.deed)) + ' deed dice', 'deed'); ev(G, { k: 'deed', rid: B.to }); }
function sgOut(B, c) { return !!(B.deed && B.deed.cs.indexOf(c) >= 0); }   // he is with the deed, not with the army
function sgDeedRoll(G, B) {   // after the dice of the round; true = a question
  var r = B.r, d = B.deed; if (!r.deed) { var n = Math.min(3, sgLead(G, B, d)); d.r = []; for (var i = 0; i < n; i++) d.r.push(DEED[d6(G) - 1]); r.deed = 1; r.falls = d.r.filter(function (x) { return x === 'fall'; }).length; r.hit.D += d.r.filter(function (x) { return x === 'hit'; }).length; r.cut.D += d.r.filter(function (x) { return x === 'save'; }).length; log(G, 'D', 'Deed dice: ' + (d.r.map(function (x) { return { hit: 'strike', save: 'shield', fall: 'sacrifice', '': 'nothing' }[x]; }).join(', ') || 'none'), 'round'); }
  if (!r.falls || r.hG + r.hit.G - r.cut.D <= 0) return false; var o = [{ v: '', w: 'Nobody falls' }]; if (d.l) o.push({ v: 'l', w: 'A strategos, 2 hits less' }); d.cs.forEach(function (c) { if (isOnMap(G, c)) o.push({ v: c, w: CHARS[c].short + ', 2 hits less' }); }); if (o.length < 2) return false; r.falls--; return cbQ(G, B, 'D', 'deedfall', o);
}
function sgFall(G, B, v) {
  if (!v) { B.r.falls = 0; return; } B.r.cut.D += 2; if (v !== 'l') { killChar(G, v, 'battle'); B.deed.cs = B.deed.cs.filter(function (c) { return c !== v; }); return; }
  B.deed.l--; var a = G.IN[B.to], n = natsIn(a).sort(function (x, y) { return a[y][2] - a[x][2]; })[0]; a[n][2]--; G.dead[n][2]++; log(G, 'D', 'A strategos falls for the others', 'death');
}
// ---------------------------------------------------------------- the computer player
function sgWorth(G, r, k) {   // one engine more at this siege
  var x = sgHere(G, r) || { t: 0, c: 0, d: 0 }, ud = units(G.IN[r]), ua = units(G.A[r]), pts = WAR.point(r) * WAR.bonus(G, 'G', r), near = Math.min(1, ua / Math.max(1, ud + 1)), l = Math.min(5, leadIn(G, G.A[r]) + charsAt(G, r, 'G').reduce(function (t, c) { return t + CHARS[c].ld; }, 0) + x.t), dice = Math.min(5, ua);
  return k === 't' ? (l < dice ? 0.3 : 0.14) * pts * near : x.c < 2 ? (0.4 - x.c * 0.16) * pts * near * (x.d < 4 ? 1 : 0.4) : 0.05;
}
function sgBest(G) { var b = null; sgOpts(G, 'G', { got: [] }).forEach(function (m) { var v = sgWorth(G, m.rid, m.k); if (!b || v > b.v) b = { v: v, k: m.k, rid: m.rid }; }); return b; }
function sgScore(G, m) { if (m.a !== 'bomb') return null; var x = sgHere(G, m.from), ud = units(G.IN[m.from]) + bElites(G.IN[m.from]), h = Math.min(5, x.d) / 6; return h * WAR.W.unit.D * 1.3 + (h >= ud * 0.8 ? 1.2 : 0) + (ud === 1 ? (1 - Math.pow(5 / 6, Math.min(5, x.d))) * WAR.point(m.from) : 0) - 0.12; }
function sgDeedPick(G, B, ms, card) {   // start a deed when it is worth more than the best card
  var o = ms.filter(function (m) { return m.t === 'deed'; }); if (!o.length) return null; var me = inBattle(G, B, 'D'), foe = inBattle(G, B, 'G'), dice = Math.min(5, me.u), lead = leadOf(G, B, 'D'); if (foe.u < 2) return null;
  var b = null, bv = 0.35; o.forEach(function (m) { var n = Math.min(3, sgLead(G, B, m)), rest = lead - sgLead(G, B, m), v = n * 0.62 - Math.max(0, Math.min(lead, dice * 0.67) - Math.min(rest, dice * 0.67)) * 0.33 - m.cs.length * 0.12 - Math.max(0, sgLead(G, B, m) - 3) * 0.3; if (v > bv) { bv = v; b = m; } }); return b && bv > card ? b : null;
}
function sgBad(G) { var o = []; if (sgSum(G, 't') > SGMAX || sgSum(G, 'c') > SGMAX) o.push('engines'); if (sgSum(G, 'd') > SGDOOM) o.push('despair'); for (var r in G.sg.at) { var x = G.sg.at[r]; if (x.t < 0 || x.c < 0 || x.d < 0 || x.d > SGHERE) o.push('engines at ' + r); if (!sgSiege(G, r) && !G.pend) o.push('engines without a siege at ' + r); } return o; }
