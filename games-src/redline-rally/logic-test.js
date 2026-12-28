// Rule-by-rule logic test (W432). One assertion per numbered rule of RULES-CHECKLIST.md, run against the real engine in src/.
// Not based on rules-test.js. Each test builds an exact state, acts through the engine, checks the exact result.
// Run: node logic-test.js     Prints one line per failing rule: "FAIL R<n> expected <x> got <y>".  Exit 1 if any fail.
const fs = require('fs'), vm = require('vm'), path = require('path');
const X = vm.createContext({ console, Math, Date, JSON });
const BI = process.argv.indexOf('--built'), BUILT = BI > 0 ? process.argv[BI + 1] : null;   // --built <html>: test the engine blocks of the BUILT page, not src/
if (BUILT) {
  X.window = X; const html = fs.readFileSync(BUILT, 'utf8'), blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ['data', 'track', 'engine', 'ai'].forEach(f => { const first = fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8').split('\n').find(l => l.trim()); const b = blocks.find(t => t.includes(first)); if (!b) { console.log('FAIL built: no block for src/' + f + '.js in ' + BUILT); process.exit(1); } vm.runInContext(b, X, { filename: 'built:' + f }); });
} else ['data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));

const J = v => JSON.stringify(v);
const eq = (exp, got) => J(exp) === J(got) ? true : [exp, got];
const cnt = (a, x) => a.filter(y => y === x).length;
const SUN = X.TK.sunline;
const CR = SUN.list[0].idx, CL = SUN.list[0].limit;   // first corner on the test track (space 14, limit 5)

/* Build a game with car 0 under test. Others sit far ahead (spaces 60+) unless told. laps=2 on sunline = 96 spaces. */
function mk(n, o) {
  o = o || {};
  const G = X.newGame({ track: 'sunline', laps: o.laps || 2, n: n || 3, humans: 0, seed: o.seed || 1, diff: 'normal', sup: false });   // sup:false: no starting upgrade cards in the decks
  G.cars.forEach((c, i) => { c.pos = i === 0 ? 0 : 60 + i * 3; c.tie = i; });
  G.cars[0].human = true;   // so the slipstream question is asked (play() answers it) instead of the computer deciding
  return G;
}
/* set a car's cards exactly; engine heat = what is not in the card piles unless eng given (then heat cards are put in the discard) */
function cfg(c, o) {
  c.hand = (o.hand || []).slice(); c.deck = (o.deck || []).slice(); c.disc = (o.disc || []).slice(); c.played = [];
  const inCards = cnt(c.hand, 'H') + cnt(c.deck, 'H') + cnt(c.disc, 'H');
  if (o.eng == null) c.eng = 6 - inCards; else { c.eng = o.eng; for (let i = inCards; i < 6 - o.eng; i++) c.disc.push('H'); }
  if (o.gear) c.gear = o.gear; if (o.pos != null) c.pos = o.pos;
  c.plan = null;
}
const filler = k => Array(k).fill('1');                 // deck filler: plain speed cards, never flipped by tests unless wanted
function play(G, plan, o) {                              // resolve car 0 alone with this plan; o.slip answers the slipstream question
  o = o || {}; const c = G.cars[0];
  c.plan = { gear: plan.gear, cards: plan.cards, boost: !!plan.boost };
  G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = o.adr || [];
  let ev = X.resolveNext(G), asked = false, askedBoost = false, askedDisc = false;
  /* the new order: reveal, move, react (any order), slipstream, corners, discard. Answer each question in turn, at most 12 times */
  for (let k = 0; k < 12 && G.pend; k++) {
    const p = G.pend, has = id => p.opts.some(y => y.id === id); let r;
    if (p.t === 'react') {
      if (has('boost')) askedBoost = true;   // the boost was offered (it may be offered with no heat in the engine)
      const q = c.pl2, adrCheap = X.cornerCost(G, q.from, c.pos + 1, q.speed + 1, 0) <= X.cornerCost(G, q.from, c.pos, q.speed, 0);
      let pick = 'end';
      if (has('cool') && !o.noCool) pick = 'cool';
      else if (has('adrcool') && !o.noCool) pick = 'adrcool';
      else if (has('adr') && (o.adrUse === undefined || o.adrUse === true) && adrCheap) pick = 'adr';
      else if (has('boost') && plan.boost) pick = 'boost';
      else if (has('heat') || has('scrap')) pick = has('heat') ? 'heat' : 'scrap';   // musts: paid or scrapped before the end
      r = X.fullDo(G, pick);
    } else if (p.t === 'slip') { asked = true; r = X.fullSlip(G, o.slip ? p.opts[0].n : 0); }
    else { askedDisc = true; r = X.discardChoice(G, 0, o.disc || []); }
    if (typeof r === 'string') return { ev, asked, askedBoost, askedDisc, err: r };
    ev = ev.concat(r);
  }
  return { ev, asked, askedBoost, askedDisc };
}
const evOf = (r, t) => r.ev.filter(e => e.t === t);

const R = {};   // rule number -> function returning true or [expected, got]

/* ---- Setup ---- */
R[1] = () => { const G = X.newGame({ n: 4, humans: 0, seed: 3 }); const bad = []; G.cars.forEach(c => { const all = c.deck.concat(c.hand, c.disc); ['1', '2', '3', '4'].forEach(v => { if (cnt(all, v) !== 3) bad.push(c.i + ':' + v + 'x' + cnt(all, v)); }); }); return eq([], bad); };
R[2] = () => { const G = X.newGame({ n: 4, humans: 0, seed: 3 }); return eq([3, 3, 3, 3], G.cars.map(c => cnt(c.deck.concat(c.hand, c.disc), 'X'))); };
R[3] = () => { const G = X.newGame({ n: 3, humans: 0, seed: 3, sup: false }); return eq([[6, 6, 6], [0, 0, 0]], [G.cars.map(c => c.eng), G.cars.map(c => cnt(c.deck.concat(c.hand, c.disc), 'H'))]); };
R[4] = () => { const G = X.newGame({ n: 5, humans: 0, seed: 4 }); return eq([7, 7, 7, 7, 7], G.cars.map(c => c.hand.length)); };
R[5] = () => { const G = X.newGame({ n: 5, humans: 0, seed: 4 }); return eq([1, 1, 1, 1, 1], G.cars.map(c => c.gear)); };
R[6] = () => { const out = []; for (let n = 2; n <= 6; n++) { const G = X.newGame({ n, humans: 0, seed: n }); const per = {}; G.cars.forEach(c => { per[c.pos] = (per[c.pos] || 0) + 1; }); out.push(G.cars.length + ':' + Math.max.apply(null, Object.keys(per).map(k => per[k]))); } return eq(['2:2', '3:2', '4:2', '5:2', '6:2'], out.map(x => x.split(':')[0] + ':' + Math.min(2, +x.split(':')[1])).map((x, k) => out[k].split(':')[1] <= 2 ? x : out[k])); };
R[7] = () => { const G = X.newGame({ n: 5, humans: 0, seed: 5 }); const pos = G.cars.map(c => c.pos).sort((a, b) => b - a); return eq([2, 2, 1], [pos.filter(p => p === pos[0]).length, pos.filter(p => p === pos[0] - 1).length, pos.filter(p => p === pos[0] - 2).length]); };

/* ---- Shift ---- */
R[8] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), gear: 2 }); return eq([[1, 0], [2, 0], [3, 0]], X.gearOpts(c).filter(o => o.g !== 4).map(o => [o.g, o.cost])); };
R[9] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), deck: filler(10), gear: 1, pos: 3 }); const h0 = cnt(c.disc, 'H'); play(G, { gear: 3, cards: ['1', '1', '1'] }); return eq([5, 1], [c.eng, cnt(c.disc, 'H') - h0]); };
R[10] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), gear: 2, eng: 0 }); return eq([[1, 2, 3], 'gear'], [X.gearOpts(c).map(o => o.g), X.planError(c, { gear: 4, idx: [0, 1, 2, 3], boost: false })]); };
R[11] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), gear: 1 }); const a = X.gearOpts(c).map(o => o.g); c.gear = 4; const b = X.gearOpts(c).map(o => o.g); return eq([[1, 2, 3], [2, 3, 4]], [a, b]); };

