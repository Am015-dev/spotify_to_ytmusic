// Independent check of the three added boxes: node extras-check-test.js
// The tables below were read again from the publisher's printable strips (14) and from the flight cards in the public rule book of the third box (20), not copied from boxes.js.
const T = require('./tlib.js'), { FA, D } = T; require('./src/ai.js'); let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + n + (x === undefined ? '' : ': ' + JSON.stringify(x))); } }, J = JSON.stringify;
const f = id => FA.scen(id), box = id => FA.BOXES.find(b => b.id === id).scenarios;
// from the start of the approach to the airport: planes, traffic dice, allowed tilts (l = left 2 and 1, r = right 1 and 2, 0 = level, letters as on the tab)
const S = { x1bg: '1.3 1:-10 1.1 1:01 2 2', x1br: '1.3 1:0 2 1:0 1 2', x1dy: '0.3 1 1:01 2.1 1:l 2', x1dr: '1.4 1 1.1:01 1.1:r 1:l 1', x1nr: '0.3 0:l 0 1 1:01 1 0 0', x1nb: '0.2 1 0:-10 0 0:r 0 0:-10 0', x1zy: '0.3:l 0:0r 0:l 0:r 1:l 1:r 1', x1zb: '0.3:l 0:r 0:l 1:r 1:l 1:r 1',
  x1my: '0.3 1 0 0.1 2.1 2.1 1 2', x1mr: '1.2 0 0 0.1:l 1 1.1:r 2 1', x1ay: '0.3 1 1 2:-101 1 2.2:-101 1 1', x1ab: '1.2 0:0 0.1 1.2:l 2 1.1:r 3 2', x1gy: '0.1 0:0r 0.1 1:l0 2.1 1 1', x1gb: '0:0r 0 0.1:r 0 1.1:l 1 0' };
const TAB = { l: [-2, -1], r: [1, 2], 0: [0], '01': [0, 1], '-10': [-1, 0], '0r': [0, 1, 2], l0: [-2, -1, 0], '-101': [-1, 0, 1] };
for (const id in S) ok('printed strip of ' + id, J(D.tracks[f(id).trk].sp.map(x => x.slice(0, 3))) === J(S[id].split(' ').map(x => { const [a, t] = x.split(':'), [p, d] = a.split('.'); return [+p, +(d || 0), t ? TAB[t] : null]; })), D.tracks[f(id).trk].sp);
// colour, modules, ability cards, start, altitude track
const C = { x1bg: 'green leak 0', x1br: 'red kero 1', x1dy: 'yellow wind 0', x1dr: 'red wind 2 5000', x1nr: 'red head+ice 1', x1nb: 'black head+ice+intern+kero 0', x1zy: 'yellow glide+ice 2', x1zb: 'black glide+ice 1', x1my: 'yellow intern+wind 0', x1mr: 'red intern+kero+wind 0', x1ay: 'yellow leak 2', x1ab: 'black leak+real 1', x1gy: 'yellow ice 2', x1gb: 'black ice+kero 1',
  x3fg: 'green kero 1 B', x3cg: 'green alarm 1', x3jg: 'green - 1 A', x3dy: 'yellow - 2', x3zy: 'yellow glide+ice 2', x3wy: 'yellow alarm+belly+kero 1', x3oy: 'yellow intern 0 5000 B', x3or: 'red intern+kero 0 5000 D', x3ay: 'yellow leak 2 A', x3cr: 'red alarm 2 C', x3sy: 'yellow intern 1 5000', x3wr: 'red alarm+belly+kero+wind 1', x3ar: 'red leak+real 1 C', x3sb: 'black kero+real 1 5000', x3nr: 'red head+ice 1', x3zb: 'black glide+ice 1', x3jr: 'red wind 1 C', x3db: 'black alarm 2', x3fb: 'black alarm+intern+wind 0 D', x3nb: 'black head+ice+intern+kero 0' };
