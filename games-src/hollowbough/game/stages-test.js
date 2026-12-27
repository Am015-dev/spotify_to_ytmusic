// The first game in four stages on the page, by real taps, from the title to the full game.   node stages-test.js [402x724,1366x768] [--shots=<dir>]
// It follows the ring; where the line leaves the choice free it takes the computer helper's pick. Prints PASS/FAIL, exit 1 on a problem.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { turbo, budget, tick } = require('../../scripts/turbo');
const arg = process.argv.slice(2), SHOTS = (arg.find(a => a.startsWith('--shots=')) || '').slice(8), SIZES = (arg.find(a => !a.startsWith('--')) || '402x724,1366x768').split(',').map(s => s.split('x').map(Number));
const html = fs.readFileSync(path.join(__dirname, 'hollowbough.html')), MEDIA = path.join(__dirname, '../../../games/hollowbough'), bad = [];
async function run(b, W, H) {
  const tag = W + 'x' + H, ph = W < 600, note = t => { if (!bad.includes(tag + ': ' + t)) bad.push(tag + ': ' + t); }, ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: ph, serviceWorkers: 'block' }); await turbo(ctx, +process.env.TURBO || 3);   // 3: faster timers only choke the slow software drawing
  await ctx.route('**/*', r => { const u = new URL(r.request().url()), f = path.join(MEDIA, u.pathname); if (u.host !== 'gns.test') return r.abort(); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: html }); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(); p.on('pageerror', e => note('page error ' + e.message)); const wait = ms => tick(p, ms);
  let ns = 0, missed = 0; const shot = async n => { if (SHOTS) { await wait(500); await p.screenshot({ path: path.join(SHOTS, tag + '-' + String(++ns).padStart(2, '0') + '-' + n + '.png') }); } };
  const press = async (sel, w, free) => {   // a real tap in the middle of the thing, which must be on top there
    let q = null; for (let i = 0; i < 12 && !(q && q.ok); i++) { if (i) await wait(250); q = await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 4); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (e === t || e.contains(t)), by: t && (t.id || t.className) }; }, sel); }
    if (free && !(q && q.ok)) { missed++; return false; } if (!q) { note('not there: ' + (w || sel)); return false; } if (!q.ok) { note('covered: ' + (w || sel) + ' by ' + q.by); return false; }
    ph ? await p.touchscreen.tap(q.x, q.y) : await p.mouse.click(q.x, q.y); await wait(450); return true;
  };
  const look = () => p.evaluate(() => {
    const o = { card: UI.cards[0] ? UI.cards[0].kind : '', title: UI.cards[0] ? UI.cards[0].title : '', fg: G && G.fg ? G.fg.stage : 0, over: !!(G && G.phase === 'over'), mine: !!G && G.phase !== 'over' && HB.actor(G) === 0 && !UI.animBusy && !FG.busy() && !UI.hold, turn: G && G.turn };
    if (o.card || !o.mine || !G.fg) return o;
    const c = document.querySelector('#stageC'), pr = document.querySelector('#prompt'), v = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; }, vis = e => { const q = v(e); return q.w > 2 && q.l >= -1 && q.t >= -1 && q.r <= innerWidth + 1 && q.b <= innerHeight + 1; };
    o.err = []; if (!c || !/^Stage \d of 4: /.test(c.textContent) || +c.textContent[6] !== G.fg.stage) o.err.push('stage chip wrong'); else { const ic = [...document.querySelectorAll('.gx-bar .gx-ibtn')].filter(e => e.offsetWidth).map(e => v(e).l), q = document.createRange(); q.selectNodeContents(c); const right = q.getBoundingClientRect().right; if (!vis(c) || right > Math.min(...ic) || c.scrollWidth > c.clientWidth + 1) o.err.push('stage chip cut off'); }
    o.line = pr.textContent; { const q = /goal of \d points\. You have (\d)/.exec(o.line), c = o.line.match(/^\d (\w+) cards/); if (q && +q[1] !== G.players[0].city.filter(e => HB.cardOf(e.id).color === c[1]).length) o.err.push('wrong count: ' + o.line); } if (o.line.split(/\s+/).length > 12) o.err.push('line over 12 words: ' + o.line);
    { const R = document.createRange(); R.selectNodeContents(pr); const a = R.getBoundingClientRect(), box = pr.closest('.pv-order').getBoundingClientRect(); if (a.bottom > box.bottom + 1 || a.top < box.top - 1) o.err.push('line leaves its strip: ' + o.line); for (const e of document.querySelectorAll('#acts .btn')) { const q = v(e); if (a.bottom > q.t + 1 && a.top < q.b - 1 && a.right > q.l + 1 && a.left < q.r - 1) o.err.push('line over a button: ' + o.line); } }
    const rl = document.querySelector('#rline'), bar = document.querySelector('.gx-bar'); if (rl && rl.textContent && rl.getBoundingClientRect().bottom > bar.getBoundingClientRect().bottom + 1) o.err.push('rival line leaves the bar: ' + rl.textContent);
    o.barH = Math.round(bar.getBoundingClientRect().height); const ring = document.querySelector('.fgpoint'); o.ring = ring ? (ring.dataset.t ? '[data-t="' + ring.dataset.t + '"]' : '.pv-tab[data-v="' + ring.dataset.v + '"]') : ''; if (ring && !vis(ring)) o.err.push('ring off the screen: ' + o.line);
    if (!o.ring) { let m = null; if (UI.sel) m = UI.sel.ms.find(m => m.how === 'occupy') || UI.sel.ms[0]; else { const l = myMoves(); try { m = HB.AI.choose(G, 0, 'normal'); } catch (e) { } if (!m || !l.some(x => sameM(x, m)) || m.type === 'pass' && l.length > 1 || m.type === 'prepare') m = l.find(x => x.type === 'play') || l.find(x => x.type === 'choose') || l.find(x => x.type === 'worker' && x.k !== 'journey') || l.find(x => x.type === 'prepare') || l[0]; }
      const e = UI.sel ? UI.tgEls['o:' + UI.sel.ms.indexOf(m)] : UI.tgEls[tgOf(m)]; const pn = e && e.closest('.pv-panel'); o.sel = UI.sel ? '[data-a="tm"][data-mi="' + UI.sel.ms.indexOf(m) + '"]' : e && e.dataset.t ? '[data-t="' + e.dataset.t + '"]' : e && e.dataset.mi != null ? '[data-mi="' + e.dataset.mi + '"]' : ''; o.label = m && m.label; if (pn && !pn.offsetWidth) o.tab = '.pv-tab[data-v="' + pn.dataset.p + '"]'; }
    return o;
  });
  const goods = () => p.evaluate(() => JSON.stringify([G.players[0].res, G.players[0].city.map(e => e.id), G.players[0].hand, G.season]));
  await p.goto('https://gns.test/'); await wait(1200); const first = await p.evaluate(() => document.querySelector('#start .sbtn.big b').textContent); if (first !== 'First game: learn in 4 stages') note('title button: ' + first); await shot('title');
  await press('[data-a="fgo"]', 'title button');
  const cards = [], lines = []; let barH = 0, n = 0, shots = {}, extra = { pass: 0, undo: 0, reload: 0, dead: 0 }, ended = false;
  while (++n < 260) {
    const s = await look();
    if (s.card) { cards.push(s.title); await shot(s.card + s.fg); if (s.card === 'over') { ended = true; break; }
      const cut = await p.evaluate(() => { const c = document.querySelector('#pc'), h = c.querySelector('.ph-head').getBoundingClientRect(), z = c.querySelector('.ph-body').getBoundingClientRect(), b = [...c.querySelectorAll('.btn')].pop().getBoundingClientRect(); return h.top < 0 || z.bottom > innerHeight || b.bottom > z.bottom + 1 || c.querySelector('.ph-body').scrollHeight > c.querySelector('.ph-body').clientHeight + 2; }); if (cut) note('card does not fit: ' + s.title);
      await press('#pc [data-a="cont"]', 'main button of ' + s.title); continue; }
    if (s.over || !s.mine) { await wait(400); continue; }
    s.err.forEach(note); if (barH && s.barH !== barH) note('the bar changes its height ' + barH + ' to ' + s.barH + ' at ' + s.line); barH = s.barH; if (lines[lines.length - 1] !== s.line) lines.push(s.line);
    if ((shots[s.fg] = (shots[s.fg] || 0) + 1) <= 2) await shot('turn' + s.fg);
    if (s.fg === 1 && !extra.pass) { extra.pass = 1; await press('[data-t="pass"]', 'Pass'); await press('[data-t="pass"]', 'Pass'); if (await p.evaluate(() => G.players[0].passed)) note('Pass ends the game in stage 1'); }
    if (s.fg === 1 && s.turn > 1 && !extra.undo) { extra.undo = 1; const a = await goods(); await press('[data-a="undo"]', 'undo'); await wait(600); const b1 = await goods(); if (a === b1 || !b1.startsWith('[{"twig":0')) note('undo does not bring back my turn ' + b1); continue; }
    if (s.fg === 2 && !extra.reload) { extra.reload = 1; const a = await goods(); await p.reload(); await wait(1200); const t = await p.evaluate(() => document.querySelector('#start .sbtn.big b').textContent); if (t !== 'Go on: first game, stage 2 of 4') note('after a reload the title says ' + t); await press('[data-a="fgo"]', 'go on'); await wait(500); const z = await look(); if (z.title !== 'Stage 2 of 4: Meadow') note('after a reload: ' + z.title); if (await goods() !== a) note('goods or city changed by a reload'); continue; }
    if (s.tab && !s.ring) await press(s.tab, 'tab');
    const sel = s.ring || s.sel; if (!sel) { note('nothing to do: ' + s.line); break; }
    await press(sel, s.line + ' > ' + (s.label || sel), !s.ring); await wait(700);
    if (sel === '[data-t="pass"]' && !await p.evaluate(() => G.players[0].passed)) note('one tap on the lit Pass does not pass');
  }
  if (missed > 6) note(missed + ' free moves could not be tapped');   // now and then the phone's tab changes back under the script
  const want = ['Stage 1 of 4: First card', 'Stage 1 done', 'Stage 2 of 4: Meadow', 'Stage 2 of 4: Meadow', 'Stage 2 done', 'Stage 3 of 4: Spring', 'Stage 3 done', 'Stage 4 of 4: Summer'];
  if (!ended) note('no result after ' + n + ' steps; last line: ' + lines[lines.length - 1]); if (cards.slice(0, 8).join('|') !== want.join('|')) note('cards: ' + cards.join(' | '));
  if (ended) {
    const sum = await p.evaluate(() => { const r = [...document.querySelectorAll('.fgt tr')].slice(1).map(t => [...t.children].slice(1).map(x => +x.textContent)); const tot = r.pop(); return [0, 1].every(k => r.reduce((a, x) => a + x[k], 0) === tot[k] && tot[k] === G.over.scores[k].total) || JSON.stringify([r, tot]); }); if (sum !== true) note('rows do not add up ' + sum);
    await press('[data-a="fgfull"]', 'Play the full game'); await wait(900); const f = await p.evaluate(() => ({ m: UI.mode, fg: !!G.fg, t: G.turn, x: !!G.x, chip: !!document.querySelector('#stageC'), card: UI.cards[0] && UI.cards[0].kind })); if (f.m !== 'vs' || f.fg || f.t !== 1 || f.x || f.chip) note('the full game starts wrong ' + JSON.stringify(f)); await shot('full');
    // I know this: same table, next stage
    await p.evaluate(() => { localStorage.removeItem('hb_first4_done'); localStorage.removeItem('hb_first4'); UI.cards = []; showStart(); }); await wait(500); await press('[data-a="fgo"]', 'title button again'); const a = await goods(); for (const t of ['Stage 2 of 4', 'Stage 3 of 4', 'Stage 4 of 4']) { await press('#pc [data-a="fgskip"]', 'I know this'); const z = await look(); if (!z.title.startsWith(t)) note('I know this leads to ' + z.title); } if (await goods() !== a) note('I know this changes goods or city'); await press('#pc [data-a="cont"]', 'Start'); const z = await look(); if (!z.mine || z.err.length) note('stage 4 after skipping: ' + (z.err || '') + z.line);
  }
  console.log(tag + ': ' + n + ' steps, lines: ' + [...new Set(lines)].join(' / ')); await ctx.close();
}
(async () => { const stop = budget(300000, 'stages-test'); const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); await Promise.all(SIZES.map(([w, h]) => run(b, w, h).catch(e => bad.push(w + 'x' + h + ': ' + e.message.slice(0, 300))))); await b.close(); console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS'); process.exit(bad.length ? 1 : 0); })();