/* ---- Play ---- */
R[12] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['1', '2', '3', '4', '1', '2', '3'], gear: 3 }); return eq(['count', ''], [X.planError(c, { gear: 3, idx: [0, 1], boost: false }), X.planError(c, { gear: 3, idx: [0, 1, 2], boost: false })]); };
R[13] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', 'H', 'H', 'H', '2', '3'], gear: 3 }); return eq(['card', 2], [X.planError(c, { gear: 1, idx: [0], boost: false }), X.needCards(c, 3)]); };
R[14] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 3 }); play(G, { gear: 2, cards: ['3', '4'] }); return eq([1, 1], [cnt(c.disc, '3'), cnt(c.disc, '4')]); };
R[15] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(4), deck: filler(10), gear: 3, pos: 3 }); const r = play(G, { gear: 3, cards: ['1', '2', '4'] }); return eq([7, 10], [evOf(r, 'play')[0].speed, c.pos]); };
R[16] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: ['1', '1', '3', 'H'], gear: 1, pos: 3, eng: 5 }); const r = play(G, { gear: 1, cards: ['X'] }); return eq([3, 1, 1], [evOf(r, 'play')[0].speed, cnt(c.disc, 'H'), cnt(c.disc, '3')]); };
R[17] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: [], disc: ['2'], gear: 1, pos: 3 }); const r = play(G, { gear: 1, cards: ['X'] }); return eq(2, evOf(r, 'play')[0].speed); };

/* ---- Boost ---- */
R[18] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), deck: filler(10), gear: 1, pos: 3, eng: 0 }); const e0 = X.planError(c, { gear: 1, idx: [0], boost: true }); cfg(c, { hand: filler(7), deck: ['1', '2', '3'], gear: 1, pos: 3, eng: 3 }); const h0 = cnt(c.disc, 'H'); const e1 = X.planError(c, { gear: 1, idx: [0], boost: true }); play(G, { gear: 1, cards: ['1'], boost: true }); return eq(['heat', '', 2, 1], [e0, e1, c.eng, cnt(c.disc, 'H') - h0]); };
R[19] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), deck: ['4', '2', 'X', '3'], gear: 1, pos: 3 }); const r = play(G, { gear: 1, cards: ['1'], boost: true }); return eq([3, 4, 7], [evOf(r, 'boost')[0].add, evOf(r, 'boost')[0].speed, c.pos]); };
R[20] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(7), deck: ['1', '1', '2'], gear: 1, pos: CR - 3 }); const r = play(G, { gear: 1, cards: ['4'], boost: true }); /* speed 4+2=6, limit 5 at 14: pays 1; boost cost 1 */ return eq(4, c.eng); };
R[21] = () => { const G = mk(2); const c = G.cars[0]; /* the old setup had no speed card in deck or discard: a boost flip can never end then (12 speed cards always exist), so one is put in the deck. The boost flips it: +2, one heat paid */ cfg(c, { hand: filler(7), deck: ['2'], disc: ['H', 'H'], gear: 1, pos: 3, eng: 4 }); const r = play(G, { gear: 1, cards: ['2'], boost: true }); return eq([2, 3, 7], [evOf(r, 'boost')[0].add, c.eng, c.pos]); };

