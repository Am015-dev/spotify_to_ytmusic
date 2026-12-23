// Plays one race for each added box on the built page to its end, by real taps from the title: phone 402x724 and laptop 2048x1146. Cards are chosen by the hint player.
// node exp-table-test.js [folder for screenshots] [box]   (python3 build.py first). Exit 1 on any fail.
const { chromium } = require('playwright'), path = require('path'), DIR = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const RACES = [{ box: 1, track: 'storm', opp: 6 }, { box: 2, track: 'pass', opp: 6 }, { box: 3, track: 'ochre', opp: 6 }, { box: 0, track: 'dune', opp: 8 }].filter(r => !process.argv[3] || r.box === +process.argv[3]);   /* box 0 = all three together */
async function one(b, r, name, w, h, touch) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: touch }), er = [], seen = {}, tag = `${name}-box${r.box || 'all'}`; p.on('pageerror', e => er.push(e.message + (e.stack || '').split('\n')[1])); p.setDefaultTimeout(8000);
  const shot = k => DIR && !seen['s' + k] ? (seen['s' + k] = 1, p.screenshot({ path: path.join(DIR, `${tag}-${k}.png`) })) : 0, tap = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); };
  await p.goto('file://' + path.join(__dirname, 'redline-rally.html') + '?seed=' + (11 + r.box)); await p.waitForTimeout(400); await tap('#optB'); await tap('#kF');
  await tap('[data-boxes="0"]'); for (const x of r.box ? [r.box] : [1, 2, 3]) await tap(`[data-box="${x}"]`);
  await tap(`[data-k=track][data-v='"${r.track}"']`); await tap('#moreD summary'); await tap(`[data-k=opp][data-v="${r.opp}"]`); await tap(`[data-k=garage][data-v='"advanced"']`); await shot('0menu'); await p.evaluate(() => { window.AIDELAY = .04; }); await tap('#raceB');
  for (let k = 0; k < 6; k++) { await p.waitForTimeout(120); if (await p.locator('.upc[data-u]').count()) { await shot('1garage'); const m = p.locator('.upc[data-u]'), t = await m.allTextContents(), i = t.findIndex(s => /Deep cool|Draft|Slipstream again/.test(s)); const l = m.nth(Math.max(0, i)); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); } }
  const t0 = Date.now(); let last = ''; await shot('2start');
  while (Date.now() - t0 < 240000) {
    const s = await p.evaluate(() => ({ over: G.over && !document.querySelector('#modal').hidden, plan: !UI.busy && G.phase === 'plan' && !!document.querySelector('#goB'), ask: UI.asking && G.pend && G.pend.t, ids: G.pend && G.pend.opts ? G.pend.opts.map(o => o.id || o.n) : [], bad: checkInvariants(G), r: G.round }));
    if (s.bad.length) er.push('count: ' + s.bad[0]); if (await p.locator('#mat .pile.disc .cd').count() > 1) er.push('more than the top card of the discard is open'); if (s.over || er.length) break;
    if (s.plan) {
      const g = await p.evaluate(() => { const q = suggestPlan(G, G.cars[0]); return { gear: q.gear, idx: q.idx, water: inSpan(G, G.cars[0].pos, 'flood'), tunnel: inSpan(G, G.cars[0].pos, 'tunnel'), gravel: onGravel(G, G.cars[0].pos, 1) }; });
      ['water', 'tunnel', 'gravel'].forEach(k => { if (g[k]) seen[k] = 1; }); if (g.water) await shot('3water'); if (g.tunnel) await shot('3tunnel'); if (g.gravel) await shot('3gravel');
      try { await tap(`#gears .g${g.gear}.gb`); } catch (e) { await p.evaluate(x => document.querySelector(`#gears .g${x}`).click(), g.gear); }
      for (const j of g.idx) await tap(`#hand .cd[data-i="${j}"]`); await tap('#goB'); await p.waitForTimeout(30); continue;
    }
    if (s.ask) { seen[s.ask] = 1; s.ids.forEach(i => { seen[i] = 1; }); const id = await p.evaluate(() => { const c = G.cars[0]; if (G.pend.t === 'react') { const a = suggestReact(G, c); return a ? a[0] === 'dig' ? 'dig' : a[0] === 'now' ? 'now' + a[1] : a[0] : null; } return G.pend.t === 'slip' ? String(aiSlipN(G, c, G.pend.opts)) : null; }), key = G => G; void key;
      if (['ice', 'draft'].includes(id)) await shot('4' + id);
      const btn = id && id !== '0' && await p.locator(`#react [data-id="${id}"]`).count() ? `#react [data-id="${id}"]` : s.ask === 'disc' ? '#discB' : ['value', 'back'].includes(s.ask) ? '#react .btn' : '#endB'; try { await p.locator(btn).first()[touch ? 'tap' : 'click']({ timeout: 1500 }); seen['did ' + id] = 1; } catch (e) { last = btn; } if (id === 'dig') { await p.waitForTimeout(60); if (await p.locator('#digB').count()) await tap('#digB'); } }
    await p.waitForTimeout(25);
  }
  await shot('9result'); const e = await p.evaluate(() => ({ over: G.over, round: G.round, place: G.rank.indexOf(0) + 1, n: G.cars.length })); await p.close();
  const ok = e.over && !er.length; console.log(ok ? 'PASS' : 'FAIL', tag, r.track, `place ${e.place} of ${e.n}, ${e.round} rounds, ${Math.round((Date.now() - t0) / 1000)} s; met:`, Object.keys(seen).filter(k => !/^(s\d|did null|did 0)/.test(k)).join(' '), er[0] || (e.over ? '' : 'not finished ' + last)); return ok;
}
async function season(b) {   /* a season of a box: start it, leave the page, come back, go on with the same event; and a season saved before the boxes existed */
  const p = await (await b.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true })).newPage(), er = []; p.on('pageerror', e => er.push(e.message)); const url = 'file://' + path.join(__dirname, 'redline-rally.html') + '?seed=3';
  await p.goto(url); await p.waitForTimeout(400); await p.locator('#seasB').tap(); await p.locator('[data-boxes="0"]').tap(); await p.locator('[data-box="1"]').tap(); await p.locator('[data-sea="4"]').tap(); await p.locator('#seaB').tap(); await p.waitForTimeout(300); const a = await p.evaluate(() => [G.event, G.exp, G.track]);
  await p.reload(); await p.waitForTimeout(400); await p.locator('#seasB').tap(); await p.locator('#seaOn').tap(); await p.waitForTimeout(300); const c = await p.evaluate(() => [G.event, G.exp, G.track]);
  await p.evaluate(() => { const ch = seasonNew({ season: 1, n: 4, seed: 1 }); delete ch.exp; delete ch.tour; ch.rows.forEach(r => { delete r.col; }); seasonSave(ch); }); await p.reload(); await p.waitForTimeout(400); await p.locator('#seasB').tap(); await p.locator('#seaOn').tap(); await p.waitForTimeout(300); const o = await p.evaluate(() => [G.event, G.exp, checkInvariants(G)]);
  const ok = !er.length && JSON.stringify([a, c, o]) === JSON.stringify([['e11', [1], 'storm'], ['e11', [1], 'storm'], ['e1', [], []]]); console.log(ok ? 'PASS' : 'FAIL', 'season left and continued', JSON.stringify([a, c, o]), er[0] || ''); return ok;
}
(async () => { const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), R = await Promise.all([season(b)].concat(RACES.flatMap(r => [one(b, r, 'phone', 402, 724, true), one(b, r, 'laptop', 2048, 1146, false)].map(x => x.catch(e => { console.log('FAIL', r.track, e.message.slice(0, 300)); return false; }))))); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
