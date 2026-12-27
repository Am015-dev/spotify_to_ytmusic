/* Box "keepers", Keepers of the lamps (2012). Spec: plans/box-keepers.md. Everything hangs on G.sp, which exists only in a war with this box.
   G.sp = {D, G: the special die chosen this round, out: dice gone for good, ...}, G.lampOf = who holds each Lamp, G.form = which form a hero or champion has,
   G.below = 'asleep' | 'awake'. Special dice: a letter as on the other dice, Q draw a card, B use the thing below, Y Watch; '-' = the die leaves the game after use. */
XBOX.keepers = { n: 'Keepers of the lamps', year: 2012, line: 'Keepers, lesser champions, a tame wretch, five special dice, 13 cards', opts: [{ k: 'council', n: 'The council', line: 'Other forms of six heroes; some may start at home' }] };
var SPDIE = { lychnia: ['A-', 'M', 'E', 'Q', 'Q', 'Y-'], argyra: ['C-', 'M', 'E', 'Q', 'Q', 'Y-'], third: ['C', 'A', 'M', 'E', 'Q', 'Y'], thing: ['C-', 'B', 'B', 'M', 'Q', 'Y-'], vardas: ['A-', 'A', 'M', 'M', 'Q', 'Y-'] };
var SPWHO = { lychnia: 'abbot', argyra: 'abbess', third: 'orrin', thing: 'below', vardas: 'vardas' }, SPNAME = { lychnia: 'Lychnia', argyra: 'Argyra', third: 'the third Lamp', thing: 'the thing below', vardas: 'the lieutenant' };
FACE_NAME.Q = 'Draw'; FACE_NAME.B = 'The Thing';
HUNT_SPECIAL.tame = { v: 0, side: 'D', n: 'The tame wretch', x: 1 };
CHARS.abbot = { n: 'Ilarion, Abbot of Lychnia', short: 'Ilarion', lv: 0, ld: 2, nat: 'gr', still: 1, start: 'out', x: 'keepers', icon: 'staff', guide: '', out: 'Never leaves ' + REG.lanternvale.n + '. Brings the die of Lychnia. The cataphracts of the monks there lead too. After an action you may give his Lamp to the Court and keep the die you used, unless it showed Any. He falls when ' + REG.lanternvale.n + ' falls.' };
CHARS.abbess = { n: 'Eudokia, Mother of Argyra', short: 'Eudokia', lv: 0, ld: 2, nat: 'gr', still: 1, start: 'out', x: 'keepers', icon: 'candle', guide: '', out: 'Never leaves ' + REG.silverbough.n + '. Brings the die of Argyra. You may raise troops there in a siege. When a Watch tile is drawn you may give her Lamp to the Court: the tile leaves the game, another is drawn. She falls when ' + REG.silverbough.n + ' falls.' };
CHARS.tame = { n: 'The Tame Wretch', short: 'Tame Wretch', lv: 0, ld: 0, nat: null, start: 'out', x: 'keepers', icon: 'ghost', guide: 'Comes with a wretch tile and always guides. As strong as the best hero beside the relic. He runs when the relic is declared in one of your cities or strongholds, or when you send him away.', out: '' };
CHARS.below = { n: 'The Thing Below', short: 'The Thing', lv: 0, ld: 3, nat: null, start: 'out', side: 'G', x: 'keepers', icon: 'skull', out: '+2 combat dice for its army. Asleep it stays in ' + REG.hollowdeep.n + ', awake it walks 2. A relic declared or found at its region, or walking through, draws 1 more watch tile; a Watch tile kills both it and the guide. The Empire puts it to sleep with an Any die, or with an Envoy die where the lamplighter stands. Asleep away from home it dies.' };
CHARS.vardas = { n: 'Vardas, Lieutenant of the Pass', short: 'Vardas', lv: 3, ld: 1, nat: 'pt', start: 'out', side: 'G', x: 'keepers', icon: 'wraith', out: 'Moves 3. Brings his own die. A Levy die raises 1 Throne skutatos in his army or turns one into a cataphract. His die leaves when the marshal comes in his black form.' };
HEROES.push('abbot', 'abbess'); MPCHAR.below = MPCHAR.vardas = 'G1';
XHERO.abbot = function (G) { return kpRises(G, 'lanternvale'); }; XHERO.abbess = function (G) { return kpRises(G, 'silverbough'); };
function kpRises(G, r) { return (atWar(G, 'pt') || atWar(G, 'gr')) && controller(G, r) === 'D' ? [r] : null; }
var ALT = { darian: { nat: 'au', home: 'citadel' }, brokk: { nat: 'df', home: 'hammerdeep' }, sylwen: { nat: 'gr', home: 'oakthrone' }, pell: { nat: 'hl', home: 'thistledown' }, hobb: { nat: 'hl', home: 'thistledown' }, kestrel: {} };   // the other forms of the council
var FORMTEXT = {   // what the other form does, for the question at the start and the sheets
  orrin: { n: 'Keeper of the third Lamp', out: 'Guide: brings his own die when one of your dice came back from the watch box, and in round 1. No card draw. On the map in one of your settlements: any die and his Lamp send that nation to war.' },
  darian: { n: 'Captain General', out: 'Level 1, walks 2. Guide: may leave for 1 less. +1 combat die only when the defender stands in the Golden City\'s land or ' + REG.crossing.n + '. In its cities any die wakes it and moves it one step. May start in ' + REG.citadel.n + '.' },
  brokk: { n: 'Lord of the Smiths', out: 'Level 1, walks 2. Guide: may leave for 1 less. +1 combat die only when the defender stands in the Smiths\' land. In their stronghold any die wakes them and moves them one step. May start there.' },
  sylwen: { n: 'Lady of the Wood', out: 'Level 1, walks 2. Guide: may leave for 1 less. +1 combat die only when the defender stands in the Monks\' land. In their strongholds any die moves them one step. May start in ' + REG.oakthrone.n + '.' },
  pell: { n: 'Heir of the hills', out: 'Guide, with both hill boys in this form beside the relic: both fall and a numbered or Watch tile does nothing. +1 combat die when the defender stands in Anatol. Lost in a battle he turns up next door. In an Anatol city any die wakes it and moves it one step. May start in ' + REG.thistledown.n + '.' },
  kestrel: { n: 'The Wanderer', out: 'Guide: when the relic has already walked, the first die that moves it in a round does not go into the watch box. No quick hiding. On the map as before.' } };
