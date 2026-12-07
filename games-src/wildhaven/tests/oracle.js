// LEGALITY ORACLE: for N random mid-game states (default 500), the set of moves the UI lets you start == WH.legal(G).
//   node tests/oracle.js [--n 500] [--pc]
// How: window.WH_ORACLE makes WHP.act() record a move instead of applying it, and render() only re-plans. From each state we
// press every control the plan offers (action cards incl. X-token strength, hand and display cards, lit spaces incl. rotations,
// building cards, choices, secondary buttons, the primary) breadth-first through the UI states, collecting every move reached.
//  - offered but illegal  -> FAIL (the UI would let you start something the engine refuses)
//  - legal but never offered -> FAIL (the UI hides a move the engine allows)
// Plus a DOM check on the first UI state of each position, real render on phone or PC: every hand/display card, action card,
// building card, choice and button the plan wires is on screen (visible), so "offered" means you can actually see and tap it.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const N = +arg('--n', 500), pc = a.includes('--pc');
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const RUN = (N) => {
  const key = m => JSON.stringify(m), out = { states: 0, moves: 0, illegal: [], hidden: [], dom: [], kinds: {}, uiStates: 0 };
  const vis = e => { if (!e || e.closest('[hidden]')) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  let seed = 100;
  while (out.states < N && seed < 100 + N * 4) {
    const g = WH.newGame({ players: 2 + (seed % 3 === 0 ? 1 : 0), seed: seed, map: 'ABCD'[seed % 4], seats: [{ ai: null, name: 'You' }, { ai: 'easy' }, { ai: 'easy' }].slice(0, 2 + (seed % 3 === 0 ? 1 : 0)) });
    seed++;
    let r = seed * 9301 % 233280;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 3000 && !g.over && out.states < N; i++) {
      const t = g.pend[g.pend.length - 1], L = WH.legal(g);
      if (t.seat === 0 && rnd() < 0.12) {
        out.states++; out.kinds[t.k] = (out.kinds[t.k] || 0) + 1;
        const G = WH.clone(g);
        window.WH_ORACLE = null; WHP.load(G, {});
        // DOM check on the real render
        const P = WHP.plan();
        const miss = [];
        const T = '#wht ';
        Object.keys(P.hand).forEach(c => { if (![...document.querySelectorAll(T + '[data-hand="' + c + '"]')].some(vis)) miss.push('hand ' + c); });
        Object.keys(P.disp).forEach(i => { if (![...document.querySelectorAll(T + '[data-disp="' + i + '"]')].some(vis)) miss.push('display ' + i); });
        Object.keys(P.acts).forEach(k => { if (![...document.querySelectorAll(T + '[data-act="' + k + '"]')].some(vis)) miss.push('action ' + k); });
        const toks = [...document.querySelectorAll(T + '[data-tok],' + T + '[data-deck],' + T + '[data-chip]')].filter(vis).length;
        if ((P.primary || P.alt.length || P.choices.length) && !toks && !Object.keys(P.hand).length && !Object.keys(P.disp).length && !Object.keys(P.acts).length && !Object.keys(P.hex).length) miss.push('no token for ' + (P.primary ? P.primary.label : 'choices'));
        if (P.chips && P.chips.length > 1 && !WHP.ui().bld && ![...document.querySelectorAll('#wht [data-chip]')].some(vis)) miss.push('building cards');   // one building type: it is pre-picked, its spaces glow
        if (miss.length) { out.dom.push(t.k + ': ' + miss.slice(0, 4).join(', ')); if (!out.domG) out.domG = WH.serialize(G); }
        // breadth-first through UI states
        const got = new Map(); window.WH_ORACLE = m => got.set(key(m), m);
        const seen = new Set(), q = [JSON.parse(JSON.stringify(WHP.ui()))]; let steps = 0;
        while (q.length && steps < 600) {
          const u0 = q.shift(), uk = key(u0); if (seen.has(uk)) continue; seen.add(uk); steps++;
          const fns = [];
          WHP.set(JSON.parse(uk)); const P1 = WHP.plan();
          Object.keys(P1.acts).forEach(k => fns.push(() => WHP.tapAct(k)));
          if (P1.xstep) for (let x = P1.xstep.min; x <= P1.xstep.max; x++) fns.push(() => { const u = WHP.ui(); u.x = x; WHP.set(u); });
          ['hand', 'disp', 'hex'].forEach(f => Object.keys(P1[f]).forEach(k => fns.push(P1[f][k])));
          (P1.chips || []).forEach(c => fns.push(c.fn)); P1.choices.forEach(c => fns.push(c.fn)); P1.alt.forEach(c => fns.push(c.fn));
          if (P1.primary) fns.push(P1.primary.fn);
          fns.forEach(f => { WHP.set(JSON.parse(uk)); try { f(); } catch (e) { out.illegal.push('throw ' + e.message); } const u = JSON.parse(JSON.stringify(WHP.ui())); delete u.__ht; const k2 = key(u); if (!seen.has(k2)) q.push(u); });
        }
        out.uiStates += steps;
        window.WH_ORACLE = null;
        const legal = new Map(L.map(m => [key(m), m]));
        got.forEach((m, k) => { if (!legal.has(k)) out.illegal.push(t.k + ' ' + k); });
        legal.forEach((m, k) => { if (!got.has(k)) out.hidden.push(t.k + ' ' + k); });
        out.moves += legal.size;
      }
      WH.apply(g, t.seat === 0 ? (rnd() < 0.5 ? L[Math.floor(rnd() * L.length)] : WHAI.choose(g, 'easy')) : WHAI.choose(g, 'easy'));
    }
  }
  return out;
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { window.WH_TURBO = 1; try { localStorage.clear(); localStorage.setItem('wh-speed', 'tap'); } catch (e) { } });
  await pg.goto('http://wh.test/'); await pg.waitForTimeout(500);
  const o = await pg.evaluate(`(${RUN})(${N})`);
  console.log(`${pc ? 'PC' : 'phone'}: ${o.states} states (${Object.entries(o.kinds).map(([k, v]) => k + ' ' + v).join(', ')}), ${o.moves} legal moves, ${o.uiStates} UI states explored`);
  const show = (h, l) => { if (l.length) console.log(`FAIL ${h}: ${l.length}\n  ` + [...new Set(l)].slice(0, 8).join('\n  ')); };
  if (o.domG) fs.writeFileSync('/tmp/claude-0/s/402582234670/scratchpad/domg.json', o.domG);
  show('offered by the UI but illegal', o.illegal); show('legal but hidden by the UI', o.hidden); show('wired but not on screen', o.dom);
  if (errs.length) console.log('FAIL page errors: ' + errs.slice(0, 3).join(' | '));
  const fail = o.illegal.length || o.hidden.length || o.dom.length || errs.length || o.states < N;
  console.log(fail ? 'ORACLE FAIL' : `ORACLE PASS: UI moves == engine moves in all ${o.states} states`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
