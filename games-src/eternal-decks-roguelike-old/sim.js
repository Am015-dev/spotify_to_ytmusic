// Balance sweep: the bot plays full runs per hero / ascension / meta stage at turbo (no DOM, no clock).
//   node games-src/eternal-decks/sim.js [runs=60] [--json out.json]
// Prints win rate, floors reached, run length (turns, est. minutes), card pick rates, and flags a dominant card.
const ED = require('./src/engine.js'), BOT = require('./src/bot.js'), D = ED.D;
const N = +process.argv[2] || 60;
const SEC_PER_TURN = 22, SEC_PER_NODE = 25;   // measured feel: a turn of 3-5 cards ~22 s by hand; map/reward/rest screens ~25 s
function meta(level, acts) { const M = ED.newMeta(); M.level = level; M.embers = D.LEVEL_EMBERS(level); M.actsOpen = acts; return M; }
const out = { rows: [], picks: {} };
function sweep(label, hero, asc, level, acts, vault) {
  let wins = 0, floors = 0, turns = 0, nodes = 0, bosses = 0;
  for (let s = 1; s <= N; s++) {
    const M = meta(level, acts); if (vault) M.vault[hero] = vault.map(id => ({ id, up: 1 }));
    const R = BOT.playRun(M, hero, asc, s * 7919 + asc * 31 + hero.charCodeAt(0));
    if (R.result === 'won') wins++;
    floors += (R.act - 1) * 11 + R.floor; turns += R.stats.turns; nodes += R.stats.floors; bosses += R.stats.bosses;
    R.deck.forEach(c => { if (D.CARDS[c.id].rar !== 's' && D.CARDS[c.id].rar !== 't') out.picks[c.id] = (out.picks[c.id] || 0) + 1; });
  }
  const row = { label, hero, asc, level, acts, win: Math.round(100 * wins / N), floors: +(floors / N).toFixed(1), bosses: +(bosses / N).toFixed(2), turns: Math.round(turns / N), min: +((turns / N * SEC_PER_TURN + nodes / N * SEC_PER_NODE) / 60).toFixed(1) };
  out.rows.push(row);
  console.log(`${label.padEnd(26)} win ${String(row.win).padStart(3)}%  floors ${row.floors}  bosses ${row.bosses}  turns ${row.turns}  ~${row.min} min/run`);
  return row;
}
const t0 = Date.now();
console.log(`Eternal Decks sweep, ${N} runs per row`);
sweep('first run (K, 1 act, lvl0)', 'K', 0, 0, 1);
for (const h of ['K', 'R', 'M', 'T']) {
  sweep(`${h} 3 acts A0 lvl12`, h, 0, 12, 3);
  sweep(`${h} 3 acts A5 lvl15`, h, 5, 15, 3, ['k_fire', 'r_cloud', 'm_fireball', 't_fan'].filter(x => x[0] === h.toLowerCase()));
  sweep(`${h} 3 acts A10 lvl15+vault`, h, 10, 15, 3, D.HEROES[h].deck.length ? Object.keys(D.CARDS).filter(id => D.CARDS[id].hero === h && D.CARDS[id].rar === 'r').slice(0, 4) : []);
}
// card pick rates
const ids = Object.keys(out.picks).sort((a, b) => out.picks[b] - out.picks[a]);
const total = ids.reduce((s, id) => s + out.picks[id], 0);
console.log('top picks: ' + ids.slice(0, 8).map(id => `${D.CARDS[id].name} ${(100 * out.picks[id] / total).toFixed(1)}%`).join(', '));
const dom = ids.filter(id => out.picks[id] / total > 0.08);
console.log(dom.length ? 'DOMINANT: ' + dom.join(',') : 'no dominant card (none above 8% of picks)');
const pool = Object.keys(D.CARDS).filter(id => !'stX'.includes(D.CARDS[id].rar) && D.CARDS[id].hero !== 'N' && D.CARDS[id].hero !== 'X');
console.log(`cards ever picked: ${pool.filter(id => out.picks[id]).length} of ${pool.length} hero reward cards`);
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
const j = process.argv.indexOf('--json'); if (j > 0) require('fs').writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1));