FORMTEXT.hobb = FORMTEXT.pell;
var FORMC = { chief: { n: 'The Marshal, Chief of the Wraiths', out: 'Leadership 1, flies. Comes to the relic itself and wakes nobody. When you play a hero-deck card while he is beside the relic, draw another. When the relic is declared away from an Empire stronghold he may follow at once. Once a war he may change into his black form where he stands.' },
  old: { n: 'The Voice, the old sorcerer', out: 'Moves 3. In a siege he adds one more round without the loss of a cataphract. Once a round a Levy die leads his army like an Envoy die. One more action die.' } };

function isAlt(G, c) { return !!(G.form && G.form[c] === 'alt'); }
function isChief(G) { return !!(G.form && G.form.marshal === 'chief'); }
function isOldVoice(G) { return !!(G.form && G.form.voice === 'old'); }
function altHome(c, to) { return landOf(to) === ALT[c].nat || c === 'darian' && to === 'crossing'; }
function homesOf(G, c) { return c === 'brokk' && G.x.smithy ? ['ironreach', 'westdelve'] : [ALT[c].home]; }
function kpLevels(G) {   // levels that depend on the war; without the box these are the printed ones
  CHARS.below.lv = G && G.below === 'awake' ? 2 : 0; CHARS.marshal.ld = G && isChief(G) ? 1 : 2;
  ['darian', 'brokk', 'sylwen'].forEach(function (c) { var a = !!G && isAlt(G, c); CHARS[c].lv = a ? 1 : 2; CHARS[c].walk = a ? 2 : 0; });
  CHARS.tame.lv = G && G.C && G.C.tame === 'F' ? COMPANIONS.reduce(function (t, c) { return G.C[c] === 'F' ? Math.max(t, CHARS[c].lv) : t; }, 0) : 0;
}
function bLv(c) { return c === 'abbot' || c === 'abbess' ? 3 : CHARS[c].lv; }   // the two keepers count as level 3 in battle cards

// ---------------------------------------------------------------- the start
function kpSetup(G) { G.sp = { D: null, G: null, out: {}, eye: null, last: null }; G.lampOf = { lychnia: 'D', argyra: 'D', third: 'D' }; G.below = 'asleep'; G.form = {}; for (var i = 0; i < 2; i++) G.pool.push(specialTile('tame')); }
function kpForms(G) {   // once, before the first move: which form of the heroes sets out (the Court is not told)
  var k = Object.keys(G.lampOf), n = 0; k.forEach(function (x) { G.lampOf[x] = n < G.lamps.D ? 'D' : n < G.lamps.D + G.lamps.G ? 'G' : 'x'; n++; });
  G.pend = { h: 'forms', side: 'D', d: { q: (G.x.council ? COMPANIONS.slice() : ['orrin']).filter(function (c) { return G.C[c] === 'F'; }), back: G.pend } }; if (!G.pend.d.q.length) G.pend = G.pend.d.back;
}
function kpHomes(G) { return G.x.council && G.turn === 1 ? COMPANIONS.filter(function (c) { return isAlt(G, c) && ALT[c].home && G.C[c] === 'F'; }) : []; }
function kpGone(G) { var n = G.sp.home; if (!n || G.tok) return false; if (n > 1) { G.tok = { fly: 1, step: 1 }; log(G, 'G', 'The Court gets two free actions', 'dice'); return false; } G.pend = { h: 'token', side: 'G', d: {} }; return true; }   // the heroes at home buy the Court free actions
function kpTokens(G) { var o = [], t = G.tok; if (!t || G.flags.turn.tok) return o; if (t.fly && riderList(G).length) o.push({ t: 'token', k: 'fly' }); if (t.step) COURT.forEach(function (n) { if (G.pol[n].s > 0) o.push({ t: 'token', k: 'step', n: n }); }); return o; }
function kpMove(G, mv) {
  if (mv.t === 'home') { G.C[mv.c] = homesOf(G, mv.c).indexOf(mv.to) >= 0 ? mv.to : homesOf(G, mv.c)[0]; G.sp.home = (G.sp.home || 0) + 1; log(G, 'D', CHARS[mv.c].short + ' has gone home to ' + REG[G.C[mv.c]].n, 'comp'); ev(G, { k: 'char', c: mv.c, rid: G.C[mv.c] }); fixGuide(G); delete G.F.pickGuide; return; }
  G.tok[mv.k] = 0; G.flags.turn.tok = 1; log(G, 'G', 'The Court takes a free action', 'dice');
  if (mv.k === 'fly') G.pend = { h: 'nzmove', side: 'G', d: { moved: {}, arrived: {}, done: [] } }; else { if (G.mp) mpTouch(G, [mv.n]); polStep(G, mv.n, 1, 'dip'); ev(G, { k: 'pol', n: mv.n }); }
  afterAction(G);
}

