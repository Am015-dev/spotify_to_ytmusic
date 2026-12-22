// A player that thinks: for every turn it tries SAMPLES ways to play the hand on copies of the table (the draw pile shuffled, so it never peeks), lets the foes act, and keeps
// the best start. For the benches only, not in the page. const {game} = require('./bot.js'); game(opt, samples) -> {won, act, floor, ...}
const EC = require('./core.js'), E = EC.E, D = EC.D;
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function worth(G, b0) {
  if (G.scr === 'over') return -5000; let v = 0; G.hs.forEach(h => { v += h.hp * 6 + (h.hp <= 2 ? -14 : 0) + (h.dead ? -300 : 0); }); if (!G.b) return v + 400 + G.pots.length * 5;
  let fh = 0; G.b.en.forEach(e => { if (!e.dead) fh += e.hp + 2.5 + (e.st.str || 0) * 2 - (e.st.vuln || 0) * 1.2 - (e.st.weak || 0) - (e.st.poison || 0) * 3; }); v -= fh * 1.6;
  G.hs.forEach(h => { v += (h.st.str || 0) * 5 + Object.keys(h.pw).length * 5 + h.mir * 1.5 + h.shiv * 1.5 + h.orbs.length * 2.5 - (h.st.weak || 0) * 1.5 - (h.st.vuln || 0) * 2.5 + (h.stance === 'c' ? 3 : h.stance === 'w' ? -2 : 0); [h.draw, h.disc, h.hand].forEach(a => a.forEach(c => { if (D.CARDS[c.id].rar === 'z') v -= 1; })); }); return v + G.pots.length * 5;
}
function plan(r, N) {   // returns the list of moves of the best turn found
  const keep = E.G(), src = JSON.stringify(Object.assign({}, keep, { q: [], map: keep.map })); let best = null, bv = -1e9;
  for (let s = 0; s < N; s++) {
    const G = JSON.parse(src); E.set(G); G.rs = (r() * 1e9) | 0; G.hs.forEach(h => { for (let i = h.draw.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = h.draw[i]; h.draw[i] = h.draw[j]; h.draw[j] = t; } });
    const seq = [], turn = G.b.turn; let k = 0; while (G.scr === 'battle' && G.b.ph === 'p' && G.b.turn === turn && k++ < 60) {
      const vm = E.validMoves(); let m; if (G.b.pk || G.b.dw) m = r() < 0.7 ? E.aiMove(r) : vm[Math.floor(r() * vm.length)]; else { const p = vm.filter(x => x.t !== 'end' && x.t !== 'swap' && (x.t !== 'pot' || (G.b.kind !== 'm' && r() < 0.35) || r() < 0.06)); m = s === 0 || r() < 0.35 ? E.aiMove(r) : p.length && r() > 0.04 ? p[Math.floor(r() * p.length)] : { t: 'end' }; }
      seq.push(m); if (!E.performMove(m)) break; } if (G.scr === 'battle' && G.b.ph === 'e') E.settle(); const v = worth(G); if (v > bv) { bv = v; best = seq; } }
  E.set(keep); return best;
}
function game(opt, N) {
  E.newGame(opt); const G = E.G(), r = rng((opt.seed || 1) * 7 + 3); let n = 0, q = [];
  while (G.scr !== 'over' && n++ < 9000) { if (G.b && G.b.ph === 'e') { E.settle(); q = []; continue; } let m;
    if (G.scr === 'battle') { if (!q.length) q = plan(r, N).slice(); m = q.shift(); const hand0 = G.hs.map(h => h.draw.length).join(); if (!E.performMove(m)) { q = []; m = E.aiMove(r); if (!E.performMove(m)) return { stuck: 1 }; } if (G.scr !== 'battle' || G.hs.map(h => h.draw.length).join() !== hand0) q = []; }
    else { m = E.aiMove(r); if (!E.performMove(m)) return { stuck: 1, m }; q = []; } }
  return { won: G.won, act: G.act, floor: G.floor, n, killer: G.killer, stuck: G.scr !== 'over' ? 1 : 0 };
}
module.exports = { game, plan, rng };
if (require.main === module) {   // node bot.js [games=16] [samples=40] [asc=0]  (4 processes side by side)
  const [, , GN = 16, SN = 40, ASC = 0, P] = process.argv, S = [['w'], ['s'], ['a'], ['m'], ['w', 's'], ['a', 'm'], ['w', 's', 'a'], ['w', 's', 'a', 'm']];
  if (P == null) { let left = 4; const all = {}, kl = {}; for (let p = 0; p < 4; p++) require('child_process').execFile('node', [__filename, GN, SN, ASC, p], { maxBuffer: 1e8 }, (e, so) => { if (e) { console.log(String(e).slice(0, 600)); process.exit(1); } const o = JSON.parse(so); Object.keys(o.st).forEach(k => { all[k] = all[k] || [0, 0, 0, 0]; o.st[k].forEach((v, i) => { all[k][i] += v; }); }); Object.keys(o.kl).forEach(k => { kl[k] = (kl[k] || 0) + o.kl[k]; }); if (!--left) { Object.keys(all).sort((a, b) => a.length - b.length).forEach(k => console.log(k.padEnd(5), all[k][0] + ' games | act 1 beaten ' + Math.round(100 * all[k][1] / all[k][0]) + '% | act 2 ' + Math.round(100 * all[k][2] / all[k][0]) + '% | won ' + Math.round(100 * all[k][3] / all[k][0]) + '%')); console.log('felled by', Object.entries(kl).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x.join(' ')).join(', ')); } }); }
  else { const st = {}, kl = {}; S.forEach(hs => { const k = hs.join(''); st[k] = [0, 0, 0, 0]; for (let g = +P; g < +GN; g += 4) { const r = game({ heroes: hs, seed: 50 + g, acts: 3, bless: 1, asc: +ASC, gentle: process.env.EASY ? 1 : 0 }, +SN); st[k][0]++; if (r.act > 1 || r.won) st[k][1]++; if (r.act > 2 || r.won) st[k][2]++; if (r.won) st[k][3]++; else kl[r.act + ':' + r.killer] = (kl[r.act + ':' + r.killer] || 0) + 1; } }); console.log(JSON.stringify({ st, kl })); }
}
