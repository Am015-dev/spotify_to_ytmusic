// Onyx Atelier headless rules test: component counts, one check per key rule (RULES-CHECKLIST.md), then N full computer games with invariants after every move.
// node rules-test.js [games]   (QUICK=1: 4 games)
const E = require('./src/engine.js'), A = require('./src/ai.js'), D = require('./src/data.js');
let fails = 0, n = 0; const ok = (c, msg) => { n++; if (!c) { fails++; console.log('FAIL', msg); } };
const C = D.CARDS, cnt = f => C.filter(f).length;
// ---- components (COMPONENTS.md)
ok(C.length === 67 && cnt(c => c.lvl === 1) === 30 && cnt(c => c.lvl === 2) === 24 && cnt(c => c.lvl === 3) === 13, '67 jewels: 30 / 24 / 13');
ok(['w', 'u', 'g', 'r', 'k'].every(b => cnt(c => c.b === b) === 11), '11 jewels of each colour');
ok(cnt(c => c.b === 'x') === 9 && cnt(c => c.b === null) === 3, '9 matching jewels, 3 with no colour');
ok(cnt(c => c.n === 2) === 5, '5 jewels give a double bonus');
ok(cnt(c => c.ab === 'again') === 6 && cnt(c => c.ab === 'token') === 5 && cnt(c => c.ab === 'priv') === 5 && cnt(c => c.ab === 'steal') === 5, 'powers: 6 encore, 5 polish, 5 favour, 5 pinch');
ok(C.reduce((a, c) => a + c.pts, 0) === 92 && C.reduce((a, c) => a + c.cr, 0) === 28, 'all jewels: 92 points, 28 crowns');
ok(!C.some(c => c.b === 'p'), 'no jewel gives a pearl bonus');
ok(D.ROYALS.length === 4 && D.ROYALS.map(r => r.pts + r.ab).sort().join() === '2again,2priv,2steal,3', '4 patrons: 3 pts; 2 pts + encore / favour / pinch');
ok(D.SPIRAL.length === 25 && new Set(D.SPIRAL).size === 25 && D.SPIRAL[0] === 12, 'refill spiral covers 25 spaces from the centre');
{ const G = E.newGame(1, 0);
  ok(G.board.filter(Boolean).length === 25 && G.bag.length === 0, 'setup: all 25 tokens on the board');
  const t = {}; G.board.forEach(x => t[x] = (t[x] || 0) + 1);
  ok(t.w === 4 && t.u === 4 && t.g === 4 && t.r === 4 && t.k === 4 && t.p === 2 && t.o === 3, 'tokens: 4 of each gem, 2 pearls, 3 gold');
  ok(G.pyr[0].length === 5 && G.pyr[1].length === 4 && G.pyr[2].length === 3, 'pyramid 5 / 4 / 3');
  ok(G.decks[0].length === 25 && G.decks[1].length === 20 && G.decks[2].length === 10, 'decks hold the rest');
  ok(G.pl[1].fav === 1 && G.pl[0].fav === 0 && G.fav === 2, 'the second player starts with 1 Favour');
  ok(G.royals.length === 4, '4 patrons on show');
}
// ---- rules
function blank(seed) { const G = E.newGame(seed || 2, 0); G.bag = G.board.filter(Boolean); G.board = G.board.map(() => null); return G; }
function put(G, cells) { Object.keys(cells).forEach(s => { const i = G.bag.indexOf(cells[s]); G.bag.splice(i, 1); G.board[+s] = cells[s]; }); }
{ const G = blank(); put(G, { 0: 'r', 1: 'r', 2: 'r', 6: 'u', 12: 'g', 18: 'o', 3: 'p', 4: 'p' });
  const take = E.validMoves(G).filter(m => m.t === 'take');
  ok(take.some(m => m.cells.join() === '0,1,2'), 'take 3 in a row');
  ok(take.some(m => m.cells.join() === '0,6,12'), 'take 3 on a diagonal');
  ok(!take.some(m => m.cells.includes(18)), 'gold never taken with the take action');
  ok(!take.some(m => m.cells.length === 2 && m.cells.join() === '0,2'), 'no gaps in a line');
  ok(!take.some(m => m.cells.length > 3), 'at most 3 tokens');
  E.performMove(G, { t: 'take', cells: [0, 1, 2] });
  ok(G.pl[1].fav === 2 && G.pl[0].t.r === 3, '3 of one colour: rival gains a Favour');
}
{ const G = blank(); put(G, { 2: 'r', 3: 'p', 4: 'p' }); E.performMove(G, { t: 'take', cells: [2, 3, 4] }); ok(G.pl[1].fav === 2, '2 pearls in a take: rival gains a Favour'); }
{ const G = blank(); put(G, { 2: 'r', 3: 'u', 4: 'p' }); E.performMove(G, { t: 'take', cells: [2, 3, 4] }); ok(G.pl[1].fav === 1, 'mixed take: no Favour'); }
{ const G = blank(); G.fav = 0; G.pl[1].fav = 3; G.pl[0].fav = 0; put(G, { 0: 'r', 1: 'r', 2: 'r' }); E.performMove(G, { t: 'take', cells: [0, 1, 2] }); ok(G.pl[1].fav === 3 && G.fav === 0, 'rival already holds all 3: nothing happens'); }
{ const G = blank(); G.fav = 0; G.pl[0].fav = 2; G.pl[1].fav = 1; put(G, { 0: 'g', 1: 'g', 2: 'g' }); E.performMove(G, { t: 'take', cells: [0, 1, 2] }); ok(G.pl[1].fav === 2 && G.pl[0].fav === 1, 'none in the supply: Favour taken from the player'); }
{ const G = blank(); put(G, { 0: 'r', 5: 'u', 18: 'o' }); G.pl[0].fav = 1; G.fav = 1;
  ok(E.validMoves(G).some(m => m.t === 'fav' && m.cell === 5) && !E.validMoves(G).some(m => m.t === 'fav' && m.cell === 18), 'a Favour takes any one gem, never gold');
  E.performMove(G, { t: 'fav', cell: 5 }); ok(G.pl[0].t.u === 1 && G.fav === 2 && G.turn === 0, 'Favour returns to the supply; still your turn');
  E.performMove(G, { t: 'refill' }); ok(G.board.filter(Boolean).length === 24 && G.bag.length === 0 && G.pl[1].fav === 2, 'refill: bag onto board, rival gains a Favour');
  ok(!E.validMoves(G).some(m => m.t === 'refill'), 'empty bag: no refill');
}
{ const G = blank(); put(G, { 12: 'o' }); const P = G.pl[0];
  ok(E.validMoves(G).filter(m => m.t === 'reserve').length === 12 + 3, 'reserve: any of 12 jewels or a deck top');
  E.performMove(G, { t: 'reserve', gold: 12, l: 2, deck: true }); ok(P.res.length === 1 && P.t.o === 1 && G.decks[2].length === 9, 'reserve blind from the deck, take a gold');
  P.res = [G.decks[0].pop(), G.decks[0].pop(), G.decks[0].pop()]; G.turn = 0; put(G, { 13: 'o' });
  ok(!E.validMoves(G).some(m => m.t === 'reserve'), 'at most 3 kept jewels');
}
{ const G = blank(); put(G, { 0: 'r' }); const P = G.pl[0]; G.pyr[0][0] = 1;   // a Ring: 1 Diamond 1 Sapphire 1 Emerald 1 Onyx
  P.t.w = 1; P.t.u = 1; P.t.g = 1; P.t.o = 1; G.bag.splice(G.bag.indexOf('w'), 1); G.bag.splice(G.bag.indexOf('u'), 1); G.bag.splice(G.bag.indexOf('g'), 1); G.bag.splice(G.bag.indexOf('o'), 1);
  const pr = E.price(P, 1); ok(pr.ok && pr.gold === 1, 'gold pays for a missing colour');
  E.performMove(G, { t: 'buy', l: 0, i: 0 }); ok(P.cards[0] === 1 && E.tokens(P) === 0 && G.bag.length === 24, 'paid tokens go back into the bag');
  ok(E.bonus(P, 'r') === 1 && G.pyr[0][0] !== 1, 'the jewel gives its bonus; the slot refills');
  P.t.u = 2; P.t.g = 1; ok(E.price(P, 4).ok === false, 'bonus lowers cost only of its colour');
}
{ const G = blank(); const P = G.pl[0]; ok(E.price(P, 25).why === 'wild', 'a matching jewel needs a coloured jewel first');
  P.cards.push(5); P.t = { w: 0, u: 2, g: 0, r: 2, k: 1, p: 1, o: 0 }; ['u', 'u', 'r', 'r', 'k', 'p'].forEach(c => G.bag.splice(G.bag.indexOf(c), 1));
  G.pyr[0][0] = 25; G.decks[0] = G.decks[0].filter(x => x !== 25 && x !== 5);
  E.performMove(G, { t: 'buy', l: 0, i: 0 }); ok(G.pend && G.pend.h === 'wild', 'matching jewel asks for a colour');
  E.performMove(G, { t: 'wild', c: 'g' }); ok(E.bonus(P, 'g') === 2 && E.colourPts(P, 'g') === 1, 'it joins that colour (bonus and points)');
}
{ const G = blank(); const P = G.pl[0], O = G.pl[1]; O.t.r = 1; G.bag.splice(G.bag.indexOf('r'), 1); P.cards.push(C.find(c => c.ab === 'steal' && c.lvl === 2).id);
  G.decks.forEach((d, i) => G.decks[i] = d.filter(x => !P.cards.includes(x)));
  put(G, { 0: 'u' }); G.q.push({ h: 'steal', id: P.cards[0] }); E.performMove(G, { t: 'take', cells: [0] });   // the power resolves after the action
  const st = E.validMoves(G); ok(G.pend && G.pend.h === 'steal' && st.length === 1 && st[0].c === 'r', 'Pinch: take a gem from the rival (not gold)');
}
{ const G = E.newGame(9, 0); const P = G.pl[0]; const agains = C.filter(c => c.ab === 'again' && c.b !== 'x').map(c => c.id);
  G.q.push({ h: 'again' }); E.performMove(G, E.validMoves(G).find(m => m.t === 'take')); ok(G.turn === 0, 'Encore: the same player goes again');
}
{ const G = E.newGame(10, 0); const P = G.pl[0]; P.cards = C.filter(c => c.cr >= 1).slice(0, 3).map(c => c.id); G.decks.forEach((d, i) => G.decks[i] = d.filter(x => !P.cards.includes(x))); G.pyr.forEach((r, l) => r.forEach((x, i) => { if (P.cards.includes(x)) r[i] = G.decks[l].pop(); }));
  E.performMove(G, E.validMoves(G).find(m => m.t === 'take'));
  ok(G.pend && G.pend.h === 'royal', '3 crowns: choose a patron');
  E.performMove(G, { t: 'royal', id: 1 }); ok(P.roy[0] === 1 && G.royals.length === 3 && E.points(P) === C.filter(c => P.cards.includes(c.id)).reduce((a, c) => a + c.pts, 0) + 3, 'patron points count');
}
{ const G = blank(); const P = G.pl[0]; put(G, { 0: 'r', 1: 'u', 2: 'g' }); P.t.k = 4; P.t.w = 4; ['k', 'k', 'k', 'k', 'w', 'w', 'w', 'w'].forEach(c => G.bag.splice(G.bag.indexOf(c), 1));
  E.performMove(G, { t: 'take', cells: [0, 1, 2] }); ok(G.pend && G.pend.h === 'disc' && G.pend.n === 1 && G.turn === 0, 'more than 10 tokens: return the extra');
  E.performMove(G, { t: 'disc', c: 'k' }); ok(E.tokens(P) === 10 && G.turn === 1, 'back to 10, then the turn ends');
}
{ const G = blank(); put(G, { 12: 'o' }); G.pl[0].res = [G.decks[0].pop(), G.decks[0].pop(), G.decks[0].pop()];
  const v = E.validMoves(G); ok(v.every(m => m.t === 'refill'), 'no action possible: you must refill'); }
{ const P = { cards: [], roy: [], att: {}, t: {} }; ok(!E.winOf(P), 'no win at 0');
  P.cards = C.filter(c => c.b === 'r' && c.pts).sort((a, b) => b.pts - a.pts).map(c => c.id); ok(E.colourPts(P, 'r') >= 10 && E.winOf(P) === 'colour', '10 points in one colour wins');
  P.cards = C.filter(c => c.cr).map(c => c.id).slice(0, 10); ok(E.crowns(P) >= 10 && E.winOf(P), '10 crowns win');
  P.cards = C.filter(c => c.pts >= 3).map(c => c.id); P.att = {}; ok(E.points(P) >= 20 && E.winOf(P), '20 points win'); }
