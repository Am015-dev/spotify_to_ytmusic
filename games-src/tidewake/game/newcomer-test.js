// The faults of the newcomer's test (../proof/newcomer/REPORT.md), on the built page. python3 build.py && node newcomer-test.js [fault numbers]
const { chromium } = require('playwright'), fs = require('fs'), gx = require('../../scripts/gx-serve.js');
let N = 0, M = 0; const ok = (n, c, d) => { N++; if (!c) { M++; console.log('FAIL ' + n + (d !== undefined ? ': ' + JSON.stringify(d) : '')); } };
// a two-captain table at my turn: my junk on (0,3) facing east from the west edge, leviathans where the caller says
const rig = mons => {
  const s = defaultSetup(); s.mode = 'me'; s.np = 2; s.noMon = false; s.exp = { rift: 0, wave: 0, maelstrom: 0, cannon: 0 }; s.seats[0].h = true; s.seats[1].h = false; startGame(s); clearTimeout(UI.tm);
  const port = [6, 7].find(p => TWKit.portEdge(0, 3, p)); G.ships.forEach((b, i) => Object.assign(b, i ? { x: 6, y: 0, e: 0 } : { x: 0, y: 3, e: port }, { on: null, alive: true }));
  Object.assign(G, { phase: 'play', step: 'act', cur: 0, turn: 3, q: null, ag: [], mons }); G.sp = G.np; UI.busy = false; UI.sel = null; kitSync(); render();
};
const BOXED = [{ id: 0, k: 'L', x: 1, y: 3, r: 0 }, { id: 1, k: 'L', x: 0, y: 2, r: 0 }, { id: 2, k: 'L', x: 0, y: 4, r: 0 }];
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }), url = await gx.url('tidewake', { file: __dirname + '/tidewake.html' }), errs = [];
  const open = async () => { const p = await b.newPage({ viewport: { width: 402, height: 724 }, hasTouch: true }); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.JR && !document.querySelector('#start').hidden); await p.evaluate(() => localStorage.clear()); return p; };
  const p = await open();

  // 1
  await p.evaluate(rig, BOXED);
  let r = await p.evaluate(() => { const m = { a: 'place', t: UI.sel.t, r: UI.sel.r, s: UI.sel.s }; return { note: phTileNote(knowledge(0), 0, UI.sel), cant: phCantMsg(m, 0), hint: hintText(), strip: document.querySelector('#ps .cap').textContent }; });
  for (const k in r) ok('1 ' + k + ' says every tile sinks', /Every tile sinks you/.test(r[k]) && !/Turn the tile/.test(r[k]), r[k]);
  await p.evaluate(rig, []); r = await p.evaluate(() => phTileNote(knowledge(0), 0, UI.sel)); ok('1 a safe way keeps the old words', !/Every tile/.test(r), r);

  // 2
  r = await p.evaluate(() => [squareName(3, 4), squareName(1, 1), squareName(0, 1), squareName(2, 0), squareName(6, 6)]);
  ok('2 the board\'s numbers', JSON.stringify(r) === JSON.stringify(['gold 3·4, blue 2', 'gold 1, blue 6', 'the left edge, blue 6', 'the top edge, gold 2', 'the bottom right corner']), r);
  await p.evaluate(rig, []); r = await p.evaluate(() => { now('spawn', {}); flow(); return G.log.map(l => l.t).join(' | '); }); ok('2 the log names the rise by the numbers', /rises at (gold|the )/.test(r) && !/column \d/.test(r), r);

  // 3 and 4: a leviathan comes up under my junk, which holds a cannon
  await p.evaluate(rig, []);
  r = await p.evaluate(() => { G.ships[0].on = [3, 3]; G.ships[0].x = G.ships[0].y = null; G.hands[0][0] = 57; G.arr = { id: 3, k: 'L', x: 3, y: 3, r: 0, dead: [], spawn: 1 }; G.ag = [{ h: 'arrive', d: {} }]; flow(); render(); return { q: G.q && G.q.title, lit: TWKit._S.legal, card: document.body.innerText }; });
  ok('4 the card says it rises under you', / rises under you\.$/.test(r.q || ''), r.q);
  ok('4 its square is lit', r.lit.length === 1 && r.lit[0].c === 3 && r.lit[0].r === 3, r.lit);
  r = await p.evaluate(() => { performMove({ a: 'q', i: G.q.opts.length - 1 }, 0); return { out: G.ships[0].out, why: causeOf(G.ships[0].out).t, log: G.log.map(l => l.t).join(' | ') }; });
  ok('3 it rose under, it did not swim', / rose under it\.$/.test(r.why), r.why);
  ok('3 a leviathan that moved still swam', await p.evaluate(() => / swam onto it\.$/.test(causeOf('was crushed by Brinemaw').t)));
  // 14
  ok('14 the log speaks to You', /Your junk was crushed/.test(r.log) && !/You's|You is|You sails|You rolls|You lays|You fires/.test(r.log), r.log);
  r = await p.evaluate(() => { G.seats[0].nm = 'You'; return [does(0, 'is', 'are') + ' the last junk afloat.', does(0, 'fires a Deck Cannon and destroys', 'fire a Deck Cannon and destroy'), junkOf(0), does(1, 'lays', 'lay')]; });
  ok('14 You are, You fire, Your junk', r[0] === 'You are the last junk afloat.' && r[1] === 'You fire a Deck Cannon and destroy' && r[2] === 'Your junk' && / lays$/.test(r[3]), r);

  // 5, 6, 15: the words as written
  const src = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), rules = src('rules.js');
  ok('5 the box is in', /Deepwater Perils pieces are in/.test(rules));
  ok('6 the cannon leaves, the leviathan goes under its pile', [rules, src('boxpage.js')].every(t => /The cannon leaves the game\. The leviathan goes to the bottom of its pile\./.test(t)));
  const words = ['rules.js', 'boxpage.js', 'texts.js', 'lessons.js', 'ui3.js', 'ui4.js', 'ui7.js', 'ui9.js', 'first.js', 'src/engine.js'].map(src).join('\n').replace(/^\s*\/\/.*$|^.*v\.push\(.*$/gm, '');
  const bad = words.match(/(a|the|lay|laid|of 56|current) currents?\b(?![-\w.])|Current (tile|pile|layout)|monsters on|sea monsters|no monster roll|hits a monster|sails? its line|its line runs/gi); ok('15 tile, wake, leviathan', !bad, bad);

  // 7
  await p.evaluate(rig, []); r = await p.evaluate(() => { const s = defaultSetup(); s.mode = 'me'; s.np = 2; s.seats[0].h = true; s.first = 0; startGame(s); G.phase = 'setup'; G.cur = 0; UI.busy = false; render(); return !!document.querySelector('#sealine'); });
  ok('7 nothing lies over the chart while choosing a start', !r);

  // 11
  await p.evaluate(rig, []); r = await p.evaluate(() => { G.bd[3 * BW + 3] = [1, 0]; gateWake(0, 3, 3); return G.q.title; });
  ok('11 it says whose wake and why', /A tile lies where you land.*wake your junk sails/.test(r), r);
  ok('11 the help card says wake', /Pick a wake below/.test(src('ui9.js')) && !/Tap an option below to choose where the Rift/.test(src('ui9.js')));

  // 9
  await p.evaluate(rig, [{ id: 4, k: 'L', x: 3, y: 3, r: 0 }]);
  await p.evaluate(() => { G.wave = { x: 3, y: 3, r: 3, n: 0, owner: 0, pt: G.turn }; kitSync(); render(); }); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const w = document.querySelector('#fb [data-wave="3,3"]'), lev = document.querySelector('#fb [data-lev]'); return w && { over: !!(lev.compareDocumentPosition(w) & 4), sign: w.textContent.trim(), moved: w.querySelector('.wv').getAttribute('transform'), token: !!document.querySelector('#fb [data-id=rogue]') }; });
  ok('9 the wave stays readable over a leviathan', r && r.over && /scale/.test(r.moved), r); ok('9 the sign says what to roll, and nothing on the rim', r && r.sign === 'roll 2+' && !r.token, r);

  // 8, 12, 13: the first game
  const q = await open(); await q.evaluate(() => FG.begin(1)); await q.waitForFunction(() => !UI.busy && UI.canPlace);
  r = await q.evaluate(() => { UI.fg.told.goal = 1; render(); const m = validMoves(0).filter(m => m.a === 'place'), was = G.logN, flat = m.find(x => !x.r); if (!flat || !m.some(x => x.r)) return 'skip'; UI.sel = { t: flat.t, r: 0, s: flat.s }; render(); UI.fg.turned = 0; const got = act(flat, 0); return { now: UI.fg.now, got, same: G.logN === was, cap: document.querySelector('#ps .cap').textContent }; });
  ok('13 Place waits for a turn', r !== 'skip' && r.got === false && r.same && /Turn the tile first\./.test(r.cap), r);
  r = await q.evaluate(() => { UI.sel.r = 1; phStrip(); const m = validMoves(0).find(m => m.a === 'place' && m.r); PH.toast = ''; return act(m, 0) !== false; }); ok('13 a turned tile goes down', r);
  r = await q.evaluate(() => { G.over = { win: [1] }; G.ships[0].out = 'was blocked in by Krakenreach'; UI.fg.win = true; return FG.windowHTML(); });
  ok('12 a lost stage says lost', /Stage 1 of 4 lost/.test(r) && !/done/.test(r), r);
  r = await q.evaluate(() => { UI.marks = [{ seat: 0, at: [0, 0], id: 'x' }]; UI.sunk = [{ id: 'x', seats: [0], t: '', k: 'block', cur: 0 }]; renderCards(); document.querySelector('[data-a=sunkok]').click(); return UI.marks.length; });
  ok('8 the red mark stays after the Sunk card', r === 1, r);
  ok('12 a new leviathan is explained', /Fewer than three leviathans are left, so a new one rises instead of the roll\./.test(src('src/engine.js')));
  ok('8 the first game teaches the block', /or ahead on your turn/.test(src('first.js')));

  ok('no page error', !errs.length, errs); await b.close(); console.log(N - M + '/' + N + ' passed'); process.exit(M ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
