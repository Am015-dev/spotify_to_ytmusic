// Phone frame rate while the director plays shots (glides, walks, battle beats): a real-speed full-map chapter, both sides by the computer,
// rAF intervals recorded only while a shot or the glide home runs. node tools/dir-fps.js [W=402] [H=874] [ms=40000] -> {fps, p95Ms, worstMs, frames}
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), MS = +(process.argv[4] || 40000);
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + '?fx=1'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.setItem('gw-played', '1'); const ch = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(x => x.id === 'c06')[0])), feats = CAMPX.featsUpTo(CAMPAIGN, 'c06');
    startGame({ side: 'D', seed: 7, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, ch, {}, null, feats); } });
    window.__f = []; let last = 0; const tick = t => { if (last && window.DIR && DIR.busy()) __f.push(t - last); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    setInterval(() => { try { if (DIR.busy() || !T2.myTurn()) return; if (SIMPLE.pending) { const P = SIMPLE.pending; if (P === 'hunt') { SIMPLE.pending = null; apply(validMoves(G).filter(x => x.t === 'hunt')[0] || AI.move(G, 'hard'), false); } else SIMPLE.act(P === 'roll' ? 'roll' : P === 'check' ? 'next' : 'cont'); return; } const m = AI.move(G, 'hard'); if (m) { T2.sel = -1; T2.from = null; SIMPLE.cur = null; apply(m, false); } } catch (e) { } }, 900);
    setInterval(() => { try { if (SIMPLE.pending && !DIR.busy()) { const P = SIMPLE.pending; if (P !== 'hunt') SIMPLE.act(P === 'roll' ? 'roll' : P === 'check' ? 'next' : 'cont'); } } catch (e) { } }, 1500); });
  await p.waitForTimeout(MS);
  const f = await p.evaluate(() => __f.slice()); f.sort((a, c) => a - c);
  const avg = f.reduce((a, x) => a + x, 0) / Math.max(1, f.length);
  console.log(JSON.stringify({ fps: +(1000 / avg).toFixed(1), p95Ms: +(f[Math.floor(f.length * .95)] || 0).toFixed(1), worstMs: +(f[f.length - 1] || 0).toFixed(1), frames: f.length }));
  await b.close();
})();