// ---------------------------------------------------------------- the special dice
function kpPool(G, s) {   // the special dice this side rolls now
  return Object.keys(SPDIE).filter(function (d) {
    if (G.sp.out[d] || (d === 'thing' || d === 'vardas' ? 'G' : 'D') !== s) return false;
    return d === 'third' ? G.form.orrin === 'third' && (G.turn === 1 ? guideOf(G) === 'orrin' : !!G.sp.third) : isOnMap(G, SPWHO[d]); });
}
function kpTurn(G) {   // the dice come back: a chosen result with the leave sign is gone while the great one of that side is in play
  ['D', 'G'].forEach(function (s) { var x = G.sp[s]; if (x && x.go && isOnMap(G, s === 'D' ? 'kindled' : 'marshal')) { G.sp.out[x.die] = 1; log(G, s, 'The die of ' + SPNAME[x.die] + ' leaves the game', 'dice'); } G.sp[s] = null; });
  G.sp.third = G.retrieved > 0 && guideOf(G) === 'orrin' ? 1 : 0; G.sp.eye = G.sp.last = null; G.sp.show = null;
}
function kpRoll(G, nd, ng, gz) {
  var r = { D: [], G: [] }, q = []; ['D', 'G'].forEach(function (s) { r[s] = kpPool(G, s).map(function (d) { var f = SPDIE[d][d6(G) - 1]; return { die: d, f: f[0], go: f[1] ? 1 : 0 }; }); });
  G.sp.show = r; G.sp.gz = gz; if (r.D.length + r.G.length) ev(G, { k: 'sproll', r: JSON.parse(JSON.stringify(r)) });
  ['D', 'G'].forEach(function (s) { var c = kpCan(r[s]); if (c.length === 1) kpTake(G, s, c[0]); else if (c.length) q.push(s); });
  if (q.length > 1 && ng + r.G.length > nd + r.D.length) q.reverse();   // who rolled more dice chooses first, the Empire when equal
  G.sp.q = q; kpNext(G);
}
function kpCan(l) { var y = l.filter(function (x) { return x.f === 'Y'; }); return y.length ? y : l; }   // a Watch face must be chosen
function kpTake(G, s, x) {
  G.sp[s] = { die: x.die, f: x.f, go: x.go }; if (x.f === 'Y') { G.hb.g++; log(G, s, 'The die of ' + SPNAME[x.die] + ' shows the Watch: it goes to the watch box', 'hunt'); return; }
  G.dice[s].push(x.f); G.used[s].push(false); log(G, s, 'The die of ' + SPNAME[x.die] + ': ' + FACE_NAME[x.f], 'dice');
}
function kpNext(G) {
  var s = G.sp.q.shift(); if (s) { G.pend = { h: 'spdie', side: s, d: { r: kpCan(G.sp.show[s]) } }; return; }
  if (tableHas(G, 'lore') && G.sp.show.D.some(function (x) { return x.f === 'Y'; }) && !G.sp.lored && kpLore(G).length > 1) { G.sp.lored = 1; G.pend = { h: 'lore', side: 'G', d: {} }; return; }
  G.sp.lored = 0; if (G.gv && gvAfterRoll(G)) return; G.act = 'D'; nextActor(G, true);
}
function kpLore(G) { var o = [{ t: 'lore', i: -1 }], F = ['C', 'A', 'M', 'X', 'E', 'Y']; G.dice.G.forEach(function (f, i) { if (!isSp(G, 'G', i)) F.forEach(function (x) { if (x !== f) o.push({ t: 'lore', i: i, f: x }); }); }); if (G.sp.gz) F.forEach(function (x) { if (x !== 'Y') o.push({ t: 'lore', i: 'y', f: x }); }); return o; }
function isSp(G, s, i) { var x = G.sp[s]; return !!x && x.f !== 'Y' && !x.spent && i === G.dice[s].length - 1; }   // the special die is always the last of its row
function kpDie(G, s, mv) {   // a die is used: what must happen after the action
  var f = G.dice[s][mv.i], sp = isSp(G, s, mv.i); G.sp.last = null;
  if (s === 'D') { if (!sp && f !== 'W' && mv.a !== 'skip') G.sp.last = { i: mv.i, box: G.hb.d }; return; }
  if (mv.as === 'C') G.flags.turn.voice = 1; if (tableHas(G, 'despair') && (f === 'C' || mv.as === 'C') && mv.a !== 'skip') G.sp.eye = mv.i;
}
function kpAfter(G) {   // after an action, before the turn passes; true = a question
  var i = G.sp.eye, L = G.sp.last; G.sp.eye = G.sp.last = null;
  if (i != null) { if (isSp(G, 'G', i)) G.sp.G.spent = 1; G.dice.G.splice(i, 1); G.used.G.splice(i, 1); dieGone(G, 'G', i); G.hb.g++; G.hb.dsp = (G.hb.dsp || 0) + 1; log(G, 'G', 'The captain of despair: the die goes to the watch box', 'hunt'); }
  if (L && isOnMap(G, 'abbot') && G.lampOf.lychnia === 'D') { G.pend = { h: 'keepdie', side: 'D', d: L }; return true; }
  return kpSlip(G);
}
function kpSlip(G) { var x = (G.sp.slip || []).shift(); if (!x || !isOnMap(G, x.c)) return x ? kpSlip(G) : false; G.pend = { h: 'slip', side: 'D', d: x }; return true; }   // the Empire says where he turns up: next door to the battle
function kpAside(G) { if (guideOf(G) !== 'kestrel' || !isAlt(G, 'kestrel') || G.F.road >= 0 || G.F.prog < 1 || G.flags.turn.aside) return false; G.flags.turn.aside = 1; log(G, 'D', CHARS.kestrel.short + ' leaves no trace: the die stays out of the watch box', 'hunt'); return true; }
// ---------------------------------------------------------------- the three Lamps
function lampsOf(G, s) { var use = function (k) { return k === 'third' ? G.form.orrin === 'third' && G.C.orrin !== 'dead' : G.C[SPWHO[k]] !== 'dead'; }; return Object.keys(G.lampOf).filter(function (k) { return G.lampOf[k] === s; }).sort(function (a, b) { return use(a) - use(b); }); }   // first the one its keeper can no longer use
function lampGo(G, s, k) { G.lamps[s]--; if (s === 'D') G.lamps.G++; if (!G.sp) return; if (!k || G.lampOf[k] !== s) k = lampsOf(G, s)[0]; if (k) G.lampOf[k] = s === 'D' ? 'G' : 'x'; }

// ---------------------------------------------------------------- the questions of this box
var KPEND = { slip: 1, forms: 1, spdie: 1, keepdie: 1, lore: 1, token: 1 };
function kpPendMoves(G) {
  var d = G.pend.d;
  switch (G.pend.h) {
    case 'slip': return adj(d.from).filter(function (r) { return !shut(G, r, 'D'); }).map(function (r) { return { t: 'slip', to: r }; });
    case 'forms': return [{ t: 'form', c: d.q[0], v: 0 }, { t: 'form', c: d.q[0], v: 1 }];
    case 'spdie': return d.r.map(function (x) { return { t: 'sp', die: x.die, f: x.f }; });
    case 'keepdie': return [{ t: 'keep', v: 0 }, { t: 'keep', v: 1 }];
    case 'lore': return kpLore(G); case 'token': return [{ t: 'tok', k: 'fly' }, { t: 'tok', k: 'step' }];
  }
  return [];
}
function kpAnswer(G, mv) {
  var p = G.pend, d = p.d, s = p.side; if ({ slip: 'slip', form: 'forms', sp: 'spdie', keep: 'keepdie', lore: 'lore', tok: 'token' }[mv.t] !== p.h) return;
  switch (mv.t) {
    case 'slip': G.pend = null; if (G.C[d.c] !== mv.to) { G.C[d.c] = mv.to; log(G, 'D', CHARS[d.c].short + ' turns up at ' + REG[mv.to].n, 'comp'); ev(G, { k: 'char', c: d.c, rid: mv.to }); } afterAction(G); return;
    case 'form': var c = d.q.shift(); if (mv.v) G.form[c] = c === 'orrin' ? 'third' : 'alt'; kpLevels(G); if (!d.q.length) { G.pend = d.back || null; fixGuide(G); delete G.F.pickGuide; } return;
    case 'sp': var x = d.r.filter(function (y) { return y.die === mv.die; })[0]; if (!x) return; G.pend = null; kpTake(G, s, x); kpNext(G); return;
    case 'keep': G.pend = null; if (mv.v) { G.used.D[d.i] = false; G.hb.d = Math.min(G.hb.d, d.box); lampGo(G, 'D', 'lychnia'); log(G, 'D', CHARS.abbot.short + ' keeps the die: his Lamp goes to the Court', 'lamp'); } afterAction(G); return;
    case 'tok': G.pend = null; G.tok = {}; G.tok[mv.k] = 1; log(G, 'G', 'The Court gets a free action', 'dice'); doMove(G, { t: 'cdone' }); return;
    case 'lore': G.pend = null; if (mv.i !== -1) {
      if (mv.i === 'y') { G.hb.g--; G.sp.gz--; G.dice.G.unshift(mv.f); G.used.G.unshift(false); dieGone(G, 'G', 0, 1); } else if (mv.f === 'Y') { G.dice.G.splice(mv.i, 1); G.used.G.splice(mv.i, 1); dieGone(G, 'G', mv.i); G.hb.g++; } else G.dice.G[mv.i] = mv.f;
      log(G, 'G', CARD['xkeepers-gc26'].n + ': a die turns to ' + FACE_NAME[mv.f], 'lamp'); } kpNext(G); return;
  }
}

