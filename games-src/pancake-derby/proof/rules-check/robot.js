// Plays the built page by robot: every rule once as a set-up case, then whole games touching every button.
// node proof/rules-check/robot.js <folder that holds pancake-derby/> [shots folder]
const { chromium, devices } = require('../../../node_modules/playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2]), SHOTS = process.argv[3];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), p = await (await b.newContext({ ...devices['iPhone 17'] || devices['iPhone 15 Pro'], viewport: { width: 402, height: 874 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/pancake-derby/?speed=12`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 });
  await p.evaluate(() => localStorage.setItem('pancake-derby-new-boxes', '1'));
  const shot = async n => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '.png') }); };
  // ---- one case a rule: the state is laid, saved, resumed; the touch is made on the page; then what stands there ----
  const lay = (o) => p.evaluate(o => { const E = PancakeDerby, G = E.newGame({ seats: o.seats || 4, seed: 1, starter: 0, photo: !!o.photo, places: !!o.places }); G.track = Array(18).fill(''); for (const k in o.t) G.track[k] = o.t[k]; G.starter = G.turn = 0; (o.coins || []).forEach((c, i) => G.p[i].coins = c); for (const k in o.p || {}) Object.assign(G.p[k], o.p[k]); if (o.out) G.out = o.out.map(d => ({ d, n: 1 })); if (o.cam) G.cam = o.cam; if (o.first) G.first = o.first;
    if (o.die !== undefined) for (let r = 1; r < 9000; r++) { const H = JSON.parse(JSON.stringify(G)); H.rng = r; const s = E.act(H, { a: 'shake' })[0]; if (s.die === o.die && s.n === o.n && (!o.face || s.face === o.face)) { G.rng = r; break; } }
    localStorage.setItem('pancake-derby-game-v1', JSON.stringify({ G, cfg: { seats: G.seats, level: 'easy' }, sum: G.p.map(() => ({ ticket: 0, nap: 0, race: 0, cam: 0 })) })); PDC.shut('left'); document.body.dataset.scr = 'play'; PDG.resume(); }, o);
  const mine = () => p.waitForFunction(() => PDG.mine(), null, { timeout: 30000 });
  const tap = s => p.click(s, { timeout: 8000 });
  const after = () => p.evaluate(() => { const G = PDG.G(), w = document.querySelector('#win'); return { track: Object.fromEntries(G.track.map((s, i) => [i, s]).filter(x => x[1])), coins: G.p.map(q => q.coins), leg: G.leg, phase: G.phase, starter: G.starter, say: document.querySelector('#say').textContent, win: w.hidden ? '' : w.innerText.replace(/\s+/g, ' ').slice(0, 260), winners: G.winners, cam: G.cam, tickets: G.p[0].tickets }; });
  const cases = [];
  const run = async (name, o, touches, name2) => { try { await lay(o); await mine(); for (const t of touches) await tap(t); await p.waitForFunction(() => PDG.mine() || !document.querySelector('#win').hidden, null, { timeout: 30000 }); const a = await after(); cases.push([name, a]); if (name2) await shot(name2); } catch (e) { cases.push([name, { FAILED: e.message.split('\n')[0] }]); } };
  const shake = '#row1 [data-a="shake"]';
  await run('riders are carried, the unit lands on top', { t: { 3: '012', 5: '3', 12: '4', 15: '5', 14: '6' }, die: 1, n: 2 }, [shake]);
  await run('crumbs: 1 back, underneath, owner gets 1', { t: { 3: '0', 4: '12', 12: '34', 15: '5', 14: '6' }, p: { 2: { nap: { at: 5, side: 'crumbs' } } }, die: 0, n: 2 }, [shake]);
  await run('waffle exception 1: only the carrier runs', { t: { 3: '012', 4: '34', 9: '5', 12: '6' }, die: 5, n: 1, face: 'dark' }, [shake]);
  await run('waffle exception 1 against the colour', { t: { 3: '012', 9: '53', 4: '4', 12: '6' }, die: 5, n: 1, face: 'light' }, [shake]);
  await run('waffle exception 2: the upper one runs', { t: { 3: '01234', 9: '56' }, die: 5, n: 1, face: 'dark' }, [shake]);
  await run('a waffle carries pancakes back over the start: game ends, they are last', { t: { 1: '50', 3: '1234', 12: '6' }, die: 5, n: 1, face: 'dark' }, [shake], 'over-backwards');
  await run('a tie for the lead inside one stack: the upper one leads', { t: { 9: '01234', 15: '56' }, p: { 0: { tickets: [{ c: 4, v: 5 }] } }, out: [0, 1, 2, 3], die: 4, n: 1 }, [shake], 'leg-count');
  await run('leg ends with one die left, next starter is left of the last shaker', { t: { 3: '012', 5: '34', 15: '56' }, out: [0, 1, 2, 3], die: 4, n: 1 }, [shake]);
  await run('debt: nobody under 0', { coins: [1], t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' }, p: { 0: { tickets: [{ c: 0, v: 5 }, { c: 0, v: 3 }, { c: 0, v: 2 }] } }, out: [1, 2, 3, 4], die: 0, n: 1 }, [shake]);
  await run('camera: 1 coin a pancake of the group', { photo: true, t: { 3: '012', 4: '3', 12: '4', 15: '56' }, cam: { s: 0, at: 5 }, die: 0, n: 2 }, [shake]);
  // finish cards in the order laid
  try { await lay({ seats: 4, t: { 16: '12', 10: '3', 8: '04', 5: '56' }, coins: [0, 3, 3, 3], first: [{ s: 0, c: 0 }, { s: 0, c: 2 }, { s: 1, c: 2 }], die: 1, n: 1 }); await mine(); await tap(shake); for (let i = 0; i < 4; i++) { await p.waitForSelector('#win footer .go', { state: 'visible', timeout: 30000 }); await p.waitForTimeout(i ? 1200 : 200); if (i === 1) await shot('race-bets'); if (i === 3) break; await tap('#win footer .go'); } cases.push(['finish cards: debt forgiven before a later win', await after()]); } catch (e) { cases.push(['finish cards', { FAILED: e.message.split('\n')[0] }]); }
  // touches of the other moves
  await run('napkin laid from the page', { t: { 3: '012', 5: '34', 15: '56' } }, ['#row2 [data-a="napkin"]', '#spots [data-at="7"]', '#row1 [data-a="syrup"]']);
  await run('partner from 6 seats', { seats: 6, t: { 3: '012', 5: '34', 15: '56' } }, ['#row2 [data-a="partner"]', '#row1 [data-mate="3"]', '#row1 [data-a="pair"]']);
  await run('camera set from the page', { photo: true, places: true, t: { 3: '012', 5: '34', 15: '56' } }, ['#row2 [data-a="photo"]', '#spots [data-at="7"]', '#row1 [data-a="snap"]'], 'camera-set');
  await run('place bet, new ticket', { places: true, t: { 3: '012', 5: '34', 15: '56' } }, ['#row2 [data-a="place"]', '#row1 [data-pos="3"]', '#row1 [data-pick="3"]', '#row1 [data-a="fresh"]']);
  await run('place bet covers my own ticket', { places: true, t: { 3: '012', 5: '34', 15: '56' }, p: { 0: { tickets: [{ c: 3, v: 5 }] } } }, ['#row2 [data-a="place"]', '#row1 [data-pos="2"]', '#row1 [data-pick="3"]', '#row1 [data-a="cover"]']);
  await lay({ seats: 6, photo: true, places: true, t: { 3: '012', 5: '34', 15: '56' }, p: { 0: { tickets: [{ c: 3, v: 5 }] } } }); await mine(); await shot('six-buttons'); await tap('#row2 [data-a="place"]'); await shot('place-pick');
  for (const [n, a] of cases) console.log(n, '|', JSON.stringify(a));
  // ---- whole games, every button ----
  for (const [seats, box] of [[3, 0], [4, 1], [8, 1]]) {
    await p.evaluate(([seats, box]) => { PDC.shut('left'); PDT.begin({ seats, level: 'normal', seed: seats * 77, photo: !!box, places: !!box }); }, [seats, box]);
    const used = {}; let n = 0, stuck = 0; const t0 = Date.now();
    while (Date.now() - t0 < 200000) {
      const s = await p.evaluate(() => ({ over: PDG.G().phase === 'over', mine: PDG.mine(), win: !document.querySelector('#win').hidden }));
      if (s.win) { const end = await p.$('#win [data-w="again"]'); if (end) { if (n === 0) stuck++; break; } await p.click('#win footer .go', { timeout: 8000 }).catch(() => { }); continue; }
      if (!s.mine) { await p.waitForTimeout(120); continue; }
      const kinds = ['place', 'photo', 'napkin', 'race', 'partner', 'bet', 'shake', 'shake']; let done = false;
      for (let k = 0; k < kinds.length && !done; k++) { const a = kinds[(n + k) % kinds.length];
        const btn = await p.$(`#dock [data-a="${a}"]`); if (!btn) continue; await btn.click(); done = true;
        if (a !== 'shake') { for (let step = 0; step < 6 && await p.evaluate(() => PDG.mine()); step++) { const next = await p.$('#row1 [data-law]:not([data-a="back"])') || await p.$('#spots [data-at]'); if (!next) { await p.click('#row2 [data-a="back"]').catch(() => { }); break; } await next.click().catch(() => { }); } }
        used[a] = (used[a] || 0) + 1; }
      if (!done || await p.evaluate(() => PDG.mine())) await p.click('#row2 [data-a="back"]', { timeout: 1000 }).catch(() => { });
      n++; if (n > 1500) { stuck++; break; }
    }
    const end = await after(); console.log('game', seats, 'seats, boxes', box, '| my moves', n, JSON.stringify(used), '| phase', end.phase, 'stuck', stuck, 'leg', end.leg, 'coins', end.coins.join(','));
    if (box && seats === 4) await shot('game-end');
  }
  console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); srv.close();
})();