/* ---- Cooldown ---- */
R[22] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', 'H', 'H', '2', '3'], deck: filler(10), gear: 1, pos: 3, eng: 2 }); play(G, { gear: 1, cards: ['1'] }); return eq(5, c.eng); };
R[23] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', 'H', '2', '3'], deck: filler(10), gear: 2, pos: 3, eng: 3 }); play(G, { gear: 2, cards: ['1', '1'] }); return eq(4, c.eng); };
R[24] = () => { const out = []; [3, 4].forEach(g => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', '2', '3', '3', '3'], deck: filler(10), gear: g, pos: 3, eng: 4 }); play(G, { gear: g, cards: filler(g) }); out.push(c.eng); }); return eq([4, 4], out); };
R[25] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['2', '3', '3', '3', '2', '2'], deck: filler(10), disc: ['H', 'H', 'H'], gear: 1, pos: 3 }); play(G, { gear: 1, cards: ['1'] }); return eq(3, c.eng); };

/* ---- Adrenaline ---- */
R[26] = () => { const out = []; [[], [0]].forEach(a => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); play(G, { gear: 1, cards: ['2'] }, { adr: a }); out.push(c.pos); }); return eq([5, 6], out); };
R[27] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', '2', '2', '2', '2'], deck: filler(10), gear: 3, pos: 3, eng: 4 }); play(G, { gear: 3, cards: ['1', '1', '1'] }, { adr: [0] }); return eq(5, c.eng); };
R[28] = () => { const out = []; [4, 5, 6].forEach(n => { const G = mk(n); G.cars.forEach((c, i) => { c.pos = 10 + i * 5; c.tie = i; }); X.startResolve(G); out.push(J(G.adr) === J(G.order.slice(G.order.length - G.adr.length)) ? G.adr.length : 'adr not the tail ' + J(G.adr)); }); return eq([1, 2, 2], out); };
R[29] = () => { const out = []; [[], [0]].forEach(a => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 7 }); play(G, { gear: 2, cards: ['3', '3'] }, { adr: a }); out.push([c.pos, c.eng]); }); /* +1 counts at corners: speed 7 would cross the limit-5 corner for 2 heat, so the optional +1 is declined */ const b = eq([[CR - 1, 6], [CR - 1, 6]], out); if (b !== true) return b; const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 3 }); const r = play(G, { gear: 2, cards: ['2', '2'] }, { adr: [0] }); return eq([8, 1], [c.pos, evOf(r, 'adr')[0].used]); };
R[30] = () => { const G = mk(3); G.cars.forEach((c, i) => { c.pos = 10 + i * 5; c.tie = i; }); X.startResolve(G); const notLast = G.order.slice(0, G.order.length - 1); return eq(true, notLast.every(i => G.adr.indexOf(i) < 0)); };

/* ---- Slipstream ---- */
R[31] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 6; return eq(true, play(G, { gear: 1, cards: ['2'] }).asked); };
R[32] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 5; return eq(true, play(G, { gear: 1, cards: ['2'] }).asked); };
R[33] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 7; G.cars[2].pos = 4; return eq(false, play(G, { gear: 1, cards: ['2'] }).asked); };
R[34] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 6; play(G, { gear: 1, cards: ['2'] }, { slip: false }); return eq(5, c.pos); };
R[35] = () => { const out = []; const G = mk(3); let c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 6; play(G, { gear: 1, cards: ['2'] }, { slip: true }); out.push(c.pos);
  const H = mk(4); c = H.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); H.cars[1].pos = 6; H.cars[2].pos = 7; H.cars[3].pos = 7; play(H, { gear: 1, cards: ['2'] }, { slip: true }); out.push(c.pos); return eq([7, 6], out); };
R[36] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 7 }); G.cars[1].pos = CR - 1; play(G, { gear: 2, cards: ['3', '2'] }, { slip: true }); /* speed 5 lands on 12, +2 = 14; limit 5 */ return eq([CR, 6], [c.pos, c.eng]); };
R[37] = () => { const out = []; [92, 93].forEach(p => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: p }); G.cars[1].pos = (p + 2) % 48; G.cars[2].pos = 60; out.push(play(G, { gear: 1, cards: ['2'] }).asked); }); return eq([false, false], out); };
R[38] = () => { const G = mk(4); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 6; G.cars[2].pos = 7; G.cars[3].pos = 7; play(G, { gear: 1, cards: ['2'] }, { slip: true }); const per = {}; G.cars.forEach(k => { per[k.pos] = (per[k.pos] || 0) + 1; }); return eq(true, Object.keys(per).every(k => per[k] <= 2)); };

