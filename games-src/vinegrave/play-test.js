// Plays whole games with real taps on the page, at the owner's two sizes. node play-test.js [phone|laptop] [first|play]   (no argument = all four, in parallel)
// The computer's own thinking picks my move; the test finds the piece on the table, touches it, presses the button on the slip and answers questions. It fails on a page error,
// a stuck turn, a move that cannot be reached by touch, text under 14 px, a piece outside the window, or a wrong end state. It also opens every part of the score row, the rival, the plan.
const { chromium } = require('playwright'), serve = require('./serve.js'), A = process.argv.slice(2);
const SIZES = { phone: { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 2048, height: 1085 } } };
const LOOK = () => { const out = [], W = innerWidth, H = innerHeight; for (const e of document.querySelectorAll('.gx-app *,#slip,#slip *,#stagec *,#rs *,#fx *,#qbox,#qbox *')) { if (!e.checkVisibility || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('svg')) continue;
  const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()), r = e.getBoundingClientRect(); if (!r.width) continue; if (own && parseFloat(getComputedStyle(e).fontSize) < 14) out.push('small ' + e.className + ' ' + e.textContent.slice(0, 20));
  if ((own || e.tagName === 'BUTTON' || e.id === 'slip' || e.id === 'qbox') && !e.closest('#hand,.gx-drawer,#slip *,.cds') && (r.left < -2 || r.right > W + 2 || r.bottom > H + 2 || r.top < -2)) out.push('outside ' + (e.id || e.className) + ' ' + e.textContent.slice(0, 20)); if (own && e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(getComputedStyle(e).overflowX)) out.push('cut ' + e.className + ' "' + e.textContent.slice(0, 24) + '"'); } return out; };
// what to touch for the move the computer would make
const NEXT = () => { const m = VAI.choose(G, 'normal'), q = G.q; if (m.t === 'ans') { if (m.v === null) return { m, a: SITEQ[q.h] || q.h === 'buy' || q.h === 'use' ? '#passw .btn' : '#qbox .btn.alt' }; if (SITEQ[q.h]) return { m, a: `.site[data-i="${m.v}"]`, go: 1 }; if (q.h === 'buy') return { m, stall: 1, a: `#row .cd[data-r="${m.v}"]`, go: 1 }; if (q.h === 'use') return { m, a: `#hand .cd[data-i="${m.v}"]`, go: 1 }; const i = UI.mv.findIndex(x => VG.same(x, m)); return { m, a: `#qbox [data-m="${i}"]` }; }
  if (m.t === 'dig' || m.t === 'disc' || m.t === 'beat') return { m, a: `.site[data-i="${m.s}"]`, go: 1 }; if (m.t === 'buy') return { m, stall: 1, a: `#row .cd[data-r="${m.r}"]`, go: 1 }; if (m.t === 'play') return { m, a: `#hand .cd[data-i="${m.i}"]`, go: 1 };
  if (m.t === 'res' || m.t === 'temple') return { m, a: '#track', mv: 1 }; if (m.t === 'idol') return { m, a: `#extra [data-a=idol][data-k="${m.k}"]`, mv: 1 }; if (m.t === 'boon') return { m, a: `#extra [data-a=guard][data-k="${m.k}"]`, go: 1 }; if (m.t === 'asst') return { m, a: `#extra [data-a=help][data-k="${m.k}"]`, go: 1 }; return { m, a: '#passbtn', pass: 1 }; };
