// Plays whole games with real taps on the page, at the owner's two sizes. node play-test.js [phone|laptop] [first|play]   (no argument = all four, in parallel)
// Each turn: touch an idea (or a glowing place / card), press the button on the slip, answer questions, wait for the rival. Fails on a page error, a stuck turn, text under 14 px or a piece outside the window.
const { chromium } = require('playwright'), serve = require('./serve.js'), A = process.argv.slice(2);
const SIZES = { phone: { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 2048, height: 1085 } } };
const LOOK = () => { const out = [], W = innerWidth, H = innerHeight; for (const e of document.querySelectorAll('.gx-app *,#slip *,#stagec *,#rs *,#fx *,#qbox *')) { if (!e.checkVisibility || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('svg')) continue;
  const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()), r = e.getBoundingClientRect(); if (!r.width) continue; if (own && parseFloat(getComputedStyle(e).fontSize) < 14) out.push('small ' + e.className + ' ' + e.textContent.slice(0, 20));
  if ((own || e.tagName === 'BUTTON') && !e.closest('#hand,.gx-drawer') && (r.left < -2 || r.right > W + 2 || r.bottom > H + 2)) out.push('outside ' + e.className + ' ' + e.textContent.slice(0, 20)); if (own && e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(getComputedStyle(e).overflowX)) out.push('cut ' + e.className + ' "' + e.textContent.slice(0, 24) + '"'); } return out; };
async function run(b, url, size, mode) {
  const p = await b.newPage(Object.assign({ reducedMotion: 'reduce' }, SIZES[size])), bad = new Set(); let turns = 0; p.on('pageerror', e => bad.add('ERROR ' + e.message)); await p.goto(url + '?dev=1'); await p.evaluate(() => { UI.prefs.pace = 'fast'; PACE.fast = .08; }); const hit = async l => { if (size === 'phone') await l.tap({ timeout: 1500 }); else await l.click({ timeout: 1500 }); };
  if (!await p.evaluate(() => typeof UI === 'object' && !document.querySelector('#start').hidden)) throw new Error('the game did not load');
  await hit(p.locator(`#start [data-a=${mode === 'first' ? 'first' : 'start'}]`)); let last = '', still = 0;
  for (let n = 0; n < 700; n++) {
    const s = await p.evaluate(() => ({ over: G.phase === 'over', rs: !document.querySelector('#rs').hidden, stage: !document.querySelector('#stagec').hidden, fx: !document.querySelector('#fx').hidden, q: !document.querySelector('#qbox').hidden, qh: G.q && G.q.h, my: !UI.busy && G.phase === 'play' && !G.p[VG.actor(G)].ai, key: G.turns + '/' + G.round + '/' + (G.q ? G.q.h : '') }));
    if (s.rs) break; if (s.key === last) still++; else { still = 0; last = s.key; } if (still > 60) { bad.add('STUCK at ' + s.key + ' ' + await p.evaluate(() => document.querySelector('#prompt').textContent)); break; }
    try {
      if (s.stage) { (await p.evaluate(LOOK)).forEach(x => bad.add(x)); await hit(p.locator('[data-a=stagego]')); }
      else if (s.fx) { (await p.evaluate(LOOK)).forEach(x => bad.add(x)); await hit(p.locator('#fx .btn')); }
      else if (s.my && s.q) await hit(p.locator('#qbox [data-a=mv]').first());
      else if (s.my && s.qh) { if (s.qh === 'buy' && size === 'phone' && !await p.locator('#row').isVisible()) await hit(p.locator('#stallB')); if (still > 4) await hit(p.locator('#passw .btn')); else { await hit(p.locator(s.qh === 'site' ? '.site.glow' : '#row .cd.glow').first()); await hit(p.locator('#gobtn')); } }
      else if (s.my) { turns++; const id = p.locator('#ideas .idea'), c = await id.count(); if (turns % 3 === 1) (await p.evaluate(LOOK)).forEach(x => bad.add(x)); if (c) { await hit(id.nth(turns % c)); if (turns % 3 === 1) (await p.evaluate(LOOK)).forEach(x => bad.add(x)); await hit(p.locator('#slip .btn.go').first()); } else await hit(p.locator('#passbtn')); }
    } catch (e) { if (still > 20) bad.add('TAP ' + e.message.split('\n')[0]); }
    await p.waitForTimeout(60);
  }
  (await p.evaluate(LOOK)).forEach(x => bad.add('result: ' + x)); const r = await p.evaluate(() => ({ over: G.phase, sc: G.p.map((x, i) => VG.score(G, i).total), chk: VG.check(G) })); if (r.over !== 'over') bad.add('not finished'); r.chk.forEach(x => bad.add(x));
  console.log(`${bad.size ? 'FAIL' : 'ok  '} ${size} ${mode}: ${turns} turns, points ${r.sc.join(' to ')}${bad.size ? '\n   ' + [...bad].slice(0, 14).join('\n   ') : ''}`); await p.close(); return bad.size;
}
(async () => { const s = await serve(), b = await chromium.launch(), J = []; for (const z of ['phone', 'laptop']) for (const m of ['first', 'play']) if (A.every(a => a === z || a === m)) J.push(run(b, s.url, z, m)); const f = (await Promise.all(J)).reduce((a, c) => a + c, 0); await b.close(); s.close(); process.exit(f ? 1 : 0); })();
