// A finger that plays the page: it taps the start line, drags back from the disc and lets go. Only the screen is touched; the engine is asked where to pull.
async function shot(P, level, o = {}) {
  const { page, finger } = P, wait = ms => page.waitForTimeout(ms);
  const m = await page.evaluate(l => { const G = FRP.G(), s = l && l.a != null ? l : l === 'random' ? FireEngine.randomShot(G, Math.random) : FireAI.move(G, l).shot, p = FRT.at(Math.sin(s.a * Math.PI / 180) * FireEngine.B.START, -Math.cos(s.a * Math.PI / 180) * FireEngine.B.START); return { s, p }; }, level);
  if (Math.abs(m.s.a) > 1) { await P.tap(m.p.x, m.p.y); await wait(60); }
  const t = await page.evaluate(({ s }) => { // where must the finger let go, so that the pull means this shot?
    const G = FRP.G(), d = FRT.T.items.find(i => i.where === 'me'), c = FRT.at(d.x, d.y, 5), a = Math.atan2(d.x, -d.y) * 180 / Math.PI, k = (FRT.at(16, -305).x - FRT.at(-16, -305).x) / 32; FireInput.IN.PULL = 190 / k; FireInput.IN.DEAD = 14 / k; let best = null, W = innerWidth, H = innerHeight, all = [];
    for (const c0 of [c, { x: W * .3, y: FRT.box().y1 + 24 }, { x: W * .7, y: FRT.box().y1 + 24 }]) { const from = FRT.pick(c0.x, c0.y), out = Math.hypot(c0.x - c.x, c0.y - c.y) > 1;
    const cost = (x, y) => { const q = FireInput.dragBack(G, a, from, FRT.pick(x, y)); return q ? Math.abs(q.dir - s.dir) / 1.5 + Math.abs(Math.log(q.v / s.v)) * 12 : 1e9; };
    for (let step = 12, x0 = 4, x1 = W - 4, y0 = c0.y - 60, y1 = H - 3; step >= .4; step /= 3) { best = null; for (let x = x0; x <= x1; x += step) for (let y = y0; y <= y1; y += step) { const e = cost(x, y); if (!best || e < best.e) best = { x, y, e }; } x0 = Math.max(4, best.x - step * 1.5); x1 = Math.min(W - 4, best.x + step * 1.5); y0 = best.y - step * 1.5; y1 = Math.min(H - 3, best.y + step * 1.5); }
      all.push({ from: c0, to: best, s, e: best.e + (out ? 1.5 : 0) }); }
    return all.sort((x, y) => x.e - y.e)[0];
  }, m);
  const back = await page.evaluate(() => { const d = FRT.T.items.find(i => i.where === 'me'), r = Math.hypot(d.x, d.y), a = FRT.at(d.x, d.y, 5), b = FRT.at(d.x * (r + 30) / r, d.y * (r + 30) / r, 5), l = Math.hypot(b.x - a.x, b.y - a.y); return { x: (b.x - a.x) / l * 12, y: (b.y - a.y) / l * 12 }; });
  await finger.down(t.from.x, t.from.y); await finger.move(t.from.x + back.x, t.from.y + back.y); await wait(12);   // first straight back, as a hand does
  for (let i = 1; i <= 5; i++) { await finger.move(t.from.x + (t.to.x - t.from.x) * i / 5 * (i < 2 ? .9 : 1), t.from.y + (t.to.y - t.from.y) * i / 5); await wait(12); }
  if (o.hold) await o.hold(t); await finger.up(); return t;
}
const mine = P => P.page.waitForFunction(() => FRP.state().busy === 'me' && !FRT.busy() || !document.getElementById('card').hidden, null, { timeout: 120000, polling: 60 });
module.exports = { shot, mine };
