// Dice moments at real speed (no ?fast): plays a quick game by tapping the lit button and checks, at each dice moment,
// that the dice element exists, shows the right number of faces for the rules state, and settles within 1.7 s (tumble 1.2-1.6 s).
// node tools/dice-test.js [W] [H] [D|G]  -> JSON line; exit 1 if a moment fails or one of action/hunt/battle never happened.
const path = require('path'), { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), SIDE = process.argv[4] || 'D';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html')); await p.waitForTimeout(600);
  await p.evaluate(s => { localStorage.setItem('gw-played', '1'); UI.side = s; startGame({ side: s, level: 'easy', seed: 21 }); }, SIDE);
  const res = { size: W + 'x' + H, side: SIDE, moments: [], errors: errs }, seen = {};
  let lastT0 = -1;
  for (let i = 0; i < 2400 && !(seen.act >= 2 && seen.hunt && seen.battle); i++) {
    const m = await p.evaluate(() => {
      const L = window.DICE && DICE.last; if (!L) return null;
      const vis = s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width > 0).length;
      let want = 0, got = 0;
      if (L.kind === 'act') { want = L.rows.reduce((a, r) => a + r.dice.length, 0); got = vis('#dtray .d3'); }
      else if (L.kind === 'hunt') { want = SIMPLE.hunt ? SIMPLE.hunt.e.rolls.length : L.rows[0].dice.length; got = vis('#sscene .shunt .d3') || vis('#dtray .d3'); }
      else { const R = SIMPLE.round && SIMPLE.round.B; want = R ? R.ra.r.length + R.rd.r.length : L.rows.reduce((a, r) => a + r.dice.length, 0); got = vis('#sscene .sdr .d3') || vis('#dtray .d3'); }
      return { kind: L.kind, t0: L.t0, settled: L.settled, settleMs: L.settleMs, want, got, now: performance.now() };
    });
    if (m && m.t0 !== lastT0) {   // a new moment: count the cubes now, then wait for it to settle
      lastT0 = m.t0; const t = Date.now(); let s = m;
      while (!s.settled && Date.now() - t < 6000) { await p.waitForTimeout(40); s = await p.evaluate(() => ({ settled: DICE.last.settled, settleMs: DICE.last.settleMs })); }
      if (m.kind !== 'act') m.got = await p.evaluate(k => { const vis = s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width > 0).length; return k === 'hunt' ? vis('#sscene .shunt .d3') || vis('#dtray .d3') : vis('#sscene .sdr .d3') || vis('#dtray .d3'); }, m.kind);   // battle dice come row by row: count once settled
      const row = { kind: m.kind, cubes: m.got, want: m.want, settleMs: s.settleMs, ok: m.got === m.want && m.want > 0 && s.settled && s.settleMs <= 1700 };
      res.moments.push(row); seen[m.kind] = (seen[m.kind] || 0) + 1;
    }
    if (await p.evaluate(() => !!(G && G.win))) { await p.evaluate(s => startGame({ side: s, level: 'easy', seed: Date.now() & 0xffff }), SIDE); continue; }
    await p.evaluate(() => { const e = [...document.querySelectorAll('[data-primary]')].filter(x => x.getBoundingClientRect().width)[0]; if (e) e.click(); });
    await p.waitForTimeout(120);
  }
  res.pass = res.moments.length > 0 && res.moments.every(r => r.ok) && !!seen.act && !!seen.hunt && !!seen.battle && !errs.length;
  res.seen = seen; console.log(JSON.stringify(res)); await b.close(); process.exit(res.pass ? 0 : 1);
})();
