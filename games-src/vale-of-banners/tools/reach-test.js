// The reach law of the table: node tools/reach-test.js
// Opens the built vale-of-banners.html like tools/laws-test.js, plays some moves, then measures centre to centre, in px:
//   from the line to anything touchable; from a die or its +/- to a stall tile, a crate stack, an estate space, my crates, workers, End turn;
//   from silver to every back lane tile; from a storage tile to any estate space.
//   limits: 700 px at 2048x1146 (laptop), 362 px at 402x724 (phone). Every estate space and every stall tile counts, legal or not.
// Then at 402x724, 724x402, 1366x768, 2048x1085 and 2048x1146: no two of the shapes overlap and all lie inside the screen.
// Exit 1 if anything fails.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { turbo } = require('../../scripts/turbo'), PL = require('../test/player');
const D = path.join(__dirname, '..'), html = fs.readFileSync(D + '/vale-of-banners.html'), MEDIA = path.join(D, '../../games/vale-of-banners');
const LAWS = [{ w: 2048, h: 1146, lim: 700 }, { w: 402, h: 724, lim: 362 }];
const SHAPES = [[402, 724], [724, 402], [1366, 768], [2048, 1085], [2048, 1146]];
const RULES = [   // from-group -> the groups it must reach, centre to centre
  ['line', ['stall', 'lane', 'crates', 'estate', 'mine', 'workers', 'end', 'silver', 'store', 'dice']],
  ['dice', ['stall', 'crates', 'estate', 'mine', 'workers', 'end']],
  ['silver', ['lane']],
  ['store', ['estate']],
];
async function launch() { try { return await chromium.launch(); } catch (e) { return chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); } }
async function open(b, w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: Math.min(w, h) < 500 }); await turbo(ctx);
  await ctx.route('**/*', r => { const p = new URL(r.request().url()).pathname, f = path.join(MEDIA, p); if (p === '/') return r.fulfill({ contentType: 'text/html', body: html }); return /^\/media\//.test(p) && fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(); await p.goto('https://vb.test/'); await p.waitForFunction(() => window.VB && window.startGame);
  await p.evaluate(() => startGame({ n: 2, ai: 'normal', seed: 4, box: {} })); return p;
}
async function play(p, steps) {   // the hint's moves, a touch each; then my first die is in my hand so its +/- show
  const tap = sel => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); }, sel);
  for (let i = 0; i < steps; i++) { const did = await PL.step(p, tap, 'hint'); if (did === 'result') break; await p.evaluate(ms => __turboAdvance(ms), did ? 60 : 200); }
  await p.evaluate(() => { if (myTurn()) { const d = document.querySelector('#die-0'); if (d && !d.classList.contains('used')) d.click(); } });
}
// everything measured in the page: the centres of each group, and the boxes of the shapes
function probe() {
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const pt = (e, n) => { const r = e.getBoundingClientRect(); return { n: n, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const all = (sel, n) => [...document.querySelectorAll(sel)].filter(vis).map((e, i) => pt(e, n + (i + 1)));
  const row = !!document.querySelector('#mk.row'), G = { line: all('#prompt', 'line'), dice: all('#dicerow .die, #dicerow .step', 'die'), crates: all('#mk .stgoods', 'crates'), estate: all('#es .cell', 'estate'),
    mine: all('#goods .gbtn', 'my crates'), workers: all('#r-workers', 'workers'), end: all('#acts .btn', 'acts'), silver: all('#r-silver', 'silver'), store: all('#store .slot', 'store') };
  G.stall = []; document.querySelectorAll('#mk .stall:not(.lane)').forEach((st, k) => { if (!vis(st)) return; if (row && !st.classList.contains('open')) G.stall.push(pt(st, 'stall ' + (k + 1))); else st.querySelectorAll('.tilebtn').forEach((t, j) => { if (vis(t)) G.stall.push(pt(t, 'stall ' + (k + 1) + '.' + (j + 1))); }); });
  G.lane = []; const lane = document.getElementById('lane'); if (vis(lane)) { if (row && !lane.classList.contains('open')) G.lane.push(pt(lane, 'lane')); else lane.querySelectorAll('.tilebtn').forEach((t, j) => { if (vis(t)) G.lane.push(pt(t, 'lane tile ' + (j + 1))); }); }
  const rect = e => { const r = e.getBoundingClientRect(); return { k: '', l: r.left, t: r.top, r: r.right, b: r.bottom }; }, shapes = [];
  [['opp', '#opp'], ['lane', '#lane'], ['prompt', '#prompt'], ['store', '#store'], ['dicerow', '#dicerow'], ['goods', '#goods'], ['silver', '#r-silver'], ['workers', '#r-workers'], ['acts', '#acts'], ['es', '#es']].forEach(([k, s]) => { const e = document.querySelector(s); if (vis(e)) shapes.push(Object.assign(rect(e), { k: k })); });
  document.querySelectorAll('#mk .stall:not(.lane)').forEach((e, k) => { if (vis(e)) shapes.push(Object.assign(rect(e), { k: 'stall ' + (k + 1) })); });
  return { G: G, shapes: shapes, vw: innerWidth, vh: innerHeight, row: row };
}
function check(r, lim) {   // the law: pairs over the limit, the largest distance per rule
  const worst = [], bad = []; let most = 0;
  RULES.forEach(([from, tos]) => r.G[from].forEach(a => tos.forEach(to => r.G[to].forEach(b => {
    if (a === b) return; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > most) most = d;
    if (d > lim) bad.push(Math.round(d) + ' ' + a.n + ' to ' + b.n); })))); return { most: Math.round(most), bad: bad, nums: Object.fromEntries(RULES.map(([f]) => [f, r.G[f].length])) };
}
function overlaps(r) {   // no two shapes share area, every shape lies inside the screen
  const bad = [], S = r.shapes;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j], ix = Math.min(a.r, b.r) - Math.max(a.l, b.l), iy = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (ix > .5 && iy > .5) bad.push('overlap ' + a.k + ' / ' + b.k); }
  S.forEach(s => { if (s.l < -.5 || s.t < -.5 || s.r > r.vw + .5 || s.b > r.vh + .5) bad.push('outside ' + s.k); }); return bad;
}
(async () => {
  const t0 = Date.now(), b = await launch(); let fail = 0;
  for (const L of LAWS) {
    const p = await open(b, L.w, L.h); await play(p, 40); const r = await p.evaluate(probe), c = check(r, L.lim);
    console.log(L.w + 'x' + L.h, 'largest ' + c.most + ' px, limit ' + L.lim + ', over ' + c.bad.length + ', counts ' + JSON.stringify(c.nums));
    c.bad.slice(0, 8).forEach(x => console.log('   ' + x)); if (c.bad.length) fail++;
    await p.context().close();
  }
  for (const [w, h] of SHAPES) {
    const p = await open(b, w, h); await play(p, 40); const bad = overlaps(await p.evaluate(probe));
    console.log(w + 'x' + h, 'shapes ' + (bad.length ? 'FAIL' : 'ok')); bad.slice(0, 8).forEach(x => console.log('   ' + x)); if (bad.length) fail++;
    await p.context().close();
  }
  await b.close(); console.log('reach-test', fail ? 'FAILED' : 'passed', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); process.exit(fail ? 1 : 0);
})();
