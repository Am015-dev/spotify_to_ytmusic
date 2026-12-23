// A whole game with add-on boxes by real taps, from the title to the result.   node water-tap.js 402x724 [seed] [folder for pictures] [water,ridge]
const { chromium } = require('playwright'), path = require('path');
const [W, H] = (process.argv[2] || '402x724').split('x').map(Number), seed = +process.argv[3] || 5, dir = process.argv[4], phone = W < 600, boxes = (process.argv[5] || '').split(',').filter(Boolean), name = boxes.join('+') || 'default';   // no list: the boxes as offered
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone }), errs = [], used = {}; p.setDefaultTimeout(4000);
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'hollowbough.html')); await p.waitForTimeout(800);
  await p.evaluate(s => { localStorage.setItem('hb_offer', '1'); UI.noGoal = true; ANIM = 0; AIDELAY = 0; UI.opt = Object.assign({}, DEF, { mode: 'vs' }); UI.seed = s; showStart(); }, seed);
  const tap = async sel => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await (phone ? l.tap() : l.click()); };
  await tap('.xbox summary'); if (boxes.length) await tap('[data-a=boxes][data-v=none]'); for (const x of boxes) await tap(`[data-a=box][data-v=${x}]`); await tap('[data-a=play]');
  const t0 = Date.now(); let steps = 0, miss = 0, last = '', same = 0, shot = 0;
  while (Date.now() - t0 < (+process.env.LIMIT || 100) * 1000) {
    // the page tells what the computer would do for this seat; the hand does it only through what is on the screen
    const s = await p.evaluate(() => { if (G.phase === 'over') return { over: 1 }; if (UI.cards.length) return { card: 1 }; const a = HB.actor(G); if (G.players[a].ai || UI.hold || UI.animBusy) return { wait: 1, hold: !!UI.hold };
      const m = HB.AI.choose(G, a, 'coach'), tg = tgOf(m), ways = myMoves().filter(x => tgOf(x) === tg), i = (UI.tm2 || []).findIndex(x => sameM(x, m)); return { type: m.type, tg, i, ways: ways.length, sel: !!UI.sel, kind: m.kind, sig: G.logN + ':' + G.turn + ':' + (G.q ? G.q.kind + G.q.opts.length : '') + !!UI.sel }; });
    if (s.over) break; if (s.card) { await tap('#pc [data-a=cont]'); continue; } if (s.wait) { await p.waitForTimeout(15); continue; }
    if (s.i < 0 && !(await p.locator(`[data-t="${s.tg}"][data-a=t]`).count()) && same < 5) { same++; await p.waitForTimeout(80); continue; }   // the board has not drawn this state yet
    if (s.sig === last) { if (++same > 6) { errs.push('stuck at ' + s.type + ' ' + s.tg); break; } } else { same = 0; last = s.sig; }
    try {
      if (s.i >= 0 && (s.sel || s.type === 'choose')) await tap(`[data-a=tm][data-mi="${s.i}"]`);
      else {
        const sel = `[data-t="${s.tg}"][data-a=t]`, water = !['worker', 'play', 'prepare', 'pass', 'choose'].includes(s.type);
        const tab = await p.evaluate(q => { const e = document.querySelector(q), n = e && e.closest('.pv-panel'); return n ? n.dataset.p : ''; }, sel);
        if (phone && tab) { if (await p.locator(`.pv-tab:not(.on)[data-v="${tab}"]`).count()) await tap(`.pv-tab[data-v="${tab}"]`); } else if (!phone && tab && !['meadow', 'city', 'goals'].includes(tab)) { const v = tab === 'places' ? 'map' : tab; if (await p.locator(`.wsw:not(.on)[data-v=${v}]`).count()) await tap(`.wsw[data-v=${v}]`); }
        if (water && dir && !shot && steps > 25) { shot = 1; await p.screenshot({ path: `${dir}/tap-${name}-${W}.png` }); }
        await tap(sel);
        if (s.type === 'pass') await tap('[data-t=pass]').catch(() => { });
      }
      used[s.type] = (used[s.type] || 0) + 1;
    } catch (e) { miss++; errs.push('tap failed ' + s.type + ' ' + s.tg + ' i' + s.i + ': ' + e.message.split('\n')[0] + ' | now ' + await p.evaluate(() => JSON.stringify({ q: G.q && G.q.kind, sel: UI.sel && UI.sel.tg, hold: !!UI.hold, cur: G.cur, turn: G.turn, tab: UI.pvTab, glow: [...document.querySelectorAll('[data-a=t],[data-a=tm]')].map(x => x.dataset.t || 'mi' + x.dataset.mi).filter(x => !/^x:/.test(x)).slice(0, 14) }))); if (miss > 4) break; }
    steps++;
  }
  await p.waitForTimeout(300); if (dir) await p.screenshot({ path: `${dir}/end-${name}-${W}.png` });
  const r = await p.evaluate(() => ({ phase: G.phase, turn: G.turn, scores: G.over && G.over.scores.map(s => [s.total, s.boxes]), title: UI.cards[0] && UI.cards[0].title, inv: HB.checkInvariants(G) }));
  console.log(JSON.stringify({ boxes: name, size: W + 'x' + H, secs: Math.round((Date.now() - t0) / 1000), steps, used, r, errs })); await b.close(); process.exit(errs.length || r.phase !== 'over' ? 1 : 0);
})();
