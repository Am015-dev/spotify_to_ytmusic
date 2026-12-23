// A stop of the journey played like a player does: node journey-play-test.js 402x724 1 [win|lose|any] [look]
// Title -> Journey -> the stop on the map -> its card -> Play -> the scene -> the whole game with taps and drags -> judging -> scene -> end card -> next stop.
// Touch on phones, mouse on larger screens. My moves are the ones the Hint would give (lose: only Advance). Animations run at full speed unless ANIM=1.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [w, hh] = (process.argv[2] || '402x724').split('x').map(Number), STOP = +(process.argv[3] || 1), HOW = process.argv[4] || 'any', LOOK = process.argv[5] || 'fabric', touch = w < 900;
const OUT = process.env.OUT; const t0 = Date.now(); let taps = 0;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: w, height: hh }, hasTouch: touch, isMobile: touch })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(([n, anim]) => { try { if (localStorage.getItem('sw_seen')) return; localStorage.setItem('sw_seen', '1'); if (!anim) localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'off', ai: 'fast' })); const d = {}; for (let i = 0; i < n; i++) d[i] = { s: 1, n: 1, l: 0, w: 1 }; localStorage.setItem('sw_journey', JSON.stringify({ v: 1, lvl: 1, done: d, coins: 6 * n, own: {}, tool: null, look: {}, seen: (1 << n) - 1 })); } catch (e) { } }, [STOP - 1, !!process.env.ANIM]);
  const cdp = await pg.context().newCDPSession(pg), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p });
  const at = async (x, y, what) => { taps++; if (touch) { await T('touchStart', [{ x, y }]); await T('touchEnd', []); await pg.waitForTimeout(40); } else await pg.mouse.click(x, y); };
  const tap = async (sel, text) => { // the thing must be there, on the screen, and on top where the finger lands
    const q = await pg.waitForFunction(([s, t]) => { const e = [...document.querySelectorAll(s)].filter(x => (!t || x.textContent.trim().startsWith(t)) && x.offsetWidth)[0]; if (!e) return 0; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return 0; const o = document.elementFromPoint(x, y); return o && (e === o || e.contains(o) || o.contains(e)) ? { x, y } : 0; }, [sel, text || ''], { timeout: 9000 }).catch(async () => { if (OUT) await pg.screenshot({ path: path.join(OUT, 'stuck.png') }); throw new Error('cannot tap ' + sel + ' ' + (text || '')); });
    const p = await q.jsonValue(); await at(p.x, p.y); };
  const shot = async n => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await pg.screenshot({ path: path.join(OUT, w + '-' + STOP + '-' + n + '.jpg'), type: 'jpeg', quality: 80 }); } };
  const drag = async (x0, y0, x1, y1) => { taps++; if (!touch) { await pg.mouse.move(x0, y0); await pg.mouse.down(); await pg.mouse.move(x1, y1, { steps: 4 }); await pg.mouse.up(); return; } await T('touchStart', [{ x: x0, y: y0 }]); for (let i = 1; i <= 8; i++) { const f = Math.min(1, i / 5); await T('touchMove', [{ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f + i % 2 }]); await pg.waitForTimeout(12); } await T('touchEnd', []); await pg.waitForTimeout(420); };
  await pg.goto('file://' + path.join(__dirname, 'stitchwise.html') + '?look=' + LOOK); await tap('#start [data-a=journey]'); await pg.waitForTimeout(500); await shot('map');
  await tap('#jymap .jy-stop:nth-of-type(' + STOP + ')'); await shot('card'); await tap('#jymap .jy-btn.go', 'Play');
  const skip = async () => { await pg.waitForFunction(() => [...document.querySelectorAll('button')].some(e => e.textContent.trim() === 'Skip' && e.offsetWidth), null, { timeout: 9000 }); await shot('scene' + taps); await pg.waitForTimeout(150); await tap('button', 'Skip'); await pg.waitForTimeout(150); };
  await skip(); let n = 0;
  for (; n < 140; n++) {
    const wait = async () => { for (let k = 0; k < 60; k++) { const v = await pg.waitForFunction(() => document.querySelector('#rvrest') ? 'rest' : window.G && (G.over || (!UI.busy && isHuman(swWho(G)))), null, { timeout: 30000 }).catch(async () => { throw new Error('stands still after ' + n + ' turns'); }); if (await v.jsonValue() !== 'rest') return; await tap('#rvrest'); } }; await wait();   // "Tap to go on" after a move of the rival
    const m = await pg.evaluate(how => { if (G.over) return null; if (how === 'lose' && !G.pend) return { t: 'adv' }; const m = aiMove(G, G.pend ? 'normal' : 'hard', () => .5); return m; }, HOW); if (!m) break;
    if (n === 6 || n === 14) await shot('turn' + n);
    if (m.t === 'tool') { await tap('[data-a=jytool]'); await tap('[data-a=jyuse]'); await pg.waitForTimeout(60); continue; }
    if (m.t === 'adv') { await tap('[data-a=adv]'); continue; }
    if (m.t === 'leather') { const c = await (await pg.$$('#quilt .qc'))[m.y * 9 + m.x].boundingBox(); await at(c.x + c.width / 2, c.y + c.height / 2); continue; }
    await tap('#offers .offer[data-k="' + m.k + '"]'); await pg.waitForSelector('#ghost', { timeout: 4000 });
    for (let i = 0; i < 9 && await pg.evaluate(() => UI.o) !== m.o; i++) await tap(i === 4 ? '[data-a=flip]' : '[data-a=rot]');
    const q = await (await pg.$('#quilt')).boundingBox(), g = await pg.evaluate(() => ({ at: [UI.gx + Math.floor(bbox(curCells())[0] / 2) + .5, UI.gy + Math.floor(bbox(curCells())[1] / 2) + .5], b: bbox(curCells()), cs: UI.cs, l: $('#quilt').clientLeft }));
    const to = [m.x + Math.floor(g.b[0] / 2) + .5, m.y + Math.floor(g.b[1] / 2) + (touch ? 2 : 0) + .5]; if (to.join() === g.at.join()) g.at[0] += g.at[0] > 4 ? -1 : 1;   // a drag has to move: a tap turns the patch
    if (await pg.evaluate(m => UI.gx !== m.x || UI.gy !== m.y, m)) await drag(q.x + g.l + g.at[0] * g.cs, q.y + g.l + g.at[1] * g.cs, q.x + g.l + (m.x + Math.floor(g.b[0] / 2) + .5) * g.cs, q.y + g.l + (m.y + Math.floor(g.b[1] / 2) + (touch ? 2 : 0) + .5) * g.cs);
    const where = await pg.evaluate(() => [UI.o, UI.gx, UI.gy]); if (where.join() !== [m.o, m.x, m.y].join() && !(touch && m.y + g.b[1] > 6)) throw new Error('patch lies at ' + where + ', wanted ' + [m.o, m.x, m.y]);
    if (!await pg.evaluate(() => ghostOk())) { await tap('[data-a=cancel]'); await tap('[data-a=adv]'); continue; } await tap('[data-a=sew]');
  }
  const res = await pg.evaluate(() => ({ won: swWinner(G) === 0, me: swScore(G, 0).total, he: swScore(G, 1).total, chk: swCheck(G) })); if (res.chk) throw new Error(res.chk);
  await pg.waitForFunction(() => document.querySelector('#rvrest') || document.querySelector('#rs .rvban.on'), null, { timeout: 15000 }); if (await pg.$('#rvrest')) await tap('#rvrest'); await pg.waitForSelector('#rs .rvban.on', { timeout: 15000 }); await shot('judging'); await tap('#rs button', 'Continue'); await skip(); await pg.waitForSelector('#jymap .jy-end'); await pg.waitForTimeout(300); await shot('end');
  const txt = await pg.$eval('#jymap .jy-end h2', e => e.textContent), st = await pg.evaluate(i => JY.progress().done[i], STOP - 1);
  if (/You win/.test(txt) !== res.won || (st.w >= 0) !== res.won) throw new Error('end card says "' + txt + '", engine says won ' + res.won);
  if (res.won && STOP === 30) await tap('#jymap .jy-end .jy-btn', 'Map'); else await tap('#jymap .jy-end .jy-btn.go'); if (res.won && STOP < 30) { await pg.waitForFunction(n => { const h = document.querySelector('#jymap .jy-stopcard small'); return h && h.textContent.startsWith('Stop ' + n); }, STOP + 1, { timeout: 9000 }); await shot('next'); } else if (!res.won) await pg.waitForFunction(() => G && !G.over);
  if (errs.length) throw new Error('page errors: ' + errs.join(' | '));
  console.log('PASS stop ' + STOP + ' at ' + w + 'x' + hh + ' (' + LOOK + '): ' + (res.won ? 'won ' : 'lost ') + res.me + ' : ' + res.he + ', ' + n + ' turns of mine, ' + taps + ' taps, ' + Math.round((Date.now() - t0) / 1000) + ' s'); await b.close();
})().catch(e => { console.log('FAIL stop ' + STOP + ' at ' + w + 'x' + hh + ': ' + e.message); process.exit(1); });
