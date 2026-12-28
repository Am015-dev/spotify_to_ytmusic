// A second pair of eyes: replays the event list of a match with rules written from the printed book and the printed card texts alone.
// It uses engine.js only to play the cups; every strength, place, order, fan and winner is worked out again here. node proof/rules-check/referee.js [cups] [first cup]
const E = require('../../engine.js'), A = require('../../ai.js'), C = Object.fromEntries(require('../../content/cards.json').cards.map(c => [c.id, c]));
const die = m => { throw new Error(m); }, eq = (a, b, w) => JSON.stringify(a) === JSON.stringify(b) || die(`${w}: engine ${JSON.stringify(a)}, book ${JSON.stringify(b)}`);
let sums = 0, matches = 0; const seen = {}, ends = {};
function referee(G, m, round, cups) { // cups[s] = trophies held before the match
  const id = c => G.k[c], P = c => id(c) === 'tide' ? round : C[id(c)].p, set = c => C[id(c)].set, S = [0, 1].map(() => ({ bench: [], home: [] })); let raft = null, line = [], next = [0, 0], turn = null, over = false, fans = [0, 0], last = null;
  const names = s => new Set(S[s].bench.map(c => C[id(c)].name)).size, free = s => 6 - names(s), n = (s, f) => S[s].bench.filter(f).length, icons = s => new Set(S[s].bench.map(set)).size;
  const now = (s, c, left) => ({ banner: () => icons(s), pickle: () => n(s, x => set(x) === 'shore') ? 0 : 2, pepper: () => n(s, x => P(x) === 1) ? 3 : 0, dishes: () => n(s, x => P(x) === 3), shydoll: () => free(s), cousin: () => n(s, x => set(x) === 'attic'), sprout: () => n(s, x => set(x) === 'garden') ? 3 : 0, sunflower: () => left <= 1 ? 2 : 0, moon: () => n(s, x => id(x) === 'tide'), barnacle: () => n(1 - s, x => C[id(x)].lv === 'B'), breakwater: () => -icons(1 - s) }[id(c)] || (() => 0))();
  const help = (s, c, atk) => S[s].bench.reduce((t, b) => t + ({ oven: () => +(set(c) === 'shore'), bell: () => +atk, pages: () => atk && P(c) === 1 ? 2 : 0, conductor: () => +(atk && set(c) === 'orchestra'), toymaker: () => +(set(c) === 'toybox'), barometer: () => +(P(c) === 2), thunder: () => +(set(c) === 'weather'), can: () => +!atk }[id(b)] || (() => 0))(), 0);
  const attack = s => line.reduce((t, x) => t + P(x.c) + x.kept + x.next + (id(x.c) === 'cymbals' ? 2 : 0) + (/^(fork|wake)$/.test(id(x.c)) ? cups[1 - s] : 0) + help(s, x.c, true), 0);
  const hold = () => P(raft.c) + raft.kept + ({ hanger: 1, turnip: 2, kaleido: free(raft.s) }[id(raft.c)] || 0) + help(raft.s, raft.c, false);
  const drop = (L, c, w) => { const i = L.indexOf(c); if (i < 0) die('card not there: ' + w); L.splice(i, 1); };
  m.ev.forEach((e, i) => { const s = e.side; if (over) die('something happens after the end');
    if (e.e === 'play') { seen[id(e.c)] = 1; const x = { c: e.c, s, kept: now(s, e.c, e.left), next: 0 }; if (e.how === 'open') { if (raft) die('second opening'); raft = { ...x, under: [] }; } else { if (s === raft.s || turn !== s) die('wrong side attacks'); if (line.length && attack(s) >= hold()) die('more cards than needed'); x.next = next[s]; next[s] = 0; line.push(x); } last = x; }
    else if (e.e === 'bonus') eq(e.n, last.kept, 'bonus ' + id(e.c));
    else if (e.e === 'turn') { if (s === raft.s) die('turn'); turn = s; line = []; eq(e.need, hold(), 'need'); }
    else if (e.e === 'sum') { sums++; eq([e.got, e.need, e.won], [attack(s), hold(), attack(s) >= hold()], 'sum with ' + line.map(x => id(x.c)) + ' against ' + id(raft.c)); }
    else if (e.e === 'knock') { if (attack(1 - s) < hold()) die('knocked with too little'); raft.lost = raft.first = 1; if (id(e.c) === 'kettledrum') next[s] += 2; raft.wait = [...(/^(souffle|hail)$/.test(id(e.c)) ? [] : [e.c]), ...raft.under]; }
    else if (e.e === 'bench' || e.e === 'nobench') { if (e.why === 'knocked') { raft.first = 0; if (raft.wait.shift() !== e.c) die('order of sitting down'); } const has = S[s].bench.some(b => C[id(b)].name === C[id(e.c)].name); eq(e.e === 'nobench', !has && free(s) === 0, 'place for ' + id(e.c)); if (e.e === 'bench') S[s].bench.push(e.c); }
    else if (e.e === 'raft') { if (raft.wait.length) die('the raft is taken before all sit'); const x = line.pop(); raft = { ...x, next: 0, under: line.map(y => y.c) }; line = []; eq([e.c, e.holds], [x.c, hold()], 'holds'); }
    else if (e.e === 'home') { if (S[s].bench.includes(e.c)) { const k = id(e.by); if (k === 'pin' && P(e.c) > 3) die('pin'); drop(S[s].bench, e.c, 'home'); } S[s].home.push(e.c); }
    else if (e.e === 'lift') { const k = id(e.by); if ({ soloist: id(e.c) !== 'beginner', radio: P(e.c) !== 2, current: P(e.c) !== 2, clock: C[id(e.c)].lv !== 'B' }[k]) die('lift ' + k); drop(S[s].bench, e.c, 'lift'); }
    else if (e.e === 'fans') { const k = id(e.c), want = { jackbox: 2, diva: 3, ferry: 2, popper: 2, bottle: 1 }[k]; eq(e.n, want, 'fans ' + k); if (k === 'ferry' && cups[s] > 3) die('ferry'); if (/jackbox|diva/.test(k) && (raft.lost ? line[line.length - 1].c !== e.c || !raft.first : raft.c !== e.c)) die(k + ' without the raft, or after the bench'); fans[s] += e.n; }
    else if (e.e === 'end') { over = true; ends[e.why] = (ends[e.why] || 0) + 1; eq(e.winner, 1 - s, 'winner'); if (e.why === 'bench' && m.ev[i - 1].e !== 'nobench') die('bench end'); if (e.why === 'cards' && (m.deck[s].length || raft && (s === raft.s || line.length && attack(s) >= hold()))) die('cards end'); } });
  if (!over) die('no end'); if (raft && [0, 1].some(s => names(s) > 6)) die('seven names'); matches++; return fans;
}
const cups = +process.argv[2] || 60, from = +process.argv[3] || 1; const sumUp = G => G.p.map(p => p.fans + p.won.reduce((t, w) => t + w.f, 0)); let runs = 0, bad = 0;
for (let i = from; i < from + cups; i++) { const seats = i % 8 + 1, G = E.newGame({ seats, seed: i, robot: seats === 1 ? { level: i % 5 + 1, solo: i % 3 > 0 } : { level: i % 3 + 1 } }), lv = i % 2 ? 'normal' : 'easy', done = new Set(); let k = 0, pre = null, pts = null;
  try { while (G.phase !== 'over') {
      if (G.phase === 'draft' || G.phase === 'lasttrim') pre = { r: G.round, won: G.p.map(p => p.won.map(w => w.r)), fans: G.p.map(p => p.fans) };
      if (G.phase === 'lasttrim') pts = sumUp(G); // fans won inside the final do not choose the finalists
      const s = E.toAct(G)[0], L = E.legal(G, s); E.act(G, s, G.phase === 'draft' && k++ % 5 === 0 ? L[Math.floor(k * 7919 % L.length)] : A.choose(E.view(G, s), lv, k));
      for (const m of G.m) if (m.over && !done.has(m)) { done.add(m); const best = m.seat.map(q => Math.max(0, ...pre.won[q])), st = m.ev[0]; eq(st.why, best[0] === best[1] ? 'toss' : 'trophy', 'who starts'); if (best[0] !== best[1]) eq(st.side, best[0] > best[1] ? 0 : 1, 'who starts'); referee(G, m, pre.r, m.seat.map(q => pre.won[q].length)); }
    } runs++;
    if (!pts) pts = sumUp(G); const who = G.p.map((_, s) => s).filter(s => !G.p[s].bot), rank = (a, b) => pts[b] - pts[a] || G.p[b].won.length - G.p[a].won.length || Math.max(0, ...G.p[b].won.map(w => w.r)) - Math.max(0, ...G.p[a].won.map(w => w.r));
    if (G.p.length > 2) { const w = who.sort(rank); if (rank(G.final[0], w[0]) || rank(G.final[1], w[1])) die('wrong two in the final'); eq(G.champ, G.m[0].seat[G.m[0].winner], 'champion'); } else if (rank(G.champ, 1 - G.champ) > 0) die('wrong winner of two');
  } catch (e) { bad++; if (bad < 9) console.log('cup', i, 'seats', seats, 'round', G.round, '|', e.message); } }
const fx = Object.values(C).filter(c => c.fx && !c.fx.startsWith('pick')).map(c => c.id).filter(i => !seen[i]);
console.log(`${runs} cups, ${matches} matches, ${sums} sums worked out again, ends ${JSON.stringify(ends)}; differences: ${bad}; effect cards never played: ${fx.join() || 'none'}`); process.exit(bad ? 1 : 0);
