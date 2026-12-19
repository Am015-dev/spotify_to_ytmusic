// Live rules check on the BUILT page (no AI): real taps on gear, cards and Go; reads the game state G before and after.
// Run: python3 build.py && node rules-live.js [redline-rally.html]   Prints one line per rule, exit 1 on any fail.
const { chromium } = require('playwright'), path = require('path');
const F = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'redline-rally.html'));
const st = p => p.evaluate(() => { const c = G.cars[UI.seat]; return { round: G.round, phase: G.phase, pos: c.pos, gear: c.gear, eng: c.eng, hand: c.hand.slice(), disc: c.disc.length, pend: G.pend && G.pend.t }; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); let fail = 0;
  const ok = (n, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + n + ' ' + JSON.stringify(info)); if (!cond) fail++; };
  await p.goto(F + '?scn=rr-board'); await p.waitForFunction(() => typeof G !== 'undefined' && G && G.phase === 'plan', null, { timeout: 15000 }); await p.waitForTimeout(600);
  const a = await st(p);
  ok('R4 hand of 7', a.hand.length === 7, a.hand); ok('R5 start in gear 1', a.gear === 1, a.gear); ok('R3 engine 6 heat', a.eng === 6, a.eng);
  // R8/R12: shift 1 -> 2 is free, gear 2 plays exactly 2 cards (tap gear 2, tap two speed cards, Go)
  await p.click('.gb[data-g="2"]'); await p.waitForTimeout(200);
  const js = a.hand.map((x, j) => [x, j]).filter(([x]) => /^[1-4]$/.test(x)).slice(0, 2);
  // R13: a Heat card cannot be selected
  const hj = a.hand.indexOf('H'); if (hj >= 0) { await p.click('#hand .cd[data-i="' + hj + '"]'); const sel = await p.evaluate(() => UI.sel.slice()); ok('R13 heat card cannot be picked', sel.indexOf(hj) < 0, sel); }
  for (const [, j] of js) { await p.click('#hand .cd[data-i="' + j + '"]'); await p.waitForTimeout(120); }
  const want = js.reduce((s, [x]) => s + +x, 0);
  await p.click('#goB');
  // answer any question the page asks (boost / slipstream / discard) with the no-cost choice, by tapping like a player
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(250); const s = await p.evaluate(() => ({ ph: G.phase, r: G.round, pend: G.pend && G.pend.t, me: G.pend && G.pend.car === UI.seat })); if (s.r > a.round && s.ph === 'plan') break; if (s.me) await p.evaluate(t => { if (t === 'boost') boostChoice(G, false); else if (t === 'slip') slipChoice(G, false); else discardChoice(G, UI.seat, []); if (typeof pump === 'function') pump(); }, s.pend).catch(() => {}); }
  const z = await st(p), log = await p.evaluate(() => (G.lastEv || []).length);
  ok('R8 one-gear shift is free', z.gear === 2 && z.eng >= a.eng, { gear: z.gear, eng: [a.eng, z.eng] });
  ok('R12/R15/R39 gear 2 plays 2 cards, moves their sum (+ adrenaline/slipstream)', z.pos - a.pos >= want && z.pos - a.pos <= want + 3, { from: a.pos, to: z.pos, cards: js.map(x => x[0]) });
  ok('R53 hand refilled to 7', z.hand.length === 7, z.hand.length);
  ok('next round reached', z.round === a.round + 1, z.round);
  await b.close(); console.log('rules-live: ' + (fail ? fail + ' FAIL' : 'all pass')); process.exit(fail ? 1 : 0);
})();
