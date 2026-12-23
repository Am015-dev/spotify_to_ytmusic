// Node test for src/sling.js: loads the file in a vm with stub globals.
// Checks: the first tap sets the target; slingFire throws within 0.85 x 0.6 tiles of it; meter numbers stay in 0..100; slingSync stops when the step is over.
//   node games-src/carc/game/sling-test.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'src', 'sling.js'), 'utf8');

let bad = 0; const check = (ok, m) => { if (!ok) { bad++; console.log('FAIL ' + m); } else console.log('ok   ' + m); };

function el() { const e = { style: {}, children: [], setAttribute() {}, appendChild(c) { this.children.push(c) }, remove() {}, querySelector() { return el() }, querySelectorAll() { return [] }, addEventListener() {}, getBoundingClientRect() { return { left: 0, top: 0 } } }; return e; }

let now = 0, myTurnOn = true, performed = null;
const ctx = {
  G: { tiles: { '0,0': 1, '3,2': 1 }, fair: { k: '1,1', kind: 'aim', q: [0, 1] }, step: 'throw' },
  UI: { sim: 0, reduce: false, view: { s: 1, x: 0, y: 0 }, sling: null },
  $: () => el(), myTurn: step => myTurnOn && step === ctx.G.step, sideToAct: () => 0,
  validMoves: () => [], performMove: (m, s) => { performed = { m, s } }, P: () => ({ nm: 'A' }), PCOL: ['#c00'],
  toScreen: (x, y) => [x, y], boardEl: () => el(), tweenView() {}, frameCells() { return null },
  GLOWMIN: () => 0, CAMMAX: () => 1, unkey: k => k.split(',').map(Number), sfx() {}, buzz() {}, renderStatus() {},
  isLegal: () => true, xpSvg: () => '<svg></svg>',
  document: { createElementNS: () => el(), createElement: () => el(), querySelectorAll: () => [] },
  performance: { now: () => now }, requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  console, setTimeout: () => 0,
};
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(src + '\n;this.__t={slingTap,slingFire,slingSync,slingHand,meterHand,meterVal,throwFx,fairClear};', ctx);
const T = ctx.__t;

// 1. first tap sets the target inside the bounds
now = 0; T.slingTap(300, 400);
const S = ctx.UI.sling;
check(S && S.x === 300 && S.y === 400, 'first tap sets the target at (300,400): ' + (S && S.x) + ',' + (S && S.y));

// 2. the throw lands within 85 x 60 world units (0.85 x 0.6 tiles) of the target, at any time
let worst = 0;
for (const t of [0, 137, 900, 4321, 12345]) {
  ctx.UI.sling = null; performed = null; now = 0;
  T.slingTap(300, 400); now = t; const tgt = ctx.UI.sling;
  T.slingFire();
  const dx = Math.abs(performed.m.x * 100 - tgt.x), dy = Math.abs(performed.m.y * 100 - tgt.y);
  worst = Math.max(worst, dx / 85, dy / 60);
  check(performed && performed.m.act === 'throw' && dx <= 85 + 1e-6 && dy <= 60 + 1e-6, 'fire at t=' + t + ' throws within 0.85x0.6 tiles: dx=' + (dx / 100).toFixed(2) + ' dy=' + (dy / 100).toFixed(2));
}
check(ctx.UI.sling === null, 'slingFire clears the aim');

// 3. meter numbers stay in 0..100 for toss and grab
let lo = 1e9, hi = -1e9;
for (let ms = 0; ms < 10000; ms += 7) for (const toss of [true, false]) { const v = T.meterVal(toss, ms); lo = Math.min(lo, v); hi = Math.max(hi, v); }
check(lo >= 0 && hi <= 100 && Number.isInteger(lo) && Number.isInteger(hi), 'meter numbers in 0..100 (' + lo + '..' + hi + ')');

// 4. slingSync stops the aim when the step is over, and never during a simulation
ctx.G.step = 'throw'; myTurnOn = true; now = 0; T.slingTap(300, 400);
ctx.UI.sim = 1; myTurnOn = false; T.slingSync();
check(ctx.UI.sling !== null, 'slingSync does nothing while UI.sim');
ctx.UI.sim = 0; T.slingSync();
check(ctx.UI.sling === null, 'slingSync stops when the throw step is over');

console.log(bad ? 'SLING FAIL ' + bad : 'SLING PASS');
process.exit(bad ? 1 : 0);
