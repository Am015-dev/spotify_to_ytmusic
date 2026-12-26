// The extras in the real page, by taps, at two sizes. node extras-page-test.js [folder for pictures]   (build first: scripts/build-all.py --no-check kaiten-kitchen)
const { chromium } = require('playwright'), gx = require('../../scripts/gx-serve.js'), fs = require('fs'), OUT = process.argv[2];
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
async function run(b, url, w, hh) {
  const phone = w < 600, tag = w + 'x' + hh, c = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: phone, isMobile: phone }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const tap = async s => { const l = p.locator(s).first(); await (phone ? l.tap() : l.click()); await p.waitForTimeout(250); }, pic = k => OUT && p.screenshot({ path: OUT + '/kaiten-' + tag + '-' + k + '.png' }), ev = f => p.evaluate(f), load = async () => { await p.goto(url); await p.waitForSelector('.ttl [data-a=play]'); await p.waitForTimeout(600); };
  const flip = async () => { await tap('.exline [data-bx-open]'); await tap('#gxBoxes .bplist [data-bpsw=x1]'); await tap('#gxBoxes [data-bpback]'); };
  const book = () => ev(() => GXR.pages().map(x => x.id).includes('bowls')), start = async () => { await tap('[data-start=vs]'); await p.waitForFunction(() => G && UI.started); };
  await load(); ok(/With 1 extra: Dipping Bowls/.test(await p.innerText('.ttl')), tag + ' title says the extra'); await pic('title'); ok(await book(), tag + ' rule page while on');
  await tap('.ttl [data-a=play]'); ok(await p.locator('.exline [data-bx-open]').isVisible(), tag + ' first visit: the boxes page after one tap'); await pic('setup-on');
  await flip(); ok(/Base box only\./.test(await p.innerText('.exline')), tag + ' off with the second tap'); ok(!await book(), tag + ' no rule page while off'); await pic('setup-off');
  await load(); ok(/Base box only/.test(await p.innerText('.ttl')) && !/Bowl/.test(await p.innerText('.ttl')), tag + ' off is remembered'); await tap('.ttl [data-a=play]'); await start();
  ok(await ev(() => !('soy' in G) && G.deck.length + G.players.reduce((a, q) => a + q.hand.length, 0) === 108), tag + ' game without bowls'); await p.waitForTimeout(1500); await pic('table-off'); ok(!/bowl/i.test(await p.innerText('body')), tag + ' no word of the bowls on the table');
  await ev(() => { flushSave(); showStart(); }); await tap('[data-a=play]'); await flip(); ok(await book(), tag + ' on again: page back'); await tap('[data-a=title]'); await tap('[data-a=loadsave]'); ok(await ev(() => !('soy' in G)) && !await book(), tag + ' the running game stays without');
  await ev(() => showStart()); await tap('[data-a=play]'); await start(); ok(await ev(() => G.soy === 1 && G.deck.length + G.players.reduce((a, q) => a + q.hand.length, 0) === 112), tag + ' next game has them'); await p.waitForTimeout(1500); await pic('table-on');
  await ev(() => { flushSave(); showStart(); }); await tap('[data-a=play]'); await flip(); await tap('[data-a=title]'); await tap('[data-a=loadsave]'); ok(await ev(() => G.soy === 1) && await book(), tag + ' the running game keeps them'); ok(!errs.length, tag + ' errors ' + errs[0]); await c.close();
}
(async () => { const url = await gx.url('kaiten-kitchen'), b = await chromium.launch(); try { await Promise.all([run(b, url, 402, 724), run(b, url, 2048, 1085)]); } catch (e) { bad++; console.log('FAIL', e.message); } await b.close(); console.log('extras-page: ' + (n - bad) + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0); })();
