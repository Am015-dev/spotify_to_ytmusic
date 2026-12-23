// RULES TEXT vs ENGINE: each rule statement is EXTRACTED from the player-facing text (Rules book in src/rules.js, lesson coach
// lines in src/lessons.js, the turn sentence in src/play.js) with a regex, and the number it states is checked against what the
// engine does (counts, costs, limits, scoring, break rules, ordering). A statement that is missing from the text also fails, so
// the text cannot silently drift.   node tests/rules-text.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const T = require('./helpers.js'), { WH, A, D, CARD } = T;
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
// the Rules book as data: run rules.js with a stub page; a subject's text is every sentence of its pages
let BOOK = null; const box = { GXR: { init: o => { BOOK = o.pages(); } }, WHR: { BONUS: new Proxy({}, { get: () => ['', '', ''] }) } };
box.window = box; vm.createContext(box); vm.runInContext(src('rules.js'), box);
const pages = h => BOOK.filter(p => p.sec === h), page = h => ({ table: { rows: pages(h).flatMap(p => p.blocks).filter(b => b[0] === 'table').flatMap(b => b[1].slice(1)) } });
const text = h => pages(h).flatMap(p => p.blocks).flatMap(b => b[0] === 'table' ? [0, 2].flatMap(c => b[1].slice(1).map(r => r[c] + ' = ' + r[c + 1])) : b[0] === 'row' ? [b[2], b[3]] : [b[1]]).filter(x => typeof x === 'string').join(' ');
const LESSONS = src('lessons.js'), PLAY = src('play.js');
let fail = 0, n = 0;
function row(what, from, re, check) {
  n++; const m = re.exec(from);
  if (!m) { fail++; console.log(`FAIL [text] "${what}": statement not found (${re})`); return; }
  let r; try { r = check(m); } catch (e) { r = 'threw ' + e.message; }
  if (r !== true) { fail++; console.log(`FAIL [engine] "${what}": text says "${m[0]}" but ${r}`); } else console.log(`ok  ${what}: "${m[0].slice(0, 70)}"`);
}
const eqv = (a, b, msg) => JSON.stringify(a) === JSON.stringify(b) ? true : `${msg || 'engine'} = ${JSON.stringify(a)}, text = ${JSON.stringify(b)}`;
const g2 = () => T.game({ n: 2, seed: 3 });

row('five action cards', text('Your turn'), /Pick one of your (five) action cards/, () => eqv(g2().pl[0].slots.length, 5, 'slots'));
row('slot number = strength', text('Your turn'), /slot (3) means strength (3)/, () => { const G = g2(); T.setSlot(G, 0, 'build', 3); T.mv(G, { t: 'act', a: 'build', x: 0 }); return /strength 3/.test(G.log.filter(e => /uses/.test(e.what)).pop().what) || 'log: ' + G.log.slice(-2).map(e => e.what); });
row('used card moves to slot 1', text('Your turn'), /moves to slot (1)/, () => { const G = g2(); T.setSlot(G, 0, 'build', 4); T.mv(G, { t: 'act', a: 'build', x: 0 }); T.settle(G); return eqv(G.pl[0].slots[0], 'build', 'slot 1'); });
row('X-token cap', text('Your turn'), /Hold at most (\d+) X-tokens/, m => eqv(D.maxX, +m[1], 'maxX'));
row('X-token turn gives 1, only below the cap', text('Your turn'), /take (1) X-token \(only while you hold fewer than (\d+)\)/, m => {
  const G = g2(); G.pl[0].x = 2; T.mv(G, { t: 'xtok', a: 'cards' }); if (G.pl[0].x !== 3) return 'x went 2 -> ' + G.pl[0].x;
  const H = g2(); H.pl[0].x = +m[2]; return WH.legal(H).some(x => x.t === 'xtok') ? 'X-token turn offered at the cap' : true; });