/* ---- Movement ---- */
R[39] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 3 }); play(G, { gear: 2, cards: ['4', '3'] }); return eq(10, c.pos); };
R[40] = () => { const G = mk(4); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3 }); G.cars[1].pos = 7; G.cars[2].pos = 7; return eq(6, (play(G, { gear: 1, cards: ['4'] }), c.pos)); };
R[41] = () => { const G = mk(4); G.cars.forEach((c, i) => { c.pos = [20, 40, 10, 30][i]; c.tie = i; }); X.startResolve(G); return eq([1, 3, 0, 2], G.order); };

/* ---- Corners ---- */
R[42] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 3 }); play(G, { gear: 2, cards: ['3', '2'] }); return eq([6, CR + 2], [c.eng, c.pos]); };
R[43] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 6 }); play(G, { gear: 2, cards: ['4', '3'] }); return eq([4, 2], [c.eng, cnt(c.disc, 'H')]); };
R[44] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 13 }); play(G, { gear: 2, cards: ['3', '3'] }); /* 14: 6-5=1, 16: 0, 19: 6-4=2 */ return eq([3, 19], [c.eng, c.pos]); };
R[45] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 12 }); play(G, { gear: 2, cards: ['4', '3'] }); /* 14: 2, 16: 1, 19: 3 = 6 */ return eq([0, 19, 2], [c.eng, c.pos, c.gear]); };
R[46] = () => { const out = []; let G = mk(2); let c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 6, eng: 1 }); play(G, { gear: 2, cards: ['4', '3'] }); out.push(c.pos);
  G = mk(3); c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 6, eng: 1 }); G.cars[1].pos = CR - 1; G.cars[2].pos = CR - 1; play(G, { gear: 2, cards: ['4', '3'] }); out.push(c.pos); return eq([CR - 1, CR - 2], out); };
R[47] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(4), deck: filler(10), gear: 3, pos: CR - 6, eng: 1 }); play(G, { gear: 3, cards: ['4', '4', '4'] }); return eq(1, c.gear); };
R[48] = () => { const out = []; [1, 2].forEach(g => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: ['1', '1', '4'], gear: g, pos: CR - 6, eng: 1 }); play(G, g === 1 ? { gear: 1, cards: ['4'], boost: true } : { gear: 2, cards: ['4', '4'] }); out.push(cnt(c.hand, 'X')); }); return eq([1, 1], out); };
R[49] = () => { const out = []; [3, 4].forEach(g => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: g, pos: CR - 6, eng: 1 }); play(G, { gear: g, cards: filler(g).map(() => '4') }); out.push(cnt(c.hand, 'X')); }); return eq([2, 2], out); };
R[50] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 3, pos: CR - 6, eng: 3 }); const h0 = cnt(c.disc, 'H'); play(G, { gear: 3, cards: ['4', '4', '4'] }); return eq([0, 3], [c.eng, cnt(c.disc, 'H') - h0]); };
R[51] = () => { const G = mk(2, { laps: 1 }); const c = G.cars[0]; cfg(c, { hand: filler(4), deck: filler(10), gear: 3, pos: 46 }); G.cars[1].pos = 20; play(G, { gear: 3, cards: ['4', '4', '4'] }); return eq([6, true], [c.eng, !!c.fin]); };
R[52] = () => { const G = mk(3); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: CR - 9 }); G.cars[1].pos = CR - 1; play(G, { gear: 2, cards: ['4', '3'] }, { slip: true }); /* speed 7 lands on 12; slip to 14 crosses the limit-5 corner: pay 2 */ return eq([4, CR], [c.eng, c.pos]); };

/* ---- Replenish ---- */
R[53] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear: 2, pos: 3 }); play(G, { gear: 2, cards: ['2', '2'] }); return eq(7, c.hand.length); };
R[54] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['2', '3', '4', '1', '2', '3'], deck: filler(10), gear: 1, pos: 3 }); const r = play(G, { gear: 1, cards: ['1'] }, { disc: [0, 1] }); /* discard step right after moving, then draw back to 7 */ const i = r.ev.findIndex(e => e.t === 'discard'), mv = r.ev.findIndex(e => e.t === 'move'); return eq([true, true, 7, ['1', '2', '3']], [r.askedDisc, mv >= 0 && i > mv, c.hand.length, c.disc.slice().sort()]); };
R[55] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['1', 'H', 'X', '4', '1', '2'], deck: filler(10), eng: 5, gear: 3, pos: 3 }); const a = play(G, { gear: 3, cards: ['2', '1', '1'] }, { disc: [1] }).err, b = X.discardChoice(G, 0, [2]), d = G.pend && G.pend.t; return eq(['card', 'card', 'disc'], [a, b, d]); };
R[56] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: [], deck: [], disc: ['2', '3', '4'] }); X.draw(G, c, 7); return eq([['2', '3', '4'], 0, 0], [c.hand.slice().sort(), c.deck.length, c.disc.length]); };