// ---------------------------------------------------------------- champions: who may enter, what they do
function openHold(G, r) { return REG[r].set === 'strong' && dawnHold(G, r); }   // an unconquered stronghold of the Empire
function kpEnter(G) {
  var o = [], F = G.F, m = G.C.marshal, war = atWar(G, 'pt'), up = isOnMap(G, 'marshal'), chief = isChief(G);
  if (G.C.below === 'out') o.push({ a: 'minion', c: 'below', to: AT.mine });
  if (G.C.vardas === 'out' && war && controller(G, 'wraithpass') === 'G' && !(up && !chief)) o.push({ a: 'minion', c: 'vardas', to: 'wraithpass' });
  if (F.road < 0 && !openHold(G, F.loc) && (m === 'out' || up && !chief && !G.swap)) o.push({ a: 'minion', c: 'marshal', to: up ? m : F.loc, f: 'chief' });
  if (up && chief && !G.swap && war && EMPIRE.some(function (n) { return atWar(G, n); })) o.push({ a: 'minion', c: 'marshal', to: m, f: 'black' });
  if (G.C.voice === 'out' && (F.road >= 0 || vpOf(G, 'D') >= 1)) REGIONS.forEach(function (r) { if (r.set === 'strong' && r.nat === 'pt' && controller(G, r.id) === 'G') o.push({ a: 'minion', c: 'voice', to: r.id, f: 'old' }); });
  var v = G.C.vardas, a = isOnMap(G, 'vardas') && !inAt(G, v) && !(isSettle(v) && controller(G, v) !== 'G') && armyAt(G, v, 'G');
  if (a) { if (G.R.pt[0] > 0 && units(a) < 10) o.push({ a: 'fray', k: 'r' }); if (a.pt && a.pt[0] > 0 && G.R.pt[1] > 0) o.push({ a: 'fray', k: 'e' }); }
  return o;
}
function kpMinion(G, mv) {   // true = done here; the first forms go on in doDie
  var c = mv.c, was = G.C[c]; if (c === 'marshal' && mv.f !== 'chief') { G.form.marshal = 'black'; if (isOnMap(G, 'vardas') && !G.sp.out.vardas) { G.sp.out.vardas = 1; log(G, 'G', 'The die of ' + SPNAME.vardas + ' leaves the game', 'dice'); } }
  if (c !== 'below' && c !== 'vardas' && !mv.f) return false;
  if (c === 'marshal') { if (mv.f === 'chief') G.form.marshal = 'chief'; if (was !== 'out') G.swap = 1; } if (c === 'voice') G.form.voice = 'old';
  G.C[c] = mv.to; if (c === 'voice' || mv.f === 'black') G.minionSeen = 1; kpLevels(G);
  log(G, 'G', (FORMC[mv.f] || CHARS[c]).n + (was !== 'out' ? ' takes his other form at ' : ' enters the war at ') + REG[mv.to].n, 'minion'); ev(G, { k: 'char', c: c, rid: mv.to }); tale(G, { k: 'minion', c: c, rid: mv.to });
  if (mv.f === 'black') EMPIRE.forEach(function (n) { wake(G, n, 'the Wraith-Marshal rides'); });
  if (c === 'below') { polStep(G, 'gr', 1, 'below'); polStep(G, 'df', 1, 'below'); if (controller(G, AT.mine) === 'G' && !inAt(G, AT.mine) && !armyAt(G, AT.mine, 'D')) kpEffect(G, 'G', 'xkeepers-gc17', [{ o: 'rec', at: [AT.mine], nat: 'pt', u: ['u'] }]); }
  return true;
}
function kpEffect(G, s, cid, q) { G.pend = { h: 'effect', side: s, d: { s: s, cid: cid, q: q, i: 0, cur: null, back: G.pend, got: [] } }; runEffects(G); }
function kpFace(G, s, f) { return f === 'Q' ? ['C', 'S'].filter(function (d) { return G.deck[s + d].length; }).map(function (d) { return { a: 'draw', d: s + d }; }) : f === 'B' && isOnMap(G, 'below') ? [{ a: 'thing' }] : []; }
function lullNear(G) { var r = G.C.below; return G.C.kindled === r || G.C.orrin === r || G.C.orrin === 'F' && G.F.road < 0 && G.F.loc === r; }
function kpDrops(G, face) {   // what an Any die, an Envoy die or a Lamp of the Empire may end
  var o = [], W = face === 'W', drop = function (k, x) { var m = { a: 'dropt', c: tableCard(G, k) }; if (x) m.lamp = 1; o.push(m); };
  if (tableHas(G, 'lore')) { if (W) drop('lore'); if (G.lamps.D > 0 && !G.lampUsed.D) drop('lore', 1); }
  if (tableHas(G, 'gates') && (W || face === 'C' && ['orrin', 'wretch'].indexOf(guideOf(G)) >= 0)) drop('gates');
  if (G.below === 'awake' && isOnMap(G, 'below') && (W || face === 'C' && lullNear(G))) o.push({ a: 'lull' });
  return W ? o.concat(kpGifts(G, [], false)) : o;
}
function kpGifts(G, kinds, asFace) {   // gifts that any die pays for
  var o = [], r = G.C.orrin; if (asFace) return o;
  if (G.form.orrin === 'third' && G.lampOf.third === 'D' && isOnMap(G, 'orrin') && isSettle(r) && ownerSide(r) === 'D' && controller(G, r) === 'D' && G.pol[landOf(r)].s > 0) o.push({ a: 'third', n: landOf(r) });
  for (var c in ALT) { var l = G.C[c], n = ALT[c].nat; if (!n || !isAlt(G, c) || !isOnMap(G, c) || !dawnHold(G, l) || !G.pol[n].s || kinds.indexOf('M') >= 0 && G.pol[n].a) continue;
    if (c === 'brokk' ? G.x.smithy ? l === 'ironreach' || l === 'westdelve' : l === 'hammerdeep' : landOf(l) === n && (c === 'darian' || REG[l].set === (c === 'sylwen' ? 'strong' : 'city'))) if (!o.some(function (m) { return m.n === n && m.a === 'dip'; })) o.push({ a: 'dip', n: n, h: c }); }
  return o;
}
function kpAct(G, s, mv) {
  switch (mv.a) {
    case 'third': lampGo(G, 'D', 'third'); toWar(G, mv.n, 'hero'); log(G, 'D', CHARS.orrin.short + ' lights the third Lamp: it goes to the Court', 'lamp'); ev(G, { k: 'pol', n: mv.n }); break;
    case 'lull': if (G.C.below === AT.mine) { G.below = 'asleep'; kpLevels(G); log(G, 'D', CHARS.below.n + ' sleeps again', 'hero'); } else killChar(G, 'below', 'put to sleep'); break;
    case 'thing': kpEffect(G, 'G', 'xkeepers-gc17', [{ o: 'belowwake' }]); break;
    case 'fray': var a = G.A[G.C.vardas]; if (mv.k === 'r') putIn(G, 'G', G.C.vardas, 'pt', 'r'); else { a.pt[0]--; a.pt[1]++; G.R.pt[0]++; G.R.pt[1]--; log(G, 'G', CHARS.vardas.short + ' arms a cataphract', 'recruit'); ev(G, { k: 'recruit', rid: G.C.vardas, nat: 'pt', u: 'e' }); } break;
  }
}
function kpCapture(G, rid, side) { if (side !== 'G') return; if (G.C.abbot === rid) killChar(G, 'abbot', REG[rid].n + ' is lost'); if (G.C.abbess === rid) killChar(G, 'abbess', REG[rid].n + ' is lost'); }
function kpPlay(G, s, c, face, q) { if (s === 'G' && c.deck === 'GC' && isChief(G) && G.F.road < 0 && G.C.marshal === G.F.loc && !(face === 'E' && tableHas(G, 'seer'))) q.push({ o: 'draw', d: 'GC', n: 1 }); }   // the chief beside the relic draws again
function kpFree(G, B) { return B.siege && B.as === 'G' && !B.free && isOldVoice(G) && bChars(G, B, 'G').indexOf('voice') >= 0; }
function leadersG(G, B) { return bChars(G, B, 'G').filter(function (c) { return CHARS[c].ld > 0 && !(B.r && B.r.restC[c]); }); }
function serve(G, B, c) { if (c === 'marshal') B.r.restW += CHARS[c].ld; else B.r.restC[c] = 1; B.r.less.D += CHARS[c].ld; }
function kpFalls(G, c, was, why) {
  if (c === 'tame') kpBack(G);
  if (why === 'battle' && SMALL.indexOf(c) >= 0 && isAlt(G, c) && REG[was]) {   // lost in a battle he turns up next door: beside friends, else at home, else anywhere free
    var v = function (r) { return armyAt(G, r, 'G') ? 0 : armyAt(G, r, 'D') ? 4 : isSettle(r) && controller(G, r) === 'D' ? 3 : isSettle(r) && controller(G, r) === 'G' ? 1 : 2; }, to = adj(was).slice().sort(function (a, b) { return v(b) - v(a); })[0];
    G.C[c] = to; (G.sp.slip = G.sp.slip || []).push({ c: c, from: was }); log(G, 'D', CHARS[c].short + ' slips away to ' + REG[to].n, 'comp'); }
}
// ---------------------------------------------------------------- the tame wretch and the watch tiles
function kpBack(G) { if (G.sp.back) return; G.sp.back = 1; G.table.G.push('xkeepers-gx01'); log(G, 'G', CARD['xkeepers-gx01'].n + ' lies on the table', 'table'); }
function kpTameGoes(G, why) { if (G.C.tame !== 'F') return; G.C.tame = 'dead'; log(G, 'D', CHARS.tame.n + ' is gone: ' + why, 'comp'); kpBack(G); }
function kpAway(G, t) { var n = G.drawn.length; G.drawn = G.drawn.filter(function (x) { return x !== t; }); return G.drawn.length < n; }
function kpTame(G, t) {   // a wretch tile leaves the game; the first one brings him, later ones are drawn again
  var g = 30; while (t.sp === 'tame' && g--) { kpAway(G, t); G.gone = (G.gone || 0) + 1;
    if (G.C.tame === 'out' && G.C.wretch === 'out' && companions(G).length) { G.C.tame = 'F'; fixGuide(G); log(G, 'D', CHARS.tame.n + ' joins the relic and guides', 'comp'); ev(G, { k: 'tame' }); return t; }
    t = drawTile(G); }
  return t;
}
function kpTile(G, why, hits, o, t, st) {   // the tile to go on with, or null: a question waits or it is done
  var ask = function (k, s, n) { G.pend = { h: 'tileq', side: s, d: { k: k, t: t, why: why, hits: hits, o: o, st: n, back: G.pend } }; return null; }, hunt = why === 'hunt' || why === 'road';
  if (st < 1 && t.sp === 'tame') { t = kpTame(G, t); if (hunt && tableHas(G, 'noreturn')) return ask('noreturn', 'G', 1); }
  if (st < 2 && tableHas(G, 'back') && guideOf(G) === 'wretch') return ask('back', 'G', 2);
  if (st < 3 && t.v === 'eye' && !t.sp && G.lampOf.argyra === 'D' && isOnMap(G, 'abbess') && (hunt || o.kp === 'below')) return ask('mother', 'D', 3);
  if (o.kp && t.v === 'eye') { var g = guideOf(G); log(G, 'G', 'Watch tile: ' + tileName(t) + (o.kp === 'below' && g !== 'wretch' ? '' : ', no effect'), 'tile'); ev(G, { k: 'tile', t: t, dmg: 0, why: why }); if (o.kp === 'below' && g !== 'wretch') { killChar(G, 'below', 'the fight under the mountain'); if (g) killChar(G, g, 'the fight under the mountain'); } return null; }
  return t;
}
var KPQ = { noreturn: 1, back: 1, mother: 1, gates: 1, chief: 1 };
function kpTileq(G, d, y) {
  switch (d.k) {
    case 'noreturn': return G.hand.G.filter(function (c) { return isCharCard(c) && (!G.mp || mpOwns(G, G.mp.lead.G, c)); }).map(function (c) { return { t: 'tq', v: c, w: 'Discard ' + CARD[c].n + ': +2' }; }).concat([{ t: 'tq', v: 'tab', w: 'Discard ' + CARD['xkeepers-gc25'].n + ': +2' }, { t: 'tq', v: 0, w: 'Nothing' }]);
    case 'back': return y('Back into the cup, draw again', 'Keep this tile: ' + tileName(d.t)); case 'mother': return y('Use her Lamp: the tile leaves the game', 'Let the Watch see');
    case 'gates': return y('Shut the gates: 1 tile', 'Keep the card'); case 'chief': return y('He follows them to ' + REG[G.F.loc].n, 'He stays');
  }
}
function kpTileA(G, d, mv) {   // G.pend is already the one below
  switch (d.k) {
    case 'noreturn': if (mv.v) { if (mv.v === 'tab') tableDrop(G, 'noreturn'); else { G.hand.G.splice(G.hand.G.indexOf(mv.v), 1); G.disc.push(mv.v); log(G, 'G', 'A card is discarded', 'discard'); } taintUp(G, 2); if (G.win) return; } break;
    case 'back': if (mv.v) { if (kpAway(G, d.t)) G.pool.push(d.t); tableDrop(G, 'back'); log(G, 'G', 'The tile goes back into the cup', 'tile'); goTile(G, d.why, d.hits, d.o); return; } break;
    case 'mother': if (mv.v) { kpAway(G, d.t); G.gone = (G.gone || 0) + 1; lampGo(G, 'D', 'argyra'); log(G, 'D', CHARS.abbess.short + ' puts out the eye: her Lamp goes to the Court', 'lamp'); goTile(G, d.why, d.hits, d.o); return; } break;
    case 'gates': if (mv.v) { tableDrop(G, 'gates'); askTile(G, 'strong', 0, { kp: 'gates' }); } return;
    case 'chief': if (mv.v) moveChar(G, 'marshal', G.F.loc); return;
  }
  goTile(G, d.why, d.hits, d.o, d.t, d.st);
}
function kpPath(G, from, to, steps, said) {   // the relic was declared (said) or found: who sees it on the way
  var meets = function (bad) { return bad(from) || bad(to) || dist(from, steps, function (r) { return !bad(r); })[to] == null; }, hold = dawnHold(G, to);
  if (said && hold) { if (G.C.tame === 'F') { kpTameGoes(G, 'he fears the city'); fixGuide(G); } if (REG[to].set === 'strong') tableDrop(G, 'despair'); }
  if (said && isChief(G) && isOnMap(G, 'marshal') && G.C.marshal !== to && !openHold(G, to)) G.pend = { h: 'tileq', side: 'G', d: { k: 'chief', back: G.pend } };
  if (tableHas(G, 'gates') && meets(function (r) { return REG[r].set === 'strong' && ownerSide(r) === 'G' && controller(G, r) === 'G'; })) G.pend = { h: 'tileq', side: 'G', d: { k: 'gates', back: G.pend } };
  if (isOnMap(G, 'below') && meets(function (r) { return r === G.C.below; })) { log(G, 'G', CHARS.below.n + ' hears them', 'hunt'); askTile(G, 'strong', 0, { kp: 'below' }); }
}

