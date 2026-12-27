// First game in the real page, by touch: node first-ui-test.js   (needs a build; GX_URL or a private server). Phone and laptop side by side.
// Free choice from the first tap, one line of 12 words or fewer, Undo, Again, reload in the middle, stage windows, skip, the full game at the end.
const { chromium } = require('playwright'); const path = require('path'), gx = require('../../scripts/gx-serve.js');
const bad = [];
async function run(b, url, W, H) {
  const tag = W + 'x' + H, ok = (c, m) => { if (!c) bad.push(tag + ': ' + m); };
  const cx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 600, hasTouch: true }), p = await cx.newPage(); p.on('pageerror', e => bad.push(tag + ' PAGE ERROR ' + e.message));
  await p.goto(url); await p.waitForFunction(() => document.querySelector('#start [data-a=first]'));
  const step = m => process.env.V && console.log(tag, m); const quick = () => p.evaluate(() => { AIDELAY = 1; hold = anim = tallyPop = () => Promise.resolve(); });
  const tap = async s => { const e = p.locator(s).locator('visible=true').first(); await e.tap({ timeout: 5000 }); };
  const mine = () => p.waitForFunction(() => canPick() && !document.documentElement.classList.contains('kkmoving') || document.querySelector('.fgend, [data-a=fgres]'), null, { timeout: 15000 });
  await tap('[data-a=first]'); await quick(); const lines = new Set(); let choices = 0;
  const check = async () => { const s = await p.evaluate(() => { const e = document.querySelector('#prompt'), r = e.getBoundingClientRect(), k = document.querySelector('#prompt .kt'); return { t: e.innerText.trim(), cut: k ? k.scrollHeight - k.clientHeight : 0, in: r.left >= 0 && r.right <= innerWidth, out: [...document.querySelectorAll('#belt .hc')].filter(x => { const q = x.getBoundingClientRect(); return q.left < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2; }).length }; });
    lines.add(s.t); ok(s.t && s.t.split(/\s+/).length <= 12, 'line: "' + s.t + '"'); ok(s.cut <= 1 && s.in, 'line cut off: ' + s.t); ok(!s.out, s.out + ' dishes off screen'); };
  const pick = async n => { choices++; step("pick " + choices); await tap('#belt .hc >> nth=' + n); };
  await mine(); await check(); await pick(2); await mine(); await check();
  const turn = () => p.evaluate(() => G.round + '.' + G.turn);
  ok(await turn() === '1.2', 'second turn expected, got ' + await turn());
  await tap('[data-a=replay]'); await p.waitForTimeout(150); await mine(); ok(await turn() === '1.2', 'Again changed the game: ' + await turn());
  await tap('[data-a=undo]'); await mine(); ok(await turn() === '1.1', 'Undo did not take the turn back'); ok(!await p.locator('[data-a=undo]').count(), 'Undo still offered at the start'); await pick(0); await mine();
  const was = await p.evaluate(() => [G.round, G.turn, G.players[0].table.length, FG.line].join()); await p.reload(); await p.waitForFunction(() => document.querySelector('#start [data-a=first]'));
  ok(/stage 1 of 4/.test(await p.innerText('#start [data-a=first]')), 'title does not offer to go on'); await tap('[data-a=first]'); await quick(); await mine();
  ok(await p.evaluate(() => [G.round, G.turn, G.players[0].table.length, FG.line].join()) === was, 'reload lost the table');
  const stage = async () => { for (let i = 0; i < 12; i++) { await mine(); if (await p.locator('[data-a=fgres]').count()) { ok(!await p.locator('.fgend').count(), 'the stage window opened over the table'); await tap('[data-a=fgres]'); } if (await p.locator('.fgend').count()) return; await check(); await pick(0); await p.waitForTimeout(60); } };
  await stage(); ok(await p.locator('.fgend').count(), 'no end of stage 1'); ok(/You|Odile|level/.test(await p.innerText('.fgv')), 'no verdict'); await tap('[data-a=fgnext]'); await mine(); ok(await p.evaluate(() => FG.stage === 2 && G.round === 2 && G.turn === 1), 'stage 2 did not start');
  await stage(); await tap('[data-a=fgskip]'); await p.waitForTimeout(200); ok(/Stage 3/i.test(await p.innerText('.fgend')), 'skip did not play stage 3 out'); ok(!await p.evaluate(() => KK.FIRST && G.phase !== 'over'), 'stage 3 not over');
  await tap('[data-a=fgnext]'); await mine(); ok(await p.evaluate(() => FG.stage === 4 && G.np === 3 && !G.deals && G.hand === 9), 'stage 4 is not the full game'); await check(); await pick(1); await mine(); await check();
  console.log(tag + ': ' + choices + ' free picks, ' + lines.size + ' different lines'); await cx.close();
}
(async () => { const url = (process.env.GX_URL ? process.env.GX_URL + '/kaiten-kitchen/' : await gx.url('kaiten-kitchen', { file: path.join(__dirname, 'kaiten.html') })); const b = await chromium.launch({ args: ['--no-sandbox'] });
  await Promise.all([[402, 724], [2048, 1085], [375, 667], [1366, 768]].map(s => run(b, url, s[0], s[1]).catch(e => bad.push(s.join('x') + ' CRASH ' + e.message.split('\n')[0]))));
  await b.close(); console.log(bad.length ? 'FAIL\n  ' + bad.join('\n  ') : 'PASS first game in the page'); process.exit(bad.length ? 1 : 0); })();