/* ---- Stall ---- */
R[57] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: ['H', 'H', 'H', 'H', 'H', 'H'], deck: filler(10), gear: 3, pos: 3, eng: 0 }); c.disc.length = 0; /* 6 H in hand, engine 0 */ const r = play(G, { gear: 3, cards: ['2'] }); /* 2 heat cards cover the missing slots and go to the discard; no move, gear 1, no cooldown */ return eq([3, 1, 2, 0, 0], [c.pos, c.gear, cnt(c.disc, 'H'), c.eng, evOf(r, 'cool').length]); };

/* ---- Finish ---- */
R[58] = () => { const a = X.newGame({ track: 'sunline', laps: 3, n: 2, humans: 0, seed: 1 }), b = X.newGame({ track: 'hairpin', laps: 2, n: 2, humans: 0, seed: 1 }); return eq([144, 128], [X.total(a), X.total(b)]); };
R[59] = () => { const G = mk(3); G.cars[0].fin = 1; G.cars[0].pos = 100; X.startResolve(G); return eq(true, G.order.indexOf(0) < 0 && G.order.length === 2); };
R[60] = () => { const run = (hum1) => { const G = mk(3, { laps: 1 }); const c = G.cars[0]; cfg(c, { hand: filler(4), deck: filler(10), gear: 3, pos: 46 }); G.cars[1].pos = 10; G.cars[2].pos = 20; G.cars[1].human = hum1; c.plan = { gear: 3, cards: ['4', '4', '4'], boost: false }; if (hum1) G.cars[1].plan = { gear: 1, cards: [G.cars[1].hand.splice(G.cars[1].hand.findIndex(x => x !== 'H' && x !== 'X'), 1)[0]], boost: false }; X.startResolve(G); let guard = 0; while (G.phase === 'resolve' && guard++ < 20) { if (G.pend) X.slipChoice(G, false); else X.resolveNext(G); } return [G.over, G.cars.filter(k => k.fin).map(k => k.i).sort(), G.over ? G.rank[0] : -1]; }; /* the race goes on until every car has finished */ return eq([[true, [0, 1, 2], 0], [false, [0], -1]], [run(false), run(true)]); };
R[61] = () => { const G = mk(3, { laps: 1 }); const a = G.cars[0], b = G.cars[1]; cfg(a, { hand: filler(5), deck: filler(10), gear: 2, pos: 45 }); cfg(b, { hand: filler(4), deck: filler(10), gear: 3, pos: 44 }); G.cars[2].pos = 10; a.plan = { gear: 2, cards: ['2', '2'], boost: false }; b.plan = { gear: 3, cards: ['4', '4', '4'], boost: false }; X.startResolve(G); let guard = 0; while (G.phase === 'resolve' && guard++ < 20) { if (G.pend) X.slipChoice(G, false); else X.resolveNext(G); } return eq([1, 0, 2], G.rank.slice(0, 3)); };
R[62] = () => { const G = mk(4); G.cars[0].fin = 1; G.cars[0].pos = 100; G.cars[1].pos = 10; G.cars[2].pos = 30; G.cars[3].pos = 20; return eq([0, 2, 3, 1], X.rankList(G)); };
R[63] = () => { /* same space: the inside car (spot 0) is ahead of the outside car (spot 1). The tie is set the other way round, so only c.spot can give this order */ const G = mk(3); G.cars[1].pos = 30; G.cars[2].pos = 30; G.cars[1].spot = 1; G.cars[2].spot = 0; G.cars[1].tie = 2; G.cars[2].tie = 5; G.cars[0].pos = 5; return eq([2, 1, 0], X.rankList(G)); };
R[68] = () => { const G = mk(3); G.cars[1].fin = 1; G.cars[1].pos = 12; G.cars[2].fin = 1; G.cars[2].pos = 12; G.round = 2; /* two finishers left the track last round: space 12 is free again */ return eq([12, 0], [X.landing(G, G.cars[0], 12), X.occ(G, 12, G.cars[0])]); };
R[69] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: ['3', '2'], gear: 1, pos: 3 }); c.plan = { gear: 1, cards: ['X'], boost: false }; G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = []; const ev = X.resolveNext(G);
  /* new step order: the stress flip shows speed 2, the car moves at once (3 to 5), then it is asked to react; boost is offered */
  const pend = G.pend, a = [ev.some(e => e.t === 'play' && e.speed === 2), c.pos, pend && pend.t, pend && pend.speed, !!(pend && pend.opts.some(o => o.id === 'boost'))];
  X.fullDo(G, 'boost'); /* boost: one more flip (3) moves the car 3 more, 1 heat paid */
  return eq([[true, 5, 'react', 2, true], 8, 5], [a, c.pos, c.eng]); };

/* ---- Automated rivals (option legends:k) and the garage (option garage), published rules. Every detail is in full-test.js ---- */
R[66] = () => { const G = X.newGame({ track: 'sunline', n: 3, humans: 0, seed: 2, legends: 2 }), L = G.cars[3]; G.cars.forEach((c, i) => { c.pos = 30 - i; }); L.pos = 0;
  G.leg = { deck: [4], card: null, round: 0 }; G.phase = 'resolve'; G.order = [3]; G.ri = 0; X.resolveNext(G);   /* top speed 19 would cross the corner at 14: it stops on corner space 3 */
  return eq([5, true, 0, CR - 1 - 3], [G.cars.length, G.cars.slice(3).every(c => c.legend), L.hand.length, L.pos]); };