// ---- added by the rules audit (proof/RULES-AUDIT.md)
{ const G = blank(); put(G, { 0: 'r', 5: 'u' }); G.pl[0].fav = 1; G.fav = 2; G.bag.push('w');
  E.performMove(G, { t: 'refill' }); ok(G.refilled && !E.validMoves(G).some(m => m.t === 'fav'), 'no Favour after a refill'); }
{ const G = blank(); const P = G.pl[0]; put(G, { 0: 'u' }); P.cards.push(4); G.decks[0] = G.decks[0].filter(x => x !== 4); G.pyr[0] = G.pyr[0].map(x => x === 4 ? G.decks[0].pop() : x);
  G.q.push({ h: 'token', id: 4 }); E.performMove(G, { t: 'take', cells: [0] }); ok(!G.pend && G.turn === 1, 'Polish with no gem of its colour on the board: nothing happens'); }
{ const G = E.newGame(10, 0), P = G.pl[0]; P.cards = C.filter(c => c.cr >= 1).slice(0, 6).map(c => c.id); P.roy = [1]; P.rq1 = 1; G.royals = G.royals.filter(x => x !== 1);
  G.decks.forEach((d, i) => G.decks[i] = d.filter(x => !P.cards.includes(x))); G.pyr.forEach((r, l) => r.forEach((x, i) => { if (P.cards.includes(x)) r[i] = G.decks[l].pop(); }));
  E.performMove(G, E.validMoves(G).find(m => m.t === 'take')); ok(E.crowns(P) >= 6 && G.pend && G.pend.h === 'royal', '6 crowns: a second patron'); }
{ const P = { cards: [29, 30, 54], roy: [], att: {}, t: {} }; ok(E.points(P) === 14 && !E.winOf(P) && E.bestColour(P).v === 0, 'jewels with no colour count for points but for no colour'); }
{ const P = { cards: [], roy: [], att: {}, t: {} }; P.cards = [2, 12, 17, 23, 7]; const pts = P.cards.reduce((a, i) => a + C[i].pts, 0); ok(pts === 5 && !E.winOf(P), '5 points: no win'); }
{ const G = blank(); const P = G.pl[0]; P.cards = C.filter(c => c.pts >= 3 && !c.cr).map(c => c.id); put(G, { 0: 'r' }); E.performMove(G, { t: 'take', cells: [0] }); ok(G.over && G.over.winner === 0 && G.over.how === 'points', 'the win is checked at the end of your own turn'); }
// ---- added by the rulebook diff (proof/RULES-DIFF.md)
{ const G = blank(); put(G, { 0: 'r' }); ok(!E.validMoves(G).some(m => m.t === 'reserve'), 'keep: impossible with no gold on the board'); }
{ const G = blank(); put(G, { 12: 'o' }); const id = G.pyr[1][0], dl = G.decks[1].length; E.performMove(G, { t: 'reserve', gold: 12, l: 1, i: 0 });
  ok(G.pl[0].res[0] === id && G.pyr[1][0] !== id && G.pyr[1][0] !== null && G.decks[1].length === dl - 1, 'keep from the pyramid: the slot refills from its deck'); }
{ const G = blank(); put(G, { 12: 'o' }); G.decks[2] = []; E.performMove(G, { t: 'reserve', gold: 12, l: 2, i: 0 }); ok(G.pyr[2][0] === null, 'empty deck: the slot stays empty'); }
{ const G = blank(); const keep = G.bag.splice(0, 3); G.pl[1].t = { w: 0, u: 0, g: 0, r: 0, k: 0, p: 0, o: 0 }; keep.forEach(t => G.pl[1].t[t]++);
  const left = G.bag.length; E.performMove(G, { t: 'refill' });
  ok(G.bag.length === 0 && G.board.filter(Boolean).length === left && D.SPIRAL.slice(0, left).every(s => G.board[s]), 'short bag: refill places what is left, in spiral order, then stops'); }
{ const G = blank(); const P = G.pl[0]; P.cards = C.filter(c => c.pts >= 3 && !c.cr).map(c => c.id); P.t.k = 4; P.t.w = 4; ['k', 'k', 'k', 'k', 'w', 'w', 'w', 'w'].forEach(c => G.bag.splice(G.bag.indexOf(c), 1));
  put(G, { 0: 'r', 1: 'u', 2: 'g' }); E.performMove(G, { t: 'take', cells: [0, 1, 2] }); ok(G.pend && G.pend.h === 'disc' && !G.over, 'the 10-token limit is settled before the win check');
  E.performMove(G, { t: 'disc', c: 'k' }); ok(G.over && G.over.winner === 0, 'then the win is checked'); }
{ const G = blank(); put(G, { 0: 'o', 1: 'r' }); G.pl[0].res = [G.decks[0].pop(), G.decks[0].pop(), G.decks[0].pop()];
  ok(E.validMoves(G).some(m => m.t === 'take') && !E.validMoves(G).some(m => m.t === 'reserve'), 'gold on the board but 3 kept: no keep'); }
