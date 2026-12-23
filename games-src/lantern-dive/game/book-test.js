// The logbook, the last-trick view, dive picking, the reminder card and the extra-dives switch, on the built page (python3 build.py first).
//   node book-test.js
const PW = (() => { try { return require('playwright'); } catch (e) { return require('../../node_modules/playwright'); } })();
const fs = require('fs'), path = require('path'); const html = fs.readFileSync(path.join(__dirname, 'lantern-dive.html'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await PW.chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.host === 'gns.test' && u.pathname === '/' ? r.fulfill({ status: 200, contentType: 'text/html', body: html }) : r.abort('blockedbyclient'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://gns.test/'); await sleep(600); await p.evaluate(() => localStorage.clear()); await p.reload(); await sleep(900);
  const click = async s => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('no ' + s); e.click(); }, s); await sleep(150); };
  // logbook: attempts and the flare mark per dive
  const end = (id, good, flare) => p.evaluate(([id, good, flare]) => { Prog.ended({ mission: { kind: 'log', id }, distress: flare, result: { ok: good } }); return JSON.parse(localStorage.getItem('ld_prog')); }, [id, good, flare]);
  let L = await end(1, false, false); ok(L.tries[1] === 1 && !L.done[1] && L.cur === 1, 'a failed attempt is counted');
  L = await end(1, true, true); ok(L.done[1] === 3 && L.flare[1] && L.cur === 2, 'two attempts plus one for the flare, next dive open: ' + JSON.stringify(L));
  L = await end(101, true, false); ok(L.done[101] === 1 && L.cur === 2, 'an extra dive is logged and does not move the logbook on');
  await p.reload(); await sleep(900); ok(await p.evaluate(() => Prog.load().done[1] === 3), 'the logbook is kept on the device');
  // dive picking: any dive, in any order; the extra ones only with the switch on
  await p.evaluate(() => { showStart(); UI.sv = 'setup'; localStorage.setItem('ld_x1v2', '0'); renderStart(); }); await click('[data-a=cfgopen]');   // base box only
  ok(await p.evaluate(() => document.querySelectorAll('.lcell').length === 32), '32 dives with the switch off');
  await click('.lcell[data-v="27"]'); ok(await p.evaluate(() => UI.opt.mission === 27), 'dive 27 picked out of order');
  await click('[data-a=x1]'); ok(await p.evaluate(() => document.querySelectorAll('.lcell').length === 34 && localStorage.getItem('ld_x1v2') === '1'), '16a and 16b appear and the choice is kept');
  ok(await p.evaluate(() => [...document.querySelectorAll('.lcell b')].slice(15, 19).map(e => e.textContent.split('.')[0]).join()) === '16,16a,16b,17', 'they sit between 16 and 17');
  ok(await p.evaluate(() => [16, 101, 102, 103].map(nextNo).join()) === '101,102,103,17', 'logbook order');
  await click('.lcell[data-v="101"]'); await click('[data-a=cfgclose]'); await click('[data-a=start][data-m=vs]');
  ok(await p.evaluate(() => G.mission.id === 101 && G.tasks[0].id === 'c2' && diveLabel() === 'Dive 16a'), '16a starts');
  // last trick: only the newest one can be looked at
  await p.evaluate(() => { ANIM = 0; newGame('ai', { kind: 'log', mission: 17, np: 4 }); UI.dlg = null; drawDlg(); });
  await p.evaluate(() => { clearTimeout(UI.tm); let n = 0; while (G.phase !== 'over' && G.tricks.length < 2 && n++ < 400) LD.AI.step(G); UI.busy = false; UI.fz = null; UI.now = null; render(); openLast(); clearTimeout(UI.tm); });
  const last = await p.evaluate(() => { const t = document.querySelector('#ppop'); return { n: G.tricks.length, text: t ? t.textContent : '' }; });
  ok(last.n >= 1 && last.text.includes('Trick ' + last.n) && !last.text.includes('Trick ' + (last.n - 1) + ' ') && /only look at the last trick/.test(last.text), 'the last trick is shown: ' + JSON.stringify(last));
  // reminder card: stands in the hand while the shown card lies on the table
  const rem = await p.evaluate(() => { closePop(); newGame('vs', { kind: 'log', mission: 1, np: 3, noGoal: 1 }); clearTimeout(UI.tm); G.tasks.forEach(t => t.owner = 0); G.phase = 'distress'; LD.apply(G, G.cap, { t: 'dist', on: false }); const m = LD.pingMoves(G, 0)[0]; LD.apply(G, 0, m); render(); return { on: LD.reminder(G, 0), seat: !!document.querySelector('#mine .remc'), hand: document.querySelectorAll('#hand .remb').length }; });
  ok(await p.evaluate(() => !/\bnull\b/.test(document.querySelector('#mine').textContent)), 'no stray text at my place');
  ok(rem.on && rem.seat && rem.hand === 1, 'reminder card drawn: ' + JSON.stringify(rem));
  ok(!errs.length, 'page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log('book-test: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