R[67] = () => { const G = X.newGame({ track: 'sunline', n: 3, humans: 1, seed: 5, garage: 'regular' }), t = X.garageTurn(G); return eq([0, 6, 'turn', 'pick'], [t, G.garage.market.length + G.garage.pi, X.garagePick(G, 1, G.garage.market[0]), X.garagePick(G, 0, 'g48')]); };
/* W496: simultaneous planning. Every computer car commits its gear and cards face down in startResolve, from the start-of-round board,
   before any car moves; the human's plan (cards, gear) cannot change what the rivals committed. */
R[70] = () => { const plans = []; [{ gear: 1, n: 1 }, { gear: 3, n: 3 }].forEach(hp => { const G = X.newGame({ track: 'sunline', laps: 2, n: 4, humans: 1, seed: 77, diff: 'normal' }); const h = G.cars.find(c => c.human); const idx = []; h.hand.forEach((x, j) => { if (x !== 'H' && x !== 'X' && idx.length < hp.n) idx.push(j); }); X.submitPlan(G, h.i, { gear: Math.min(hp.gear, 2), idx: idx.slice(0, Math.min(hp.gear, 2)), boost: false }); X.startResolve(G); const committed = G.cars.filter(c => !c.human).every(c => c.plan && c.plan.cards.length && c.hand.length === 7 - c.plan.cards.length); plans.push([committed, G.cars.filter(c => !c.human).map(c => [c.plan.gear, c.plan.cards.slice().sort()])]); }); return eq([true, true, plans[0][1]], [plans[0][0], plans[1][0], plans[1][1]]); };
R[71] = () => { const G = X.newGame({ track: 'sunline', laps: 2, n: 4, humans: 0, seed: 31, diff: 'normal' }); X.startResolve(G); const before = G.order.map(i => J(G.cars[i].plan)); const first = G.order[0]; let guard = 0; while (G.ri === 0 && guard++ < 5) { if (G.pend) X.slipChoice(G, false); else X.resolveNext(G); } /* the first car has moved: the rest keep the plans they committed before it moved */ return eq(before.slice(1), G.order.slice(1).map(i => J(G.cars[i].plan))); };
R[72] = () => { const run = eng => { const G = mk(2); const c = G.cars[0]; c.human = false; cfg(c, { hand: filler(6), deck: ['4', '4', '4'], gear: 1, pos: 3, eng }); c.plan = { gear: 1, cards: ['1'], boost: false }; G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = []; const t = X.resolveNext(G).map(e => e.t); return { t, pend: G.pend, done: G.ri }; };
  /* a computer car reacts by itself, in the book's order: cards, move, then the boost that moves it again; with an empty engine it cannot boost */
  const a = run(3), b = run(0); return eq([['play', 'move', 'boost', 'move'], null, 1, false], [a.t.slice(0, 4), a.pend, a.done, b.t.includes('boost')]); };
const NB = {};
/* Season: points 9-6-4-3-2-1 per place; level: the better place in the last race. Weather: 6 published setups (all of them in full-test.js) */
R[64] = () => { const ch = X.seasonNew({ season: 1, n: 6, humans: 0, seed: 1 }); [[0, 1, 2, 3, 4, 5], [1, 0, 2, 3, 4, 5]].forEach(r => { const G = X.seasonRace(ch, {}); G.rank = r; X.seasonAward(ch, G); }); const e = ch.rows.map(r => r.pts); return eq([[15, 15, 8, 6, 4, 2], [1, 0]], [e, X.seasonTable(ch).slice(0, 2).map(r => r.i)]); };
R[65] = () => { const s = w => { const c = X.newGame({ n: 3, humans: 0, seed: 3, weather: w, sup: false }).cars[0]; return [c.eng, cnt(c.deck.concat(c.hand), 'X'), cnt(c.disc, 'H')]; }; return eq([[5, 3, 0], [7, 3, 0], [6, 2, 0], [3, 3, 3]], [s('snow'), s('fog'), s('cloud'), s('sun')]); };
/* Computer cars shift up like players: over 6 full rounds every rival reaches gear 2+ at every level (was: Easy held gear 1 97% of rounds) */
R[76] = () => { const out = []; ['easy', 'normal', 'hard'].forEach(diff => { const G = X.newGame({ track: 'sunline', laps: 2, n: 5, humans: 0, seed: 7, diff }); const top = G.cars.map(() => 1);
  for (let r = 0; r < 6 && !G.over; r++) { X.startResolve(G); let guard = 0; while (G.phase === 'resolve' && guard++ < 200) { if (G.pend) { if (G.pend.t === 'slip') X.slipChoice(G, false); else if (G.pend.t === 'boost') X.boostChoice(G, false); else X.discardChoice(G, G.pend.car, []); } else X.resolveNext(G); G.cars.forEach((c, i) => { top[i] = Math.max(top[i], c.gear); }); } }
  out.push(diff + ':' + top.every(g => g >= 2)); }); return eq(['easy:true', 'normal:true', 'hard:true'], out); };

