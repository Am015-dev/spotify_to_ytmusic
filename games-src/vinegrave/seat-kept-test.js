// Meetings kept for later by the partner, two people on one screen (second story). Runs the real engine and the real ui code (src/ui*.js, boxes*.js loaded as build.py joins them, DOM stubbed):
// node vinegrave/seat-kept-test.js   (from games-src)
// 1. the partner keeps a free meeting and the other player takes the device: the table must read it (reach) and give a normal turn
// 2. bird button, "Use it now" on a meeting the partner kept: caption and the play must work
const fs = require('fs'), path = require('path'), vm = require('vm');
const VG = require('./src/engine.js'), V = VG.V, S5 = V.SAGA, SRC = path.join(__dirname, 'src');
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
const RES = o => Object.assign({ coin: 0, compass: 0, tablet: 0, arrow: 0, jewel: 0 }, o), many = RES({ coin: 9, compass: 20, tablet: 9, arrow: 9, jewel: 9 });

// the page's ui code, in the order build.py joins it, with a DOM that accepts every call
function stub() { const px = new Proxy(() => px, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : k === 'length' ? 0 : px, set: () => true, apply: () => px, construct: () => px }); return px; }
function loadUI() {
  const ui = fs.readdirSync(SRC).filter(f => /^ui\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(2), 10) - parseInt(b.slice(2), 10));
  ui.splice(ui.length - 1, 0, 'boxes-s5.js', 'boxes-duo.js', 'boxes-scholar.js', 'boxes-x7.js', 'boxes-x5.js', 'boxes-x8.js', 'boxes.js', 'boxpage.js', 'first.js');
  const code = ui.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n').replace(/\nboot\(\);\s*$/, '\n');   // the page's own start is not wanted here
  const ctx = { GXBOX: () => stub(), GX: stub(), VD: V, VG, VAI: require('./src/ai.js'), PIC: stub(), document: stub(), localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, innerWidth: 2048, innerHeight: 1085, navigator: {}, location: { search: '', href: '' }, console, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, addEventListener() { }, requestAnimationFrame() { } };
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(code, ctx, { filename: 'ui.js' }); return ctx;
}
// two people on one screen, chapter 2 (the deck of free meetings), both with money for anything
function game() {
  const o = S5.alone(2, 'normal', V.LEADS5[2], 'hot', V.LEADS5[3]); o.leaders = V.LEADS5.slice(2, 4); o.seed = 7; o.seats = [{ name: 'Ann' }, { name: 'Bob' }];
  const G = VG.newGame(o); G.p.forEach(p => { p.res = Object.assign({}, many); }); G.rival.deck = []; return G;
}
// a free meeting Ann keeps and Bob can afford: the partner's kept meeting is what Bob may play
function keep(G) {
  const free = [].concat(...Object.values(V.X5.DECK)).filter(e => V.ENC[e].free && V.ENC[e].deck < 6 && VG.canOps(G, 1, V.ENC[e].r));
  if (!free.length) throw new Error('no free meeting for test');
  VG.setz(G.p[0], { enc: [free[0]] }); G.turn = 1; return free[0];
}

const ctx = loadUI(), run = c => vm.runInContext(c, ctx);
let G0 = game(), e = keep(G0);
const setG = G => { ctx.__G = G; run('G = __G; UI.view = 1; UI.humans = [0, 1]; UI.busy = false; UI.mv = []; UI.sel = null; G.q = G.q || null;'); };

// 1. the other player takes the device: no crash, a normal turn with a pass and the meeting of the partner as a move
setG(G0);
let r1 = {}; try { r1.reach = run('reach()'); r1.legal = run('legal().map(m => caption(m, UI.view, G))'); r1.ok = true; } catch (x) { r1.err = x.message; }
ok(!r1.err, 'partner takes the device: the table reads the moves ' + (r1.err || ''));
ok(r1.ok && run('myTurn()') === true, 'partner takes the device: it is that player\'s turn');
ok(!r1.err && run('legal().some(m => m.t === "pass")') === true, 'partner takes the device: Pass is offered');
ok(!r1.err && run('legal().some(m => m.t === "enc" && m.of === 0)') === true, 'partner takes the device: the meeting Ann kept is offered to Bob');

// 2. bird button, "Use it now" on the meeting Ann kept
let G1 = game(); e = keep(G1); setG(G1);
let r2 = {}; try { r2.slip = run('mateSlip(legal())'); const m = run('legal().find(m => m.t === "enc" && m.of === 0)'); r2.cap = run('caption(legal().find(m => m.t === "enc" && m.of === 0), UI.view, G)'); r2.m = m; } catch (x) { r2.err = x.message; }
ok(!r2.err, 'bird button, Use it now: the meeting caption reads ' + (r2.err || ''));
ok(!r2.err && /Meetings .* kept/.test(r2.slip) && /Use it now/.test(r2.slip), 'bird button, Use it now: the bird slip offers the meeting');
ok(!r2.err && r2.cap.indexOf(V.ENC[e].name) >= 0, 'bird button, Use it now: the words name the meeting: ' + (r2.cap || ''));
// play it as the button does: the move goes through the engine
if (!r2.err) { const res = VG.apply(G1, r2.m); ok(res.ok === true, 'play: the move is taken ' + JSON.stringify(res)); ok(G1.p[0].z.enc.length === 0 && (!G1.p[1].z || G1.p[1].z.enc.length === 0), 'play: the meeting leaves the kept list'); ok(G1.turn === 1, 'play: a free meeting keeps the turn'); }

console.log(n + ' checks, ' + bad + ' faults'); process.exit(bad ? 1 : 0);
