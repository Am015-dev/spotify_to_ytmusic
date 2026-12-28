// Many shots by a real finger and by the engine, with taps on menu, rules and speed-up and reloads; a watchdog reports when nothing changes for 5 s and no input is awaited.
// node tools/stress.js [pages] [seconds]     PROBE=1: also counts frames stamped earlier than the moment they were asked for
const { open } = require('./page.js'), { shot } = require('./hand.js'), [, , N = 6, SEC = 60] = process.argv;
const probe = () => { const r = window.requestAnimationFrame.bind(window); window.EARLY = 0; window.requestAnimationFrame = f => { const t = performance.now(); return r(ts => { if (ts < t) window.EARLY++; f(ts); }); }; };
const state = () => { const F = FRT, G = FRP.G(), vis = e => e && !e.hidden && e.getClientRects().length > 0, card = vis(document.getElementById('card')), over = !!document.querySelector('.gxs-root,.gxj-card'), door = document.body.classList.contains('door');
  const busy = G ? FRP.state().busy : false; return { awaits: card || over || door || !G || busy === 'me' && !F.busy(), sig: !G ? '' : JSON.stringify([busy, FRP.state().shots, document.getElementById('say').textContent, F.T.items.map(d => [d.x | 0, d.y | 0, d.z | 0]), F.T.hand && [F.T.hand.ang, F.T.hand.pull], F.T.zoom && F.T.zoom.k]), busy, jobs: F && F.busy(), shots: G && FRP.state().shots, say: document.getElementById('say').textContent, card, over }; };
async function one(k, look, size) {
  const P = await open(size, { look, px: .15 }), { page } = P, out = { k, look, size, shots: 0, reloads: 0, stuck: [], errs: P.errs, early: 0 }, end = Date.now() + SEC * 1000, ev8 = k % 2 === 0;
  if (process.env.PROBE) await page.addInitScript(probe);
  const begin = async () => { await page.evaluate(() => { GX.setPref('anim', 'fast'); GX.setPref('ai', 'fast'); }); await page.evaluate(ev8 => { if (ev8) { const d = CAMPAIGN.chapters[7], s = d.setup; FRO.go(() => FRP.start({ players: s.players, rules: s.rules, change: s.change, who: s.who.concat(['korbin', 'resi', 'tilo']).slice(0, 3), level: s.s.medium, slot: 'journey', done: 'FRJdone', stop: d.id })); } else FRO.go(() => FRP.start(FRO.game())); }, ev8); };
  const reload = async () => { await page.reload(); await page.waitForFunction(() => document.documentElement.classList.contains('ready')); await page.evaluate(() => { GX.setPref('anim', 'fast'); GX.setPref('ai', 'fast'); }); if (!await page.evaluate(ev8 => new Promise(ok => { FRO.go(() => ok(FRP.resume(ev8 ? 'journey' : undefined))); }), ev8)) await begin(); };
  await page.reload(); await page.waitForFunction(() => document.documentElement.classList.contains('ready')); await begin();
  let last = '', since = Date.now();
  while (Date.now() < end) {
    try {
      const s = await page.evaluate(state); if (process.env.DBG && Math.random() < .03) console.log(JSON.stringify(Object.assign({}, s, { sig: 0 })));
      if (s.sig !== last || s.awaits) { last = s.sig; since = Date.now(); } else if (Date.now() - since > 5000) { out.stuck.push(Object.assign(s, { sig: undefined, err: P.errs.slice(-2) })); await reload(); since = Date.now(); continue; }
      const r = Math.random();
      if (s.card) await page.locator('#card button').first().click({ timeout: 1000 }).catch(() => 0);
      else if (s.over) { await page.evaluate(() => FRP.leave()); await begin(); }
      else if (await page.evaluate(() => !FRP.G() || FRP.G().over)) await begin();
      else if (s.busy === 'me' && !s.jobs) { if (await page.evaluate(() => !!(GX.open || GXR.isOpen()))) await page.evaluate(() => { GX.close(); GXR.close(); }); if (r < .7) await shot(P, 'random'); else await page.evaluate(() => { const G = FRP.G(); FRP.shoot(FireEngine.randomShot(G, Math.random)); }); out.shots++; }
      else if (r < .03) { await page.locator('#menub').click({ timeout: 1000 }).catch(() => 0); await page.waitForTimeout(200); await page.evaluate(() => GX.close()); }
      else if (r < .05) { await page.locator('#helpb').click({ timeout: 1000 }).catch(() => 0); await page.waitForTimeout(200); await page.evaluate(() => GXR.close()); }
      else if (r < .12) { const v = page.viewportSize(); await P.tap(v.width / 2, v.height / 2); }
      else if (r < .13) { out.early += await page.evaluate(() => window.EARLY || 0); out.reloads++; await reload(); }
      await page.waitForTimeout(40);
    } catch (e) { out.stuck.push({ test: e.message.slice(0, 200) }); await reload().catch(() => 0); since = Date.now(); }
  }
  out.early += await page.evaluate(() => window.EARLY || 0); out.errs = [...new Set(P.errs)].slice(0, 4); await P.close(); return out;
}
(async () => { const all = await Promise.all(Array.from({ length: +N }, (_, k) => one(k, k % 4 < 2 ? 'flat' : '3d', k % 3 ? 'phone' : 'laptop768'))); all.forEach(o => console.log(JSON.stringify(o))); process.exit(all.some(o => o.stuck.length || o.errs.length) ? 1 : 0); })();