// the Rules panel and the guided first game say the rules in the same words (src/data.js TXT)
{ const T = D.TXT; ok(/20 points/.test(T.win) && /10 crowns/.test(T.win) && /10 points on jewels of one colour/.test(T.win), 'win text: 20 points, 10 crowns, 10 points in one colour');
  ok(/1 to 3/.test(T.take) && /never gold/.test(T.take) && /3 at most/.test(T.keep) && /3 crowns/.test(T.crowns) && /6/.test(T.crowns) && /10 tokens/.test(T.limit), 'rule text matches the engine numbers');
  const ui = require('fs').readFileSync(__dirname + '/src/rules.js', 'utf8'), tu = require('fs').readFileSync(__dirname + '/src/tutor.js', 'utf8');
  ok(['win', 'take', 'takeFav', 'keep', 'buy', 'bonus', 'fav', 'refill', 'limit', 'power', 'crowns'].every(k => ui.includes('X.' + k) || ui.includes('TXT.' + k)), 'the rules book uses every shared rule sentence');
  ok(['take', 'buy', 'keep', 'fav', 'refill', 'limit', 'power', 'crowns', 'win', 'takeFav', 'bonus'].every(k => tu.includes('X.' + k)), 'the guided game says the same sentences'); }
// ---- the 67 jewels one by one against a public card list (test/jewels-list.txt: level bonus count points crowns power, cost w u g r k p)
{ const key = c => [c.lvl, c.b || '-', c.n, c.pts, c.cr, c.ab || '-', ...['w', 'u', 'g', 'r', 'k', 'p'].map(k => c.c[k] || 0)].join(' ');
  const list = require('fs').readFileSync(__dirname + '/test/jewels-list.txt', 'utf8').trim().split('\n'), left = C.map(key);
  list.forEach(l => { const i = left.indexOf(l); ok(i >= 0, 'jewel of the public list is in the game: ' + l); if (i >= 0) left.splice(i, 1); });
  ok(list.length === 67 && !left.length, 'every single jewel matches the public list'); }