for (const id in C) { const s = f(id), t = [s.col, s.mods.slice().sort().join('+') || '-', s.ab, s.start || '', s.alt.length === 1 ? s.alt : ''].filter(x => x !== '').join(' '); ok('flight card of ' + id, t === C[id], t); }
ok('nothing more and nothing less: 14 and 20 flights', box('x1').length === 14 && box('x3').length === 20 && [...box('x1'), ...box('x3')].every(s => C[s.id]));
ok('every id only once, the base box has 21', new Set([].concat(D.scenarios, ...FA.BOXES.map(b => b.scenarios)).map(s => s.id)).size === 21 + 14 + 4 + 20);
ok('base flights use nothing of the boxes', D.scenarios.every(s => !s.start && !s.add && !s.penguin && s.alt.length > 1 && !s.mods.some(m => D.mods[m].box) && D.tracks[s.trk].sp.every(x => !x[3])));
// random legal flights with the rules counted again after every move
const lcg = r => () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; }, AB = Object.keys(D.abilities), bad = {}; let games = 0, moves = 0, wins = 0, last = 0;
function rules(G, s, was) {
  const e = [], n = G.planes.reduce((a, b) => a + b, 0), sup = s.penguin ? 6 : 12, row = D.alt[s.alt][G.round + G.row0], wx = row[3] || '', m = x => s.mods.includes(x);
  if (n > sup) e.push('more planes than tokens'); if (G.pl.pos > D.tracks[s.trk].sp.length) e.push('behind the airport');
  if (G.row0 !== (s.start ? 1 : 0)) e.push('start height'); if (s.start && G.round > 5) e.push('a seventh round');
  if (m('glide')) { if (!G.result && G.pl.pos !== Math.min(G.round + 1, D.tracks[s.trk].sp.length)) e.push('glides one space a round'); if (G.slots.en0 || G.slots.en1) e.push('an engine die'); for (const q of [0, 1]) if (Object.values(G.slots).filter(x => x && x.s === q && x.k === 'd').length > 3) e.push('more than 3 dice'); }
  if (m('belly') && (G.pl.aeroB !== 4 || G.keys.some(k => /^lg/.test(k)))) e.push('gear moved');
  if (!!G.alarm !== m('alarm')) e.push('alarm board'); if (G.alarm) { const a = G.alarm.down.filter(x => x >= 0).concat(G.alarm.up, G.alarm.out); if (new Set(a).size !== a.length || a.length !== (m('belly') ? 3 : 6)) e.push('alarm tokens ' + a); }
  if (wx.includes('v') && G.phase === 'place') for (const q of [0, 1]) if (G.dice[q].filter(d => !d.u && !d.w).length > 2) e.push('more than 2 dice to choose from'); if (!wx.includes('v') && G.dice.some(h => h.some(d => d.w))) e.push('a die waits without fog');
  if (!m('wind') && !m('head') && FA.windMod(G)) e.push('wind'); if (G.mods.kero !== m('kero') || G.mods.leak !== m('leak') || G.mods.ice !== m('ice') || G.mods.intern !== m('intern') || G.mods.real !== m('real')) e.push('modules');
  if (was && wx === 't' && was.wx === 't' && was.r === G.round && was.p === 'place' && !G.result && was.m.t === 'place' && was.m.d !== 'p') { const q = was.seat; if (G.dice[1 - q].some((d, i) => !d.u && d.v !== was.d[1 - q][i].v)) e.push('turbulence rolled the partner'); }
  return e.concat(FA.checkInvariants ? FA.checkInvariants(G) || [] : []);
}
const all = [].concat(...FA.BOXES.map(b => b.scenarios));
for (const s of all) for (let i = 0; i < 25; i++) {
  const G = FA.newGame({ scenario: s.id, seed: 9000 + i * 37, abil: AB.slice(i % 5, i % 5 + s.ab) }), r = lcg(i * 7919 + 3); let was = null, n = 0; games++;
  try { while (!G.result && n++ < 900) { for (const e of rules(G, s, was)) (bad[e] = bad[e] || []).push(s.id + ' ' + i); const seat = FA.pending(G)[0], mv = i % 2 ? [FA.AI.move(G, seat, 'easy', { noMC: true })] : FA.validMoves(G, seat); if (!mv.length || !mv[0]) throw new Error('no move'); const m = mv[Math.floor(r() * mv.length)]; was = { d: JSON.parse(J(G.dice)), wx: D.alt[s.alt][G.round + G.row0][3] || '', r: G.round, p: G.phase, m, seat }; const a = FA.performMove(G, m, seat); if (!a.ok) throw new Error('refused ' + a.error); moves++; } if (!G.result) throw new Error('no end'); if (G.result.win) wins++; if (FA.isFinal ? FA.isFinal(G) : G.round + G.row0 >= 6) last++; }
  catch (e) { (bad['ERR ' + e.message] = bad['ERR ' + e.message] || []).push(s.id + ' ' + i); }
}
for (const k in bad) ok(k, false, [bad[k].length, bad[k].slice(0, 3)]);
console.log(games + ' flights, ' + moves + ' moves, ' + wins + ' landed, ' + last + ' reached the last round\nextras check: ' + pass + ' pass, ' + fail + ' fail'); process.exitCode = fail ? 1 : 0;
