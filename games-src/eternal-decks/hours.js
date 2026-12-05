// Hours of play: the bot walks a fresh profile through the whole meta (unlocks, acts, 4 heroes, Ascension 0-10, Eternal vault) and we time it.
//   node hours.js [profiles=3]   -> writes HOURS.md
// Time per run = turns x SEC_PER_TURN + rooms x SEC_PER_ROOM (measured feel by hand on phone: a 4-card turn with previews ~22 s; map/reward/shop ~25 s).
// The bot plays near a good human (it previews every card); real players lose more early runs, so the estimate is a floor.
const ED = require('./src/engine.js'), BOT = require('./src/bot.js'), D = ED.D, fs = require('fs'), path = require('path');
const SEC_PER_TURN = 22, SEC_PER_ROOM = 25, P = +process.argv[2] || 3, CAP = 1500;
const rows = [];
for (let p = 1; p <= P; p++) {
  const M = ED.newMeta(); M.tut = 1; let secs = 0, runs = 0, seed = p * 100003, firstWin = null, allHeroes = null, asc5 = null;
  const done = () => ['K', 'R', 'M', 'T'].every(h => (M.asc[h] || 0) >= 10);
  while (!done() && runs < CAP) {
    const hs = ED.heroes(M);
    // play the hero with the lowest ascension (a completionist rotates)
    const h = hs.slice().sort((a, b) => (M.asc[a] || 0) - (M.asc[b] || 0))[0];
    const asc = Math.min(10, M.asc[h] || 0);
    const R = BOT.playRun(M, h, asc, seed++);
    secs += R.stats.turns * SEC_PER_TURN + R.stats.floors * SEC_PER_ROOM; runs++;
    ED.finishRun(M, R, BOT.eternalPick(R));
    if (R.result === 'won' && R.acts === 3 && firstWin == null) firstWin = secs;
    if (hs.length === 4 && allHeroes == null) allHeroes = secs;
    if (Object.values(M.asc).some(a => a >= 5) && asc5 == null) asc5 = secs;
  }
  const r = { p, runs, hours: +(secs / 3600).toFixed(1), firstWin: firstWin && +(firstWin / 3600).toFixed(1), allHeroes: allHeroes && +(allHeroes / 3600).toFixed(1), asc5: asc5 && +(asc5 / 3600).toFixed(1), level: M.level, wins: M.wins, capped: runs >= CAP };
  rows.push(r); console.log(JSON.stringify(r));
}
const avg = k => +(rows.reduce((s, r) => s + (r[k] || 0), 0) / rows.length).toFixed(1);
const md = `# Eternal Decks: hours of play (simulated)

Method: \`node hours.js ${P}\` runs ${P} fresh profiles. The bot plays every run of the meta: unlocks by Embers (relics, upgrades, shop, events, heroes, Eternal slots),
acts opening one by one, then Ascension 1 to 10 for each of the 4 heroes (it always plays the hero with the lowest Ascension). Each run's time =
turns x ${SEC_PER_TURN} s + rooms x ${SEC_PER_ROOM} s. The bot previews every card, so it plays about as well as a careful player; a real player loses more
early runs, so these numbers are a floor, not a ceiling.

| Milestone | Hours (average of ${P}) |
|---|---|
| All 4 heroes unlocked | ${avg('allHeroes')} |
| First full win (3 acts) | ${avg('firstWin')} |
| First hero at Ascension 5 | ${avg('asc5')} |
| Every hero at Ascension 10 (completion) | **${avg('hours')}** |

Runs to completion: ${avg('runs')} on average. Profiles: ${rows.map(r => r.hours + ' h / ' + r.runs + ' runs' + (r.capped ? ' (capped)' : '')).join(', ')}.
Target 40+ h: ${avg('hours') >= 40 ? 'met' : 'NOT met'}.
`;
fs.writeFileSync(path.join(__dirname, 'HOURS.md'), md); console.log(md);
