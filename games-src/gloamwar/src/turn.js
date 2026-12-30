/* My turn by touch, in the full game: I touch the army, the city, the relic, a hero, a nation or a card itself. With a die in my hand everything it can do is lit at once; without one the
   right die comes up by itself. Before anything happens a slip says what it will do and what it costs, and a thing that cannot move says why.
   Presentation only: every order is a legal move, played through T2.play. Loaded after ask.js and first.js; tab2.js (tapRegion, targets) and desk.js (chips, objects) ask TN. */
var TN = { t: 0, no: null };
TN.on = function () { return !!(PH.on && G && !G.win); };
TN.free = function () { return TN.on() && TW.mine() && !T2.lamp && !T2.split && !DIR.busy(); };
TN.ORD = 'AMEXCW';   // which die goes first when several can do it: the narrow ones, then the Envoy (the relic needs it), last the Any die
TN.moves = function (f) {   // legal uses of the lifted die, or of all my dice
  var me = T2.me(), d = G.dice[me], up = T2.sel >= 0 ? d[T2.sel] : null;
  return validMoves(G).filter(function (m) { return m.t === 'die' && m.a !== 'skip' && (!up || d[m.i] === up) && T2.inPlayMove(m) && f(m); }).sort(function (a, b) { return TN.ORD.indexOf(d[a.i]) - TN.ORD.indexOf(d[b.i]); });
};
TN.lift = function (i, from) { T2.sel = i; T2.from = from || null; T2.pop = null; TN.no = null; PH.st = PH.state(); };
TN.ask = function (o) {   // the slip: what happens, what it costs. The gold button, or the same thing touched again, does it
  if (PH.pick && PH.pick.id === o.id) { var g = PH.pick.o.go; PH.pick = null; g(); return true; }
  if (o.i != null && T2.sel !== o.i) TN.lift(o.i); T2.pop = null; TN.no = null; PH.st = PH.state(); PH.pick = { id: o.id, o: o }; T2.sfx('lift'); render(); return true;
};
TN.die = function (m) { return DICE.word(G.dice[T2.me()][m.i]); };
// ---------------------------------------------------------------- the relic
TN.relic = function () {
  if (T2.from) { T2.from = null; T2.sel = -1; }   // the relic itself is touched: the army stands down
  var m = TN.moves(function (x) { return x.a === 'cmove' || x.a === 'chide'; })[0], F = G.F, t = SIMPLE.track(), n = G.hb.g, r = Math.round(riskOfMove(G) * 100), rs = rerollReasons(G), rr = Math.min(rs.length, n), why = rs.map(function (k) { return { stronghold: 'the relic is in his stronghold', army: 'his army stands there', riders: 'a Lamp Wraith is there' }[k]; }).join(' and ');
  if (!m) return TN.say(F.loc, T2.me() !== 'D' ? '' : T2.sel >= 0 ? 'The relic needs an Envoy die' : TN.moves(function () { return true; }).length ? 'No Envoy die left: the relic rests this round' : '');
  if (m.a === 'chide') return TN.ask({ id: 'relic', i: m.i, rids: [], t: 'Hide the relic', cta: 'Hide it', y: 'The Watch saw it. Hidden, it can walk again with your next Envoy die.', go: function () { T2.play(m); } });
  return TN.ask({ id: 'relic', i: m.i, rids: [], cta: 'Walk one step', t: 'Take the relic to step ' + (Math.max(0, t.w) + 1) + ' of ' + t.n,
    y: F.road >= 0 ? 'On the Furnace Road a watch tile is drawn at every step. Corruption is ' + F.taint + ' of 12.' : n ? n + (n === 1 ? ' die looks for it' : ' dice look for it') + ': found ' + r + ' times in 100. Found means corruption.' + (rr ? ' He may throw ' + (rr === 1 ? 'one die' : rr + ' dice') + ' again, because ' + why + '.' : '') + ' Each step makes the next one riskier this round.' : 'No die looks for it now: this step is safe.', go: function () { T2.play(m); } });
};
// ---------------------------------------------------------------- nations, decks, champions
TN.nation = function (n, now) {   // now = the window I came from has said it all
  var m = TN.moves(function (x) { return x.a === 'dip' && x.n === n; })[0], p = G.pol[n]; if (!m) return false; if (now) { T2.play(m); return true; } var c = T2.capOf(n), w = NATIONS[n].short.replace(/^The /, '');
  return TN.ask({ id: 'nat' + n, i: m.i, rids: c ? [c] : [], t: p.s === 1 ? 'Send the ' + w + ' to war' : 'Call the ' + w + ': ' + p.s + ' to ' + (p.s - 1) + (p.s === 2 ? ' step' : ' steps') + ' from war', cta: p.s === 1 ? 'To war' : 'Call them', y: p.s === 1 ? 'From now on they attack, raise troops and march abroad.' : 'Only a nation at war can attack, raise troops and march abroad.', go: function () { T2.play(m); } });
};
TN.deck = function (d, now) {
  var m = TN.moves(function (x) { return x.a === 'draw' && x.d.slice(1) === d; })[0]; if (!m) return false; T2.zoomClose(); if (now) { T2.play(m); return true; } var h = evHand(G, T2.me()).length;
  return TN.ask({ id: 'deck' + d, i: m.i, rids: [], t: d === 'P' ? 'Draw a card of the peoples' : d === 'C' ? 'Draw a hero card' : 'Draw a war card', cta: 'Draw it', y: d === 'P' ? 'You may hold ' + ppLimit(G, T2.me()) + ' of them, besides your 6 other cards.' : 'You hold ' + h + ' of 6 cards' + (h >= 6 ? ': one more and you must discard one.' : '.') + (d === 'C' ? ' Hero cards help the relic and the heroes.' : ' War cards raise armies, call nations and strike.'), go: function () { T2.play(m); } });
};
// ---------------------------------------------------------------- a place on the map: everything I can do there
TN.TROOP = { r: ['2 foot soldiers', 0], e: ['1 armoured rider', 1], l: ['2 strategoi', 2] };
TN.items = function (rid) {
  var me = T2.me(), out = [], mine = armyAt(G, rid, me), F = G.F, first = function (f) { return TN.moves(f)[0]; };
  var go = mine && first(function (m) { return m.a === 'amove' ? moveArmyTargets(G, me, rid).length : m.a === 'lmove' && m.from === rid; }), at = mine && first(function (m) { return (m.a === 'attack' || m.a === 'lattack') && m.from === rid; });
  if (go || at) { var am = at && (!go || TN.ORD.indexOf(G.dice[me][at.i]) <= TN.ORD.indexOf(G.dice[me][go.i])) ? at : go; out.push({ ic: 'army', t: go && at ? 'March or attack' : at ? 'Attack' : 'March', go: function () { TN.lift(am.i, rid); T2.sfx('lift'); render(); } }); }
  var so = first(function (m) { return m.a === 'sortie' && m.from === rid; }); if (so) out.push({ ic: 'swords', t: 'Break the siege', go: function () { TN.lift(so.i); PH.askAtk(so, rid); } });
  if (me === 'D' && F.loc === rid && first(function (m) { return m.a === 'cmove' || m.a === 'chide'; })) out.push({ ic: 'lantern', t: F.hid || F.road >= 0 ? 'Walk the relic' : 'Hide the relic', go: TN.relic });
  var rc = first(function (m) { return m.a === 'recruit'; }); if (rc) ['r', 'e', 'l'].forEach(function (k) { if (recruitSpots(G, me, k).indexOf(rid) < 0) return; var T = TN.TROOP[k], n = REG[rid].nat; out.push({ pic: TR.pic({ n: n, i: T[1] }), t: k === 'l' && n === 'pt' ? '2 Lamp Wraiths' : T[0], go: function () { T2.play(rc, { then: [{ t: 'rec', k: k, rid: rid }] }); } }); });
  if (rc && G.sg) sgOpts(G, me, { got: [] }).forEach(function (o) { if (o.rid === rid && (!G.mp || mpLead(G, G.A[rid]) === G.mp.me)) out.push({ ic: o.k === 't' ? 'tower' : 'fist', t: 'Build a ' + (o.k === 't' ? 'siege tower' : 'catapult'), go: function () { T2.play(rc, { then: [{ t: 'rec', k: o.k, rid: rid }] }); } }); });
  var bo = first(function (m) { return m.a === 'bomb' && m.from === rid; }); if (bo) out.push({ ic: 'fist', t: 'Launch a catapult', go: function () { T2.play(bo); } });
  Object.keys(G.pol).forEach(function (n) { if (natSide(n) === me && T2.capOf(n) === rid && first(function (m) { return m.a === 'dip' && m.n === n; })) out.push({ ic: 'bell', t: 'Call this nation', go: function () { TN.nation(n); } }); });
  TN.moves(function (m) { return (m.a === 'hero' || m.a === 'minion') && m.to === rid; }).filter(function (m, i, a) { return a.findIndex(function (q) { return q.c === m.c; }) === i; }).forEach(function (m) { out.push({ ic: CHARS[m.c].gov ? 'char' : 'crown', t: CHARS[m.c].gov ? 'Wake ' + CHARS[m.c].short : CHARS[m.c].short + ' joins here', go: function () { TN.ask({ id: 'call' + m.c, i: m.i, rids: [rid], t: CHARS[m.c].gov ? CHARS[m.c].short + ' wakes at ' + rn(rid) : CHARS[m.c].short + ' joins at ' + rn(rid), cta: CHARS[m.c].gov ? 'Wake him' : /^(queen|abbess)$/.test(m.c) ? 'Bring her in' : m.c === 'below' ? 'Bring it in' : 'Bring him in', y: (CHARS[m.c].x === 'gov' || /One more action die/.test(CHARS[m.c].out) ? '' : 'One more action die every round. ') + CHARS[m.c].out + (m.c === 'marshal' && m.f !== 'chief' && G.sp && isOnMap(G, 'vardas') && !G.sp.out.vardas ? ' The die of Vardas then leaves the game.' : ''), go: function () { T2.play(m); } }); } }); });
  var cm = first(function (m) { return m.a === 'charmove'; }), who = cm ? Object.keys(G.C).filter(function (c) { return G.C[c] === rid && CHARS[c] && (CHARS[c].side || 'D') === me && isOnMap(G, c) && charTargets(G, c).length; }) : []; who.slice(0, 1).forEach(function (c) { out.push({ ic: 'char', t: 'Send ' + CHARS[c].short, go: function () { T2.play(cm); T2.cm = c; render(); } }); });
  var nz = first(function (m) { return m.a === 'nzmove'; }); if (nz && riderList(G).some(function (x) { return x === rid || x.slice(0, 2) === 'c:' && G.C[x.slice(2)] === rid; })) out.push({ ic: 'eye', t: 'Fly the Wraiths', go: function () { T2.play(nz); if (G.pend && riderList(G).indexOf(rid) >= 0) { T2.from = rid; render(); } } });
  return out;
};
TN.gain = function (from, to, n, all) {   // why an army should go there, and what it leaves behind
  var me = T2.me(), here = armyAt(G, to, me) ? units(G.A[to]) : 0, foe = adj(to).reduce(function (t, x) { var a = armyAt(G, x, other(me)); return t + (a ? units(a) : 0); }, 0), set = REG[to].set, left = all - n, s;
  if (set && controller(G, to) === me) s = 'Guards ' + rn(to) + ': ' + (here + n) + (here + n === 1 ? ' defender' : ' defenders') + (here ? ' instead of ' + here : '') + (foe ? ', against ' + foe + ' next to it.' : '.');
  else if (set && controller(G, to) === other(me)) s = 'Takes ' + rn(to) + ' from the enemy' + (VP[set] ? ': ' + VP[set] + (VP[set] === 1 ? ' point.' : ' points.') : '.');
  else s = !foe ? 'No enemy stands next to it.' : foe + (foe === 1 ? ' enemy stands' : ' enemies stand') + ' next to it' + (natsIn(G.A[from]).some(function (x) { return atWar(G, x); }) ? ': you could attack next.' : '. This nation is not at war: it cannot attack yet.');
  return s + (REG[from].set ? left ? ' ' + rn(from) + ' keeps ' + left + '.' : ' ' + rn(from) + ' is left empty.' : '');
};
TN.marchTo = function (from, to, m) {   // more than one figure: the row of figures asks who goes. One alone: the slip
  var a = partFor(G, G.A[from], to), cs = charsAt(G, from, T2.me()); if (window.TR && (TR.many(a, cs) || TR.ppl(from, to).length)) { T2.play(m, { from: from, to: to }); return true; }
  return TN.ask({ id: 'go' + to, rids: [to], from: [from], t: 'March from ' + rn(from) + ' to ' + rn(to), cta: 'March', y: TN.gain(from, to, units(a), units(G.A[from])), go: function () { T2.play(m, { from: from, to: to }); } });
};
TN.tap = function (rid) {   // a touch on a place while a die is mine to use: true = answered here, null = the old way (what is this place?)
  if (!TN.free() || !REG[rid]) return null; var had = T2.pop; T2.pop = null; TN.no = null;
  if (T2.from) {
    var from = T2.from, acts = (T2.tg && T2.tg.r[rid] || []).filter(function (x) { return x.kind === 'go'; })[0];
    if (rid === from) { T2.from = null; T2.sel = -1; T2.sfx('knock'); render(); return true; }
    if (acts) return TN.marchTo(from, rid, acts.m);
    T2.from = null; var it0 = TN.items(rid); if (armyAt(G, rid, T2.me()) && it0.length) { it0[0].go(); return true; } T2.from = from; return TN.say(rid, TN.whyTo(from, rid));
  }
  if (had && had.items && had.rid !== rid && adj(had.rid).indexOf(rid) >= 0) {   // the army, then straight the place it goes to: that says it all
    var ar = had.items.filter(function (x) { return x.ic === 'army'; })[0], s0 = T2.sel; if (ar) { ar.go(); if (T2.tg.r[rid]) return T2.tapRegion(rid); T2.from = null; T2.sel = s0; }
  }
  var it = TN.items(rid); if (it.length === 1) { it[0].go(); return true; } if (it.length) { T2.pop = { rid: rid, items: it }; T2.sfx('lift'); render(); return true; }
  var w = TN.why(rid); if (w) return TN.say(rid, w); if (had) { render(); if (had.items || had.rid === rid) return true; } return null;
};
// ---------------------------------------------------------------- why not: one line beside the thing I touched
TN.the = function (n) { return !NATIONS[n] ? 'These troops' : 'The ' + NATIONS[n].short.replace(/^The /, ''); };
TN.whyTo = function (from, to) {
  var me = T2.me(), a = G.A[from] || {}, ns = natsIn(a), zz = ns.filter(function (n) { return !atWar(G, n); }), foe = armyAt(G, to, other(me)), f = G.dice[me][T2.sel];
  if (adj(from).indexOf(to) < 0) return DIST[from][to] === 1 || !DIST[from][to] ? 'No road leads there' : 'Too far: an army marches one place at a time';
  if (foe && zz.length === ns.length) return TN.the(zz[0]) + ' are not at war yet, so they cannot attack'; if (REG[to].nat && ns.indexOf(REG[to].nat) < 0 && zz.length === ns.length) return TN.the(zz[0]) + ' are not at war, so they stay in their own land';
  if (foe) return 'This army cannot attack there with this die'; if (units(G.A[to] || {}) >= 10) return 'Ten troops stand there: no room for more'; return 'This army cannot go there' + (f === 'C' ? ' with an Envoy die' : '');
};
TN.why = function (rid) {
  var me = T2.me(), up = T2.sel >= 0 ? G.dice[me][T2.sel] : null, mine = armyAt(G, rid, me), foe = armyAt(G, rid, other(me)), w = up && DICE.word(up), n = REG[rid].nat;
  if (foe) { var near = adj(rid).filter(function (r) { return armyAt(G, r, me); }); return near.length ? near.some(function (r) { return canAttackFrom(G, me, r); }) ? 'Touch your army next to it first, then this one' : TN.the(natsIn(G.A[near[0]])[0]) + ' stand next to it, but they are not at war' : TW.mine() ? 'No army of yours stands next to it' : ''; }
  var cap = Object.keys(G.pol).filter(function (q) { return natSide(q) === me && T2.capOf(q) === rid && G.pol[q].s; })[0];
  if ((up === 'M' || up === 'X') && cap && !G.pol[cap].a && G.pol[cap].s === 1) return TN.the(cap) + ' still sleeps, one step from war. A hero who comes here wakes it, or an attack';
  if (mine) {
    if (!moveArmyTargets(G, me, rid).length && !attackTargets(G, me, rid).length) return 'This army has nowhere to go now';
    if (!up) return 'No die left that moves an army: that takes a Legion, or an Envoy with a strategos'; if (up === 'C') return 'An Envoy die moves an army only with a strategos or a hero'; if (up === 'M') return 'A Levy die raises troops and calls nations, it moves no army'; if (up === 'E') return 'A Decree die is for cards';
  }
  if (up && (up === 'M' || up === 'X') && n && natSide(n) === me && REG[rid].set) return atWar(G, n) ? 'No troops of this nation are left to raise here' : TN.the(n) + ' are not at war: no new troops here yet';
  return up && n && natSide(n) === me && REG[rid].set ? 'A ' + w + ' die does nothing here' : '';
};
TN.say = function (rid, t) { if (!t) return null; TN.no = { rid: rid, t: t }; T2.sfx('knock'); clearTimeout(TN.nT); TN.nT = setTimeout(function () { TN.no = null; TN.bubble(); }, 4200); render(); return true; };
// ---------------------------------------------------------------- what stands beside a place: the uses to choose from, or the reason
TN.at = function (el, rid) {   // beside the place, never on it
  var V = PH.view(), b = PH.box([rid]), w = el.offsetWidth, h = el.offsetHeight, x = MV.tx + REG[rid].x * MV.k, y = MV.ty + REG[rid].y * MV.k, up = y - h - 66 > V.t + 4;
  el.style.left = Math.round(Math.max(V.l + 8, Math.min(V.r - w - 8, x - w / 2))) + 'px'; el.style.top = Math.round(up ? y - h - 66 : Math.min(V.b - h - 6, y + 40)) + 'px';
};
TN.bubble = function () {
  var app = document.getElementById('app'), e = T2.el('dkPop', 'div', app), n = T2.el('dkNo', 'div', app), p = T2.pop, on = TN.on() && TW.mine() && !PH.pick && !DIR.cur; if (!on && !(p && p.info && TN.on() && !DIR.cur && !PH.pick)) p = T2.pop = null; if (!TN.on() || DIR.cur) TN.no = null;
  e.hidden = !p; if (p) {
    e.innerHTML = '<b>' + T2.esc(rn(p.rid)) + '</b>' + (p.info ? p.info.map(function (x) { return '<p>' + T2.esc(x) + '</p>'; }).join('') : '<span>' + p.items.map(function (x, i) { return '<button type="button" data-k="' + i + '"><i>' + (x.pic || ico(x.ic, 'currentColor', 30)) + '</i>' + T2.esc(x.t) + '</button>'; }).join('') + '</span>'); TN.at(e, p.rid);
    e.querySelectorAll('button').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var x = p.items[+b.getAttribute('data-k')]; T2.pop = null; x.go(); }; });
  }
  n.hidden = !TN.no; if (TN.no) { n.textContent = TN.no.t; TN.at(n, TN.no.rid); }
};
TN.line = function () {   // the die in my hand and what it may touch
  var tg = T2.tg || {}, u = [], k = {}; Object.keys(tg.r || {}).forEach(function (r) { tg.r[r].forEach(function (x) { k[x.k] = 1; }); });
  if (tg.relic) u.push('the relic'); if (k.army) u.push('an army'); if (k.raise) u.push('a city'); if (Object.keys(tg.nat || {}).length) u.push('a nation'); if (k.call) u.push('a champion'); if (k.hero || tg.sep) u.push('a hero'); if (Object.keys(tg.card || {}).length || tg.deck && (tg.deck.C || tg.deck.S)) u.push('your cards');
  u = u.slice(0, 4); if (!u.length) { var oc = PH.chips().filter(function (x) { return !/aside/i.test(x.t); }); return !oc.length ? 'No use now: set this die aside' : oc.length === 1 ? oc[0].t + ', or set the die aside' : 'Choose below what this die does'; } var w = 'ouch ' + u.join(', ').replace(/, ([^,]*)$/, ' or $1'); if (u.length > 1) w = w.replace(/\b(the|an|a|your) /g, ''); return PH.wide() ? DICE.word(G.dice[T2.me()][T2.sel]) + ': t' + w : 'T' + w;
};
TN.info = function (rid) {   // what is this place? a small note beside it, gone with the next touch
  var r = REG[rid]; if (!r || DIR.cur) return false; var n = r.nat, p = n && G.pol[n], c = r.set && controller(G, rid), pts = VP[r.set] || 0, L = [], who = function (a) { return natsIn(a).map(function (q) { var u = a[q], w = []; if (u[0]) w.push(u[0] + ' foot'); if (u[1]) w.push(u[1] + ' armoured'); if (u[2]) w.push(u[2] + (q === 'pt' ? u[2] === 1 ? ' Wraith' : ' Wraiths' : u[2] === 1 ? ' leader' : ' leaders')); return NATIONS[q].short + ': ' + w.join(', '); }).join('. '); };
  L.push((r.set ? { strong: 'Stronghold', city: 'City', town: 'Town', fort: 'Fortification' }[r.set] + (pts ? ', ' + pts + (pts === 1 ? ' point' : ' points') : '') : 'Open land') + (n ? '. ' + NATIONS[n].n + ', ' + (p.s ? p.s + (p.s === 1 ? ' step' : ' steps') + ' from war' + (p.a ? '' : ', asleep') : 'at war') : '') + (c && c !== ownerSide(rid) ? '. Held by the ' + (c === 'G' ? 'Night Court' : 'Empire') : '') + '.');
  if (G.A[rid] && units(G.A[rid]) + leaders(G.A[rid])) L.push(who(G.A[rid]) + '.'); if (G.IN[rid]) L.push('Behind the walls: ' + who(G.IN[rid]) + '.');
  Object.keys(G.C).forEach(function (x) { if (G.C[x] === rid && CHARS[x]) L.push(CHARS[x].short + ': ' + charText(G, x)); }); if (G.pp) ppK().forEach(function (k) { if (ppHere(G, k, rid)) L.push(PEOPLE[k].n + ', ' + ppHere(G, k, rid) + ': ' + PEOPLE[k].out); }); if (G.gv) govs(G).forEach(function (n) { var V = G.gv[n]; if (V.at === rid && V.st === 'up') L.push(GUI.sN(n) + ', governor, asleep' + (V.t.length ? ', ' + V.t.length + ' tile' + (V.t.length > 1 ? 's' : '') + ' on him' : '') + '.'); else if (V.at === rid && V.st === 'bad') L.push(GUI.sN(n) + ' is lost to the Court. ' + GVLOST[n]()); }); if (G.sg && G.sg.at[rid]) { var sg = G.sg.at[rid], sw = []; if (sg.t) sw.push(sg.t + (sg.t > 1 ? ' siege towers' : ' siege tower')); if (sg.c) sw.push(sg.c + (sg.c > 1 ? ' catapults' : ' catapult')); if (sg.d) sw.push(sg.d + ' despair marker' + (sg.d > 1 ? 's' : '')); L.push('The siege: ' + sw.join(', ') + '.'); } if (G.F.loc === rid && G.F.road < 0) L.push(G.F.prog ? 'The relic was last seen here.' : 'The relic is here.');
  T2.pop = { rid: rid, info: L }; TN.no = null; T2.sfx('card'); TN.bubble(); return true;
};
// ---------------------------------------------------------------- the aim, before anything else: both ways to win, for both sides, on the map
TN.aim = function (line) {
  var me = T2.me(), D = me === 'D', t = SIMPLE.track(), own = { D: '', G: '', N: '' }, pts = '', at = [], F = TB.coPos(G), rd = '', s = PH.wide() ? MAPW / 470 : MAPW / 290;   // one picture pixel in map units
 
  REGIONS.forEach(function (r) { var c = r.nat ? controller(G, r.id) : 'N'; own[c === 'D' || c === 'G' ? c : 'N'] += polyD(r.poly); if (VP[r.set] && c === other(me)) at.push({ x: r.x, y: r.y, n: VP[r.set] }); });
  for (var k = 0; k < 40; k++) at.forEach(function (a, i) { at.slice(i + 1).forEach(function (b) { var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (28 * s - d) / 2 / d; if (m > 0) { a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; } }); });   // two strongholds side by side: discs never on each other
  at.forEach(function (a) { pts += '<g class="' + (D ? 'g' : 'd') + '"><circle cx="' + a.x + '" cy="' + a.y + '" r="' + 13 * s + '"/><text x="' + a.x + '" y="' + (a.y + 6 * s) + '" font-size="' + 17 * s + '">' + a.n + '</text></g>'; });
  rd = 'M' + F + 'L' + REG.wraithpass.x + ',' + REG.wraithpass.y + 'L' + KILN;
  var pad = 16 * s, map = '<svg viewBox="' + [-pad, -pad, MAPW + 2 * pad, MAPH + 2 * pad].join(' ') + '" aria-hidden="true"><path d="' + own.N + '" fill="#cfc3a0"/><path d="' + own.D + '" fill="#7f9fcf"/><path d="' + own.G + '" fill="#c98178"/><path d="' + rd + '" class="rd" stroke-width="' + 4 * s + '" stroke-dasharray="' + 2 * s + ' ' + 7 * s + '"/>' + pts + '<g class="k"><circle cx="' + F[0] + '" cy="' + F[1] + '" r="' + 9 * s + '"/><circle cx="' + KILN[0] + '" cy="' + KILN[1] + '" r="' + 12 * s + '" class="f"/></g></svg>';
  var li = function (k, a, b) { return '<li class="' + k + '"><i></i><span><b>' + a + '</b> ' + b + '</span></li>'; }, left = t.n - t.w, relic = li('k', 'The relic reaches the Furnace.', left + ' steps, from the gold dot to the fire.'), taint = li('t', 'Corruption reaches 12.', 'It rises when his Watch finds the relic.'), vp = function (sd) { return li(sd === 'D' ? 'g' : 'd', VPWIN[sd] + ' points of cities.', 'A city is 1, a stronghold 2.'); };
  T2.zoom('<div class="scard aimw"><h3>You are the ' + (D ? 'Empire' : 'Night Court') + '</h3>' + (line ? '<p>' + T2.esc(line) + '</p>' : '') + '<div class="aimg"><div class="aimap">' + map + '</div><div><h4>Win with one of these</h4><ul>' + (D ? relic + vp('D') : taint.replace('his Watch finds', 'your Watch finds') + vp('G')) + '</ul><h4 class="bad">He wins with one of these</h4><ul>' + (D ? taint + vp('G') : relic + vp('D')) + '</ul></div></div><button type="button" class="phdo" id="warGo">Begin</button></div>', null);
  document.getElementById('warGo').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); render(); };
};
// ---------------------------------------------------------------- the six phases of a round, always on the table
TN.PH = ['Cards', 'Relic', 'Watch', 'Roll', 'Actions', 'Victory'];
TN.strip = function () {
  var sh = document.getElementById('phSheet'); if (!sh) return; var fs = FG.bar(), e = T2.el('dkPhase', 'button', sh), s = DIR.cur, i = s && s.ph != null ? s.ph : s && s.roll ? 3 : T2.phase().i, h = fs + '<b>Round ' + G.turn + '</b>' + TN.PH.map(function (w, k) { return '<i class="' + (k === i ? 'now' : k < i ? 'past' : '') + '">' + w + '</i>'; }).join('');
  h += SEATS.strip();
  e.type = 'button'; e.classList.toggle('fst', !!fs); e.hidden = !TN.on(); if (e._h !== h) { e._h = h; e.innerHTML = h; e.setAttribute('aria-label', 'Round ' + G.turn + ', phase ' + TN.PH[i] + '. Tap for the rules of a round'); }
  e.onclick = function (ev) { ev.stopPropagation(); if (ev.target.closest('.stg') && !DIR.busy() && !G.pend) return FG.show('open'); if (DIR.busy() || G.pend || SIMPLE.pending) return; if (window.BOOK) BOOK.open(T2.PAGE[T2.STEPS[i][0]] || 'turn'); };
};
TN.round = function () {   // the end of a round and the start of the next one are seen: who holds how many points, then the new cards
  if (!TN.on() || UI.fast) return; var id = G.rs0 || G.seed, k = G.turn; if (k === 1) { TN.id = id; TN.t = 1; return; } if (TN.id !== id || k < TN.t) { TN.id = id; TN.t = k; return; } if (k === TN.t) return; TN.t = k;
  var me = T2.me(), rv = other(me), h = handOf(G, me), nw = h.slice(-2).filter(function (c) { return CARD[c]; }).map(function (c) { return CARD[c].n; });
  DIR.push({ kind: 'event', side: 'N', ph: 5, cap: 'Victory check: you ' + vpOf(G, me) + ' of ' + VPWIN[me] + ', ' + T2.rival() + ' ' + vpOf(G, rv) + ' of ' + VPWIN[rv], note: 'Nobody has won yet. All dice come back.', rids: [], dur: 500 });
  if (T2.has('cards')) DIR.push({ kind: 'event', side: 'N', ph: 0, cap: 'Round ' + k + ': both sides draw two cards', note: (nw.length ? 'Yours: ' + nw.join(' and ') + '. ' : '') + (PH.foe() && WAR.PLAN_TEXT[PH.foe()] ? T2.rival() + ' ' + WAR.PLAN_TEXT[PH.foe()].replace(/^./, function (c) { return c.toLowerCase(); }) + '.' : ''), rids: [], dur: 500 });
};
TN.rollOn = function () {   // I said 'roll' already and the news of the new round came in between: no second tap
  if (SIMPLE.pending !== 'roll' || PH.rollNow !== G.turn || DIR.busy() || !TN.on()) return; setTimeout(function () { if (SIMPLE.pending !== 'roll' || PH.rollNow !== G.turn || DIR.busy()) return; PH.rollNow = 0; T2.sfx('rattle'); T2.rolling = true; SIMPLE.act('roll'); }, 0);
};
(function () {
  var pt = T2.paint; T2.paint = function () { var r = pt.apply(this, arguments); if (PH.on && G && T2.active()) { TN.strip(); TN.bubble(); TN.rollOn(); } else ['dkPop', 'dkNo', 'dkPhase'].forEach(function (i) { var e = document.getElementById(i); if (e) e.hidden = true; }); return r; };
  var st = step; step = function () { TN.round(); return st.apply(this, arguments); };
  var sp = SIMPLE.decide; SIMPLE.decide = function () {   // the first of the new troops stands where I touched
    var it = T2.intent; if (G && G.pend && it && it.then && it.then.length && TN.on()) { var q = it.then.shift(), m = validMoves(G).filter(function (x) { return Object.keys(q).every(function (k) { return x[k] === q[k]; }); })[0]; if (!it.then.length) T2.intent = null; if (m) return { auto: m }; }
    return sp.apply(this, arguments);
  };
  var pl = T2.play; T2.play = function (m) {   // the card I drew is turned over in front of me
    var me = T2.me(), h = m && m.a === 'draw' && TN.on() ? handOf(G, me).slice() : null, v = pl.apply(this, arguments), n = h && handOf(G, me).filter(function (c) { return h.indexOf(c) < 0; })[0];
    if (n && CARD[n] && !UI.fast) DIR.push({ kind: 'mine', side: me, card: n, drew: 1, cap: 'You draw ' + CARD[n].n, rids: [], dur: 300 }); return v;
  };
  ['play', 'pickDie', 'undo'].forEach(function (k) { var f = T2[k]; T2[k] = function () { T2.pop = null; TN.no = null; return f.apply(this, arguments); }; });
})();
setInterval(function () {   // the table never stands still: a step that was lost on the way is taken again
  if (!TN.on() || UI.fast || document.hidden || DIR.busy() || DIR.moving || SIMPLE.pending || DIR.freeze || document.body.classList.contains('scr-on')) { TN.idle = 0; return; }
  var k = human(sideToAct(G)) && !T2.auto() ? '' : [G.turn, G.phase, G.log.length, JSON.stringify(G.pend || '').length].join(); if (!k || TN.idleK !== k) { TN.idleK = k; TN.idle = 0; return; } if (++TN.idle >= 3) { TN.idle = 0; UI.due = 0; step(); }
}, 1500);
