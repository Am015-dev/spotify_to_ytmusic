// Plays the staged first game from the title to the result with real taps only: what is pointed at, else something lit.
//   node games-src/wildhaven/tests/first-stages.js [phone|laptop|flat] [--shots=dir]     (no argument: all three at once)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const gx = require('../../scripts/gx-serve.js'), { turbo, budget } = require('../../scripts/turbo.js');
const SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8), names = process.argv.slice(2).filter(a => !a.startsWith('--'));
const PHONE = { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }, LAPTOP = { viewport: { width: 1366, height: 768 } };
const RUNS = { phone: [PHONE, ''], laptop: [LAPTOP, ''], flat: [PHONE, '?look=flat'] };
let fails = 0; const check = (n, ok, info) => { if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', n, ok ? '' : String(info == null ? '' : info)); };

async function play(br, name) {
  const [opt, query] = RUNS[name], url = await gx.url('wildhaven', { file: path.resolve(__dirname, '../wildhaven.html'), query });
  const ctx = await br.newContext(opt); await ctx.addInitScript('window.__raf = window.requestAnimationFrame.bind(window)'); await turbo(ctx, 25); await ctx.addInitScript('window.requestAnimationFrame = window.__raf');   /* fast timers; the 3D map is drawn at the screen's own pace */ const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const tap = async b => opt.hasTouch ? p.touchscreen.tap(b.x, b.y) : p.mouse.click(b.x, b.y), pause = ms => p.waitForTimeout(ms);
  const lines = [], cards = [], long = [], over = [], idle = []; let n = 0, r = 7; const rnd = k => (r = r * 48271 % 2147483647) % k;
  const shot = async tag => { if (SHOTS) { await pause(250); fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '-' + String(n++).padStart(2, '0') + '-' + tag + '.png') }); } };
  await p.goto(url); await p.waitForSelector('#wh-first'); await pause(500); await shot('title');
  check(name + ' title: first button is the first game', /First game.*4 stages/.test(await p.evaluate(() => document.querySelector('#wh-title [data-gx-primary]').textContent)));
  await tap(await p.evaluate(() => { const q = document.querySelector('#wh-first').getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }));
  let resumed = false, stuck = 0, last = '', ended = false;
  for (let i = 0; i < 900 && !ended; i++) {
    await pause(30);
    const s = await p.evaluate(() => {
      const G = WHP.game(), vis = e => { if (!e) return false; const q = e.getBoundingClientRect(); return q.width > 3 && q.height > 3 && getComputedStyle(e).visibility !== 'hidden'; };
      const at = e => { const h = e.matches('.wh-hex') ? e.querySelector('.wh-hit') || e : e; const q = h.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + Math.min(q.height / 2, 60) }; };
      const o = { fin: !!document.querySelector('#wh-final'), stage: G && G.fg && G.fg.stage, sig: G && [G.log.length, G.turn, JSON.stringify(WHP.ui()), G.pend.length].join('|') };
      if (!G || o.fin) return o;
      const go = document.querySelector('#wh-fggo'); if (vis(go)) return { ...o, card: document.querySelector('#wh-stage').innerText, to: at(go) };
      const pay = document.querySelector('#wh-paygo'); if (vis(pay)) return { ...o, pay: 1, to: at(pay) };
      const lg = [...document.querySelectorAll('.gx-drawer.on .wht-liftgo')].find(vis); if (lg) return { ...o, to: at(lg), t: 'lift' };
      const st = WHP.state(), t = G.pend[G.pend.length - 1]; if (st.ai || st.aiPre || t.seat !== 0) { const pill = document.querySelector('#wht-turnpill'); return { ...o, ai: 1, to: vis(pill) && st.ai ? at(pill) : null }; }
      const ln = document.querySelector('.wht-line'), q = ln.getBoundingClientRect(), pu = [...document.querySelectorAll('.wht-pulse')].filter(vis)[0], lit = [...document.querySelectorAll('.wht-lit, #wh-map .wh-hex.wh-legal')].filter(vis).filter(e => !e.classList.contains('wht-sel') && !/X.token instead|Suggest|Cancel/.test(e.textContent) && !(WHP.ui().bld && e.matches('[data-chip]')) && !(t.k === 'handLimit' && /Boulder/.test(e.textContent)));
      const el = window.WHF && WHF.el(G, WHP.plan()), prim = document.querySelector('.wht-tok.wht-prim'), hit = el && vis(el) ? (e => { const c = e.getBoundingClientRect(); return !(c.right < q.left + 2 || c.left > q.right - 2 || c.bottom < q.top + 2 || c.top > q.bottom - 2); })(el) : false;
      return { ...o, k: t.k, line: ln.textContent, hit, chip: (document.querySelector('#wh-fg') || {}).innerText || '', cut: ln.scrollWidth > ln.clientWidth + 1 || q.bottom > innerHeight || q.right > innerWidth, pu: (el && vis(el) || pu) && at(el && vis(el) ? el : pu), lit: lit.map(at), prim: vis(prim) && at(prim), el: !!(el && vis(el)) };
    });
    if (s.fin) { ended = true; break; }
    if (s.card) { if (cards[cards.length - 1] !== s.card) { cards.push(s.card); await shot('card'); }
      if (!resumed && /Stage 2 of 4/.test(s.card.split('\n')[0])) { resumed = true; await p.reload(); await p.waitForSelector('#wh-cont'); await pause(400); check(name + ' coming back: Continue names stage 2', /stage 2 of 4/i.test(await p.evaluate(() => document.querySelector('#wh-cont').textContent))); await p.evaluate(() => document.querySelector('#wh-cont').click()); await pause(400); continue; }
      await tap(s.to); await pause(150); continue; }
    if (s.pay) { await shot('pay'); await tap(s.to); continue; }
    if (s.ai) { if (s.to) await tap(s.to); continue; }
    if (s.line && lines[lines.length - 1] !== s.stage + ' ' + s.k + ': ' + s.line) { lines.push(s.stage + ' ' + s.k + ': ' + s.line); if (s.stage < 4 && s.line.trim().split(/\s+/).length > 13) long.push(s.line); if (s.hit || s.cut) over.push(s.line); if (s.stage < 4) await shot(s.k); if (!s.chip.includes('Stage ' + s.stage + ' of 4')) idle.push(s.line + ' | ' + s.chip); }
    stuck = s.sig === last ? stuck + 1 : 0; last = s.sig; if (stuck > 25) { check(name + ' never stuck', false, s.line); break; }
    const pool = s.lit || [], to = s.prim && /uild/.test(s.k) && stuck < 6 ? s.prim : s.t || stuck < 3 && s.pu ? s.to || s.pu : s.prim && stuck < 6 || !pool.length ? s.prim : pool[rnd(pool.length)]; if (to) await tap(to); if (s.t) await pause(250);   // the card window closes first
  }
  if (!ended) console.log(name, 'stopped at', await p.evaluate(() => { const G = WHP.game(), t = G.pend[G.pend.length - 1]; return JSON.stringify([G.turn, t, G.fg, WHP.state().ai, WHP.state().aiPre, WHP.state().aiTap, !!(WHP.hold && WHP.hold()), document.querySelector('.wht-line').textContent, !!document.querySelector('#wh-stage'), !!document.querySelector('#wh-brkpay')]); }));
  await pause(500); await shot('result');
  const res = await p.evaluate(() => { const e = document.querySelector('#wh-final'); return e ? { t: e.innerText, open: !!e.querySelector('details[open]'), turn: WHP.game().turn } : null; });
  const heads = cards.map(c => c.split('\n')[0]);
  check(name + ' all stage cards in order', [1, 2, 3, 4].every(s => heads.some(h => h.startsWith('Stage ' + s + ' of 4'))) && [1, 2, 3].every(s => heads.includes('Stage ' + s + ' done')), heads.join(' / '));
  check(name + ' played to the result, rows explained, full game next', res && res.open && /Play the full game/.test(res.t), res && res.t);
  check(name + ' no page error', !errs.length, errs.join(' ; ')); check(name + ' lines at most 13 words', !long.length, long.join(' ; '));
  check(name + ' no line cut off or over what it points at', !over.length, over.join(' ; ')); check(name + ' the stage is always named', !idle.length, idle.join(' ; '));
  console.log(name, 'turns of mine', res && Math.ceil(res.turn / 2)); if (SHOTS) fs.writeFileSync(path.join(SHOTS, name + '.txt'), cards.join('\n----\n') + '\n\n' + lines.join('\n') + '\n\n' + (res && res.t)); await ctx.close();
}
(async () => {
  const stop = budget(150000, 'first-stages'), br = await chromium.launch({ ...(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all((names.length ? names : Object.keys(RUNS)).map(n => play(br, n).catch(e => check(n + ' runs', false, e.message)))); await br.close(); stop(); console.log(fails ? fails + ' FAIL' : 'all PASS'); process.exit(fails ? 1 : 0);
})();
