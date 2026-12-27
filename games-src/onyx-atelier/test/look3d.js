// ?look=3d: one whole game by taps on phone and laptop, with and without 3D: no page error, the same seeded result, no extra download without it;
// then: no file, no WebGL, a lost context and reduced motion each leave a table that works. node test/look3d.js [seed] [phone|laptop|falls]
const { chromium } = require('../../node_modules/playwright'), path = require('path');
const SEED = +process.argv[2] || 11, PART = process.argv[3], PAGE = 'file://' + path.join(__dirname, '..', 'onyx-atelier.html'), FILE = path.join(__dirname, '..', '..', '..', 'games', 'onyx-atelier', 'models', 'look3d.js');
const SIZE = { phone: { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 2048, height: 1085 } } };
let b; const bad = [];
async function open(size, look, o = {}) {
  const c = await b.newContext({ ...SIZE[size], reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.errs = []; p.asked = 0; p.on('pageerror', e => p.errs.push(String(e.stack).slice(0, 200)));
  await p.route('**/models/look3d.js*', r => { p.asked++; return o.nofile ? r.abort() : r.fulfill({ path: FILE, contentType: 'text/javascript' }); });
  await p.addInitScript(n => { localStorage.setItem('oa_seen', '1'); window.AIDELAY = 0; if (n) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return /webgl/.test(t) ? null : g.call(this, t, a); }; } }, !!o.nogl);
  await p.goto(PAGE + (look ? '?look=3d' : '')); if (look && !o.nofile && !o.nogl) await p.waitForFunction(() => window.ONYX3D, null, { timeout: 60000 }); else await p.waitForTimeout(600);
  await p.evaluate(s => OA_TEST.newGame('normal', s, 0), SEED); return p; }
async function game(size, look) {
  const p = await open(size, look), tap = async s => { let q, was = ''; for (let i = 0; i < 80 && !q; i++) { q = await p.evaluate(s => { const w = document.querySelector('#win'); if (w && w.getAnimations({ subtree: true }).some(a => a.playState === 'running')) return null; for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = r.width && document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return [x, y]; } return null; }, s); if (String(q) !== was) { was = String(q); q = null; } if (!q) await p.waitForTimeout(60); } if (!q) throw Error('cannot be touched: ' + s); size === 'phone' ? await p.touchscreen.tap(q[0], q[1]) : await p.mouse.click(q[0], q[1]); };   // a real finger on the middle of the thing, if nothing covers it and it lies still
  const mkt = async s => { if (!await p.locator(s).first().isVisible().catch(() => false)) await tap('#dock [data-w="mkt"]'); }, SH = ':is(#sheet,.modal)'; let n = 0, calls = 0, tris = 0;
  while (n < 200) {
    await p.waitForFunction(() => { const U = OA_TEST.U; return U.G.over || U.G.turn === 0 && !U.busy; }, null, { timeout: 20000 });
    const m = await p.evaluate(() => { const G = OA_TEST.U.G; if (G.over) return null; const r = OAI.pick(OA_TEST.E.clone(G), 'normal'); return Array.isArray(r) ? r[0] : r; }); if (!m) break; n++;
    if (look) { const i = await p.evaluate(() => ONYX3D.info()), t = i.tray || [0, 0], q = i.case || [0, 0]; calls = Math.max(calls, t[0] + 2 * q[0]); tris = Math.max(tris, t[1] + 2 * q[1]); }
    const at = JSON.stringify(await p.evaluate(() => [OA_TEST.U.G.board, OA_TEST.U.G.pend, OA_TEST.U.G.pl, OA_TEST.U.G.n]));
    if (m.t === 'take') { for (const c of m.cells) await tap(`#board [data-cell="${c}"]`); await tap('#takebtn'); }
    else if (m.t === 'reserve') { await tap(`#board [data-cell="${m.gold}"]`); const s = m.deck ? `[data-deck="${m.l}"]` : `.card[data-l="${m.l}"][data-i="${m.i}"]`; await mkt(s); await tap(s); }
    else if (m.t === 'buy' && m.res === undefined) { const s = `.card[data-l="${m.l}"][data-i="${m.i}"]`; await mkt(s); await tap(s); await tap(SH + ' [data-buy]'); }
    else if (m.t === 'buy') { await tap('#resbtn'); await tap(`${SH} [data-r="${m.res}"]`); await tap(SH + ' [data-buy]'); }
    else if (['wild', 'disc', 'steal'].includes(m.t)) await tap(`#ask .col[data-c="${m.c}"]`);
    else if (m.t === 'tok') await tap(`#board [data-cell="${m.cell}"]`);
    else if (m.t === 'royal') await tap(`[data-pick="${m.id}"]`);
    else if (m.t === 'fav') { await tap('[data-fav]'); await tap(`#board [data-cell="${m.cell}"]`); }
    else if (m.t === 'refill') await tap('#refillbtn');
    else throw Error('no tap for ' + JSON.stringify(m));
    await p.waitForFunction(a => JSON.stringify([OA_TEST.U.G.board, OA_TEST.U.G.pend, OA_TEST.U.G.pl, OA_TEST.U.G.n]) !== a, at, { timeout: 8000 }).catch(async () => { await p.screenshot({ path: '/tmp/look3d-stuck.png' }); throw Error(size + (look ? ' 3D' : ' today') + ', turn ' + n + ': nothing happened after ' + JSON.stringify(m)); });
  }
  const end = await p.evaluate(() => JSON.stringify([OA_TEST.U.G.over, OA_TEST.U.G.n, OA_TEST.U.G.board, OA_TEST.U.G.pl])); if (p.errs.length) bad.push(size + ' page errors ' + p.errs); if (!look && p.asked) bad.push('file fetched without ?look=3d'); await p.context().close();
  return { size, look, turns: n, calls, tris, end }; }
