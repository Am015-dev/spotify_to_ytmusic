// What the table shows, and full games by real taps (touch on the phone). Needs the built page.
// NODE_PATH=$(npm root -g) node test/table-ui.js [facts|two|solo] [phone|wide] [seed] [glass] [outdir]
const pw = require('playwright'), path = require('path');
const [WHAT = 'facts', SIZE = 'phone', SEED = '5', GLASS = '', OUT = ''] = process.argv.slice(2);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else if (WHAT === 'facts') console.log('ok', m); };
(async () => {
  const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), ph = SIZE === 'phone';
  const ctx = await b.newContext({ viewport: ph ? { width: 402, height: 724 } : { width: 2048, height: 1146 }, hasTouch: ph, isMobile: ph }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); const url = 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
  await p.goto(url); await p.evaluate(g => { localStorage.clear(); localStorage.setItem('oa_seen', '1'); if (!g) localStorage.setItem('oa_extras', '0'); }, GLASS === 'glass'); await p.reload(); await p.evaluate(() => { window.AIDELAY = 0; });
  const tap = async s => { const l = p.locator(s).first(); if (ph) await l.tap({ timeout: 4000 }); else await l.click({ timeout: 4000 }); };
  const shot = async n => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  if (WHAT === 'facts') {
    const f = await p.evaluate(() => { const n = [0, 0], T = OA_TEST; for (let i = 0; i < 60; i++) { T.newGame('easy'); n[T.U.G.first]++; } return n; }); ok(f[0] > 10 && f[1] > 10, 'the first player is picked at random (' + f + ' of 60)');
    const r = await p.evaluate(() => { const T = OA_TEST; T.newGame('easy', 5, 0); const G = T.U.G, O = G.pl[1], P = G.pl[0];
      const take = id => { G.decks.forEach((d, i) => G.decks[i] = d.filter(x => x !== id)); G.pyr.forEach((row, l) => row.forEach((x, i) => { if (x === id) row[i] = G.decks[l].pop(); })); return id; };
      O.t.r = 2; O.t.p = 1; O.res = [take(54), take(3)]; P.cards = [2, 4, 31].map(take); T.render(); const q = s => document.querySelector(s);
      const out = { r: q('#rival .col[data-c=r] .tn').textContent, p: q('#rival .col[data-c=p] .tn').textContent, tot: q('#rival .tot b').textContent, rubyJewels: q('#me .col[data-c=r] .stk').children.length, rubyPts: q('#me .col[data-c=r] .stk').getAttribute('data-sum'), blue: q('#me .col[data-c=u] .bn').textContent, crowns: q('#me .race').textContent };
      const html = q('#rival').outerHTML; out.resb = q('#rival .resb').textContent; q('#rival .pbtn').click(); const m = q('.modal').outerHTML; out.leak = /data-id="?(54|3)\b|data-r=/.test(html + m) || /Tiara/.test(m); out.count = /keeps 2 jewels/.test(m); q('[data-close]').click(); return out; });
    ok(r.r === '2' && r.p === '1' && r.tot === '3/10', "the rival's tokens are on show"); ok(r.resb === '2/3' && r.count && !r.leak, 'kept jewels are secret: only their number is shown');
    ok(r.rubyJewels === 2 && r.rubyPts === '1' && r.blue === '+2', 'bought jewels lie under their colour with points and bonus'); ok(/\/10/.test(r.crowns), 'crowns are always visible');
  } else {
    if (WHAT === 'two') { await tap('[data-lv=two]'); await tap('#title [data-t=play]'); } else { await tap('[data-lv=normal]'); await p.evaluate(s => { OA_TEST.newGame('normal', +s, 0, localStorage.getItem('oa_extras') !== '0'); }, SEED); }
    const seen = {}; let turns = 0, passes = 0, moves = 0, stuck = 0;
    for (; moves < 900;) {
      const st = await p.evaluate(() => { const U = OA_TEST.U, G = U.G; return { over: G.over, pass: !!document.querySelector('#pass'), me: G.turn === 0 && !U.busy, h: G.pend && G.pend.h, who: G.who, n: G.n }; });
      if (st.over) break;
      if (st.pass) { passes++; const leak = await p.evaluate(() => { const r = document.querySelector('#pass').getBoundingClientRect(); return r.left > 0 || r.top > 0 || r.right < innerWidth || r.bottom < innerHeight; }); ok(!leak, 'the pass screen covers the table'); if (!seen.pass) { seen.pass = 1; await shot('pass'); } await tap('#pass button'); continue; }
      if (!st.me) { await p.waitForTimeout(60); if (++stuck > 400) { ok(false, 'stuck waiting'); break; } continue; } stuck = 0;
      const m = await p.evaluate(() => OAI.pick(OE.clone(OA_TEST.U.G), 'normal')[0]); moves++;
      const key = m.t + (st.h || '') + (m.use ? 'use' : ''); if (!seen[key]) { seen[key] = 1; await p.waitForTimeout(120); await shot('m-' + key); } if (moves % 40 === 0) await shot('t' + String(moves).padStart(3, '0'));
      const n0 = await p.evaluate(() => JSON.stringify(OA_TEST.U.G));
      try { await play(m, st); } catch (e) { ok(false, 'tap failed ' + JSON.stringify(m) + ' ' + String(e.message).split('\n')[0]); await shot('fail' + moves); await p.evaluate(x => { OA_TEST.closeSheet(); OA_TEST.act(x); }, m); }
      await p.waitForTimeout(30); if (await p.evaluate(() => JSON.stringify(OA_TEST.U.G)) === n0) { ok(false, 'move ignored ' + JSON.stringify(m)); await shot('ign' + moves); await p.evaluate(x => { OA_TEST.closeSheet(); OA_TEST.act(x); }, m); }
      await p.evaluate(() => OE.checkInvariants(OA_TEST.U.G)); turns = st.n;
    }
    await p.waitForTimeout(1300); await shot('end'); const fin = await p.evaluate(() => ({ over: OA_TEST.U.G.over, h2: (document.querySelector('.modal h2') || {}).textContent, n: OA_TEST.U.G.n, shop: OA_TEST.U.G.pl.map(P => (P.shop || []).length) }));
    ok(fin.over && /win/.test(fin.h2 || ''), 'the game ends with a result'); console.log(JSON.stringify({ WHAT, SIZE, SEED, GLASS, taps: moves, passes, fin, kinds: Object.keys(seen) }));
    async function play(m) {
      if (m.t === 'take') { await p.evaluate(() => { OA_TEST.U.sel = []; OA_TEST.U.mode = null; OA_TEST.render(); }); for (const c of m.cells) await tap(`#board [data-cell="${c}"]`); return tap('#takebtn'); }
      if (m.t === 'reserve') { await tap(`#board [data-cell="${m.gold}"]`); return tap(m.deck ? `#pyr [data-deck="${m.l}"]` : `#pyr .card[data-l="${m.l}"][data-i="${m.i}"]`); }
      if (m.t === 'keep') return tap(m.deck ? `#pyr [data-deck="${m.l}"]` : `#pyr .card[data-l="${m.l}"][data-i="${m.i}"]`);
      if (m.t === 'buy') { if (m.res !== undefined) { await tap('#resbtn'); await tap(`[data-r="${m.res}"]`); } else await tap(`#pyr .card[data-l="${m.l}"][data-i="${m.i}"]`); await uses(m); return tap(':is(#sheet,.modal) [data-buy]'); }
      if (m.t === 'shop') { await tap(`#pyr [data-shop="${m.i}"]`); await uses(m); return tap(':is(#sheet,.modal) [data-buy]'); }
      if (m.t === 'gift') return tap(m.deck ? '#pyr [data-shopdeck]' : `#pyr [data-shop="${m.i}"]`);
      if (m.t === 'wild' || m.t === 'disc') return tap(`#me .col[data-c="${m.c}"]`); if (m.t === 'steal') return tap(`#rival .col[data-c="${m.c}"]`);
      if (m.t === 'tok' || m.t === 'fav2' || m.t === 'many') return tap(`#board [data-cell="${m.cell}"]`); if (m.t === 'royal') return tap(`[data-pick="${m.id}"]`);
      if (m.t === 'fav') { await tap('[data-fav]'); return tap(`#board [data-cell="${m.cell}"]`); } if (m.t === 'refill') return tap('#refillbtn');
      if (m.t === 'bag') return tap('#takebtn'); if (m.t === 'done') return tap(await p.locator('.modal [data-done]').count() ? '.modal [data-done]' : '#clearbtn');
      if (m.t === 'end') { await tap(`[data-end="${m.id}"]`); if (m.roy !== undefined) await tap(`[data-royal="${m.roy}"]`); if (m.l !== undefined) await tap(`[data-peek="${m.l}"]`); return; }
      if (m.t === 'peek') return tap(`[data-top="${m.k}"]`); throw new Error('no tap for ' + m.t);
    }
    async function uses(m) {   // tap the workshop chips until the sheet shows the wanted discount
      const want = m.use ? JSON.stringify(m.use) : '{}'; for (let i = 0; i < 40; i++) { const nx = await p.evaluate(w => { const cur = OA_TEST.U.use || {}, W = JSON.parse(w), n = (o, id, c) => { const v = (o || {})[id]; return v === undefined ? 0 : typeof v === 'number' ? v : typeof v === 'string' ? +(v === c) : v.filter(x => x === c).length; }; const e = [...document.querySelectorAll('[data-use]')].find(x => { const [id, c] = x.dataset.use.split(':'); return n(cur, id, c) !== n(W, id, c); }); return e ? `[data-use="${e.dataset.use}"]` : null; }, want); if (!nx) return; await tap(nx); }
      throw new Error('discount not reachable');
    }
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
})();