// ---- rules that had no test of their own
function hand(P, G, t) { Object.keys(t).forEach(k => { for (let i = 0; i < t[k]; i++) { G.bag.splice(G.bag.indexOf(k), 1); P.t[k]++; } }); }   // from the bag into a hand
function show(G, id) { const l = C[id].lvl - 1; G.decks[l] = G.decks[l].filter(x => x !== id); G.pyr[l] = G.pyr[l].map(x => x === id ? G.decks[l].pop() : x); G.decks[l].push(G.pyr[l][0]); G.pyr[l][0] = id; return { t: 'buy', l, i: 0 }; }   // face up in the first slot
{ const G = blank(); const P = G.pl[0]; hand(P, G, { k: 3 }); G.decks[0] = G.decks[0].filter(x => x !== 3); G.pyr[0] = G.pyr[0].map(x => x === 3 ? G.decks[0].pop() : x); P.res = [3];
  ok(E.crowns(P) === 0 && E.points(P) === 0 && E.bonus(P, 'r') === 0, 'a kept jewel has no effect until it is bought');
  E.performMove(G, { t: 'buy', res: 0 }); ok(P.res.length === 0 && P.cards[0] === 3 && P.t.k === 0 && E.crowns(P) === 1 && E.bonus(P, 'r') === 1, 'buy a jewel you kept'); E.checkInvariants(G); }
{ const G = blank(); const P = G.pl[0]; P.res = [54]; G.decks[2] = G.decks[2].filter(x => x !== 54); G.pyr[2] = G.pyr[2].map(x => x === 54 ? G.decks[2].pop() : x);
  P.cards = C.filter(c => c.pts >= 3 && !c.cr && c.id !== 54).map(c => c.id); const pts = P.cards.reduce((a, i) => a + C[i].pts, 0); put(G, { 0: 'r' }); E.performMove(G, { t: 'take', cells: [0] });
  ok(G.over && E.points(P) === pts, 'a kept jewel costs nothing at the end of the game'); }
{ const G = blank(); const P = G.pl[0]; P.cards = [4, 3, 2]; [2, 3, 4].forEach(id => { G.decks[0] = G.decks[0].filter(x => x !== id); G.pyr[0] = G.pyr[0].map(x => x === id ? G.decks[0].pop() : x); });   // 3 Ruby bonuses, the jewel asks 2 Ruby + 2 Emerald
  hand(P, G, { g: 2, r: 1 }); const m = show(G, 16), bag = G.bag.length; E.performMove(G, m); ok(P.t.r === 1 && P.t.g === 0 && G.bag.length === bag + 2, 'more bonuses than the cost: the rest is lost, no tokens gained'); }
{ const G = blank(); const P = G.pl[0]; hand(P, G, { u: 2, g: 2 }); put(G, { 7: 'r', 9: 'r', 11: 'k' }); E.performMove(G, show(G, 4));
  const v = E.validMoves(G); ok(G.pend && G.pend.h === 'tok' && v.length === 2 && v.every(m => m.t === 'tok' && (m.cell === 7 || m.cell === 9)), 'Polish: only tokens of the jewel colour');
  E.performMove(G, { t: 'tok', cell: 9 }); ok(P.t.r === 1 && G.board[9] === null && G.turn === 1, 'Polish: the token moves from the board to the hand'); E.checkInvariants(G); }
{ const G = blank(); const P = G.pl[0]; hand(P, G, { w: 2, u: 4, p: 1 }); E.performMove(G, show(G, 32)); ok(P.fav === 1 && G.fav === 1, 'power Favour: from the supply'); }
{ const G = blank(); const P = G.pl[0]; G.fav = 0; G.pl[1].fav = 3; hand(P, G, { w: 2, u: 4, p: 1 }); E.performMove(G, show(G, 32)); ok(P.fav === 1 && G.pl[1].fav === 2, 'power Favour: from the rival when none are left'); }
{ const G = blank(); const P = G.pl[0], O = G.pl[1]; hand(P, G, { g: 4, k: 3 }); hand(O, G, { o: 2 }); E.performMove(G, show(G, 33)); ok(!G.pend && G.turn === 1 && O.t.o === 2, 'Pinch: nothing when the rival holds only gold'); }
[[0, 'again'], [2, 'priv'], [3, 'steal']].forEach(([id, ab]) => { const G = blank(); const P = G.pl[0], O = G.pl[1]; P.cards = [3, 9]; [3, 9, 11].forEach(x => { G.decks[0] = G.decks[0].filter(y => y !== x); G.pyr[0] = G.pyr[0].map(y => y === x ? G.decks[0].pop() : y); }); G.decks[0].push(11);
  hand(P, G, { u: 3 }); hand(O, G, { w: 1 }); E.performMove(G, show(G, 11)); ok(G.pend.h === 'royal' && G.turn === 0 && P.t.u === 0, 'the 3rd crown brings a patron on top of the action: buying was the action');
  E.performMove(G, { t: 'royal', id });
  if (ab === 'again') ok(G.turn === 0 && !G.pend && !G.acted, 'patron Encore works at once'); else if (ab === 'priv') ok(P.fav === 1 && G.turn === 1, 'patron Favour works at once');
  else { ok(G.pend.h === 'steal', 'patron Pinch works at once'); E.performMove(G, { t: 'steal', c: 'w' }); ok(P.t.w === 1 && O.t.w === 0 && G.turn === 1, 'patron Pinch takes the token'); } E.checkInvariants(G); });
{ const seen = new Set(); for (let sd = 1; sd <= 12; sd++) { const G = blank(); G.seed = sd * 7919; E.performMove(G, { t: 'refill' }); seen.add(G.board.join('')); } ok(seen.size === 12, 'refill: the bag is mixed first, so the same bag never comes back in a known order'); }
{ const G = blank(); const a = JSON.stringify(G.pl[0]), b = JSON.stringify(G.pl[1]); E.flip(G); ok(JSON.stringify(G.pl[0]) === b && JSON.stringify(G.pl[1]) === a && G.turn === 1 && G.first === 1, 'two people: turning the table changes only who sits where'); E.checkInvariants(G); }
// ---- full games, invariants after every move
const N = +process.argv[2] || (process.env.QUICK ? 4 : 30), LV = ['easy', 'normal', 'hard'];
let done = 0, how = {}, maxTurns = 0;
for (let g = 0; g < N; g++) {
  const G = E.newGame(500 + g, g % 2); let k = 0;
  try {
    while (!G.over && k++ < 800) { const seq = A.pick(G, LV[(g + G.turn) % 3]); ok(seq.length > 0, 'a move exists'); for (const m of seq) E.performMove(G, m); E.checkInvariants(G); }
    if (G.over) { done++; how[G.over.how] = (how[G.over.how] || 0) + 1; maxTurns = Math.max(maxTurns, G.n); }
  } catch (e) { fails++; console.log('FAIL game', g, e.message); }
}
// ---- gold may be spent although I hold the gem (rule book); the default payment stays gems first
{ let tried = 0;
  for (let sd = 1; sd < 60 && tried < 12; sd++) { const G = E.newGame(sd); const P = G.pl[G.turn]; const b = E.validMoves; for (let l = 0; l < 1; l++) for (let i = 0; i < 5 && tried < 12; i++) {
    const H = E.clone(G), Q = H.pl[H.turn], id = H.pyr[l][i], c = D.CARDS[id]; if (c.b === 'x') continue;
    // hand him exactly the price in gems out of the bag and board, and two gold
    const give = (k, m) => { while (m-- > 0) { let x = H.bag.indexOf(k); if (x >= 0) H.bag.splice(x, 1); else { x = H.board.indexOf(k); if (x < 0) return false; H.board[x] = null; } Q.t[k]++; } return true; };
    if (!Object.keys(c.c).every(k => give(k, c.c[k])) || !give('o', 2)) continue; tried++;
    const k = Object.keys(c.c)[0], m = { t: 'buy', l, i };
    ok(E.legal(H, Object.assign({ gold: { [k]: 1 } }, m)), 'one gem may be paid with gold'); ok(!E.legal(H, Object.assign({ gold: { [k]: 3 } }, m)), 'not more gold than he holds'); ok(!E.legal(H, Object.assign({ gold: { [k]: -1 } }, m)) && !E.legal(H, Object.assign({ gold: { o: 1 } }, m)), 'nonsense is refused');
    const A1 = E.clone(H), B1 = E.clone(H), p = H.turn; E.performMove(A1, m); E.performMove(B1, Object.assign({ gold: { [k]: 1 } }, m)); ok(B1.pl[p].t[k] === A1.pl[p].t[k] + 1 && B1.pl[p].t.o === A1.pl[p].t.o - 1, 'the gem stays, a gold goes'); E.checkInvariants(B1);
  } }
  ok(tried >= 5, 'gold payments tried: ' + tried); }
ok(done === N, 'every game ends');
console.log(`rules-test: ${n - fails}/${n} checks ok; ${done}/${N} games ended`, how, 'longest', maxTurns, 'turns');
process.exit(fails ? 1 : 0);
