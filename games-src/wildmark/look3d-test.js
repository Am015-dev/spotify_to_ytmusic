// The 3D look: one whole base game by real taps on phone and laptop, with and without 3D: same result, no page error, no 3D file fetched with ?look=flat, within the drawing budget;
// lost context goes back to today's map, the title gives the 3D back. python3 build.py && node look3d-test.js [phone|laptop] [folder for pictures]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { humanTurn } = require('./smoke.js'), G = path.join(__dirname, '../../games/wildmark'), OUT = process.argv[3];
(async () => {
  let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const run = async (n, look) => {
    const touch = n === 'phone', c = await b.newContext({ viewport: touch ? { width: 402, height: 724 } : { width: 2048, height: 1085 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), p = await c.newPage(), errs = [], got = []; p.setDefaultTimeout(20000);
    p.on('pageerror', e => errs.push(e.message)); const tap = s => touch ? p.locator(s).first().tap() : p.locator(s).first().click();
    await c.route('http://wm.test/**', r => { const f = new URL(r.request().url()).pathname, q = f === '/' ? path.join(__dirname, 'wildmark.html') : path.join(G, f); got.push(f); return fs.existsSync(q) && fs.statSync(q).isFile() ? r.fulfill({ path: q }) : r.fulfill({ status: 404, body: '' }); });
    await p.addInitScript(() => { let s = 77; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }); await p.goto('http://wm.test/?fast=1' + (look ? '&look=3d' : '&look=flat')); if (look) await p.waitForFunction(() => VALE);
    await tap('#quickB'); await tap('[data-act="xbase"]'); await p.evaluate(() => { const f = newGame; newGame = c => { if (c) c.seed = 21; return f(c); }; }); await tap('#goB');
    for (let t = 0; t < 20; t++) { await humanTurn(p, tap, true); if (OUT && t === 9) { await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, `test-${n}-${look ? 3 : 0}.png`) }); } }
    await p.waitForSelector('#againB'); const o = { errs, got, res: await p.evaluate(() => JSON.stringify([G.over, G.res.map(x => x.total), G.seats.map(s => Object.keys(s.env).map(c => c + s.env[c].id + s.env[c].tok).join())])) };
    if (look) { o.fin = await p.locator('.vfin image').count(); o.st = await p.evaluate(() => VALE.stats()); await tap('#againB'); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('#vale3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(500); o.back = await p.evaluate(() => !document.querySelector('#vale3d') && VK === 1 && !!document.querySelector('#map .tband') && !document.querySelector('#mk image'));
      await p.reload(); await p.waitForFunction(() => VALE); o.left = await p.evaluate(() => { newGame({ np: 2, humans: 1, ai: 'normal', seed: 3, turns: 20 }); const a = !!document.querySelector('#vale3d'); showTitle(); return new Promise(f => setTimeout(() => f(a && !document.querySelector('#vale3d')), 100)); }); }
    await c.close(); return o;
  };
  await Promise.all((process.argv[2] ? [process.argv[2]] : ['phone', 'laptop']).map(async n => { const [x, y] = await Promise.all([run(n, 1), run(n, 0)]), s = x.st, e = x.errs.concat(y.errs);
    say(JSON.parse(x.res)[0] && x.res === y.res, `${n}: whole game by taps, same result with and without 3D: ${JSON.parse(x.res)[1]}`); say(!e.length, `${n}: no page error ${e.slice(0, 2)}`); say(!y.got.some(f => /models/.test(f)), `${n}: no 3D file with ?look=flat`);
    say(s.calls <= 150 && s.tris <= 150000, `${n}: ${s.calls} draw calls, ${s.tris} triangles, ${s.geo} geometries`); say(x.fin === 1, `${n}: my valley stands in the result window`); say(x.back, `${n}: lost context gives today's map back`); say(x.left, `${n}: the title gives the 3D back`); }));
  await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
