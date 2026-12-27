// The rival's turn without any stop (playbook 4.5), in a browser at real speed: it plays by itself, at a pace a person can follow, stays
// marked and summed up until my first move, can be shown again, hurried, skipped, or stepped with my taps. About 60 s, 4 pages at once.
// node test/rival-turn.js [url]
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const URL = process.argv[2] || 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
const PHONE = { viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true }, PC = { viewport: { width: 2048, height: 1085 } };
const BAIZE = [20, 170];   // empty table left of the top jewels
let b;
const table = () => ({ marks: [...document.querySelectorAll('.got.theirs')].map(e => (e.id || e.className.replace(/ (glow|can)\b/g, '')) + '|' + (e.dataset.c || '') + '|' + ((e.querySelector(':scope>.dl') || {}).textContent || '')).sort(), ghosts: document.querySelectorAll('.gh').length, line: document.querySelector('#recap').textContent });
const mine = () => OA_TEST.U.G.turn === 0 && !OA_TEST.U.busy;
async function open(scn, vp = PHONE) {
  const p = await (await b.newContext(vp)).newPage(); p.errs = []; p.setDefaultTimeout(9000); p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(URL + '?scn=' + scn); await p.waitForFunction(() => window.GXSCN && GXSCN.ready && OA_TEST.U.G, null, { timeout: 15000 });
  assert.equal(await p.evaluate(() => GXSCN.error || ''), '', 'scenario loads'); assert(await p.evaluate(q => { const e = document.elementFromPoint(...q); return !e.closest('button'); }, BAIZE), 'the tap spot is empty table'); return p;
}
// samples every 80 ms inside the page: captions with their times, the buttons beside the tray, the size of the table
const watch = p => p.evaluate(() => { const R = window.__R = { t0: performance.now(), caps: [], sact: new Set(), box: new Set(), again: new Set() }; R.iv = setInterval(() => {
  const s = document.querySelector('#status').textContent, d = document.querySelector('#recap').textContent, L = R.caps[R.caps.length - 1], t = performance.now() - R.t0; if (!L || L.s !== s) R.caps.push({ s, d, t, end: t, busy: OA_TEST.U.busy }); else { L.end = t; L.d = L.d || d; }
  R.sact.add(document.querySelector('#sact').textContent); R.again.add(getComputedStyle(document.querySelector('#againbtn')).visibility === 'hidden' ? '' : document.querySelector('#againbtn').textContent);
  R.box.add(['#bar', '#rival', '#board', '#me', '#side'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(' ')); }, 80); });
const seen = p => p.evaluate(() => { const R = window.__R; clearInterval(R.iv); return { caps: R.caps, sact: [...R.sact], box: [...R.box], again: [...R.again] }; });
const tap = (p, sel) => p.evaluate(() => 0).then(() => p.locator(sel).click());
async function rivalStarts(p) { await tap(p, '#takebtn'); await p.waitForFunction(() => OA_TEST.U.rival, null, { timeout: 8000 }); return Date.now(); }
const done = async (p, t0, ms = 40000) => { await p.waitForFunction(mine, null, { timeout: ms }); return Date.now() - t0; };

async function calm(scn, vp) {
  const p = await open(scn, vp); await watch(p); const t = await done(p, await rivalStarts(p)), r = await seen(p), T = await p.evaluate(table);
  assert(r.sact.every(s => !/Continue|Next|Skip/.test(s)), 'only my actions beside the tray: ' + r.sact);
  assert.equal(r.box.length, 1, 'the table keeps its size: ' + r.box.join(' / '));
  const caps = r.caps.filter(c => /^Rival /.test(c.s) && !/thinking/.test(c.s)); assert(caps.length, 'rival moves are said');
  for (const c of caps) { assert(c.d, 'a reason for: ' + c.s); if (!/refills/.test(c.s) && !/gets a Favour/.test(c.s)) assert(c.end - c.t >= 2900, c.s + ' stays only ' + Math.round(c.end - c.t) + ' ms'); }
  assert(T.marks.length >= 2 && /^Rival /.test(T.line), 'marks and summary: ' + JSON.stringify(T)); assert.equal(await p.textContent('#againbtn'), 'Show again');
  const bad = await p.evaluate(() => { const L = OA_TEST.U.last, G = OA_TEST.U.G, out = []; [0, 1].forEach(i => Object.keys(G.pl[i].t).forEach(c => { const d = G.pl[i].t[c] - L.before.pl[i].t[c], e = document.querySelector((i ? '#rival' : '#me') + ' .col[data-c="' + c + '"]>.dl'), w = d ? (d > 0 ? '+' : '\u2212') + Math.abs(d) : ''; if ((e ? e.textContent : '') !== w) out.push(i + c + ' ' + w); })); return out; });
  assert.deepEqual(bad, [], 'the numbers on the marks are the real differences');
  assert.deepEqual(await p.evaluate(() => { const R = q => document.querySelector(q).getBoundingClientRect(), box = R('#logbtn'), out = [];
    ['#status', '#recap'].forEach(q => { const r = R(q); if (r.top < box.top - 1 || r.bottom > box.bottom + 1) out.push(q + ' is cut off'); });
    document.querySelectorAll('.dl').forEach(d => { const a = d.getBoundingClientRect(), n = d.parentNode.querySelector('.tn') || d.parentNode.querySelector('.bg'); if (!n) return; const g = document.createRange(); g.selectNodeContents(n); const c = n.matches('.tn') ? g.getBoundingClientRect() : n.getBoundingClientRect(); if (a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 3 && a.bottom > c.top + 3) out.push('badge on ' + (n.className.baseVal || n.className) + ' of ' + d.parentNode.className); });
    document.querySelectorAll('.gh .gm').forEach(g => { const a = g.getBoundingClientRect(), c = g.closest('.cell').getBoundingClientRect(); if (Math.abs(a.left + a.right - c.left - c.right) > 4) out.push('ghost off centre'); });
    return out; }), [], 'readable');
  await p.waitForTimeout(2000); assert.deepEqual(await p.evaluate(table), T, 'still there 2 s later');
  // Show again
  const snap = () => p.evaluate(() => { window.__live = window.__live || OA_TEST.U.G; return [JSON.stringify(OA_TEST.U.G), OA_TEST.U.G === window.__live, OA_TEST.U.hist.length, localStorage.getItem('oa_save')]; }), S = await snap();
  await tap(p, '#againbtn'); await p.waitForFunction(() => OA_TEST.U.replay); const tr = await done(p, Date.now());
  assert(tr > t * .7, 'the replay is as calm as the turn: ' + tr + ' of ' + t + ' ms'); assert.deepEqual(await snap(), S, 'the replay changes nothing'); assert.deepEqual(await p.evaluate(table), T, 'same marks after the replay');
  // my gems chosen: still marked; my move made: clean
  const cell = await p.evaluate(() => OA_TEST.E.validMoves(OA_TEST.U.G).find(m => m.t === 'take' && m.cells.length === 1).cells[0]);
  await tap(p, `.cell[data-cell="${cell}"]`); assert.deepEqual(await p.evaluate(table), T, 'still marked while I choose');
  await tap(p, '#takebtn'); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => document.querySelectorAll('.dl,.gh,.got.theirs,.cell.rv').length), 0, 'my first move clears the marks');
  assert.deepEqual(p.errs, []); await p.context().close(); return `${(t / 1000).toFixed(1)} s, ${T.marks.length} marks, "${T.line}"`;
}
async function quicker(how) {
  const p = await open('oa-rival-patron'); const base = 14900;   // the calm turn, measured above
  const t0 = await rivalStarts(p);
  if (how === 'skip') await tap(p, '#againbtn'); else { const iv = setInterval(() => p.touchscreen.tap(...BAIZE).catch(() => { }), 250); await done(p, t0); clearInterval(iv); }
  const t = await done(p, t0), T = await p.evaluate(table); assert(t < base / 2, how + ' took ' + t + ' ms');
  assert(/patron|Duchess|won/.test(T.line) && T.marks.length > 4, 'nothing lost: ' + JSON.stringify(T)); assert.deepEqual(p.errs, []); await p.context().close(); return { t, T };
}
async function waitMode() {
  const p = await open('oa-rival-patron'); await p.evaluate(() => localStorage.setItem('oa_speed', 'wait')); await rivalStarts(p);
  const steps = []; for (let i = 0; i < 3; i++) {
    await p.waitForFunction(() => OA_TEST.U.next, null, { timeout: 12000 }); const s = await p.textContent('#status'); assert.equal(await p.textContent('#againbtn'), 'Next'); assert(!/Next/.test(await p.textContent('#sact')));
    if (!i) { await p.waitForTimeout(3000); assert.equal(await p.textContent('#status'), s, 'waits for the tap'); }
    steps.push(s); if (i === 1) await p.touchscreen.tap(...BAIZE); else await tap(p, '#againbtn');
  }
  assert.equal(new Set(steps).size, 3, 'one tap, one step: ' + steps); await done(p, 0, 3000); assert.deepEqual(p.errs, []); await p.context().close(); return steps.join(' > ');
}
async function menu() {
  const p = await open('oa-rival-refill'), L = []; await tap(p, '#menubtn'); await tap(p, '[data-gx-page=settings]'); for (let i = 0; i < 4; i++) { L.push(await p.textContent('[data-a="speed"]')); await tap(p, '[data-a="speed"]'); }
  assert.deepEqual(L, ['Speed: Calm', 'Speed: Fast', 'Speed: Wait for my tap', 'Speed: Calm']); await p.context().close(); return L.join(', ');
}
// leaving in the middle of a replay brings the live game back
async function leave() {
  const p = await open('oa-rival-refill'); await tap(p, '#takebtn'); await p.waitForFunction(() => OA_TEST.U.rival); await tap(p, '#againbtn'); await done(p, 0);
  const live = await p.evaluate(() => JSON.stringify(OA_TEST.U.G)); await tap(p, '#againbtn'); await p.waitForTimeout(1500);
  assert.deepEqual(await p.evaluate(() => { OA_TEST.showTitle(); return [JSON.stringify(OA_TEST.U.G), !!OA_TEST.U.replay, OA_TEST.U.busy]; }), [live, false, false]); assert.deepEqual(p.errs, []); await p.context().close(); return 'ok';
}
(async () => {
  b = await chromium.launch(); let fail = 0;
  const run = async (n, f) => { try { const r = await f(); console.log('ok   ' + n + ': ' + (typeof r === 'string' ? r : JSON.stringify(r).slice(0, 260))); } catch (e) { fail++; console.log('FAIL ' + n + ': ' + String(e.message).slice(0, 500)); } };
  const jobs = [['again, phone', () => calm('oa-rival-again')], ['patron, phone', () => calm('oa-rival-patron')], ['refill, laptop', () => calm('oa-rival-refill', PC)], ['refill, small phone', () => calm('oa-rival-refill', { ...PHONE, viewport: { width: 375, height: 667 } })], ['wait for my tap', waitMode], ['refill, phone', () => calm('oa-rival-refill')], ['taps hurry', () => quicker('taps')], ['skip', () => quicker('skip')], ['menu', menu], ['leave in a replay', leave]];
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while ((j = jobs.shift())) await run(...j); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