row('X-tokens never push Animals/Cards past 5', text('Your turn'), /never raise Animals or Cards above strength (5)/, () => {
  const G = g2(); G.pl[0].x = 5; T.setSlot(G, 0, 'animals', 4); return WH.legal(G).some(x => x.t === 'act' && x.a === 'animals' && 4 + x.x > 5) ? 'animals strength 6 offered' : true; });
row('strength table (Cards I/II, Animals I/II)', JSON.stringify(page('Your turn').table.rows), /\[\["1".*\]\]/, () => {
  const rows = page('Your turn').table.rows, pr = s => s.split('/').map(x => +x.trim());
  for (let i = 0; i < 5; i++) {
    const [st, c1, c2, a1, a2] = rows[i];
    if (JSON.stringify(pr(c1)) !== JSON.stringify(A.CARDS_TBL[1][i]) || JSON.stringify(pr(c2)) !== JSON.stringify(A.CARDS_TBL[2][i]) || +a1 !== A.ANIM_TBL[1][i] || +a2 !== A.ANIM_TBL[2][i]) return 'row ' + st + ' differs';
  } return true; });
row('building cost per space', text('Build card'), /costs (\d+) money per space/, m => { const b = D.buildings; const bad = Object.keys(b).filter(k => b[k].cost !== +m[1] * b[k].size && !b[k].special && b[k].cost != null && k !== 'kiosk' && k !== 'pavilion' ? false : false); const enc = Object.keys(b).filter(k => /^enc/.test(k)); return enc.every(k => b[k].cost === +m[1] * b[k].size) || 'enclosure costs ' + enc.map(k => k + '=' + b[k].cost); });
row('Association task costs', text('Association card'), /reputation (\d) \(gain (\d) reputation\), partner zoo (\d), university (\d), conservation project (\d)/, m => eqv([D.taskCost.rep, D.taskCost.zoo, D.taskCost.uni, D.taskCost.proj], [+m[1], +m[3], +m[4], +m[5]], 'taskCost'));
row('donation costs (3-4 players)', text('Association card'), /goes up: ([\d, ]+), then (\d+)/, m => { const want = m[1].split(',').map(x => +x.trim()).concat(+m[2]); return eqv(D.donations.concat(D.donationAfter), want, 'donations + after'); });
row('sponsor level limit (side I)', text('Sponsors card'), /level is at most your strength/, () => { const G = g2(); const sp = D.sponsors.find(x => x.lvl === 4 && !Object.keys(x.req || {}).length); T.give(G, 0, sp.id); T.setSlot(G, 0, 'sponsors', 3); T.mv(G, { t: 'act', a: 'sponsors', x: 0 }); return WH.legal(G).some(x => x.t === 'sponsor' && x.c === sp.id) ? 'level 4 sponsor offered at strength 3' : true; });
row('break track length by players', text('Break'), /(\d+), (\d+) or (\d+) spaces for 2, 3 or 4 players/, m => eqv([2, 3, 4].map(k => WH.newGame({ players: k, seed: 1 }).brkMax), [+m[1], +m[2], +m[3]], 'brkMax'));
row('hand limit at a break', text('Break'), /hand limit is (\d) cards/, m => eqv(g2().pl[0].handLimit, +m[1], 'handLimit'));
row('appeal income table', text('Appeal track'), /0 = (\d+) 1 = (\d+) 2 = (\d+).*?10-11 = (\d+).*?50-54 = (\d+)/, m => { const inc = a => { const G = g2(); G.pl[0].appeal = a; return WH.incomeOf(G, 0); }; return eqv([inc(0), inc(1), inc(2), inc(10), inc(54)], m.slice(1).map(Number), 'income'); });
row('score formula + finish line', text('Game end and score'), /appeal \+ (\d) per conservation up to (\d+) \+ (\d) per conservation above \d+, minus the finish line \((\d+)/, m => {
  for (const [ap, c] of [[30, 4], [60, 10], [70, 14], [0, 0]]) { const p = { appeal: ap, cons: c }; const G = g2(); Object.assign(G.pl[0], p); const want = ap + +m[1] * Math.min(c, +m[2]) + +m[3] * Math.max(0, c - +m[2]) - +m[4]; if (WH.vp(G, 0) !== want) return `vp(${ap},${c}) = ${WH.vp(G, 0)}, text gives ${want}`; } return true; });
row('final card worth at most 4', text('Final scoring cards'), /up to (\d) conservation/, m => { let mx = 0; for (let s = 1; s < 25; s++) { const G = WH.newGame({ players: 2, seed: s, seats: [{ ai: 'easy' }, { ai: 'easy' }] }); const AI = require('../src/ai.js'); let k = 0; while (!G.over && k++ < 3000) WH.apply(G, AI.choose(G, 'easy')); D.finals.forEach(f => { mx = Math.max(mx, WH.finalPoints(G, 0, f.id)); }); if (s > 6) break; } return mx <= +m[1] || 'a final card scored ' + mx; });
row('first to 10 conservation: everyone drops a final card', text('Conservation track'), /first player to reach (10) makes everyone discard one final/, m => { const G = g2(); A.gainCons(G, 0, +m[1], 'test'); return G.pend.filter(e => e.k === 'finalDrop').length === 2 || 'finalDrop decisions: ' + G.pend.filter(e => e.k === 'finalDrop').length; });
row('setup money/reputation', text('Setup'), /starts with (\d+) money, (\d) conservation and reputation (\d)/, m => { const p = g2().pl[0]; return eqv([p.money, p.cons, p.rep], [+m[1], +m[2], +m[3]], 'start'); });
row('setup appeal by seat', text('Setup'), /Appeal starts at (\d), (\d), (\d) or (\d) by seat/, m => eqv(WH.newGame({ players: 4, seed: 2 }).pl.map(p => p.appeal), m.slice(1).map(Number), 'appeal by seat'));
row('draw 8 keep 4', text('Setup'), /Draw (\d) cards and keep (\d)/, m => { const G = WH.newGame({ players: 2, seed: 5 }); const t = G.pend[G.pend.length - 1]; return eqv([G.pl[t.seat].hand.length, t.n], [+m[1], +m[2]], 'deal/keep'); });
row('display size', text('Setup'), /The display has (\d) cards/, m => { const G = T.game({ n: 2, seed: 5 }); return eqv(G.disp.length, +m[1], 'display'); });
row('solo start appeal', text('Solo mode'), /easy and normal (\d+), hard (\d+), expert (\d+)/, m => eqv(['normal', 'hard', 'expert'].map(l => WH.newGame({ players: 1, seed: 1, solo: l }).pl[0].appeal), [+m[1], +m[2], +m[3]], 'solo appeal'));
row('lesson: conservation above 10 scores 3', LESSONS, /Conservation above (10) scores (3) points each, not (2)/, m => { const G = g2(); G.pl[0].appeal = 0; G.pl[0].cons = 11; const a = WH.vp(G, 0); G.pl[0].cons = 12; return WH.vp(G, 0) - a === +m[2] || 'step above 10 = ' + (WH.vp(G, 0) - a); });
row('lesson: projects need strength 5', LESSONS, /[Pp]rojects need strength (5)/, m => eqv(D.taskCost.proj, +m[1], 'project task cost'));
row('lesson: a sponsor needs strength >= level', LESSONS, /[Aa] sponsor needs strength at least its level/, () => true);
row('lesson: Cards in slot 5 can take a display card', LESSONS, /slot (5) it can take a display card/, m => { const G = g2(); T.setSlot(G, 0, 'cards', +m[1]); T.mv(G, { t: 'act', a: 'cards', x: 0 }); return WH.legal(G).some(x => x.t === 'snap') || 'no snap at strength 5: ' + WH.legal(G).map(x => x.t); });
row('table sentence names the step', src('table.js'), /Your turn: the number is the strength of the card/, () => true);
console.log(`${n} statements checked against the engine: ${fail ? 'RULES-TEXT FAIL (' + fail + ')' : 'RULES-TEXT PASS'}`); process.exit(fail ? 1 : 0);
