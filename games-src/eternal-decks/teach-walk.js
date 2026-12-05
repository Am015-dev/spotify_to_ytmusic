// Teaching proof: a fresh profile plays runs in the real page (bot decisions, real screens) and we record every rule bubble the coach shows.
//   node teach-walk.js     exit 0 = all D.RULES taught at least once; prints the order they appeared in.
const { chromium } = require('../node_modules/playwright'); const gx = require('../scripts/gx-serve.js'); const path = require('path');
(async () => {
  const base = await gx.url('eternal-decks', { file: path.join(__dirname, 'eternal-decks.html') });
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 402, height: 874 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + '?turbo=1&coach=1'); await p.waitForTimeout(800);
  const res = await p.evaluate(async () => {
    const U = EDUI, D = ED.D, shown = [];
    const look = () => { if (U.coachId && shown.indexOf(U.coachId) < 0) shown.push(U.coachId); if (U.coachId) { U.M.seen['co_' + U.coachId] = 1; U.coachId = null; U.coach(); look(); } };
    U.M.tut = 1; U.M.seen.intro = 1;
    const levels = [0, 4, 15, 15, 15];
    for (let r = 0; r < levels.length; r++) {
      U.M.level = levels[r]; U.M.embers = D.LEVEL_EMBERS(levels[r]); U.M.actsOpen = r ? 3 : 1;
      U.newRun({ seed: 1000 + r, hero: 'K', asc: 0 }); if (r === 2) U.R.deck.push(ED.inst(U.R, 'k_arms'), ED.inst(U.R, 'k_pact')); look();
      for (let n = 0; n < 4000 && U.R; n++) {
        const R = U.R;
        if (R.screen === 'over' || R.screen === 'victory') { U.render(); look(); document.querySelector('#b-keep').click(); if (window.GXSE) GXSE.close(); break; }
        if (R.screen === 'combat' && R.c.turn === 1 && R.c.played === 0 && !R.potions.some(Boolean) && R.feats.relics) R.potions[0] = 'p_heal';   // make sure a potion shows once
        EDBOT.runStep(R, U.M); R.ev = []; U.render(); look();
      }
    }
    U.R = null; U.M.asc.K = 1; U.render(); look();
    const dbg = { runs: U.M.runs, lvl: !!document.querySelector('#lvl'), a: document.querySelectorAll('[data-a]').length, win: !!document.querySelector('#win.on'), gx: document.body.className };
    const missing = D.RULES.map(r => r[0]).filter(id => shown.indexOf(id) < 0);
    return { shown, missing, total: D.RULES.length, dbg };
  });
  console.log(`taught ${res.shown.length} of ${res.total} rules in play: ${res.shown.join(', ')}`);
  console.log(res.missing.length ? 'NOT TAUGHT: ' + res.missing.join(', ') : 'every rule taught');
  if (res.missing.length) console.log(JSON.stringify(res.dbg));
  if (errs.length) console.log('errors: ' + errs.join(' | '));
  await b.close(); process.exit(res.missing.length || errs.length ? 1 : 0);
})();
