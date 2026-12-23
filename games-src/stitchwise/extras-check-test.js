// Independent check of the extras: a shadow book-keeping of every move, every mix of switches. node extras-check-test.js
const L = require('./sim/lib.js'), { PATCHES } = L; let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FAIL', t); } };
const GOLD = [5, 11, 17, 23, 29, 35, 41, 47, 53], LEA = [20, 26, 32, 44, 50], END = 53, BACK = [1, 9, 12, 15, 18];
let s0 = 5; const rnd = k => { s0 = (Math.imul(s0, 1103515245) + 12345) >>> 0; return Math.floor(s0 / 4294967296 * k); };
const full = (b, k) => { for (let y = 0; y + k <= 9; y++) for (let x = 0; x + k <= 9; x++) { let f = true; for (let j = 0; j < k * k && f; j++) if (b[(y + (j / k | 0)) * 9 + x + j % k] < 0) f = false; if (f) return true; } return false; };
const golds = (a, b) => GOLD.filter(g => g > a && g <= b).length, J = x => JSON.stringify(x);
const st = { games: 0, five: [0, 0], four: 0, tile: 0, solo: 0, soloWin: 0, pass: 0, reshuffle: 0 };
// what the book says the rival takes: budget first, then the filters of the card from top to bottom
function rivalPick(G, card) {
  let c = [0, 1, 2].slice(0, Math.min(3, G.ring.length)).map(k => ({ k, p: PATCHES[G.ring[(G.start + k) % G.ring.length]] })).filter(o => o.p.cost <= card[0]);
  for (const f of card[1]) { if (c.length < 2) break; const mx = g => Math.max(...c.map(g)); const v = { t: o => Math.min(END, G.pos[1] + o.p.time) <= G.pos[0], b: o => o.p.inc === mx(x => x.p.inc), s: o => o.p.cells.length === mx(x => x.p.cells.length), d: o => o.k === mx(x => x.k) }[f]; const m = c.filter(v); if (m.length) c = m; }
  return c.length ? c[0] : null;
}
function play(o, rndMoves) {
  const G = L.swNew(Object.assign({ first: rnd(2) }, o)); ok(o.five ? G.five === null : !('five' in G), 'ribbon key'); ok(o.solo ? !!G.solo : !('solo' in G), 'rival key');
  if (o.solo) { ok(G.cur === 0 && G.btn[0] === 5 && G.btn[1] === 0 && G.solo.draw.length === 10 && G.solo.disc.length === 2 && G.solo.mark === END - BACK[o.solo.lvl - 1], 'set-up of the rival ' + J(G.solo)); }
  let five = null, tile = null, mark = o.solo ? END - BACK[o.solo.lvl - 1] : null, inc = [0, 0], guard = 0, last = [0, 0], tick = 0, first = -1; const mine = [[], []];
  while (!G.over && guard++ < 400) {
    const s = L.swWho(G), B = JSON.parse(J(G)), size = Math.min(B.ring.length, 3 + (five === s ? 1 : 0));
    if (!B.pend && !(o.solo && s === 1)) { ok(J(L.swOffer(G)) === J([...Array(size)].map((_, k) => B.ring[(B.start + k) % B.ring.length])), 'offer of ' + size); if (size === 4) st.four++; }
    let m; const ms = L.swMoves(G);
    if (rndMoves && !(o.solo && s === 1)) { m = ms[rnd(ms.length)]; if (m.t === 'buy') { const pl = L.swPlacements(G.board[s], PATCHES[m.pid]), q = pl[rnd(pl.length)]; m = { t: 'buy', k: m.k, o: q[0], x: q[1], y: q[2] }; } } else m = L.aiMove(G, 'easy', () => rnd(1000) / 1000);
    const r = L.swApply(G, m); ok(r.ok, r.why + J(m)); if (!r.ok) return; const e = L.swCheck(G); ok(!e, e);
    if (o.solo && s === 1) {
      ok(m.t === 'auto', 'the rival plays from cards'); st.solo++; const id = B.solo.draw[B.solo.draw.length - 1], card = L.SOLO_CARDS[o.solo.deck][id], w = rivalPick(B, card); let to;
      if (w) { mine[1].push(w.p.id); to = Math.min(END, B.pos[1] + w.p.time); } else { to = Math.min(END, Math.max(B.pos[0], B.pos[1]) + 1); st.pass++; }
      ok(J(G.owned[1]) === J(mine[1]), 'rival takes ' + J([card, w && w.p.id])); ok(G.pos[1] === to, 'rival moves'); ok(G.btn[1] === B.btn[1] + card[2] * golds(B.pos[1], to), 'rival income');
      if (mark !== null && to >= mark) { mark = null; if (tile === null) { tile = 1; st.tile++; } }
      const all = G.solo.draw.concat(G.solo.disc); ok(new Set(all).size === 12 && all.length === 12, '12 cards'); if (B.solo.draw.length === 1) { st.reshuffle++; ok(G.solo.draw.length === 12, 'all 12 cards shuffled again'); } ok(!G.pend, 'no leather to sew for the rival');
    } else if (m.t === 'buy') {
      const p = PATCHES[B.ring[(B.start + m.k) % B.ring.length]]; ok(m.k < size, 'reach'); inc[s] += p.inc; const to = Math.min(END, B.pos[s] + p.time); ok(G.btn[s] === B.btn[s] - p.cost + inc[s] * golds(B.pos[s], to) && G.pos[s] === to, 'buy pays'); mine[s].push(p.id);
    } else if (m.t === 'adv') { const to = Math.min(END, Math.max(B.pos[0], B.pos[1]) + 1), gain = to - B.pos[s]; ok(G.pos[s] === to && G.btn[s] === B.btn[s] + gain + inc[s] * golds(B.pos[s], to), 'advance pays'); }
    if (!(o.solo && s === 1)) { if (o.five && five === null && full(G.board[s], 5)) { five = s; st.five[s]++; } if (tile === null && full(G.board[s], 7)) { tile = s; mark = null; } }
    ok(o.five ? G.five === five : !('five' in G), 'ribbon holder ' + five + ' / ' + G.five); ok(G.bonus === tile, 'tile holder'); if (o.solo) ok(G.solo.mark === mark, 'marker');
    if (first < 0 && G.pos[s] === END) first = s;
  }
  ok(G.over, 'not finished'); st.games++; const score = [0, 1].map(s => {
    if (o.solo && s === 1) { const w = mine[1].map(i => PATCHES[i].inc).filter(Boolean), l = o.solo.lvl; return (tile === 1 ? 7 : 0) + (l > 1 ? G.btn[1] : 0) + (l === 3 || l === 5 ? w.length : 0) + (l > 3 ? w.reduce((a, b) => a + b, 0) : 0); }
    return G.btn[s] + (tile === s ? 7 : 0) - 2 * G.board[s].filter(v => v < 0).length; });
  ok(score[0] === L.swScore(G, 0).total && score[1] === L.swScore(G, 1).total, 'score ' + score); ok(L.swWinner(G) === (score[0] === score[1] ? first : score[0] > score[1] ? 0 : 1), 'winner ' + score + ' first ' + first); if (o.solo && L.swWinner(G) === 0) st.soloWin++;
}
const opt = (f, r) => ({ five: f, solo: r ? { lvl: 1 + rnd(5), deck: rnd(2) ? 'plan' : 'plain' } : null });
for (const [f, r] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 0; i < 10; i++) play(Object.assign(opt(f, r), { seed: 900 + i }), i % 2);
for (let i = 0; i < 100; i++) { const o = opt(rnd(2), rnd(2)); for (let g = 0; g < 2; g++) play(Object.assign({ seed: 5000 + i * 2 + g }, o), g); }
ok(st.five[0] && st.five[1] && st.four > 50 && st.reshuffle > 20 && st.pass > 20 && st.tile > 5, 'everything was met');
console.log('extras-check: ' + J(st) + '; ' + (n - bad) + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
