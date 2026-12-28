// Films of the die and the great moments with a stepped clock: every picture is 1/25 s of the game, however slow the machine. node stage-film.js <scene> <phone|laptop> [seconds] [look]
// Pictures go to $OUT (default /tmp/stage). Software drawing, so nothing here measures speed.
const { chromium } = require('../node_modules/playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const [scene, dev, secs, lookArg] = process.argv.slice(2), phone = dev !== 'laptop', H = __dirname, OUT = (process.env.OUT || '/tmp/stage') + '/' + scene + '-' + (phone ? 'phone' : 'laptop'), look = lookArg || 'film';
const step = +(process.env.STEP || 40);
const SCENES = {
  die: { dice: [14], sec: 3 }, d20: { dice: [20], sec: 3.4 }, d1: { dice: [1], sec: 3.4 }, foe: { foe: 1, dice: [17], sec: 5 },
  tile: { tile: 1, sec: 4 }, enter: { enter: 1, sec: 6 }, fall: { fall: 1, dice: [19], sec: 7 }, chest: { chest: 1, dice: [18], sec: 7 }, win: { over: 1, sec: 6 }, lose: { over: 0, sec: 6 } };
(async () => {
  const S = SCENES[scene]; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(phone ? { viewport: { width: 402, height: 670 }, deviceScaleFactor: +(process.env.DPR || 1.5) } : { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500))); p.on('console', m => /error/i.test(m.type()) && console.log('LOG', m.text().slice(0, 300)));
  await p.route('http://hb.test/**', r => { const u = new URL(r.request().url()).pathname, f = u === '/' ? H + '/hoardbreakers.html' : /look3d/.test(u) ? H + '/../../games/hoardbreakers/models/look3d.js' : ''; return f ? r.fulfill({ path: f, contentType: u === '/' ? 'text/html' : 'text/javascript' }) : r.fulfill({ status: 404, body: '' }); });
  await p.clock.install();   // before the page: later it would drop the loops that wait for their next picture
  await p.goto('http://hb.test/?look=' + look); await p.waitForFunction(() => window.HB && window.HB3K, null, { timeout: 40000 });
  await p.evaluate(() => { HB.first(11); }); await p.waitForFunction(() => window.HB3, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(S => { const G = HB.state(), m = G.mons[0]; G.tut = null; G.dice = (S.dice || []).slice(); if (!S.tile) { G.heroes[0].x = 5; G.heroes[0].y = 1; } 
    if (S.fall) { m.k = G.c.foe; m.hp = 1; m.max = 6; G.heroes[0].cards.forEach(c => { c.k = m.k; }); } if (S.over === 0) G.heroes[0].hp = 0; if (S.enter) G.mons = []; HB.refresh(); }, S);
  await p.waitForTimeout(1800); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 1500));
  await p.evaluate(s => { HB3K.gap = s - 10; }, step);   // draw every picture: the slow software would skip some
  /* the great moments: on to three pictures before they begin, then only as long as they last */
  const seek = async () => { await p.evaluate(() => { HB3K.gap = 200; }); for (let i = 0; i < 400 && !await p.evaluate(want => { const f = HB3M.film(); return f && f.name === want && f.t0; }, scene); i++) await p.clock.runFor(20); await p.evaluate(s => { HB3K.gap = s - 10; }, step); };
  let k = 0; const run = async s => { for (let i = 0; i < Math.round(s * 1000 / step); i++) { await p.clock.runFor(step); await p.screenshot({ path: OUT + '/' + String(k++).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 90 }); } };
  if (S.dice && !S.foe) { await p.evaluate(() => document.querySelector('.fig.tgt').click()); if (/^d/.test(scene)) await run(.6); else await p.clock.runFor(600); await p.evaluate(() => document.querySelector('#die').click()); }
  if (S.tile) await p.evaluate(() => { const G = HB.state(); G.heroes[0].x = 1; G.heroes[0].y = 0; HB.refresh(); document.querySelector('#pTiles').click(); });
  if (S.foe) await p.evaluate(() => { HB.act({ t: 'end' }); });
  if (S.enter) await p.evaluate(() => { const o = HBE.apply; HBE.apply = (G, m) => { HBE.apply = o; const k = G.c.foe; G.mons.push({ uid: 99, k, x: 5, y: 2, hp: 6, max: 6 }); return [{ e: 'spawn', uid: 99, k, x: 5, y: 2 }, { e: 'villain', uid: 99, k }]; }; const G = HB.state(); G.heroes[0].x = 3; HB.refresh(); HB.act({ t: 'end' }); });
  if (S.over !== undefined) await p.evaluate(w => { document.querySelectorAll('.cell,.ghost,.fig.tgt').forEach(e => e.classList.contains('fig') ? e.classList.remove('tgt') : e.remove()); document.querySelector('#say').textContent = ''; HB.state().over = { win: !!w, why: 'down' }; HB.finish(); }, S.over);
  if (!/^d|foe/.test(scene)) await seek(); await run(+secs || S.sec); console.log(scene, dev, k, 'pictures', JSON.stringify(await p.evaluate(() => ({ calls: HB3K.calls, triangles: HB3K.tris })))); await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate ${1000 / step} -i ${OUT}/%04d.jpg -c:v libx264 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -crf 24 ${OUT}.mp4`);
})().catch(e => { console.log('FAILED', e.message.slice(0, 600)); process.exit(1); });
