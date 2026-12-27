// The solo rival with the pair map (box x3) and the garden (box x6), card by card against content/x3-solo.json.   node tests/solo-printed.js
// node tests/solo-printed.js --hash <folder with an engine>   prints the prints of games without these two (they must never change)
const path = require('path'), crypto = require('crypto'), hi = process.argv.indexOf('--hash'), DIR = hi > 0 ? path.resolve(process.argv[hi + 1]) : path.join(__dirname, '..', 'src');
const PP = require(path.join(DIR, 'engine.js')), AI = require(path.join(DIR, 'ai.js')), LV = ['easy', 'normal', 'hard'];
const start = (box, seed, lvl, two) => PP.newGame({ box: box && Object.assign({}, box), seed, seats: [{ name: 'Me', kind: 'ai', lvl: 'normal' }, two ? { name: 'P', kind: 'ai', lvl } : { name: 'R', kind: 'automa', lvl }] });
const rand = Math.random;
function play(G, each) { let x = 7, k = 0; Math.random = () => (x = x * 16807 % 2147483647) / 2147483647; while (G.phase !== 'over' && k++ < 6000) { const s = PP.sideToAct(G), m = AI.choose(G, s, G.pl[s].lvl), r = PP.performMove(G, m, s); if (!r.ok) throw new Error('move ' + JSON.stringify(m) + ' ' + r.err); if (each) each(G, m, s); } Math.random = rand; if (G.phase !== 'over') throw new Error('no end'); return G; }
const print = () => [[null], [{ x1: 1, x2: 1 }], [{ x3: 1 }], [{ x1: 1, x2: 1, x3: 1, x5: 1 }], [{ x5: 1 }]].map(([box]) => { const h = crypto.createHash('md5'); LV.forEach((l, i) => [false, true].forEach(two => { const G = start(box, 31 + i, l, two); play(G); h.update(JSON.stringify(G)); })); return h.digest('hex').slice(0, 12); });
if (hi > 0) { console.log(JSON.stringify(print())); process.exit(); }

const S = require('../src/engine-solo.js'), F = require('../content/x3-solo.json'); let n = 0, bad = 0;
const eq = (t, want, got) => { n++; if (JSON.stringify(want) !== JSON.stringify(got)) { bad++; console.log('FAIL ' + t + '\n   expected ' + JSON.stringify(want) + '\n   got      ' + JSON.stringify(got)); } };
const turn = (G, card, r) => { G.round = r; G.cur = 1; G.q = { seat: 1, h: 'automa', d: {} }; G.fx = []; G.work = []; if (card != null) G.pl[1].auto.deck = [card]; const x = PP.performMove(G, { t: 'auto' }, 1); if (!x.ok) throw new Error(x.err); return G.fx.find(e => e.k === 'auto'); };
const pair = (l, seed) => { const G = start({ x3: 1, pair: 1 }, seed || 5, l || 'normal'); while (G.q && G.q.h === 'setup') PP.performMove(G, AI.choose(G, 0, 'normal'), 0); return G; }, gard = (l, seed) => { const G = start({ x6: 1 }, seed || 5, l || 'normal'); while (G.q && G.q.h === 'setup') PP.performMove(G, AI.choose(G, 0, 'normal'), 0); return G; };

// games without the two boxes: the same as before these cards came in
eq('games without the pair map and the garden stay the same', ['39cec5adcb87', 'b2fd214d4d4b', 'ea02f2226334', '2b0f6fd91afa', 'f72425fa11b3'], print());