/* ---- R9 re-review: discard every round, boost after the reveal (rulebook wording quoted in rules-notes.md) ---- */
R[73] = () => { const G = mk(2); const c = G.cars[0]; const out = []; [3, 8].forEach(pos => { cfg(c, { hand: ['3', '4', '3', '4', '2', '3', '4'], deck: filler(10), gear: 1, pos }); const r = play(G, { gear: 1, cards: ['2'] }, { disc: [0] }); out.push([r.askedDisc, c.disc.includes('3')]); }); /* no slow cards in hand: the discard step is still offered, every round, and a 3 may go */ return eq([[true, true], [true, true]], out); };
R[74] = () => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 3, eng: 2 }); const a = play(G, { gear: 1, cards: ['1'] }); cfg(c, { hand: filler(6), deck: filler(10), gear: 1, pos: 10, eng: 0 }); const b = play(G, { gear: 1, cards: ['1'] }); /* the human is asked to boost after the reveal when 1+ heat is in the engine, never when it is empty; a planned boost flag alone does nothing */ return eq([true, false], [a.askedBoost, b.askedBoost]); };
R[75] = () => { /* the page: one reaction step with a Finish, no countdown, no default; all four reactions are in it; the discard always comes */
  const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), ui = src('play.js'), fu = src('full.js'), ad = ui.slice(ui.indexOf('function askDiscard'), ui.indexOf('/* "Show again"')), as = fu.slice(fu.indexOf('async function fullAsk'), fu.indexOf('function valCost')), noT = t => t.replace(/if \(UI\.fast\) setTimeout\([^;]*;[^;]*;?/g, '').includes('setTimeout');
  return eq([true, true, false, false, true, true, true], [ad.length > 200, as.length > 200, noT(ad), noT(as), ["'boost'", "'cool'", "'adr'", "'adrcool'"].every(k => as.includes('id: ' + k)), /id: 'end', t: (phone\(\) \? 'End turn' : )?'Finish'/.test(as), !/G\.round\s*%/.test(ad)]); };
/* 7b: starting upgrades On (default in the setup screen): Speed 0, Speed 5 and 1 Heat card join the 15-card deck = 18 cards; engine still 6 */
R[77] = () => { const G = X.newGame({ n: 3, humans: 0, seed: 3, sup: true }); return eq([[18, 18, 18], [1, 1, 1], [1, 1, 1], [6, 6, 6]], [G.cars.map(c => c.deck.length + c.hand.length + c.disc.length), G.cars.map(c => cnt(c.deck.concat(c.hand, c.disc), 'u:zero')), G.cars.map(c => cnt(c.deck.concat(c.hand, c.disc), 'H')), G.cars.map(c => c.eng)]); };
/* W497: commitRivals. Rivals fix gear and cards in the plan phase, before the human chooses; the human's plan cannot change them. */
R[78] = () => {
  const game = () => X.newGame({ track: 'sunline', laps: 2, n: 4, humans: 1, seed: 77, diff: 'normal' });
  const rivals = G => G.cars.filter(c => !c.human && !c.legend).map(c => J(c.plan));
  const plan = (G, gear, n) => { const h = G.cars.find(c => c.human), idx = []; h.hand.forEach((x, j) => { if (x !== 'H' && x !== 'X' && idx.length < n) idx.push(j); }); return X.submitPlan(G, h.i, { gear, idx, boost: false }); };
  const A = game(), hA = A.cars.find(c => c.human); X.commitRivals(A);
  const snap = rivals(A);
  const a = eq(true, A.cars.filter(c => !c.human).every(c => c.plan !== null)); if (a !== true) return a;   /* every rival has its plan before the human chooses */
  const B = game(); X.commitRivals(B); const b = eq(snap, rivals(B)); if (b !== true) return b;   /* same board, same plans */
  const e1 = plan(A, 1, 1), e2 = plan(B, 2, 2); const c1 = eq(['', ''], [e1, e2]); if (c1 !== true) return c1;   /* two different human plans */
  X.startResolve(A); X.startResolve(B);
  const d = eq([snap, snap, true, true], [rivals(A), rivals(B), X.checkInvariants(A).length === 0, X.checkInvariants(B).length === 0]); if (d !== true) return d;   /* rivals identical after the human's plan */
  const C = game(); X.commitRivals(C); const once = J(C.cars.map(c => c.plan)), rs = C.rs; X.commitRivals(C);
  const f = eq([once, rs, true], [J(C.cars.map(c => c.plan)), C.rs, X.checkInvariants(C).length === 0]); if (f !== true) return f;   /* calling twice changes nothing */
  const D = game(); D.phase = 'resolve'; const rsD = D.rs; X.commitRivals(D);   /* other phases: nothing */
  const E = game(); E.drafting = true; X.commitRivals(E);
  return eq([[null, null, null, null], rsD, [null, null, null, null]], [D.cars.map(c => c.plan), D.rs, E.cars.map(c => c.plan)]); };
/* W497: optional adrenaline speed for a human. The last car is asked (G.pend adr -> adrChoice); a computer car keeps the automatic rule. */
const adrGame = (pos, gear, cards, human) => { const G = mk(2); const c = G.cars[0]; cfg(c, { hand: filler(5), deck: filler(10), gear, pos }); G.cars[1].pos = 30; c.human = human;   /* rival at 30: not next to the landing (no slipstream question) */ c.plan = { gear, cards, boost: false }; G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = [0]; return G; };
const ids = G => (G.pend && G.pend.opts || []).map(o => o.id);
R[79] = () => { const G = adrGame(3, 2, ['2', '2'], true); G.cars[0].hand[0] = 'H'; G.cars[0].eng = 5; const ev = X.resolveNext(G), c = G.cars[0];   /* the last car: it has moved already, then all its reactions lie open together */
  return eq([['react', 4], 7, 1, ['cool', 'adrcool', 'boost', 'adr'].sort()], [[G.pend.t, G.pend.speed], c.pos, ev.filter(e => e.t === 'move').length, ids(G).slice().sort()]); };