async function run(b, url, size, mode) {
  const p = await b.newPage(Object.assign({ reducedMotion: 'reduce' }, SIZES[size])), bad = new Set(), seen = {}; let turns = 0; p.on('pageerror', e => bad.add('ERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1])); await p.goto(url + '?dev=1');
  if (!await p.evaluate(() => typeof UI === 'object' && !document.querySelector('#start').hidden)) throw new Error('the game did not load');
  await p.addStyleTag({ content: '[id^=gxdev]{display:none!important}' }); await p.evaluate(() => { UI.prefs.pace = 'fast'; PACE.fast = .01; }); const hit = async s => { const l = typeof s === 'string' ? p.locator(s).first() : s; if (size === 'phone') await l.tap({ timeout: 1500 }); else await l.click({ timeout: 1500 }); }, look = async w => (await p.evaluate(LOOK)).forEach(x => bad.add(w + ': ' + x));
  await hit(`#start [data-a=${mode === 'first' ? 'first' : 'start'}]`); let last = '', still = 0;
  for (let n = 0; n < 1500; n++) {
    const s = await p.evaluate(() => ({ rs: !document.querySelector('#rs').hidden, stage: !document.querySelector('#stagec').hidden, fx: !document.querySelector('#fx').hidden, my: !UI.busy && G.phase === 'play' && !G.p[VG.actor(G)].ai, key: G.turns + '/' + G.round + '/' + JSON.stringify(G.p[0].res) + G.p[0].hand.length + (G.q ? G.q.h : '') }));
    if (s.rs) break; if (s.key === last) still++; else { still = 0; last = s.key; } if (still > 90) { bad.add('STUCK at ' + s.key + ' ' + await p.evaluate(() => document.querySelector('#prompt').textContent)); break; }
    try {
      if (s.stage) { await look('stage'); await hit('[data-a=stagego]'); } else if (s.fx) { await look('found'); await hit('#fx .btn'); }
      else if (s.my) {
        if (!(turns++ % 9)) { await look('table'); for (const q of ['#opp .op:nth-child(2)', '#pacts [data-a=hint]'].concat(['research', 'temple', 'idols', 'guards', 'cards', 'fear'].map(k => `#aim [data-k=${k}]`))) if (await p.locator(q).isVisible()) { await hit(q); await look(q); await p.evaluate(() => { UI.sel = null; render(); }); } }
        const d = await p.evaluate(NEXT), k = d.m.t === 'ans' ? 'ans ' + await p.evaluate(() => G.q && G.q.h) : d.m.t; if (d.stall && size === 'phone' && !await p.locator('#row').isVisible()) await hit('#stallB'); if (!seen[k]) await look(k);
        if (!(await p.evaluate(() => UI.sel && 1)) || d.pass || d.m.t === 'ans') await hit(d.a); else { await p.evaluate(() => { UI.sel = null; render(); }); await hit(d.a); }
        if (d.go || d.mv || d.pass) { if (!seen[k]) await look(k + ' slip'); seen[k] = 1; const sel = d.mv ? await p.evaluate(m => { const i = UI.mv.findIndex(x => VG.same(x, m)); return `#slip [data-m="${i}"]`; }, d.m) : '#slip #gobtn'; if (await p.locator('#slip').isVisible()) await hit(sel); else if (!d.pass) bad.add('no slip for ' + JSON.stringify(d.m)); }
      }
    } catch (e) { if (still > 40) bad.add('TAP ' + e.message.split('\n')[0] + ' ' + await p.evaluate(() => JSON.stringify(VAI.choose(G, 'normal')))); }
    await p.waitForTimeout(25);
  }
  await look('result'); const r = await p.evaluate(() => ({ over: G.phase, sc: G.p.map((x, i) => VG.score(G, i).total), chk: VG.check(G) })); if (r.over !== 'over') bad.add('not finished'); r.chk.forEach(x => bad.add(x));
  console.log(`${bad.size ? 'FAIL' : 'ok  '} ${size} ${mode}: ${turns} touches, points ${r.sc.join(' to ')}, used: ${Object.keys(seen).join(', ')}${bad.size ? '\n   ' + [...bad].slice(0, 24).join('\n   ') : ''}`); await p.close(); return bad.size;
}
(async () => { const s = await serve(), b = await chromium.launch(), J = []; for (const z of ['phone', 'laptop']) for (const m of ['first', 'play']) if (A.every(a => a === z || a === m)) J.push(run(b, s.url, z, m)); const f = (await Promise.all(J)).reduce((a, c) => a + c, 0); await b.close(); s.close(); process.exit(f ? 1 : 0); })();