// the pair map
LV.forEach(l => eq('deck on the pair map, ' + l, [l === 'hard' ? 12 : 11, true], [pair(l).pl[1].auto.all.length, pair(l).pl[1].auto.all.includes('pair')]));
eq('no map card without the map', false, start({ x3: 1 }, 5, 'normal').pl[1].auto.all.includes('pair'));
const acts = F.cards.filter(c => c.kind === 'solo action card'), T = F.pair_map_tracker.rounds, HW = { forest: 'F', prairie: 'G', marsh: 'W' }, food = ['grub', 'seed', 'fish', 'berry', 'rodent'], nest = ['bowl', 'cavity', 'ground', 'platform'];
const kind = i => { const k = PP.PMAP[i][1]; return food.includes(k) ? 'food' : nest.includes(k) ? 'nest' : 'other'; }, rows = [0, 1, 2, 3, 4, 5];
const order = c => { const o = []; (/bottom/.test(c) ? rows.slice().reverse() : rows).forEach(y => (/right/.test(c) ? rows.slice().reverse() : rows).forEach(x => o.push(y * 6 + x))); return o; };
const pick = (o, s) => { const k = Object.keys(o).find(k => k.split(' or ').includes(s)); return o[k]; }, sign = s => s && s.includes('+') ? '+' : s && s.includes('-') ? '-' : s && s.includes('K') ? 'K' : 'none';
acts.forEach((c, ci) => c.rounds.forEach((sec, r) => {
  const t = T[r + 1], m = t.mark_rows_used_map_type_habitat.map(k => sign(c.rounds[k - 1])), G = pair('normal', 5 + ci); [0, 7, 14, 21, 28, 35, 5, 30].forEach(i => { G.pair.m[i] = i % 2; });
  const was = G.pair.m.slice(), e = turn(G, c.key === 'pair-map-card' ? 'pair' : ci, r), put = G.pair.m.map((x, i) => x !== was[i] ? i : -1).filter(i => i >= 0), at = c.key + ' round ' + (r + 1);
  eq(at + ': the printed action', c.rounds, e.solo.card); if (!/^[PD]/.test(sec)) { eq(at + ': no token', [null, []], [e.solo.map, put]); return; }
  const corner = pick(t.start_corner, m[0]).replace('-', ' '), k = PP.GOL[G.goals[r]].test.k, H = { pair: { m: was.slice() } }, base = PP.mapCount(H, 1, k); let fit, w = { corner };
  if (sec[0] === 'D') { w.type = pick(t.space_type, m[1]); w.hab = HW[pick(t.habitat, m[2])]; fit = i => PP.PMAP[i][0] === w.hab && kind(i) === w.type; }
  else fit = i => { H.pair.m[i] = 1; const v = PP.mapCount(H, 1, k); H.pair.m[i] = null; return k === 'fewBonus' ? v === base : v > base; };
  const i = order(corner).find(j => was[j] == null && fit(j)); w.i = i == null ? -1 : i; eq(at + ': the token', [w, i == null ? [] : [i]], [e.solo.map, put]);
}));
{ const G = pair(); PP.PMAP.forEach((s, i) => { if (s[0] === 'F' || s[0] === 'W' || s[0] === 'G') G.pair.m[i] = i === 14 ? null : 0; }); const o = S.look(S.PAIR.r, 0, 'D'), fits = PP.PMAP[14][0] === o.hab && kind(14) === o.type; const e = turn(G, 'pair', 0); eq('nothing fits: no token', [false, -1, null, false], [fits, e.solo.map.i, G.pair.m[14], G.fx.some(x => x.k === 'mark')]); }
{ const G = pair(); for (let i = 0; i < 15; i++) G.pair.m[i] = 1; const e = turn(G, 'pair', 3); eq('15 tokens are all', [-1, 15], [e.solo.map.i, PP.mapMine(G, 1).length]); }

