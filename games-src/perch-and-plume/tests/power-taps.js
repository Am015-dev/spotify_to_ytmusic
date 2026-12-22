// Every brown power of the deck, used by real taps on the built page: its question shows, its buttons fit, the turn ends.
//   node tests/power-taps.js <url> [phone|laptop] [shots dir or -] [part/parts, e.g. 1/3]
const { chromium } = require('playwright');
const [URL, SIZE = 'phone', DIR0, PART = '1/1'] = process.argv.slice(2), DIR = DIR0 === '-' ? '' : DIR0, [PN, PM] = PART.split('/').map(Number), PHONE = SIZE === 'phone';
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(PHONE ? { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true } : { viewport: { width: 2048, height: 1085 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'fast', ai: 'fast' })); localStorage.setItem('pp-played', '1'); localStorage.setItem('gxh-perch-and-plume', '{"on":false,"seen":{}}'); } catch (e) { } });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => typeof startGame === 'function' && typeof PP !== 'undefined');
  const birds = (await p.evaluate(() => { const seen = {}; return PP.DATA.birds.filter(b => { const k = [b.pw].concat(b.x).join(':'); return PP.power(b.id).col === 'brown' && !seen[k] && (seen[k] = 1); }).map(b => ({ id: b.id, pw: [b.pw].concat(b.x).join(':') })); })).filter((x, i) => i % PM === PN - 1);
  const tap = async (h) => { if (PHONE) await h.tap({ timeout: 2000 }); else await h.click({ timeout: 2000 }); };
  let bad = 0;
  for (const x of birds) {
    await p.evaluate(({ id }) => {
      UI.fast = true;
      startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Fern', kind: 'ai', lvl: 'normal', face: 'pip' }], mode: 'vs', seed: 5, prep: Gx => {
        PP.performMove(Gx, PPAI.setup(Gx, 0), 0); PP.performMove(Gx, PPAI.setup(Gx, 1), 1); Gx.cur = 0; Gx.first = 0; Gx.fx = [];
        const bd = PP.B[id], h = 'FGW'.indexOf(bd.h[0]), take = i => { [Gx.deck, Gx.disc, Gx.pl[0].hand, Gx.pl[1].hand].forEach(a => { const k = a.indexOf(i); if (k >= 0) a.splice(k, 1); }); const t = Gx.tray.indexOf(i); if (t >= 0) Gx.tray[t] = Gx.deck.shift(); return { id: i, eggs: 1, cache: 0, tuck: 0 }; };
        const old = PP.DATA.birds.filter(q => q.id !== id), get = (hh, k) => old.find(q => q.h.includes('FGW'[hh]) && PP.power(q.id).k === k);
        const near = [0, 1, 2].map(i => get(i, 'huntDie') || get(i, 'hunt'));
        Gx.pl[0].board[h] = [take(near[h].id), take(id)]; [0, 1, 2].forEach(i => { const c = old.find(q => q.h === 'FGW'[i] && q !== near[i] && PP.power(q.id).col === 'brown' && q.e > 1); if (c && i !== h) Gx.pl[1].board[i] = [take(c.id)]; });
        Gx.pl[0].food = { grub: 1, seed: 1, fish: 1, berry: 1, rodent: 1 }; window.__h = h;
      } });
      UI.fast = false;
    }, x);
    const asked = []; let k = 0, shot = false;
    await p.waitForFunction(() => myTurn() && !G.q, null, { timeout: 15000 }); await p.waitForTimeout(200);
    const c0 = await p.evaluate(() => G.pl[0].cubes);
    await tap(await p.$('.ract[data-h="' + await p.evaluate(() => window.__h) + '"]'));
    while (k++ < 60) {
      const st = await p.evaluate(c => ({ mine: myTurn(), q: G.q && G.q.h, d: G.q && G.q.d && G.q.d.id, done: G.pl[0].cubes < c }), c0);
      if (st.done) break;
      if (!st.mine || !st.q) { await p.waitForTimeout(150); continue; }
      const isNew = /^pw|toss/.test(st.q) || !!st.d;
      asked.push(st.q);
      if (isNew) {
        const cut = await p.evaluate(() => { const W = innerWidth, H = innerHeight, out = []; document.querySelectorAll('#acts button').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 40) out.push('small ' + e.innerText); if (e.scrollWidth > e.clientWidth + 2) out.push('text cut: ' + e.innerText); if (r.right > W + 1 || r.left < -1) out.push('off side: ' + e.innerText); }); const pr = document.getElementById('prompt'); if (pr.scrollWidth > pr.clientWidth + 2) out.push('prompt cut: ' + pr.innerText); return out; });
        if (cut.length) { bad++; console.log('BAD', x.pw, st.q, cut.slice(0, 3)); }
        if (DIR) { await p.screenshot({ path: DIR + '/' + SIZE + '-' + x.pw + '-' + st.q + '.png' }); shot = true; }
      }
      const el = await p.evaluateHandle(() => { const vis = e => e && e.getBoundingClientRect().width > 0; if (UI.gsDie != null || /^(bonus|pwMay|pwGive|pwGain|pwStart|pwPick|pwMove|pwCopy)$/.test(G.q.h)) return G.q.h === 'bonus' ? [...document.querySelectorAll('#acts [data-a="mv"]')].pop() : document.querySelector('#acts [data-a="mv"]'); return [...document.querySelectorAll('[data-legal]')].filter(vis)[0] || document.querySelector('#acts [data-a="mv"]'); });
      try { await tap(el.asElement()); } catch (e) { bad++; console.log('BAD', x.pw, 'cannot tap at', st.q, e.message.split('\n')[0]); break; }
      await p.waitForTimeout(300);
    }
    const end = await p.evaluate(() => ({ iv: PP.checkInvariants(G), cubes: G.pl[0].cubes }));
    if (end.cubes >= c0 || end.iv.length) { bad++; console.log('BAD', x.pw, 'turn did not end', JSON.stringify(end), asked.join('>')); }
    else console.log('ok', x.pw, asked.join(' > '));
  }
  if (errs.length) { bad++; console.log('PAGE ERRORS', errs.slice(0, 3)); }
  console.log((bad ? 'FAIL' : 'PASS') + ' power-taps ' + SIZE + ' ' + PART + ': ' + birds.length + ' kinds, problems ' + bad); await b.close(); process.exit(bad ? 1 : 0);
})();