// ---------------------------------------------------------------- the fourteen cards
Object.assign(CB, {
  withdraw: { x: 1, t: 'Ordered Withdrawal', i: 6, text: 'Field battle or sortie, with a strategos or companion: 1 hit less, then you must stop or fall back.' },
  masters: { x: 1, t: 'Fear of the Whip', i: 3, text: 'With a champion: nobody of yours leads, +2 to your roll. Each 6 the Empire throws is 1 more hit on you.' },
  servant: { x: 1, t: 'Servant of the Dark', i: 3, text: 'A champion does not lead: 1 Empire die less for each point, at least 1 stays.' },
  bane2: { x: 1, t: 'The Thing Below', i: 2, text: cardWords('Defender within 2 regions of {mine}, or the Thing in the battle: first strike, 3 dice, 4+ hits.') } });
Object.assign(OPS, {
  tametiles: { run: function (G) { G.pool.push(specialTile('tame'), specialTile('tame')); log(G, 'D', 'Two wretch tiles go into the cup', 'hunt'); } },
  belowwake: { run: function (G, s, op, d) { if (!isOnMap(G, 'below')) return; if (G.below !== 'awake') { G.below = 'awake'; kpLevels(G); log(G, 'G', CHARS.below.n + ' is awake', 'minion'); ev(G, { k: 'char', c: 'below', rid: G.C.below }); } else d.q.splice(d.i, 0, { o: 'armygo', c: 'below', may: 1 }); } },
  armygo: { may: function () { return true; }, opts: function (G, s, op) {   // the army of a champion or of a place marches one step or attacks; a champion may also walk alone
    var r = op.c ? G.C[op.c] : at1(op.at), o = []; if (!armyAt(G, r, s)) return op.c ? charTargets(G, op.c).map(function (t) { return { t: 'cm', c: op.c, cs: [op.c], to: t }; }) : [];
    moveArmyTargets(G, s, r).forEach(function (t) { splits(G, s, r, partFor(G, G.A[r], t)).forEach(function (q) { var cs = q.cs.slice(); if (op.c && cs.indexOf(op.c) < 0) cs.push(op.c); o.push({ t: 'mv', from: r, to: t, u: q.u, cs: cs }); }); });
    attackTargets(G, s, r).forEach(function (t) { o.push({ t: 'eatk', from: r, to: t }); });
    if (op.c) charTargets(G, op.c).forEach(function (t) { o.push({ t: 'cm', c: op.c, cs: [op.c], to: t }); }); return o; },
    take: function (G, s, op, d, m) { nextOp(d); if (m.t === 'cm') moveChar(G, m.c, m.to); else if (m.t === 'eatk') startBattle(G, s, m.from, m.to, m.u || null, { cs: m.u ? m.cs || [] : null, back: G.pend }); else moveArmy(G, s, m.from, m.to, m.u, m.cs); } },
  blackwood: { run: function (G, s, op, d) { var r = AT.guldur, n = Math.min(5, ridersAt(G, r) + (G.C.marshal === r ? CHARS.marshal.ld : 0)); if (controller(G, r) === 'G' && (!armyAt(G, r, 'D') || inAt(G, r))) while (n-- > 0 && putIn(G, s, r, 'pt', 'r')); d.q.splice(d.i, 0, { o: 'armygo', at: r }); } },
  raid: { ask: 1, opts: function (G, s, op) { var z = {}; REGIONS.forEach(function (r) { if (op.nat === 'hl' ? r.nat === 'hl' : r.set === 'strong' && r.nat === 'pt') [r.id].concat(r.adj).forEach(function (x) { z[x] = 1; }); }); return armyKeys(G, other(s)).filter(function (k) { return z[keyRid(k)]; }).map(function (k) { return { t: 'ehit', r: k }; }); },
    take: function (G, s, op, d, m) { nextOp(d); var r = keyRid(m.r), inside = m.r !== r && REG[r].nat === 'pt'; hitArmy(G, m.r, hitsOf(dRoll(G, 3), 5), s);
      if (op.nat === 'hl') d.q.splice(d.i, 0, { o: 'rec', at: adj(r).filter(function (x) { return landOf(x) === 'hl'; }), nat: 'hl', u: ['u', 'l'] }); else d.q.splice(d.i, 0, { o: 'rec', at: inside ? [r] : adj(r).slice(), nat: 'pt', u: ['r', 'r'] }); } },
  lampback: { run: function (G, s, op, d) { var h = hitsOf(dRoll(G, 3), 5); log(G, 'D', 'Dice ' + G.lastRoll.join(' ') + ': ' + h + ' Lamp' + (h === 1 ? '' : 's') + ' may come back', 'lamp'); while (h--) d.q.splice(d.i, 0, { o: 'lampget' }); } },
  lampget: { opts: function (G) { var x = lampsOf(G, 'x'); return (x.length ? x : lampsOf(G, 'G')).map(function (k) { return { t: 'eopt', v: k, w: 'The Lamp of ' + (k === 'third' ? CHARS.orrin.short : SPNAME[k]) }; }); }, take: function (G, s, op, d, m) { nextOp(d); if (G.lampOf[m.v] === 'G') G.lamps.G--; G.lampOf[m.v] = 'D'; G.lamps.D++; log(G, 'D', 'The Lamp of ' + SPNAME[m.v] + ' burns for the Empire again', 'lamp'); } },
  wind: { may: function () { return false; }, ask: 1, opts: function (G) { var t = G.table.G; return t.length ? t.map(function (c) { return { t: 'eopt', v: c, w: 'Discard ' + CARD[c].n }; }) : G.hand.G.map(function (c) { return { t: 'eopt', v: c, hand: 1, w: CARD[c].n }; }).concat(G.hand.G.length ? [{ t: 'eopt', v: '', w: 'Leave them all' }] : []); },
    take: function (G, s, op, d, m) { nextOp(d); if (!m.v) return; if (!m.hand) { tableDrop(G, CARD[m.v].tab); return; } G.hand.G.splice(G.hand.G.indexOf(m.v), 1); G.disc.push(m.v); log(G, 'D', CARD[m.v].n + ' is blown out of the Court\'s hand', 'discard'); } } });
