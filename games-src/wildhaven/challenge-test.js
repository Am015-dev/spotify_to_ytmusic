// Challenge regression (build gate): mindless play must lose. A random clicker and a lit-follower (the suggested hand, then the first lit option)
// play the quick game vs Easy and two stops of the journey; each must stay under its cap (CHALLENGE-RESULT.md targets plus one game of slack).
const B = require('./bench.js'), D = require('./campaign.json');
let fail = 0;
const check = (name, w, n, cap) => { const ok = w <= Math.floor(cap * n) + 1; console.log((ok ? 'PASS ' : 'FAIL ') + name + ' wins ' + w + '/' + n + ' (cap ' + Math.round(cap * 100) + '% + 1 game)'); if (!ok) fail++; };
['random', 'lit'].forEach(bot => { let w = 0; for (let g = 0; g < 4; g++) if (B.playQuick(g, bot, 'easy', 18).won) w++; check('quick vs Easy ' + bot, w, 4, bot === 'random' ? 0.10 : 0.40); });
[['s04', 0.10, 0.40], ['s12', 0.03, 0.20]].forEach(([id, cr, cl]) => { const c = D.chapters.find(x => x.id === id);
  ['random', 'lit'].forEach(bot => { let w = 0; for (let g = 0; g < 4; g++) if (B.play(c, 300 + g, bot).won) w++; check(id + ' ' + bot, w, 4, bot === 'random' ? cr : cl); }); });
console.log(fail ? fail + ' FAIL' : 'challenge PASS'); process.exit(fail ? 1 : 0);
