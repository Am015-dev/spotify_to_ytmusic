// Challenge regression (build gate): mindless play must lose. Per chapter, a random clicker (uniform legal moves) and a lit-follower (always the
// first button simple play lights) play at the chapter's own limit vs its rival; each must stay under its cap (CHALLENGE-RESULT.md targets plus one
// game of sampling slack). Fails if a change makes the lit button the solution again or makes chapters losable by nobody.
const B = require('./bench.js');
const CASES = ['c05', 'c10', 'c15', 'c20', 'c25', 'c30', 'c35', 'c40', 'c45', 'c50', 'c55', 'c60'].map(id => [id, 6, 4]);   // [chapter, random games, lit games] (CHALLENGE-2.md)
const CAP = { 1: { random: 0.10, lit: 0.40 }, 2: { random: 0.03, lit: 0.20 }, 3: { random: 0, lit: 0.05 } };
let fail = 0;
for (const [id, nr, nl] of CASES) {
  const c = B.DATA.chapters.find(x => x.id === id), cap = CAP[c.act];
  [['random', nr], ['lit', nl]].forEach(([bot, n]) => {
    let w = 0; for (let g = 0; g < n; g++) { const r = B.play(c, 500 + g, bot); if (r.bad) { console.log('FAIL ' + id + ' ' + bot + ' ' + r.bad); fail++; } if (r.won) w++; }
    const ok = w <= Math.floor(cap[bot] * n) + 1;
    console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + bot + ' wins ' + w + '/' + n + ' (cap ' + Math.round(cap[bot] * 100) + '% + 1 game)');
    if (!ok) fail++;
  });
}
console.log(fail ? fail + ' FAIL' : 'challenge PASS'); process.exit(fail ? 1 : 0);
