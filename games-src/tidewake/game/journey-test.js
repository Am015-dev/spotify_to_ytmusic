// Tidewake Journey test, in the real page with real taps.   python3 build.py && node journey-test.js [part ...]
//   road   the way through it: 20 stops, a lost game twice, the easier game, a win, my junk sails on, an old save, every card and every plate (four screens)
//   story  every scene, every line: words whole and big enough, nobody outside the stage (four screens)
//   play:v1   one voyage played by taps from the map to its result card, at 402x724 and 2048x1146 (Easy; the moves are the computer's)
// Without a part: road, story, play:v1, play:v8, play:v10 at the same time. SHOTS=<folder> keeps pictures.   Exit 1 on a problem.
const { chromium } = require('../../node_modules/playwright'), path = require('path'), gx = require('../../scripts/gx-serve.js'), { turbo } = require('../../scripts/turbo');
const parts = process.argv.slice(2).length ? process.argv.slice(2) : ['road', 'story', 'play:v1', 'play:v8', 'play:v10'], ALL = [[402, 724], [2048, 1146], [390, 844], [1366, 768]], TWO = ALL.slice(0, 2), SHOTS = process.env.SHOTS;
let N = 0, M = 0; const ok = (n, c, d) => { N++; if (!c) { M++; console.log('FAIL ' + n + (d ? ': ' + d : '')); } };
const prog = (n, o) => JSON.stringify(Object.assign({ L: 1, ex: 1, v: Object.fromEntries([...Array(n)].map((_, i) => ['v' + (i + 1), { full: i % 3 }])), met: {}, got: [], look: {}, told: {} }, o));
async function open(b, url, [W, H], fast) {
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 600 }); if (fast) await turbo(c, 30);
  const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => ok(W + ' page error', false, e.message));
  await p.goto(url); await p.waitForFunction(() => window.JR);
  p.seed = async j => { await p.evaluate(j => { localStorage.clear(); localStorage.setItem('tw_journey', j); localStorage.setItem('tw_played', '1'); }, j); await p.reload(); await p.waitForFunction(() => window.JR && !document.querySelector('#start').hidden); };
  p.touch = s => p.locator(s).locator('visible=true').first().tap(); p.txt = s => p.locator(s).first().innerText();
  p.scene = async () => { let n = 0; await p.waitForSelector('.gxs-text', { timeout: 6000 }).catch(() => { }); await p.waitForTimeout(80); while (await p.locator('.gxs-go').count() && n < 40) { await p.touch('.gxs-go'); n++; await p.waitForTimeout(60); } return n; };
  return p;
}
const started = p => p.waitForFunction(() => UI.jr && G && !G.over && document.querySelector('.gxc').hidden);
async function road(b, url, S) {
  const p = await open(b, url, S), T = S.join('x') + ' ', J = (f, a) => p.evaluate(f, a); await p.seed(prog(0));
  await p.touch('[data-pg=journey]'); await p.waitForSelector('.gxj-call'); ok(T + '20 stops', await p.locator('.gxj-stop').count() === 20); ok(T + 'stop 1 is next', /Stop 1/.test(await p.txt('.gxj-call')));
  await J(() => document.querySelector('[data-stop="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(T + 'a shut stop has no Play', /Win stop 5 first/.test(await p.txt('.gxj-card')) && !await p.locator('.gxj-row .gxj-go').count()); await p.touch('.gxj-x');
  await p.touch('.gxj-call .gxj-go'); ok(T + 'the card names rival, goal and new', /Wick[\s\S]*last junk afloat[\s\S]*Lay a tile/.test(await p.txt('.gxj-card'))); await p.touch('.gxj-row .gxj-go');
  ok(T + 'opening and first scene are told', await p.scene() === 11); await started(p); ok(T + 'voyage 1 at Medium', await J(() => UI.jr.id === 'v1' && UI.jr.L === 1 && UI.jr.charms === 1));
  const end = w => J(w => { if (!w) { G.ships[0].alive = false; G.ships[0].out = 'sailed off the edge'; } G.phase = 'over'; G.over = { win: [w ? 0 : 1], why: 'test' }; UI.busy = false; render(); }, w);
  for (let k = 0; k < 2; k++) { await end(false); ok(T + 'the table says why', /Why/.test(await p.txt('[data-over]'))); await p.touch('[data-j=tell]'); ok(T + 'a lost game has its scene', await p.scene() >= 1); await p.waitForSelector('.gxj-card'); ok(T + 'lost: says so, with a tip', /Not this time[\s\S]*edge/.test(await p.txt('.gxj-card')));
    ok(T + 'easier and go on after two losses', (await p.locator('.gxj-row .gxj-sec:has-text("Easier")').count() === 1) === (k === 1) && (await p.locator('.gxj-row .gxj-sec:has-text("Go on")').count() === 1) === (k === 1)); await p.touch(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); await started(p); }
  ok(T + 'the easier game runs', await J(() => UI.jr.ease === true && UI.jr.charms === 2)); await end(true); await p.touch('[data-j=tell]'); ok(T + 'a won game has its scene', await p.scene() === 2); await p.waitForSelector('.gxj-card');
  ok(T + 'won: what happened and the prize', /Stop 1 done[\s\S]*Striped sail/.test(await p.txt('.gxj-card'))); const at = () => J(() => document.querySelector('.gxj-me').getAttribute('transform')), x0 = await at(); await p.touch('.gxj-row .gxj-go'); await p.waitForTimeout(350); ok(T + 'my junk sails on', x0 !== await at());
  await p.waitForSelector('.gxj-card h3:has-text("Something Below")'); ok(T + 'saved with its level', await J(() => JR.won('v1') && JR.progress.v.v1.full === 1)); await p.keyboard.press('Escape'); ok(T + 'Escape shuts the card', !await p.locator('.gxj-card').count());
  await p.touch('.gxj-bx button'); await p.waitForSelector('.pg.cab'); await p.touch('[data-j=map]'); await p.waitForSelector('.gxj-call'); await p.touch('.gxj-ib'); ok(T + 'back at the title', /Voyage 2 of 20/.test(await p.txt('#storybtn')));
  // a save from before the new map: voyage 5 was lost twice and stepped over
  await p.seed(JSON.stringify({ L: 0, ex: 0, v: { v1: { full: 0 }, v2: { full: 0 }, v3: { full: 1 }, v4: { full: 0 }, v5: { lost: 2 }, v6: { base: 0 } }, met: {}, got: ['sail:stripes'], look: {} })); await p.touch('[data-pg=journey]'); ok(T + 'an old save goes on at its place', /Stop 7/.test(await p.txt('.gxj-call')));
  await J(() => { GXJ.card(TWT.ch(7)); }); ok(T + 'printed pieces only', !/Deck Cannon|Rift Gate|Rogue Wave|Maelstrom/.test(await p.txt('.gxj-card')) && !await p.locator('button:has-text("Extra pieces")').count()); await p.touch('.gxj-x');
  // every card at every level, with and without the extra pieces; every plate
  await p.seed(prog(20)); await J(() => JR.open());
  const bad = await J(() => { const o = []; for (const ex of [1, 0]) for (const L of ['easy', 'medium', 'hard']) { JR.progress.ex = ex; TWT.level(L); for (let i = 0; i < 20; i++) { GXJ.card(TWT.ch(i)); const c = document.querySelector('.gxj-card'), r = c.getBoundingClientRect(), b = document.querySelector('.gxj-cb'), t = c.textContent; if (r.top < 0 || r.bottom > innerHeight + 1 || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) o.push('card ' + (i + 1) + ' ' + L + ex + ' does not fit'); if (/undefined|NaN|null/.test(t) || !/Goal/.test(t) || !/New/.test(t)) o.push('words of card ' + (i + 1)); } GXJ.shut(); } return o; }); ok(T + 'every card', !bad.length, bad.slice(0, 5).join('; '));
  for (let i = 0; i < 20; i++) { await J(([i, j]) => { const q = JSON.parse(j); Object.assign(JR.progress, { v: q.v, ex: 1, L: 1 }); JR.open(); }, [i, prog(i)]); const s = await J(i => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4); return { on: a.left >= 0 && a.right <= innerWidth && a.top >= R('.gxj-head').bottom && a.bottom <= innerHeight, me: hit(R('.gxj-me image')), nb: [i - 1, i + 1].filter(k => k >= 0 && k < 20).some(k => hit(R('[data-stop="' + k + '"] .top'))) }; }, i); ok(T + 'plate of stop ' + (i + 1), s.on && !s.me && !s.nb, JSON.stringify(s)); if (SHOTS && [0, 9, 19].includes(i)) await p.screenshot({ path: path.join(SHOTS, `map-${S[0]}-${i}.png`) }); }
  await p.context().close();
}
async function story(b, url, S) {
  const p = await open(b, url, S), T = S.join('x') + ' ', min = S[0] < 600 ? 14 : 16; await p.seed(prog(19)); await p.emulateMedia({ reducedMotion: 'reduce' });
  const list = await p.evaluate(() => { const D = window.JSTORY, l = Object.keys(D.scenes).map(k => [k, '', '']); for (const id in D.stops) for (const f of ['before', 'won', 'close', 'lost']) l.push([id, f === 'close' ? 'won' : f, f === 'close' ? f : '']); return l; });
  for (const ex of [1, 0]) for (const [id, ph, how] of list) { if (!ex && ph !== 'before') continue;
    const o = await p.evaluate(async ([id, ph, how, min, ex]) => { JR.progress.ex = ex; const o = [], wait = t => new Promise(r => setTimeout(r, t)); GXStory.play(id, ph, () => { }, how); await wait(45); let n = 0;
      while (GXStory.now && n++ < 60) { const t = document.querySelector('.gxs-text'), l = document.querySelector('.gxs-label'), L = l.getBoundingClientRect(), g = document.querySelector('.gxs-go').getBoundingClientRect(), r = t.getBoundingClientRect(), st = document.querySelector('.gxs-stage').getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize);
        if (!t.textContent || r.bottom > g.top + 1 || r.right > L.right || L.bottom > innerHeight || f < min) o.push('words: ' + t.textContent.slice(0, 40)); if (document.querySelector('.gxs-name').textContent.length > 16) o.push('name');
        const A = [...document.querySelectorAll('.gxs-actor')]; if (!A.length && !/^-/.test(t.textContent)) o.push('empty stage: ' + t.textContent.slice(0, 40)); for (const a of A) { const q = a.getBoundingClientRect(); if (q.right < st.left || q.left > st.right) continue; /* on the way out */ if (q.left < st.left - q.width * .1 || q.right > st.right + q.width * .1 || q.top < st.top) o.push(a.dataset.who + ' outside: ' + t.textContent.slice(0, 30)); for (const i of a.querySelectorAll('img')) if (i.complete && !i.naturalWidth) o.push('no picture of ' + a.dataset.who); }
        document.querySelector('.gxs-go').click(); await wait(8); } return o; }, [id, ph, how, min, ex]); ok(T + id + ' ' + ph + ' ' + how, !o.length, o.slice(0, 3).join('; ')); }
  await p.context().close();
}
async function play(b, url, S, id) {
  const T = S.join('x') + ' play ' + id + ' ', p = await open(b, url, S, true), k = +id.slice(1) - 1; await p.seed(prog(k, { L: 0 }));
  await p.touch('[data-pg=journey]'); await p.touch('.gxj-call .gxj-go'); await p.touch('.gxj-row .gxj-go'); ok(T + 'scene', await p.scene() >= 3); await started(p); let res = '', turns = 0, miss = 0;
  for (let i = 0; i < 400 && !res; i++) {
    await p.waitForFunction(() => UI.charmAsk || !UI.busy && (G.over || G.q || sideToAct() === 0) || UI.rollWait || [...document.querySelectorAll('[data-a=sunkok]')].some(e => e.offsetParent), null, { timeout: 25000 }).catch(() => ok(T + 'stuck at move ' + i, false));
    const vis = s => p.locator(s).locator('visible=true'), tap = s => p.locator(s).locator('visible=true').first().tap({ timeout: 2500 }).catch(() => { if (++miss > 6) ok(T + 'taps that miss, last ' + s, false); }), x = await p.evaluate(() => ({ over: !!G.over, charm: !!UI.charmAsk, roll: !!UI.rollWait, q: !!G.q, setup: G.phase === 'setup' }));
    if (await vis('[data-a=sunkok]').count()) { await tap('[data-a=sunkok]'); continue; } if (x.charm) { await tap('[data-j=charm]'); continue; } if (x.over && !x.roll) { res = await p.evaluate(() => G.over.win.includes(0) ? 'won' : 'lost'); break; }
    if (x.roll) { await tap('[data-a=roll]'); continue; } if (x.q) { if (await vis('.rlmore:not([open]) summary').count()) await tap('.rlmore:not([open]) summary'); await tap('#pc [data-a=q]'); continue; }
    if (x.setup) { await p.evaluate(() => { const o = startInfo(0).filter(o => G.mons.every(m => Math.abs(m.x - o.m.x) + Math.abs(m.y - o.m.y) > 2))[0] || startInfo(0)[0]; phOpen('start', { x: o.m.x, y: o.m.y }); }); await tap('[data-a=startmark]'); continue; }
    const m = await p.evaluate(() => { const m = sideToAct() === 0 && !UI.busy && aiMove(0, 'hard'); if (!m) return ''; if (m.a !== 'pass') { UI.sel = { t: m.t, r: m.r || 0, s: m.s }; render(); } return m.a; }); if (!m) { await p.waitForTimeout(200); continue; } turns++; if (SHOTS && turns === 3) await p.screenshot({ path: path.join(SHOTS, `play-${S[0]}-${id}.png`) }); await tap(m === 'place' ? '#ps [data-a=place]' : '#ps [data-a=' + m + ']');
    if (M > 6) break; }
  ok(T + 'played to its end', !!res); if (!res) return; await p.locator('[data-j=tell]').locator('visible=true').first().waitFor(); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `over-${S[0]}-${id}.png`) }); await p.touch('[data-j=tell]'); await p.scene(); await p.waitForSelector('.gxj-card'); ok(T + 'result card', (res === 'won' ? /Stop \d+ done/ : /Not this time/).test(await p.txt('.gxj-card')));
  if (SHOTS) { await p.waitForTimeout(200); await p.screenshot({ path: path.join(SHOTS, `result-${S[0]}-${id}.png`) }); } console.log(T + res + ' after ' + turns + ' tiles'); await p.context().close();
}
(async () => {
  const url = await gx.url('tidewake', { file: path.join(__dirname, 'tidewake.html'), query: '?2d=1' }), b = await chromium.launch(), jobs = [];
  for (const q of parts) { const [k, id] = q.split(':'); for (const S of k === 'play' ? TWO : ALL) jobs.push(() => (k === 'road' ? road : k === 'story' ? story : play)(b, url, S, id).catch(e => ok(S + ' ' + q + ' ran to its end', false, e.message.split('\n').slice(0, 3).join(' ')))); }
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
  await b.close(); console.log(`journey-test ${parts.join(' ')}: ${N} checks, ${M} failed`); process.exit(M ? 1 : 0);
})();
