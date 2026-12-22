// Plays whole games on the real page with real taps or clicks only (never a function call for a move): every tap must hit the thing it aims at.
// node e2e.js [phone|laptop|both] [players=2] [first]   after build.py. Choices come from the game's own advice, so this tests hands, not fun.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const which = process.argv[2] || 'both', N = +process.argv[3] || 2, FIRST = process.argv[4] === 'first';
async function run(b, phone) {
  const c = await b.newContext(phone ? { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true } : { viewport: { width: 2048, height: 1085 } }), p = await c.newPage(), errs = [], bad = new Set(); let taps = 0;
  p.on('pageerror', e => errs.push(e.message)); await p.goto((process.env.PAGE || 'file://' + __dirname + '/ochre-horizon.html') + '?fast=1'); await p.waitForTimeout(300);
  const tap = async s => {   // the middle of the thing must be the thing, inside the screen
    const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return 'missing'; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const q = e.getBoundingClientRect(); let x = q.left + q.width / 2, y = q.top + q.height / 2; if (e.closest('#hand')) x = Math.min(x, q.left + 14); const h = document.elementFromPoint(x, y); return { x, y, w: q.width, h: q.height, ok: !!h && (h === e || e.contains(h)), by: h ? h.id || String(h.className.baseVal === undefined ? h.className : h.className.baseVal + ' ' + h.closest('g,svg').className.baseVal) || h.tagName : 'off screen' }; }, s);
    if (r === 'missing') { bad.add('missing ' + s); return false; } if (!r.ok) bad.add('covered ' + s + ' by ' + r.by); const hex = s.includes('data-s='); if (phone && Math.min(r.w, r.h) < (hex ? 32 : 40)) bad.add('small ' + s.replace(/"[^"]*"/, '') + ' ' + Math.round(r.w) + 'x' + Math.round(r.h));
    taps++; phone ? await p.touchscreen.tap(r.x, r.y) : await p.mouse.click(r.x, r.y); await p.waitForTimeout(12); return r.ok; };
  const go = async l => { for (const s of l) if (!await tap(s)) return false; return true; };
  if (FIRST) await go(['[data-do="first"]', '[data-do="aim"]']); else await go(['[data-do="quick"]', `[data-ng="players,${N}"]`, '[data-do="start"]']);
  let last = '', same = 0, gens = 0;
  for (let i = 0; i < 1500; i++) {
    const s = await p.evaluate(() => { if (OH.G.over) return { over: 1 }; if (UI.busy || OH.sideToAct() !== 0) return { wait: 1 }; if (UI.win === 'stage') return { stage: 1 }; const m = OHAI.suggest(), G = OH.G; return { m, key: G.gen + G.phase + G.acts + JSON.stringify(G.pending) + G.pl[0].mc + G.pl[0].hand.length + G.pl[0].played.length + JSON.stringify(G.pl[0].used), gen: G.gen, off: 0 }; });
    if (s.over) break; if (s.wait) { await p.waitForTimeout(20); continue; } if (s.stage) { await tap('[data-do="stage"]'); continue; }
    const m = s.m; gens = s.gen; same = s.key === last ? same + 1 : 0; last = s.key; if (same > 6) { bad.add('stuck ' + JSON.stringify(m) + await p.evaluate(() => ' [window ' + UI.win + ': ' + document.getElementById('win').innerText.replace(/\s+/g, ' ').slice(0, 160) + ']')); break; }
    if (m.t === 'setup') { await go([`[data-corp="${m.corp}"]`, ...m.buy.map(x => `[data-keep="${x}"]`), '[data-do="found"]']); }
    else if (m.t === 'buy') { const sel = await p.evaluate(() => [...document.querySelectorAll('.dc.on')].length); if (!sel) await go([...m.ids.map(x => `[data-keep="${x}"]`), '[data-do="buy"]']); else await tap('[data-do="buy"]'); }
    else if (m.t === 'draft') await tap(`[data-draft="${m.id}"]`); else if (m.t === 'play') await go([...(await p.evaluate(() => UI.win === 'hold') ? [] : [`#hand [data-card="${m.id}"]`]), '[data-play]']); /* card already held up: only the button is left */ else if (m.t === 'place') { await go([`[data-s="${m.s}"]`, '[data-do="place"]']); }
    else if (m.t === 'std') await go(phone ? ['#sp', `#win [data-std="${m.k}"]`] : [`[data-std="${m.k}"]`]); else if (m.t === 'act') await go([...(phone ? ['#me'] : []), `${phone ? '#win' : '#mine'} [data-mine="${m.id}"]`, `[data-act="${m.id},${m.i}"]`]);
    else if (m.t === 'mile') await go([...(phone ? ['#sg'] : []), `${phone ? '#win ' : ''}[data-mile="${m.k}"]`, '[data-claim]']); else if (m.t === 'award') await go([...(phone ? ['#sg'] : []), `${phone ? '#win ' : ''}[data-award="${m.k}"]`, '[data-fund]']);
    else if (m.t === 'green') await tap(await p.evaluate(() => OH.G.phase) === 'final' ? '[data-do="green"]' : '.well.plant'); else if (m.t === 'heat') await tap('.well.heat'); else if (m.t === 'target') await tap(`[data-target="${m.p}"]`); else if (m.t === 'pickres') await tap(`#win [data-mine="${m.id}"]`);
    else if (m.t === 'sell') await go([`[data-card="${m.ids[0]}"]`, '[data-sell1]']); else if (m.t === 'end' && await p.evaluate(() => !!document.querySelector('[data-do="end"]'))) await tap('[data-do="end"]'); else if (m.t === 'done') await tap('[data-do="done"]');
    else if (m.t === 'pass' || m.t === 'end') { await tap('[data-do="pass"]'); if (await p.evaluate(() => UI.sure)) await tap('[data-do="pass"]'); }
  }
  const f = await p.evaluate(() => ({ over: OH.G.over, win: UI.win, pts: OH.G.final && OH.G.final.map(x => x.total), gen: OH.G.gen })); await c.close();
  const ok = f.over && f.win === 'end' && !errs.length && !bad.size;
  console.log((ok ? 'PASS ' : 'FAIL ') + (phone ? 'phone ' : 'laptop ') + (FIRST ? 'first game' : N + ' player(s)') + ': generation ' + f.gen + ', points ' + f.pts + ', ' + taps + ' taps' + (errs.length ? ' ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : '') + (bad.size ? ' BLOCKED ' + [...bad].slice(0, 6).join(' | ') : '')); return ok;
}
(async () => { const b = await chromium.launch(), r = await Promise.all([which !== 'laptop' && run(b, true), which !== 'phone' && run(b, false)].filter(Boolean)); await b.close(); process.exit(r.every(Boolean) ? 0 : 1); })();
