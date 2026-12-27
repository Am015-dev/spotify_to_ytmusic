// Plays the built page with real taps: the four parts of the first game, then a full race, on the phone and on the laptop.
// node table-test.js [url], or LOOK=3d node table-test.js for the race in 3D   (python3 build.py first; default = the file next to this one). Exit 1 on any fail.
const { chromium } = require('playwright'), path = require('path'), look = require('./look-test.js');
const URL0 = process.argv[2] || look.url();
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('FAIL', t); } };
async function round(p, tap, log) {   // one round as a player: gear, cards, Ready, then every question
  const pl = await p.evaluate(() => { const c = G.cars[UI.seat], s = suggestPlan(G, c); return { gear: s.gear, idx: s.idx, round: G.round, rivals: JSON.stringify(G.cars.filter(x => !x.human).map(x => x.plan)) }; });
  if (await p.evaluate(() => UI.gear) !== pl.gear) await tap(`#gears .gb.g${pl.gear}`); for (const i of pl.idx) await tap(`#hand .cd[data-i="${i}"]`);
  const s = await p.evaluate(() => ({ places: document.querySelectorAll('#mat .place').length, laid: document.querySelectorAll('#mat .laid').length, sel: UI.sel.length, gear: UI.gear, ghost: !!document.querySelector('#mGhost rect'), rest: MAP.ghost && MAP.ghost.to, rivals: JSON.stringify(G.cars.filter(x => !x.human).map(x => x.plan)), about: /\?/.test((document.querySelector('#sum') || {}).textContent || '') }));
  ok(s.places === s.gear, `places ${s.places} for gear ${s.gear}`); ok(s.laid === pl.idx.length, 'laid cards'); ok(s.rivals === pl.rivals, 'a rival changed its plan after mine'); if (pl.idx.length === pl.gear) ok(s.ghost, 'no ghost car');
  await tap('#goB'); const t0 = Date.now();
  for (;;) {
    const st = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && !e.disabled && e.getBoundingClientRect().height > 0; };
      for (const s of ['#nextP', '#again', '#cNext', '#discB', '#endB']) if (v(s)) return s; return !UI.busy && G.phase === 'plan' && v('#gears') ? 'plan' : ''; });
    if (st) { const off = await p.evaluate(() => G.cars.filter(c => !UI.vis[c.i].gone && Math.abs(UI.vis[c.i].p - c.pos) > .01).map(c => c.name + ' shown ' + UI.vis[c.i].p + ' is ' + c.pos).join()); ok(!off, 'car in the wrong place: ' + off); const r = await p.evaluate(() => { const a = document.querySelector('#car0').getBoundingClientRect(), b = document.querySelector('#mapw').getBoundingClientRect(); return UI.vis[0].gone || (a.left > b.left - 5 && a.right < b.right + 5 && a.top > b.top - 5 && a.bottom < b.bottom + 5); }); if (st === 'plan') { await p.waitForTimeout(60); ok(r || await p.evaluate(() => { const a = document.querySelector('#car0').getBoundingClientRect(), b = document.querySelector('#mapw').getBoundingClientRect(); return a.left > b.left - 5 && a.right < b.right + 5; }), 'my car is off screen when I choose: ' + await p.evaluate(() => JSON.stringify({ w: innerWidth, h: innerHeight, stage: UI.stage && UI.stage.n, round: G.round, pos: G.cars[0].pos, xy: carXY(0), cam: MAP.cam, H: MAP.H, raf: MAP.raf }))); } }
    if (st === 'plan' || st === '#nextP' || st === '#again') return st;
    if (st === '#endB') {   /* the reaction step or the slipstream: take what I have not tried yet, else Done. The car has already moved (checked above) */
      const ids = await p.evaluate(() => [...document.querySelectorAll('#react button')].map(b => (G.pend.t === 'slip' ? 'slip' : '') + b.dataset.id)), id = ids.find(x => !log[x] && x !== 'end') || ids.find(x => x === 'cool' || x === 'adrcool' || x === 'adr');
      ok(ids.length > 0, 'a step with nothing to choose'); if (id) { log[id] = (log[id] || 0) + 1; await tap(`#react [data-id="${id.replace('slip', '')}"]`); } else await tap('#endB');
    } else if (st) { log[st] = (log[st] || 0) + 1; const one = await p.evaluate(() => document.querySelectorAll('.acts .btn.go').length); ok(one <= 1, 'more than one question'); await tap(st); }
    if (Date.now() - t0 > 20000 * look.slow) { ok(false, 'stuck: ' + await p.evaluate(() => document.querySelector('#msg').textContent)); return 'stuck'; } await p.waitForTimeout(30);
  }
}
async function play(b, name, vp, phone) {
  const p = await b.newPage(phone ? { viewport: vp, isMobile: true, hasTouch: true } : { viewport: vp }), log = {}, tap = async s => { try { phone ? await p.tap(s, { timeout: 1500 * look.slow }) : await p.click(s, { timeout: 1500 * look.slow }); } catch (e) { ok(false, name + ' cannot tap ' + s + ': ' + e.message.split('\n').slice(0, 1)); } };
  p.on('pageerror', e => ok(false, name + ' error: ' + e.message)); await look.open(p, URL0 + (URL0.includes('?') ? '&' : '?') + 'seed=11'); await p.waitForTimeout(600); await p.evaluate(() => { window.AIDELAY = .03; });
  const box = await p.evaluate(() => document.querySelectorAll('.tbox').length); ok(box === 1, name + ' the title did not load'); await tap('#firstB'); let rounds = [];
  for (let part = 1; part <= 4; part++) {   // one race; a fast car may pass two flags in one round
    part = await p.evaluate(() => UI.stage ? UI.stage.n : 5); if (part > 4) break;
    const see = await p.evaluate(() => ({ n: UI.stage && UI.stage.n, engine: !!document.querySelector('#mat .engine'), rivals: document.querySelectorAll('.rm').length })); ok(see.n === part, `${name} part ${see.n}, expected ${part}`); ok(see.engine && see.rivals === 3, name + ' part ' + part + ' table ' + JSON.stringify(see));
    let r = 'plan', n = 0; while (r === 'plan' && n++ < 40) { r = await round(p, tap, log); const o = await p.evaluate(() => { const W = innerWidth, H = innerHeight, out = []; document.querySelectorAll('#hand .cd,#mat .pile,#goB,.rm').forEach(e => { const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1 || r.bottom > H + 1) out.push(e.className + e.id); }); return out; }); ok(!o.length, name + ' off screen: ' + o.slice(0, 3)); }
    rounds.push(n); if (r === 'stuck') break; if (part < 4) await tap('#nextP');
  }
  ok(await p.evaluate(() => !!document.querySelector('.stand.you')), name + ' no result'); ok(log.slip2 > 0, name + ' slipstream never asked'); ok(log['#discB'] > 0, name + ' discard never asked'); ok(log.boost > 0, name + ' boost never asked');
  await tap('#home'); await p.evaluate(() => { localStorage.removeItem('rr_set4'); localStorage.setItem('rr_set3', JSON.stringify({ track: 'sunline', laps: 1, opp: 2, diff: 'easy', speed: 'calm' })); }); await p.reload(); await look.ready(p); await p.waitForTimeout(600); await p.evaluate(() => { window.AIDELAY = .03; });
  await tap('#playB'); await p.waitForTimeout(200); const g = await p.evaluate(() => [G.track, T(G).N, T(G).list.length, G.laps, G.cars.length, G.diff, Math.max(...G.cars.map(c => c.pos))].join()); ok(g === 'canyon,69,4,2,4,normal,-1', name + ' Play starts ' + g);   /* the real game, whatever an old visit had saved */
  await tap('#menuB'); ok(await p.evaluate(() => document.querySelectorAll('.sheet .btn').length) === 7, 'menu entries'); await tap('#mn1');
  await round(p, tap, log); if (!phone) await tap('#menuB'), await tap('#mn6'); console.log(name, 'rounds per part', rounds.join(' '), JSON.stringify(log)); await p.close();
}
(async () => { const b = await look.launch(chromium); await look.all([['phone 402', { width: 402, height: 724 }, true], ['phone 375', { width: 375, height: 667 }, true], ['laptop', { width: 2048, height: 1085 }], ['laptop 1366', { width: 1366, height: 768 }]].filter(q => !process.env.ONLY || q[0] === process.env.ONLY).map(q => () => play(b, ...q))); await b.close(); console.log(bad ? bad + ' FAIL' : 'PASS table-test'); process.exit(bad ? 1 : 0); })();