async function fallback(name, o) { const p = await open('phone', true, o); if (name === 'lost context') { await p.evaluate(() => { O3.R.forceContextLoss(); }); await p.waitForTimeout(500); }
  if (name === 'reduced motion') { await p.waitForTimeout(500); }
  const c = await p.evaluate(() => OA_TEST.E.validMoves(OA_TEST.U.G).find(m => m.t === 'take' && m.cells.length === 1).cells[0]); await p.tap(`.cell[data-cell="${c}"]`); await p.tap('#takebtn'); await p.waitForFunction(() => OA_TEST.U.G.n > 0, null, { timeout: 8000 });
  const on = await p.evaluate(() => document.documentElement.classList.contains('l3')), seen = await p.evaluate(() => { const g = document.querySelector('.cell>.gm'); return +getComputedStyle(g).opacity; }); const want = name === 'reduced motion';
  if (on !== want || !want && seen !== 1 || p.errs.length) bad.push(name + ': 3D ' + on + ' flat gems ' + seen + ' ' + p.errs); console.log(name + ': ok to play, ' + (on ? '3D' : "today's view")); await p.context().close(); }
(async () => { b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const on = k => !PART || PART === k, r = await Promise.all([].concat(on('phone') ? [game('phone', 0), game('phone', 1)] : [], on('laptop') ? [game('laptop', 0), game('laptop', 1)] : [], on('falls') ? [fallback('no file', { nofile: 1 }), fallback('no WebGL', { nogl: 1 }), fallback('lost context', {}), fallback('reduced motion', { calm: 1 })] : [])).catch(e => { bad.push(e.message); return []; });
  r.filter(Boolean).forEach(x => { console.log(x.size, JSON.parse(x.end)[1] + ' moves', x.look ? '3D' : 'today', 'turns ' + x.turns, 'calls ' + x.calls, 'triangles ' + x.tris); if (x.end !== r.find(Boolean).end) bad.push(x.size + ' ' + x.look + ': another result'); if (!JSON.parse(x.end)[0]) bad.push(x.size + ': not finished'); if (x.calls > 150 || x.tris > 150000) bad.push('too heavy'); });
  await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('\n') : 'look3d: ok'); process.exit(bad.length ? 1 : 0); })();