// the garden
const gc = F.x6_extra.garden_cards.cards; gc.forEach(c => eq('garden card ' + c.key, c.moves_from_to_by_round, S.GARDEN[c.key].map(l => l || null))); eq('12 garden cards', 12, Object.keys(S.GARDEN).length);
LV.forEach(l => [0, 1, 2, 3].forEach(r => { const out = gc.filter(c => c.remove_after_round && c.remove_after_round <= r).map(c => c.key), w = ['h01', 'h02', 'h03', 'h04', 'h05', 'h06', 'h07', 'h08', l === 'easy' ? 'h09-easy' : 'h09', l === 'hard' ? 'h10-hard' : 'h10'].filter(k => !out.includes(k)); eq('garden deck ' + l + ' round ' + (r + 1), w, S.garden(l, r)); }));
gc.forEach(c => c.moves_from_to_by_round.forEach((l, r) => { const G = gard(), p = G.pl[1], was = G.hb.gar.map(x => x.slice()); p.auto.hd = [c.key]; p.trk.pos = [0, 0, 0, 0, 0]; const e = turn(G, 4, r), h = e.solo.hum;
  if (!l) { eq(c.key + ' rain', [{ line: null }, was, [0, 0, 0, 0, 0]], [h, G.hb.gar, p.trk.pos]); return; }
  const id = was[l[0] - 1].slice(-1)[0], g = PP.GROUPS.indexOf(PP.B[id].g); let to = 1; while (PP.TRKS[p.trk.side][g].includes(to)) to++;
  eq(c.key + ' round ' + (r + 1), [l, id, id, to], [h.line, h.id, G.hb.gar[l[1] - 1].slice(-1)[0], p.trk.pos[g]]); }));
{ const G = gard(), p = G.pl[1], id = G.hb.gar[4].slice(-1)[0], g = PP.GROUPS.indexOf(PP.B[id].g); p.auto.hd = ['h01']; p.trk.pos = [0, 0, 0, 0, 0]; p.trk.pos[g] = 8; const e = turn(G, 4, 0); eq('a full track passes to the next one', [8, true, PP.GROUPS[(g + 1) % 5]], [p.trk.pos[g], p.trk.pos[(g + 1) % 5] > 0, e.solo.hum.g]); p.trk.pos = [8, 8, 8, 8, 8]; p.auto.hd = ['h05']; turn(G, 4, 1); eq('all full: nothing goes up', [8, 8, 8, 8, 8], p.trk.pos); }
{ const G = gard(); delete G.pl[1].auto.hd; const e = turn(G, 4, 1); eq('an old saved game goes on', [true, 8], [!!e.solo.hum, G.pl[1].auto.hd.length]); }

// its counts, and which goals may come when
const gx = Object.assign({}, F.goal_counts), ex = F.x6_extra.goal_counts; ['t-bee', 't-mango', 't-emerald', 't-topaz', 't-brilliant'].forEach(k => { gx[k] = ex['t-bee, t-mango, t-emerald, t-topaz, t-brilliant (each)']; }); gx['t-points'] = ex['t-points']; gx['all-values'] = ex['all-values (different point values)']; gx['nest-room'] = ex['total of egg limits'];
eq('ten goals of the garden', Object.keys(gx).sort(), PP.DATAX.x6.goals.map(g => g.id).sort());
Object.keys(gx).forEach(k => { eq('count of ' + k, [1, 2, 3, 4].map(r => gx[k]['round' + r] === '?' ? null : gx[k]['round' + r]), S.GOALS[k]); const G = gard(); G.pl[1].auto.marks = 2; G.pl[1].trk.pos = [7, 7, 7, 7, 7]; [0, 2].forEach(r => { G.round = r; eq(k + ' with 2 cubes', Math.max(0, gx[k]['round' + (r + 1)] + 2), PP.goalCount(G, 1, k)); }); });
{ const seen = {}; let wrong = 0, short = 0, vs = 0; for (let s = 1; s <= 300; s++) { const g = start({ x6: 1 }, s, 'normal').goals; if (g.length !== 4 || new Set(g).size !== 4) short++; g.forEach((k, r) => { if (!S.goalOk(k, r)) wrong++; if (gx[k]) seen[k] = (seen[k] || '') + r; }); start({ x6: 1 }, s, 'normal', true).goals.forEach((k, r) => { if (gx[k] && r % 2) vs++; }); }
  eq('garden goals in solo: rounds 1 and 3 only, every one of them comes', [0, 0, 10, true], [wrong, short, Object.keys(seen).length, vs > 50]); }

// whole games
[[{ x6: 1 }], [{ x3: 1, pair: 1 }], [{ x3: 1, pair: 1, x6: 1 }], [{ x1: 1, x2: 1, x3: 1, pair: 1, x5: 1, x6: 1 }]].forEach(([box]) => LV.forEach(l => { for (let s = 1; s < 5; s++) { let show = 0, turns = 0; const G = play(start(box, s, l), (G, m) => { if (m.t === 'auto') { turns++; if (G.pl[1].auto.show) show++; } const e = PP.checkInvariants(G); if (e.length) eq('sound', [], e); }); eq('whole game ' + Object.keys(box) + ' ' + l + ' ' + s, [true, true, true], [show === turns, !G.pair || PP.mapMine(G, 1).length <= 15, JSON.stringify(JSON.parse(JSON.stringify(G))) === JSON.stringify(G)]); } }));
console.log((bad ? 'FAIL' : 'PASS') + ' solo-printed: ' + (n - bad) + '/' + n); process.exit(bad ? 1 : 0);