(function () {
  var one = function (r) { return { o: 'rec', at: [r], nat: 'au', u: ['r'] }; };
  XK('keepers', null, 25, 'DC', 'C', 'He Knows a Way', 'blade', 'dc05', '', [{ o: 'tametiles' }], 'Put two more wretch tiles into the cup.');
  XK('keepers', null, 26, 'DC', 'C', 'Safe in the Dark', 'shine', 'dc06', '', [{ o: 'heal', n: 1 }, { o: 'droptab', k: 'back' }, { o: 'droptab', k: 'noreturn' }], 'Corruption -1. The Court\'s cards It Comes Back and No Way Back leave the table without effect.');
  XK('keepers', null, 27, 'DC', 'C', 'West Wind', 'withdraw', 'dc10', '', [{ o: 'wind' }], 'Discard one card of the Court from the table. If none lies there, look at the Court\'s hand and discard one card of it.');
  XK('keepers', null, 28, 'DC', 'C', 'Three Lamps Again', 'withdraw', 'dc03', '', [{ o: 'lampback' }], '3 dice: for each 5+ a Lamp comes back to you. First those that are used up, then those of the Court.');
  XK('keepers', null, 25, 'DS', 'M', 'Every Man Counts', 'wall', 'ds12', '', [one('brinemouth'), one('mossdale'), one('lampfield'), { o: 'draw', d: 'DS', n: 1 }], 'Raise 1 skutatos of the {au} in each of {brinemouth}, {mossdale} and {lampfield}. Then draw a strategy card.');
  XK('keepers', null, 26, 'DS', 'A', 'Rangers of the North Road', 'ground', 'ds18', '', [{ o: 'raid', nat: 'hl' }], 'A Court army in or next to {hl}: 3 dice, 5+ hits. Then raise 1 {hl} unit and 1 strategos in one free region of {hl} next to it.');
  XK('keepers', null, 25, 'GC', 'C', 'No Way Back', 'masters', 'gc02', 'tame', [], 'Only if the tame wretch guides. Stays on the table. When the Watch draws a wretch tile you may discard a hero-deck card from your hand, or this card: +2 corruption, and nothing lowers it.', 'noreturn');
  XK('keepers', null, 26, 'GC', 'C', 'The Lore of the Lamps', 'masters', 'gc15', '', [], 'Stays on the table. When a special die of the Empire shows the Watch you may turn one of your rolled dice to any face. The Empire ends it with an Any die, or with any die and a Lamp.', 'lore');
  XK('keepers', null, 27, 'GC', 'C', 'The Gates Are Shut', 'words', 'gc12', '', [], 'Stays on the table. When the Relic is declared or found into, out of, through or at a stronghold of the Court, discard it: 1 more tile. The Empire ends it with an Any die, or an Envoy die while {orrin} or the wretch guides.', 'gates');
  XK('keepers', null, 28, 'GC', 'C', 'Captain of Despair', 'servant', 'gc20', 'captain', [], 'Only if the {marshal} is in play and the wretch does not guide. Stays on the table. From now on each Envoy die you use goes to the watch box after its action. Ends when the Relic is declared in an Empire stronghold or the wretch guides.', 'despair');
  XK('keepers', null, 25, 'GS', 'A', 'Shadow of the Black Wood', 'beasts', 'gs20', 'black:' + AT.guldur, [{ o: 'blackwood' }], 'Only with a Lamp Wraith in {guldur}. Raise 1 Throne skutatos there for each point of Wraith leadership, 5 at most. Then this army may move or attack.');
  XK('keepers', null, 26, 'GS', 'A', 'Madness and Horror', 'bats', 'gs21', 'war:pt', [{ o: 'raid', nat: 'pt' }], 'Only if the Throne is at war. An Empire army in or next to a region with a Throne stronghold: 3 dice, 5+ hits. Then raise 2 Throne skutatoi in one free region next to it, or behind which it is besieged.');
  XK('keepers', 'gc17', 17, 'GC', 'C', 'It Is Awake', 'bane2', 'gc17', 'minion:below', [{ o: 'belowwake' }], 'Only if the Thing Below is in play. It wakes: level 2, it walks. If it is awake, move or attack with its army, or move it alone.');
  XK('keepers', null, 1, 'GX', 'C', 'It Comes Back', 'words', 'gc11', '', [], 'Comes to the table when the tame wretch is lost. While the wretch guides: after a watch tile is drawn, discard this card. The tile goes back into the cup and another one counts.', 'back');
})();

