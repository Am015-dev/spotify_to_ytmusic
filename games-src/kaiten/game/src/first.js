// Kaiten Kitchen first game (pure rules side, no DOM): the chosen dishes per stage, the one line of help and its true reason, the verdict.
// Stages 1-3 are rounds 1-3 of ONE engine game against one Easy rival; stage 4 is the normal full game. Wording lives here, next to the numbers it quotes.
(function (g) {
'use strict';
const KK = g.KK && g.KK.newGame ? g.KK : (typeof require === 'function' ? require('./engine.js') : g.KK);
// two hands per round; they swap after every turn, so both diners see both. A stage only holds dishes it (or an earlier stage) explains.
const DEALS = [
  [['tempura', 'tempura', 'tempura', 'squid', 'salmon', 'egg'], ['tempura', 'tempura', 'tempura', 'squid', 'salmon', 'salmon']],
  [['sashimi', 'sashimi', 'sashimi', 'dumpling', 'dumpling', 'tempura', 'squid'], ['sashimi', 'sashimi', 'dumpling', 'dumpling', 'dumpling', 'tempura', 'salmon']],
  [['roll3', 'roll1', 'wasabi', 'squid', 'salmon', 'sashimi', 'sashimi', 'tempura'], ['roll2', 'roll2', 'wasabi', 'squid', 'egg', 'sashimi', 'dumpling', 'tempura']]
];
// at most two rule texts per stage, each told once, when its dish is in the hand
const RULES = {
  1: [{ k: 'take', of: ['squid', 'salmon'], text: 'Take any dish. Most points wins, and nigiri score at once.' }, { k: 'pair', of: ['tempura'], text: 'Two Crispy Prawns score 5. A single one scores nothing.' }],
  2: [{ k: 'fish', of: ['sashimi'], text: 'Three Fish Slices score 10. One or two score nothing.' }, { k: 'bun', of: ['dumpling'], text: 'Steam Buns grow: 1, 3, 6, 10, then 15 points.' }],
  3: [{ k: 'roll', of: ['roll3', 'roll2', 'roll1'], text: 'Most rolls on a tray scores 6. Second most scores 3.' }, { k: 'paste', of: ['wasabi'], text: 'Fire Paste triples the next nigiri you take after it.' }],
  4: [{ k: 'custard', of: ['pudding'], text: 'Custard counts after round three: most cups +6, fewest \u22126.' }, { k: 'sticks', of: ['chop'], text: 'Twin Sticks: on a later turn you take two dishes.' }]
};
const NEXT = { 1: 'Fish Slices and Steam Buns. The more you collect, the more they pay.', 2: 'the roll race and Fire Paste. Now you also watch your rival\u2019s tray.', 3: 'the full game: three rounds, two rivals, Custard Cups and Twin Sticks.' };
const WORD = { maki: 'the roll race', tempura: 'prawn pairs', sashimi: 'Fish Slices', dumpling: 'Steam Buns', nigiri: 'nigiri', wasabi: 'Fire Paste' };
const NIG = KK._.NIGIRI, ICONS = KK._.ICONS, V = KK.dumplingPts;
const name = k => KK._.T[k].name, rollName = k => ICONS[k] + (ICONS[k] === 1 ? ' Roll' : ' Rolls');
const shown = k => ICONS[k] ? rollName(k) : name(k);
const some = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const deals = seed => DEALS.map(d => seed & 1 ? [d[1], d[0]] : d);

function due(G, stage, told) {
  const hand = G.players[0].hand.map(KK.cardKey), trays = G.players.flatMap(p => p.table.map(e => KK.cardKey(e.id)));
  for (const r of RULES[stage] || []) { if (told[r.k]) continue; const type = r.of.find(k => hand.includes(k)); if (type || r.of.some(k => trays.includes(k))) return { k: r.k, text: r.text, type }; }
  return null;
}
// points this round if seat 0 also served these dishes
function gain(G, ids) {
  const tab = G.players.map(p => ({ table: p.table.map(e => ({ id: e.id, w: e.w })) })), base = KK.roundScores({ players: tab })[0].total;
  for (const id of KK.placeOrder(ids)) KK._.place(tab[0], id);
  return KK.roundScores({ players: tab })[0].total - base;
}
const total = (G, s) => G.rs.reduce((a, r) => a + r[s].total, 0) + (G.phase === 'pick' ? KK.roundScores(G)[s].total : 0);
// every reason that is true now, the weightiest first; all numbers come from the table
function reasons(G) {
  const L = [], add = (k, text, type) => L.push({ k, text, type: type || null }), me = G.players[0], c = KK.tableCounts(me.table), left = me.hand.length, two = G.np === 2;
  const n = {}; me.hand.forEach(id => { const k = KK.cardKey(id); n[k] = (n[k] || 0) + 1; });
  const nig = ['squid', 'salmon', 'egg'].find(k => n[k]), roll = ['roll3', 'roll2', 'roll1'].find(k => n[k]), sticks = c.chop > 0;
  if (left === 1) { add('last', 'Last dish: take it, then the trays are counted.'); return L; }
  const nx = G.players[1], r = KK.tableCounts(nx.table), R = nx.name;   // the next diner gets the hand I leave
  if (c.wasabiUnused && nig) add('hit', name(nig) + ' on your Fire Paste scores ' + 3 * NIG[nig] + ', not ' + NIG[nig] + '.', nig);
  if (c.sashimi % 3 === 2 && n.sashimi) add('set', 'One more Fish Slice finishes your set: 10 points.', 'sashimi');
  if (c.tempura % 2 && n.tempura) add('pair', 'One more Crispy Prawn finishes your pair: 5 points.', 'tempura');
  if (r.sashimi % 3 === 2 && n.sashimi) add('deny', R + ' needs one Fish Slice for 10. Take it, or risk it.', 'sashimi');
  if (r.wasabiUnused && nig && NIG[nig] > 1) add('deny2', R + ' has Fire Paste. ' + name(nig) + ' would score ' + 3 * NIG[nig] + ' there.', nig);
  if (roll) {
    const o = Math.max(...G.players.slice(1).map(p => KK.tableCounts(p.table).icons)), lead = G.players.slice(1).find(p => KK.tableCounts(p.table).icons === o).name, x = ICONS[roll];
    if (c.icons <= o && c.icons + x > o && o) add('race', (c.icons === o ? 'You and ' + lead + ' are level on rolls. ' : lead + ' leads the rolls ' + o + ' to ' + c.icons + '. ') + rollName(roll) + (x === 1 ? ' puts' : ' put') + ' you first.', roll);
    else if (c.icons > o && c.icons - o <= 2) add('race', 'You lead the rolls by only ' + (c.icons - o) + '. More rolls keep you first.', roll);
    else if (!o && !c.icons) add('race', 'Nobody has rolls yet. ' + rollName(roll) + (x === 1 ? ' puts' : ' put') + ' you first.', roll);
  }
  if (r.tempura % 2 && n.tempura) add('deny3', R + ' needs one Crispy Prawn for 5. Take it, or risk it.', 'tempura');
  // two diners swap hands, and after turn 1 I have seen both: the rival takes one dish, the rest comes back
  if (two && G.turn > 1 && !r.chop) {
    const o = {}; nx.hand.forEach(id => { const k = KK.cardKey(id); o[k] = (o[k] || 0) + 1; });
    if (c.tempura % 2 === 0 && n.tempura && o.tempura >= 2) add('plan', 'Start a prawn pair now: the next hand has another one.', 'tempura');
    if (c.sashimi % 3 === 1 && n.sashimi && o.sashimi >= 2) add('plan', 'Take a second Fish Slice: the next hand has the third.', 'sashimi');
    if (!c.wasabiUnused && n.wasabi && ['squid', 'salmon', 'egg'].reduce((a, k) => a + (o[k] || 0), 0) >= 2) add('plan', 'Take Fire Paste now: the next hand has a nigiri for it.', 'wasabi');
  }
  if (c.dumpling && c.dumpling < 4 && n.dumpling) add('bun', 'Another Steam Bun adds ' + (V(c.dumpling + 1) - V(c.dumpling)) + ' points. The one after adds ' + (V(c.dumpling + 2) - V(c.dumpling + 1)) + '.', 'dumpling');
  if (n.sashimi && !sticks && 3 - c.sashimi % 3 > left) add('late', 'Too late for fish: you need ' + (3 - c.sashimi % 3) + ', with ' + some(left, 'turn') + ' left.');
  if (n.pudding) { const cup = G.players.map(p => p.pud.length + KK.tableCounts(p.table).pudding), o = Math.max(...cup.slice(1)); if (cup[0] <= o) add('cup', 'Custard: you have ' + cup[0] + ', the most is ' + o + '. The most scores 6.'); }
  let best = null; me.hand.forEach(id => { const v = gain(G, [id]); if (v > 0 && (!best || v > best.v)) best = { v, k: KK.cardKey(id) }; });
  if (best) add('now', shown(best.k) + ': ' + some(best.v, 'point') + ' at once. Nothing here scores more.', best.k);
  add('leave', 'What you leave in this hand, ' + R + ' can take next.');
  const a = total(G, 0), b = Math.max(...G.players.slice(1).map((p, i) => total(G, i + 1)));
  add('sum', (a === b ? 'Level at ' + a : (a > b ? 'You lead ' : 'You trail ') + a + ' to ' + b) + ', with ' + some(left, 'turn') + ' left.');
  return L;
}
// not last turn's kind again, and no sentence twice while another one is left
function reason(G, last, said) {
  const L = reasons(G), fresh = L.filter(x => !said.includes(x.text));
  return fresh.find(x => x.k !== last) || fresh[0] || L.find(x => x.k !== last) || L[0];
}
// after a weak pick: what the best dish of that hand would have made. A dish that starts a set is a plan, not a weak pick.
function comment(G, ids) {
  if (ids.length !== 1 || !/^(egg|salmon|squid|dumpling|roll\d)$/.test(KK.cardKey(ids[0]))) return '';
  const mine = gain(G, ids); let b = null; G.players[0].hand.forEach(id => { const v = gain(G, [id]); if (!b || v > b.v) b = { v, k: KK.cardKey(id) }; });
  return b.v - mine >= 3 ? shown(b.k) + ' would have made +' + b.v + '.' : '';
}
function verdict(G) {
  const sum = s => { const o = {}; for (const k in WORD) o[k] = G.rs.reduce((a, r) => a + r[s][k], 0); return o; }, x = sum(0), y = sum(1), a = G.rs.reduce((t, r) => t + r[0].total, 0), b = G.rs.reduce((t, r) => t + r[1].total, 0), R = G.players[1].name, over = G.phase === 'over';
  if (a === b) return over ? 'A shared win at ' + a + ' points.' : 'It is level at ' + a + ' points.';
  const up = a > b, k = Object.keys(WORD).sort((i, j) => ((x[j] - y[j]) - (x[i] - y[i])) * (up ? 1 : -1))[0];
  return (up ? 'You ' : R + ' ') + (over ? 'win' : 'lead') + (up ? ' ' : 's ') + Math.max(a, b) + ' to ' + Math.min(a, b) + '. The biggest reason: ' + WORD[k] + ' (+' + Math.abs(x[k] - y[k]) + ').';
}
// stages 1-3: the Easy chef who also takes any dish on some turns, so a newcomer who follows the points usually wins
const SLIP = .45;
function rival(G, seat) { const mv = KK.moves(G, seat); return Math.random() < SLIP ? mv[Math.floor(Math.random() * mv.length)] : KK.AI.choose(G, seat, 'easy'); }
// "I know this": the Easy chef plays the rest of this stage for both diners
function playOut(G, stage) { let guard = 0; while (G.phase === 'pick' && G.round <= stage && guard++ < 200) for (const s of KK.pending(G).slice()) { if (G.phase !== 'pick' || G.round > stage) break; KK.apply(G, s, KK.AI.choose(G, s, 'easy')); } return G; }
KK.FIRST = { DEALS, RULES, NEXT, deals, due, gain, reasons, reason, comment, verdict, rival, playOut };
if (typeof module === 'object' && module.exports) module.exports = KK.FIRST;
})(typeof globalThis !== 'undefined' ? globalThis : this);