R[80] = () => { const G = adrGame(9, 2, ['3', '2'], true); X.resolveNext(G); const at = G.cars[0].pos, ev = X.fullDo(G, 'adr'), c = G.cars[0], on = c.pos; const ev2 = X.fullDo(G, 'end');   /* yes: 14 becomes 15 at once, speed 5 becomes 6; the limit-5 corner at 14 costs 1 heat after the reactions */
  const ad = ev.filter(e => e.t === 'adr')[0], k = ev2.filter(e => e.t === 'corner')[0];
  return eq([1, 14, 15, 15, 5, 1], [ad.used, at, on, c.pos, c.eng, k.cost]); };
R[81] = () => { const G = adrGame(9, 2, ['3', '2'], true); X.resolveNext(G); const ev = X.fullDo(G, 'end'), c = G.cars[0];   /* no: moved exactly the 5, the corner costs nothing, nothing is saved for later */
  const k = ev.filter(e => e.t === 'corner')[0];
  return eq([0, 14, 6, 0], [ev.filter(e => e.t === 'adr').length, c.pos, c.eng, k.cost]); };
R[82] = () => { const G = adrGame(3, 2, ['2', '2'], false); const ev = X.resolveNext(G), c = G.cars[0];   /* a computer car is not asked: the automatic rule takes the +1 (it costs no corner heat) */
  return eq([null, 1, 8], [G.pend ? G.pend.t : null, evOf({ ev }, 'adr')[0].used, c.pos]); };
R[83] = () => {   /* the open step survives a JSON round trip; the generic slipChoice answers like a computer driver */
  const G = adrGame(9, 2, ['3', '2'], true); X.resolveNext(G); const copy = JSON.parse(JSON.stringify(G)); X.fullDo(copy, 'adr'); X.fullDo(copy, 'end');
  const H = adrGame(9, 2, ['3', '2'], true); H.cars[0].eng = 0; X.resolveNext(H); const ev2 = X.slipChoice(H, false);   /* no heat left: 1 further would spin it, so it is declined */
  return eq([15, 14, false], [copy.cars[0].pos, H.cars[0].pos, ev2.some(e => e.t === 'adr')]); };
/* the order of the reactions is mine: cool first or boost first, each done at once; the last two still get help when 5 started and 3 race on; corners after the line are free */
R[84] = () => { const run = seq => { const G = mk(2), c = G.cars[0]; cfg(c, { hand: ['H', 'H', '2', '2', '2', '2'], deck: ['1', '1', '1', '1', '3'], gear: 1, pos: 3, eng: 4 }); c.plan = { gear: 1, cards: ['2'], boost: false }; G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = []; X.resolveNext(G); return seq.map(id => { X.fullDo(G, id); return [c.pos, c.eng]; }); };
  return eq([[[5, 6], [8, 5]], [[8, 3], [8, 5]]], [run(['cool', 'boost']), run(['boost', 'cool'])]); };
R[85] = () => { const G = mk(5); G.cars[3].fin = 1; G.cars[4].fin = 1; G.round = 2; X.startResolve(G); return eq([3, 2], [G.order.length, G.adr.length]); };
R[86] = () => { const G = mk(2, { laps: 1 }), c = G.cars[0]; cfg(c, { hand: filler(3), deck: filler(10), gear: 4, pos: 47, eng: 0 }); G.cars[1].pos = 20; play(G, { gear: 4, cards: ['4', '4', '4', '4'] }); /* 63: over the line at 48, past the limit-5 corner at 14 of the next lap */ return eq([63, 1, 0], [c.pos, c.fin, c.stats.spins]); };
/* a journey race: the named driver is in it once, at his own level, the others at the level of the field */
R[87] = () => { for (let seed = 1; seed < 40; seed++) { const G = X.newGame({ track: 'canyon', n: 5, humans: 1, seed, diff: 'normal', rival: { drv: 'bex', lvl: 'hard' } }), ids = G.cars.slice(1).map(c => c.drv);
  if (ids[0] !== 'bex' || new Set(ids).size !== 4 || X.aiLvl(G, G.cars[1]) !== 'hard' || X.aiLvl(G, G.cars[2]) !== 'normal') return eq('bex once, hard, others normal', J([seed, ids])); } return true; };

let pass = 0, fail = 0;
Object.keys(R).map(Number).sort((a, b) => a - b).forEach(n => {
  let r; try { r = R[n](); } catch (e) { r = ['no exception', 'threw ' + e.message]; }
  if (r === true) pass++; else { fail++; console.log('FAIL R' + n + ' expected ' + J(r[0]) + ' got ' + J(r[1])); }
});
Object.keys(NB).forEach(n => console.log('SKIP R' + n + ' ' + NB[n] + ' (module not built)'));
console.log('logic-test' + (BUILT ? ' (built ' + BUILT + ')' : '') + ': rules tested ' + (pass + fail) + ', pass ' + pass + ', fail ' + fail + ', not built ' + Object.keys(NB).length);
process.exit(fail ? 1 : 0);