// ---------------------------------------------------------------- the computer player
function kpWorth(G, s, o) {   // what a card's action is worth, in the units of cardWorth
  switch (o.o) {
    case 'tametiles': return G.C.tame === 'out' && G.C.wretch === 'out' ? 0.7 : 0.2; case 'droptab': return tableHas(G, o.k) ? 0.8 : 0; case 'wind': return G.table.G.length ? 1.1 : G.hand.G.length ? 0.9 : -1; case 'lampback': return (3 - G.lamps.D) * 0.4;
    case 'raid': return OPS.raid.opts(G, s, o).length ? 1 * WAR.W.unit[other(s)] + 0.4 : -1; case 'blackwood': return 0.7; case 'belowwake': return G.below === 'awake' ? 0.8 : 0.6;
  } return 0;
}
function kpScore(G, s, m) {   // one die action of this box; null = the usual scoring
  switch (m.a) {
    case 'minion': return m.f === 'black' ? 0.9 : m.f === 'chief' && isOnMap(G, 'marshal') ? -1 : m.c === 'below' ? WAR.W.die + 0.3 : m.f === 'chief' ? minionOK(G, 'marshal') ? 1.6 : WAR.W.die - 0.1 : m.f === 'old' && minionOK(G, 'voice') ? 1.9 : null;
    case 'third': return WAR.call(G, m.n) * (G.pol[m.n].s + (G.pol[m.n].a ? 0 : 1)) * 0.8 - 0.5; case 'lull': return G.C.below === AT.mine ? 0.3 : 1.6; case 'fray': return m.k === 'r' ? 0.3 : 0.35;
    case 'thing': if (G.below !== 'awake') return 0.7; var b = 0.2; OPS.armygo.opts(G, s, { c: 'below' }).forEach(function (o) { b = Math.max(b, o.t === 'eatk' ? WAR.attack(G, s, o.from, o.to) : o.t === 'mv' ? WAR.march(G, s, o.from, o.to, o.u) : 0); }); return b;
    case 'dropt': return m.lamp ? 0.2 : { lore: 0.3, gates: 0.7 }[CARD[m.c].tab] || null;
  } return null;
}
function kpPick(G, s, ms, best) {   // the answers to the questions of this box; null = not one of them
  var p = G.pend, d = p.d, F = G.F;
  switch (p.h) {
    case 'slip': return ms.filter(function (m) { return m.to === G.C[d.c]; })[0] || ms[0];
    case 'forms': var c = d.q[0]; return ms[aiRand(G) < (c === 'orrin' ? 0.6 : c === 'kestrel' ? 0.5 : 0.35) ? 1 : 0];
    case 'spdie': var rk = s === 'D' ? { E: 5, Q: 4, C: 3, M: 3.5, A: 2.5 } : { M: 4, A: 3.8, Q: 3, C: 2.5, B: G.below === 'awake' ? 4.2 : 3.6 }; return best(function (m) { var x = d.r.filter(function (y) { return y.die === m.die; })[0]; return (rk[m.f] || 0) - (x.go && isOnMap(G, s === 'D' ? 'kindled' : 'marshal') ? 1.5 : 0); });
    case 'keepdie': var f = G.dice.D[d.i]; return ms[left(G, 'D') <= 1 && G.turn >= 3 && (f === 'C' && F.taint < 9 || f === 'M' || f === 'X') || F.road >= 0 && f === 'C' && F.taint < 9 ? 1 : 0];
    case 'token': return ms[1];
    case 'lore': var y = ms.filter(function (m) { return m.i === 'y'; }); return F.road >= 0 && ms.filter(function (m) { return m.f === 'Y' && G.dice.G[m.i] === 'E'; })[0] || y.filter(function (m) { return m.f === (G.C.marshal === 'out' ? 'M' : 'A'); })[0] || ms.filter(function (m) { return m.f === 'A' && G.dice.G[m.i] === 'C'; })[0] || ms[0];
    case 'tileq': switch (d.k) {
      case 'noreturn': return ms.filter(function (m) { return m.v && m.v !== 'tab'; }).sort(function (a, b) { return cardWorth(G, 'G', a.v) - cardWorth(G, 'G', b.v); })[0] || ms[0];
      case 'back': var v = tileDamage(G, { v: d.t.v === 'die' ? 3 : d.t.v }, d.why, d.hits); return ms[v < 2 ? 0 : 1]; case 'mother': return ms[(d.why === 'road' ? G.hb.g + G.hb.d : d.hits) >= 2 || d.o.kp || F.taint >= 8 ? 0 : 1]; case 'gates': case 'chief': return ms[0]; } return null;
    case 'effect': if (d.cur.o === 'wind') return best(function (m) { return m.v ? cardWorth(G, 'G', m.v) : 0; }); if (d.cur.o === 'lampget') return ms[0];
      if (d.cur.o === 'armygo') return best(function (m) { return m.t === 'eskip' ? 0 : m.t === 'eatk' ? WAR.attack(G, s, m.from, m.to) : m.t === 'mv' ? WAR.march(G, s, m.from, m.to, m.u) : 0.02 - DIST[m.to].citadel * 0.001; });
  } return null;
}
function kpBad(G) { var o = [], n = { D: 0, G: 0, x: 0 }; for (var k in G.lampOf) n[G.lampOf[k]]++; if (n.D !== G.lamps.D || n.G !== G.lamps.G) o.push('lamps ' + JSON.stringify(G.lampOf)); if (G.C.tame === 'F' && (G.C.wretch === 'F' || !G.pend && G.F.guide !== 'tame')) o.push('tame wretch'); return o; }   // for checkInvariants
