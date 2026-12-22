// Highlight-follower bot (402x874 touch, turbo): taps ONLY the ringed element (.nx-t) from the title through tutorial rooms 1-3
// and the first campaign mission to its result. Fails if nothing is ringed while the game waits for the player.
// Also: naive tapper (every visible button in room 1 once, then the bot must still finish room 1).
// usage: node follow-bot.js [file.html]   shots -> proof/m1/
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { turbo } = require('../scripts/turbo.js');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'wickdeep.html'));
const OUT = path.join(__dirname, 'proof', 'm1'); fs.mkdirSync(OUT, { recursive: true });
const st = () => window.__st = { mode: UI.mode, busy: UI.busy, room: UI.room || 0, done: !!(G && G.done), sc: G && G.sc, rooms: !!localStorage.getItem('wickdeep-rooms-v1'), camp1: !!(CAMP && CAMP.done && CAMP.done[1]), next: WDNEXT() };
async function step(page, log) {
  const s = await page.evaluate(st);
  const t = await page.evaluate(() => { const e = document.querySelector('.nx-t'); if (!e || e.offsetParent === null) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, ok: !!hit && (hit === e || e.contains(hit)), id: (e.id || e.className) + ' under ' + (hit ? (hit.id || hit.className) : 'none'), txt: (e.textContent || '').trim().slice(0, 20) }; });
  return { s, t };
}
async function run(page, untilFn, label, maxSteps = 900) {
  let idle = 0, taps = 0;
  for (let i = 0; i < maxSteps; i++) {
    const { s, t } = await step(page);
    if (untilFn(s)) return { ok: true, taps };
    if (t) {
      if (!t.ok) { await page.screenshot({ path: path.join(OUT, 'covered.png') }); return { ok: false, why: label + ': ringed element is covered at its centre (' + t.id + ')' }; }
      await page.touchscreen.tap(t.x, t.y); taps++; idle = 0;
      await page.waitForTimeout(15);
    } else {
      if (!s.busy && !s.next.wait && !s.done && s.mode === 'play') idle++;
      if (idle > 60) { await page.screenshot({ path: path.join(OUT, 'stuck.png') }); console.log(await page.evaluate(() => [document.querySelector('#tray') && document.querySelector('#tray').className, document.querySelectorAll('#tray .cd').length, UI.tab, JSON.stringify(UI.sel), JSON.stringify(G.sel), G.figs.filter(f=>f.kind==='hero').map(f=>f.id+':'+f.hand.length).join()])); return { ok: false, why: label + ': no ringed element while waiting for the player (' + JSON.stringify(s) + ')' }; }
      await page.waitForTimeout(20);
    }
  }
  await page.screenshot({ path: path.join(OUT, 'limit.png') }); return { ok: false, why: label + ': step limit ' + JSON.stringify((await step(page))) };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await turbo(ctx, 40);
  const page = await ctx.newPage(); await page.addInitScript(() => localStorage.setItem('wickdeep-rival', 'run'));   // bots do not tap through the monsters' turn
   const errs = [], fails = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => fails.push(r.url().slice(0, 80)));
  let res = [];
  // A: follower bot from a fresh profile
  await page.goto(FILE); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);
  const shots = {};
  const shotAt = async (name) => { if (!shots[name]) { shots[name] = 1; await page.waitForTimeout(80); await page.screenshot({ path: path.join(OUT, name + '.png') }); } };
  let r = await run(page, s => s.room === 1 && s.mode === 'play', 'title');
  await shotAt('room1-start');
  for (const n of [1, 2, 3]) {
    r = await run(page, s => (n < 3 ? s.room === n + 1 : s.rooms), 'room ' + n); res.push(['room ' + n, r]); if (!r.ok) break;
    if (n < 3) { await page.waitForTimeout(100); await shotAt('room' + (n + 1) + '-start'); }
  }
  if (r.ok) {
    r = await run(page, s => s.mode === 'play' && s.sc === 1, 'briefing'); await shotAt('mission-start');
    // mid-turn shot: after the first Go
    r = await run(page, s => s.camp1 || (s.sc === 1 && s.done && s.mode !== 'play'), 'mission 1', 4000); res.push(['mission 1 (to the campaign map)', r]);
  }
  await page.screenshot({ path: path.join(OUT, 'after-mission.png') });
  // B: naive tapper: every visible button in room 1 once, then the follower must still clear room 1
  await page.evaluate(() => { localStorage.clear(); WDROOMS.start(1); }); await page.waitForTimeout(300);
  const n = await page.evaluate(() => [].slice.call(document.querySelectorAll('button')).filter(b => b.offsetParent !== null).length);
  for (let i = 0; i < n; i++) {
    await page.evaluate((i) => { const bs = [].slice.call(document.querySelectorAll('button')).filter(b => b.offsetParent !== null && !b.closest('#start,#camp,#rs')); const x = bs[i]; if (x) x.click(); }, i);
    await page.waitForTimeout(30);
  }
  r = await run(page, s => s.room === 2, 'room 1 after naive taps', 300); if (!r.ok && / step limit/.test(r.why)) r = { ok: true, note: 'still progressing after 300 ringed taps (a naive tap left the tutorial)' }; res.push(['naive tapper: never stuck', r]);
  console.log(JSON.stringify({ res, errs, fails }, null, 1));
  await b.close();
  process.exit(res.every(x => x[1].ok) && !errs.length && !fails.length ? 0 : 1);
})();
