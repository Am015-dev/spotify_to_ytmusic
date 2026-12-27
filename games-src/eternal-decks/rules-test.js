// Nine Sleepers rules tests: one test per rule id of REAL-GAME-SPEC.md (R1..R48), then bot sweeps (random must lose, AI teammates win a fair share).
// Run: node rules-test.js (rules here, win-rate sweeps in child processes, 4 at a time)   QUICK=1 node rules-test.js (smaller sweeps)   --rules: rules only
const ED = require('./src/engine.js'), B = require('./src/bot.js');
if (process.argv[2] === '--rate') { rateChild(+process.argv[3], process.argv[4], process.argv[5], +process.argv[6]); process.exit(0); }
let fail = 0, n = 0; const T = (id, c, m) => { n++; if (!c) { fail++; console.log('FAIL', id, m || ''); } };
let uid = 0; const N = (num, ...c) => ({ id: 't' + (uid++), k: 'n', n: num, c: c.length ? c : ['red'] }), P = () => ({ id: 't' + (uid++), k: 'p' }), AB = ab => ({ id: 't' + (uid++), k: 'ab', ab });
function G0(o) { const G = ED.newGame(Object.assign({ seed: 5 }, o)); return G; }
function hand(G, cards, deck) { const S = G.seats[G.cur]; S.hand = cards; if (deck) S.deck = deck; return S; }
const has = (G, f) => ED.legalMoves(G).some(f);
const fld = (G, c, r, flip) => ED.fieldOk(G, c, r, !!flip);
function row(G, r, cards) { G.rows[r].cards = cards.map(c => ({ card: c, flip: false, by: 0 })); }

// --- components and setup
{ const G = G0(); const all = []; G.seats.forEach(S => all.push(...S.hand, ...S.deck)); Object.values(G.decks).forEach(d => all.push(...d));
  T('R1', all.every(c => c.k !== 'n' || (c.n >= 1 && c.n <= 9 && c.c.every(x => ED.COLS.includes(x)) && (c.c.length === 1 || ['red,green', 'blue,yellow'].includes(c.c.join())))), 'colours/numbers'); }
{ const G = G0(); T('R2', G.seats.every(S => S.hand.length === 3 && S.deck.length === 2 && [...S.hand, ...S.deck].map(c => c.n).sort().join() === '1,2,3,4,5' && [...S.hand, ...S.deck].every(c => c.c[0] === S.color)), 'starting deck'); }
{ const G = G0(); T('R3', G.seats.every(S => S.discs.length === 2)); }
{ const G = G0({ players: 2 }); T('R4', G.seats.every(S => S.hand.length + S.deck.length === 7 && S.deck.slice(-2).every(c => c.c[0] !== S.color)), '2p 7 cards, 2 extra at bottom'); }
{ const G = G0({ players: 3 }), H = G0({ players: 2 }); T('R5', G.recipes.join() === 'col3,dif3,n19,pair,trip,r159' && H.recipes.length === 8 && G0().recipes.length === 8, '3 players: 6 Gems'); }
{ const G = G0(); T('R6', G.rows.length === 3 && G.rows.every(r => r.et.length === 3 && ED.openSpaces(r) === 4), '4 open spaces on lap 1');
  const laps = [0, 1, 2, 3].map(n => { G.rows[2].et = G.rows[2].et.slice(0, 3 - n); return ED.openSpaces(G.rows[2]); }); T('R6b', laps.join() === '4,5,6,7', laps.join()); }
{ const G = G0(); T('R7', G.rows.map(r => r.rule).join() === 'up,down,free'); }
{ const G = G0(); T('R8', G.bonus.length === 3 && G.bonus.every(c => c.k === 'p') && G.lastLight); }
{ const G = G0(); T('R9', G.favors === 3 && G.recipes.length === 8 && Object.keys(ED.STARS).length === 6); }
{ const G = G0(), same = ED.ROWS.flat().every(id => G.decks[id].map(c => c.id).sort().join() === ED.eternalDeck(id).map(c => c.id).sort().join() && G.decks[id].length === 8 && G.decks[id].filter(c => c.k === 'ab').length === 1);
  const firstAb = ED.ROWS.flat().filter(id => G.decks[id][0].k === 'ab').length;
  T('R10', same && firstAb < 9 && Object.values(ED.eternalDeck('ash')).length === 8, 'eight public cards each, order shuffled'); }
// --- the turn
{ const G = G0(); const s = G.cur; ED.play(G, ED.legalMoves(G).find(m => m.t === 'river')); T('R11', G.cur === (s + 1) % 4); }
{ const G = G0(); const M = ED.legalMoves(G); T('R12', M.length > 0 && M.every(m => ['field', 'river', 'ab', 'gem', 'give'].includes(m.t)) && !M.some(m => m.t === 'pass')); }
{ const G = G0(); const S = G.seats[0]; ED.play(G, { t: 'river', card: S.hand[0].id }); const a = S.hand.length === 3 && S.deck.length === 1;
  S.hand = [N(2), N(3), N(4), N(5)]; S.deck = [N(6)]; G.cur = 0; ED.play(G, { t: 'river', card: S.hand[0].id }); const b = S.hand.length === 3 && S.deck.length === 1;
  S.hand = [N(2)]; S.deck = []; G.cur = 0; ED.play(G, { t: 'river', card: S.hand[0].id }); T('R13', a && b && S.hand.length === 0); }
{ const G = G0(); G.seats[1].hand = []; G.seats[1].deck = []; ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); T('R14', G.over === 'lose'); }
{ const G = G0(); G.stars = { g13: 1, lap4: 1, r159: 1 }; G.woke = [{ id: 'mirror', gem: 'x' }, { id: 'maze', gem: 'x' }, { id: 'coil', gem: 'x' }, { id: 'ash', gem: null }];
  G.river = [N(1), N(2), N(3)]; G.bonus = []; hand(G, [N(2, 'blue'), N(7, 'green'), N(8)]); G.seats[1].hand = [];
  ED.play(G, { t: 'gem', rec: 'any2', cards: [G.seats[0].hand[0].id, G.seats[0].hand[1].id], to: 3 }); T('R15', G.over === 'win', G.over + ' ' + G.why); }
// --- the Field
{ const G = G0(); hand(G, [N(3, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 }); T('R16', G.rows[2].cards.length === 1 && G.rows[2].cards[0].card.n === 3 && G.seats[0].hand.length >= 1); }
{ const G = G0(); row(G, 2, [N(4, 'blue')]); T('R17', !fld(G, N(6, 'blue'), 2) && !fld(G, N(4, 'red'), 2) && fld(G, N(6, 'red'), 2)); }
{ const G = G0(); row(G, 0, [N(4, 'blue')]); row(G, 1, [N(4, 'blue')]); T('R18', fld(G, N(6, 'red'), 0) && !fld(G, N(3, 'red'), 0) && fld(G, N(3, 'red'), 1) && !fld(G, N(6, 'red'), 1) && fld(G, N(1, 'red'), 2) && fld(G, N(9, 'red'), 2)); }
{ const G = G0(); row(G, 2, [N(4, 'red')]); const rg = N(6, 'red', 'green'); const a = !fld(G, rg, 2, false) && fld(G, rg, 2, true);
  hand(G, [rg]); ED.play(G, { t: 'field', card: rg.id, row: 2, flip: true }); const b = !fld(G, N(2, 'red'), 2) && fld(G, N(2, 'green'), 2);
  T('R19', a && b, 'two-colour edges'); }
{ const G = G0(); const w = (r, cs) => row(G, r, cs), ok = (n, r) => fld(G, N(n, 'red'), r);
  w(0, [N(7, 'blue')]); const a = fld(G, P(), 0); w(0, [N(7, 'blue'), P()]); const b = fld(G, P(), 0) && ok(9, 0) && !ok(8, 0) && !ok(7, 0) && !ok(3, 0);
  w(0, [P()]); w(1, [P()]); const c = !ok(1, 0) && ok(2, 0) && ok(9, 0) && !ok(9, 1) && ok(8, 1) && ok(1, 1);
  w(0, [N(9, 'blue'), P()]); w(1, [N(1, 'blue'), P()]); const d = fld(G, P(), 0) && fld(G, P(), 1);
  w(2, [N(4, 'red'), P()]); const e = ok(4, 2) && ok(1, 2);
  T('R20', a && b, 'prism on the Up row'); T('R20b', c, 'prism first'); T('R20c', d, 'prisms after the end number'); T('R20d', e, 'prism on the Any row'); }
{ const G = G0(); G.woke = [{ id: 'ash', gem: null }, { id: 'mirror', gem: null }, { id: 'brew', gem: null }];
  const a = !fld(G, N(1, 'blue'), 2) && !fld(G, N(3, 'red'), 2) && !fld(G, N(3, 'red', 'green'), 2) && !fld(G, P(), 2) && fld(G, N(3, 'blue'), 2);
  hand(G, [N(1, 'blue')]); const b = has(G, m => m.t === 'river'); G.woke[0].gem = 'any2'; T('R21', a && b && fld(G, N(1, 'blue'), 2)); }
// --- waking
{ const G = G0(); row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]);
  const opts = ED.legalMoves(G).filter(m => m.t === 'field' && m.row === 2).map(m => m.wake).sort().join();
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'maze' }); T('R22', opts === 'coil,maze,mirror' && G.woke[0].id === 'maze'); }
{ const G = G0(); row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); const S = hand(G, [N(3, 'green')]); const d0 = S.deck.length;
  ED.play(G, { t: 'field', card: S.hand[0].id, row: 2, wake: 'coil' }); T('R23', G.woke.length === 1 && S.deck.length + S.hand.length === d0 + 8 && G.decks.coil.length === 0 && G.seats[1].deck.length === 2); }
{ const G = G0(); row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]); const dc = G.discard.length;
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'maze' }); T('R24', G.rows[2].cards.length === 0 && G.discard.length === dc + 4 && G.rows[2].et.join() === 'mirror,coil' && ED.openSpaces(G.rows[2]) === 5 && G.rows[2].lap === 1); }
{ const G = G0(); row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'mirror' });
  T('R25', ED.cursed(G, N(5, 'red')) && !ED.cursed(G, N(5, 'blue'))); }
{ let ok = true; const six = () => [N(1, 'blue'), N(2, 'red'), N(3, 'blue'), N(4, 'red'), N(5, 'blue'), N(6, 'red')];
  for (const r of [0, 1, 2]) { const G = G0(); G.rows[r].et = []; G.rows[r].lap = 3; G.favors = 1; G.rows[r].rule = 'free';
    row(G, r, six()); hand(G, [N(9, 'green')]);
    ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: r, bonusRow: r === 0 ? 1 : undefined });
    ok = ok && G.rows[r].closed && G.rows[r].cards.length === 7 && !fld(G, N(7, 'yellow'), r) && ED.checkInvariants(G).length === 0;
    if (r === 2) ok = ok && !!G.stars.lap4; if (r === 1) ok = ok && G.favors === 3;
    if (r === 0) ok = ok && G.rows[1].cards.length === 1 && G.rows[1].cards[0].card.k === 'camp' && G.rows[1].anyLap && G.rows[1].rule === 'down' && fld(G, N(9, 'red'), 1); }
  T('R26', ok, 'closed rows keep their 7 cards'); }
{ const G = G0(); G.rows[0].et = []; G.rows[0].lap = 3; row(G, 0, [N(1, 'blue'), N(2, 'red'), N(3, 'blue'), N(4, 'red'), N(5, 'blue'), N(6, 'red')]); row(G, 1, [N(9, 'blue'), N(8, 'red'), N(7, 'blue')]);
  hand(G, [N(9, 'green')]); const id = G.seats[0].hand[0].id, w = ED.legalMoves(G).filter(m => m.t === 'field' && m.bonusRow === 1).map(m => m.wake).sort().join();
  const u = ED.legalMoves(G).filter(m => m.t === 'field' && m.bonusRow === 2); ED.play(G, { t: 'field', card: id, row: 0, bonusRow: 1, wake: 'bones' });
  T('R26b', w === 'bones,brew,lantern' && u.length === 1 && !u[0].wake && G.woke[0].id === 'bones' && G.rows[1].cards.length === 0 && !G.rows[1].anyLap && ED.ruleOf(G.rows[1]) === 'down' && G.gone.length === 1 && !G.discard.some(c => c.k === 'camp'), 'bonus card fills a row'); }
// --- River
{ const G = G0(); hand(G, [AB('lantern'), P(), N(9)]); T('R27', G.seats[0].hand.every(c => has(G, m => m.t === 'river' && m.card === c.id))); }
{ const G = G0(); G.river = [N(1), N(2), N(3), N(4)]; const S = hand(G, [N(5), N(6), N(7)]); ED.play(G, { t: 'river', card: S.hand[0].id });
  const a = G.river.length === 0 && G.bonus.length === 2 && S.hand.some(c => c.k === 'p');
  const H = G0(); H.river = [N(1), N(2), N(3), N(4)]; H.bonus = []; hand(H, [N(5)]); ED.play(H, { t: 'river', card: H.seats[0].hand[0].id });
  T('R28', a && H.over === 'lose' && !H.lastLight); }
// --- Gems
{ const G = G0(); hand(G, [N(1), N(2), N(3)]); const a = !has(G, m => m.t === 'gem'); G.woke = [{ id: 'coil', gem: null }, { id: 'maze', gem: 'pair' }];
  const ok = has(G, m => m.t === 'gem' && m.to === 0) && !has(G, m => m.t === 'gem' && m.to === 1);
  ED.play(G, { t: 'gem', rec: 'n19', cards: [G.seats[0].hand[0].id], to: 0 }); T('R29', a && ok && G.woke[0].gem === 'n19' && G.river.length === 1); }
{ const R = ED.recipeOk; T('R30', R('any2', [N(1), N(2)]) && R('any3', [N(1), N(2), N(4)]) && R('col3', [N(1), N(2), N(4)]) && !R('col3', [N(1), N(2, 'blue'), N(4)]) &&
  R('dif3', [N(1), N(2, 'blue'), N(4, 'green')]) && R('n19', [N(9, 'blue')]) && !R('n19', [N(8)]) && R('pair', [N(4), N(4, 'blue')]) && R('trip', [N(4), N(4, 'blue'), N(4, 'green')]) &&
  R('r159', [N(1), N(5, 'blue'), N(9)]) && !R('r159', [N(1), N(5), N(5)])); }
{ const R = ED.recipeOk; T('R31', R('dif3', [N(1, 'red', 'green'), N(2, 'red'), N(3, 'blue')]) && R('col3', [N(1, 'red', 'green'), N(2, 'green'), N(3, 'green')]) && R('r159', [P(), N(5), N(9)]) &&
  R('trip', [P(), P(), N(2)]) && R('any2', [AB('bones'), N(3)]) && !R('pair', [AB('bones'), N(3)])); }
{ const G = G0(); G.woke = [{ id: 'coil', gem: null }]; G.river = [N(1), N(2), N(3), N(4)]; const S = hand(G, [N(7), N(8, 'blue'), N(6)]);
  ED.play(G, { t: 'gem', rec: 'any2', cards: [S.hand[0].id, S.hand[1].id], to: 0 }); T('R32', G.river.length === 0 && G.bonus.length === 2); }
// --- giving
{ const G = G0(); const S = hand(G, [N(7), N(8)]); const c = S.hand[0].id; ED.play(G, { t: 'give', card: c, to: 2 }); const a = G.favors === 2 && G.seats[2].hand.some(x => x.id === c);
  const H = G0(); H.favors = 0; T('R33', a && !has(H, m => m.t === 'give')); }
// --- abilities
{ const G = G0(); const S = hand(G, [AB('bones'), N(2)]); G.favors = 1; ED.play(G, { t: 'ab', card: S.hand[0].id }); const a = G.discard.some(c => c.ab === 'bones');
  const H = G0(); hand(H, [AB('bones')]); H.favors = 1; ED.play(H, { t: 'river', card: H.seats[0].hand[0].id }); T('R34', a && G.favors === 2 && H.favors === 1 && H.river.length === 1); }
{ const G = G0(); G.crown = [AB('crown'), AB('crown')]; const S = hand(G, [AB('crown')]); ED.play(G, { t: 'ab', card: S.hand[0].id }); T('R35', G.crown.length === 3); }
{ const G = G0(); hand(G, [AB('lantern')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id }); T('R36', G.reveal === 0); }
{ const G = G0(); G.favors = 3; hand(G, [AB('bones')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id }); T('R37', G.favors === 3); }
{ const G = G0(); G.woke = [{ id: 'coil', gem: null }]; hand(G, [AB('brew')]); const a = !has(G, m => m.t === 'ab' && m.rec === 'r159');
  ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, rec: 'trip', to: 0 }); T('R38', a && G.woke[0].gem === 'trip' && G.used.trip && G.river.length === 0); }
{ const G = G0(); G.bonus = []; G.discard = [N(3), P()]; hand(G, [AB('mirror')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id }); T('R39', G.bonus.length === 1 && G.bonus[0].k === 'p'); }
{ const G = G0(); const x = N(5, 'blue'); row(G, 0, [N(2), x]); hand(G, [AB('maze')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, row: 0, idx: 1 });
  T('R40', G.rows[0].cards[1].card.ab === 'maze' && G.seats[0].hand.some(c => c.id === x.id) && fld(G, N(4, 'blue'), 0) && !fld(G, N(3, 'blue'), 0)); }
// 22 Dec: a published ruling says the swap is a power card played from the hand, so the no-Prism curse does not stop it (this test said the opposite before); closed rows count, the Hearth bonus card does not
{ const G = G0(); row(G, 0, [N(2), N(5, 'blue')]); G.woke = [{ id: 'brew', gem: null, by: 0 }]; hand(G, [AB('maze')]);
  T('R40b', !fld(G, P(), 0) && has(G, m => m.t === 'ab' && m.row === 0 && m.idx === 1), 'Mazehorn swap under the no-Prism curse');
  G.rows[1].closed = true; G.rows[1].et = []; row(G, 1, [N(9), { id: 'camp', k: 'camp' }]);
  T('R40c', has(G, m => m.t === 'ab' && m.row === 1 && m.idx === 0) && !has(G, m => m.t === 'ab' && m.row === 1 && m.idx === 1), 'closed row yes, bonus card no'); }
{ const G = G0(); G.river = [N(1), N(2), N(3)]; const ids = [G.river[0].id, G.river[2].id]; hand(G, [AB('coil')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, take: ids });
  T('R41', G.river.length === 1 && ids.every(id => G.seats[0].hand.some(c => c.id === id))); }
// --- stars
function gemTo(slot, rec) { const G = G0(); for (let i = 0; i <= slot; i++) G.woke.push({ id: ED.ROWS[i % 3][Math.floor(i / 3)], gem: i < slot ? 'x' : null }); const S = hand(G, [N(1), N(5, 'blue'), N(9)]);
  ED.play(G, rec === 'r159' ? { t: 'gem', rec, cards: S.hand.map(c => c.id), to: slot } : { t: 'gem', rec: 'n19', cards: [S.hand[0].id], to: slot }); return G; }
T('R42', !!gemTo(2).stars.g13 && !gemTo(2).stars.g46);
T('R43', !!gemTo(4).stars.g46 && !gemTo(6).stars.g46);
{ const G = G0(); G.woke = ['ash', 'salt', 'lantern', 'bones', 'brew', 'mirror', 'maze', 'coil'].map(id => ({ id, gem: 'x' })); G.rows[0].et = ['crown']; G.rows[0].lap = 2;
  row(G, 0, [N(1), N(2, 'blue'), N(3), N(4, 'blue'), N(5)]); hand(G, [N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'crown' }); T('R44', !!G.stars.e9); }
T('R45', !!gemTo(6, 'r159').stars.r159 && !gemTo(6).stars.r159);
{ const G = G0(); G.rows[2].et = []; G.rows[2].lap = 3; row(G, 2, [N(1, 'blue'), N(2), N(3, 'blue'), N(4), N(5, 'blue'), N(6, 'green')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 }); T('R46', !!G.stars.lap4); }
{ const G = G0(); G.crown = [AB('crown'), AB('crown')]; hand(G, [AB('crown')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id }); T('R47', !!G.stars.crown3); }
{ const G = G0(); ED.setDisc(G, 2, 0, 1); const turn = G.turn; B.signal(G, 1); T('R48', G.seats[2].discs[0] === 1 && G.turn === turn && G.seats[1].discs[0] !== undefined); }

// --- fourth family members, levels
{ const E = ED.ETERNALS; const G = G0(); G.woke = [{ id: 'fox', gem: null }]; T('F1', ED.FAMILIES[0][3] === 'fox' && E.fox.ab === 'crown' && !fld(G, N(9, 'blue'), 2) && fld(G, N(8, 'blue'), 2)); }
{ const G = G0(); G.rows[1].et = ['count']; G.rows[1].w = 5; row(G, 1, [N(9, 'red'), N(8, 'blue'), N(7, 'red')]); hand(G, [N(3, 'green')]); G.decks.count = ED.eternalDeck('count');
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 1, wake: 'count' });
  T('F2', ED.FAMILIES[1][3] === 'count' && G.woke.length === 1 && G.woke[0].id === 'count' && !G.keys && !ED.eternalDeck('count').some(c => c.k === 'ab') && !fld(G, N(3, 'purple'), 2) && fld(G, N(3, 'red'), 2)); }
{ const G = G0(); const S = hand(G, [AB('dust'), N(2), N(3)], []); G.woke = [{ id: 'dust', gem: null }]; const ms = ED.legalMoves(G).filter(m => m.t === 'ab');
  const want = [G.seats[1].deck[0].id, G.seats[1].deck[1].id, G.seats[3].deck[0].id]; ED.play(G, ms.find(m => m.draw.join() === '1,1,3'));
  T('F3', !fld(G, N(3, 'yellow'), 2) && !fld(G, N(3, 'blue', 'yellow'), 2) && ms.every(m => m.draw.length === 3) && want.every(id => S.hand.some(c => c.id === id)) && G.seats[1].deck.length === 0 && ED.checkInvariants(G).length === 0);
  const H = G0(); H.seats.forEach(s => { s.deck = []; }); hand(H, [AB('dust')]); H.seats[2].deck = [N(4)]; const m2 = ED.legalMoves(H).filter(m => m.t === 'ab'); H.seats[2].deck = [];
  T('F3b', m2.length === 1 && m2[0].draw.join() === '2' && !has(H, m => m.t === 'ab')); }
{ const seen = {}; let ok = true; for (let g = 1; g <= 60; g++) { const G = G0({ seed: g * 7919, level: 'standard' }); G.rows.forEach((r, i) => { ok = ok && r.et.length === 3 && new Set(r.et).size === 3 && r.et.every(id => ED.FAMILIES[i].includes(id)); ED.FAMILIES[i].forEach(id => { if (!r.et.includes(id)) seen[id] = 1; }); }); }
  T('F4', ok && Object.keys(seen).length === 12 && Object.keys(G0().decks).sort().join() === ED.ROWS.flat().sort().join(), 'any of the four can be left out'); }
{ const G = G0(); T('L1', G.level === 'beginner' && G.rows.map(r => r.rule).join() === 'up,down,free' && G.rows.every(r => !r.stack) && G.rows.map(r => r.et.join()).join() === ED.ROWS.map(r => r.join()).join()); }
{ const orders = new Set(); let ok = true; for (let g = 1; g <= 20; g++) { const G = G0({ seed: g * 7919, level: 'standard' }), st = G.rows[2].stack; orders.add(st.join()); ok = ok && st.slice().sort().join() === 'apart,edges,odd,ring' && G.rows[0].rule === 'up' && G.rows[1].rule === 'down' && !G.rows[1].stack && G.rows[2].rule === st[0]; }
  const G = G0({ level: 'standard' }), st = G.rows[2].stack; G.rows[2].rule = 'free'; row(G, 2, [N(1, 'blue'), N(3, 'red'), N(9, 'blue')]); hand(G, [N(3, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: G.rows[2].et[0] });
  T('L2', ok && orders.size > 5 && G.rows[2].rule === st[1], 'bottom stack, next card on each waking'); }
{ let ok = true; for (let g = 1; g <= 20; g++) { const G = G0({ seed: g * 7919, level: 'expert' }); ok = ok && G.rows[0].rule === 'up' && !G.rows[0].stack && G.rows[1].stack.concat(G.rows[2].stack).sort().join() === 'apart,down,edges,even,lowring,odd,ring,stairs'; } T('L3', ok, 'two stacks from the eight'); }
{ const G = G0(), on = (rule, cs, c, flip) => { G.rows[2].rule = rule; row(G, 2, cs); return fld(G, c, 2, flip); }, Y = 'yellow', R = 'red', L = 'blue', E = 'green', U = 'purple';
  T('L4-apart', !on('apart', [N(4, L)], N(5, R)) && !on('apart', [N(4, L)], N(3, R)) && on('apart', [N(4, L)], N(6, R)) && !on('apart', [N(4, L)], N(6, L)) && on('apart', [N(4, L), P()], N(5, R)));
  T('L4-ring', on('ring', [N(4, R)], N(5, L)) && !on('ring', [N(4, R)], N(5, E)) && on('ring', [N(4, R), N(5, U)], N(7, E)) && !on('ring', [N(4, R), N(5, U)], N(7, Y)) && on('ring', [N(4, R), P()], N(7, E)) && on('ring', [N(4, U)], N(7, Y)) && !on('ring', [N(4, U)], N(7, U)) && on('ring', [N(4, Y)], N(5, R)) && on('ring', [N(4, R)], N(5, L, Y)));
  T('L4-edges', [1, 2, 3, 4, 8, 9].every(n => on('edges', [], N(n))) && [5, 6, 7].every(n => !on('edges', [], N(n)))); T('L4-odd', on('odd', [], N(7)) && !on('odd', [], N(8))); T('L4-even', on('even', [], N(8)) && !on('even', [], N(7)));
  T('L4-stairs', on('stairs', [N(4, L)], N(5, R)) && on('stairs', [N(4, L)], N(3, R)) && !on('stairs', [N(4, L)], N(6, R)) && !on('stairs', [N(9, L)], N(1, R)) && on('stairs', [N(4, L), P()], N(6, R)) && on('stairs', [N(4, L), P()], N(4, R)) && !on('stairs', [N(4, L), P()], N(5, R)));
  T('L4-low', on('lowring', [N(4, R)], N(5, L)) && !on('lowring', [N(4, R)], N(6, L)) && !on('lowring', [N(4, R)], N(5, E)));
  T('L4-why', ['apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring'].every(r => { G.rows[2].rule = r; row(G, 2, [N(4, R)]); return Object.values(ED.RULES[r]).length === 2; }) && (G.rows[2].rule = 'apart', ED.fieldWhy(G, N(5, L), 2).code === 'apart')); }
{ const G = G0({ gentle: true }); T('L5', G.gentle && !G0().gentle && G.rows.every(r => ED.openSpaces(r) === 3)); }

// --- Stage B (STAGES.md B1-B8; engine option stage: 'B')
const GB = o => ED.newGame(Object.assign({ seed: 5, stage: 'B' }, o));
{ const G = GB(); T('B8-start', G.keys === 0 && G.bStage === null && !G0().stage); }
{ const G = GB(); T('B1', G.rows.map(r => r.rule).join() === 'ghost,down,free' && G.rows[0].et.join() === 'lantern,bones,brew,count' && G.rows[1].et.every(id => ED.FAMILIES[2].includes(id)) && G.rows[2].et.every(id => ED.FAMILIES[0].includes(id)) && G.rows.every(r => ED.openSpaces(r) === 4)); }
{ const G = GB(), laps = [4, 3, 2, 1].map(n => { G.rows[0].et = G.rows[0].et.slice(0, n); return ED.openSpaces(G.rows[0]); }); T('B1-laps', laps.join() === '4,5,6,7', laps.join()); }
{ const G = GB(); T('B2', G.ghost.slice().sort().join() === 'fair,keep,mist,thorn' && G.rows[0].ghost === G.ghost[0]); }
{ const G = GB(); G.rows[0].et = ['count']; const g = k => { G.rows[0].ghost = k; };
  g('keep'); row(G, 0, [N(3, 'red')]); const k = fld(G, N(5, 'red'), 0) && fld(G, N(5, 'purple'), 0) && !fld(G, N(5, 'blue'), 0) && !fld(G, N(2, 'red'), 0);
  row(G, 0, [N(3, 'red'), N(4, 'purple')]); const k2 = fld(G, N(6, 'red'), 0) && !fld(G, N(6, 'blue'), 0);   // purple never resets the colour (FAQ)
  g('mist'); row(G, 0, [N(4, 'red')]); const m = fld(G, N(4, 'blue'), 0) && !fld(G, N(4, 'red'), 0) && !fld(G, N(5, 'blue'), 0);
  g('thorn'); row(G, 0, [N(4, 'green')]); const t = fld(G, N(7, 'green'), 0) && fld(G, N(1, 'green'), 0) && !fld(G, N(6, 'green'), 0) && !fld(G, N(8, 'blue'), 0);
  g('fair'); row(G, 0, [N(4, 'green')]); const f = fld(G, N(2, 'red'), 0) && !fld(G, N(2, 'green'), 0) && !fld(G, N(4, 'red'), 0);
  T('B3', k && k2 && m && t && f && ED.ghostWhy(G.rows[0], N(4, 'red'), false).code === 'same'); }
{ const G = GB(); G.rows[0].ghost = 'fair'; row(G, 0, [N(2, 'blue'), N(1, 'red'), N(4, 'red')]); hand(G, [N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'brew' });
  T('B5', G.keys === 1 && G.bStage === 'brew' && G.woke.length === 0 && G.rows[0].et.length === 3 && G.seats[0].deck.slice(-8).every(c => c.id.startsWith('brew')) && G.rows[0].ghost === G.ghost[1]); }
{ const G = GB(); G.bStage = 'count'; T('B6-curse', !fld(G, N(3, 'purple'), 2) && fld(G, N(3, 'red'), 2) && ED.fieldWhy(G, N(3, 'purple'), 2).w === 'B'); G.bGem = 'b2'; T('B6-gem', fld(G, N(3, 'purple'), 2)); }
{ const G = GB(); G.bStage = 'lantern'; const S = hand(G, [N(4, 'red'), N(2), N(8, 'blue')]); const ms = ED.legalMoves(G).filter(m => m.to === 'B');
  T('B6', ms.some(m => m.rec === 'b4' && m.cards.length === 1) && ms.some(m => m.rec === 'b2') && !ms.some(m => m.rec === 'b4' && m.cards[0] !== S.hand[0].id));
  ED.play(G, ms.find(m => m.rec === 'b4')); T('B6-reuse', G.bGem === 'b4' && G.river.length === 1 && !G.used.b4 && !ED.legalMoves(G).some(m => m.to === 'B')); }
{ const G = GB(); G.bStage = 'lantern'; G.bGem = 'b2'; G.bBy = 1; G.keys = 1; G.rows[0].et = ['bones', 'brew', 'count']; G.rows[0].lap = 1; row(G, 0, [N(3, 'green'), N(1, 'red'), N(2, 'blue'), N(4, 'red')]); G.rows[0].ghost = 'fair';
  hand(G, [N(7, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'count' });
  T('B5-next', G.bStage === 'count' && G.bGem === null && G.woke.length === 1 && G.woke[0].id === 'lantern' && G.woke[0].gem === null && G.keys === 2 && !fld(G, N(5, 'red'), 2)); }
{ const G = GB(); hand(G, [AB('crown')]); G.seats[0].hand[0].of = 'ash'; ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id });
  const M = ED.legalMoves(G); ED.play(G, { t: 'pick', k: 'star', v: 3 });
  T('B7-crown', M.length === 9 && M.every(m => m.t === 'pick') && G.crown.length === 0 && G.discard.length === 1 && G.seats[0].hand.some(c => c.id === 'ps3') && G.purple.length === 8 && !G.asks.length); }
{ const G = GB(); for (let i = 0; i < 7; i++) G.woke.push({ id: 'ash', gem: i < 6 ? 'x' : null }); hand(G, [N(1), N(5, 'blue'), N(9)]);
  ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'r159' && m.to === 6));
  T('K2', !!G.stars.r159 && Object.keys(ED.STARS_B).join() === 'g13,g46,e9,r159,lap4' && !!ED.STARS_B.e9 && !!ED.STARS_B.lap4); }
{ const G = GB(); G.woke.push({ id: 'ash', gem: null }); hand(G, [N(2), N(3, 'blue')]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'any2'));
  const M = ED.legalMoves(G); ED.play(G, { t: 'pick', k: 'star', v: 9 });
  T('B7', M.length === 9 && M.every(m => m.t === 'pick') && G.purple.length === 8 && !G.purple.some(c => c.n === 9) && G.seats[0].hand.some(c => c.id === 'ps9') && ED.checkInvariants(G).length === 0); }
{ const G = GB(); G.woke.push({ id: 'ash', gem: null }); hand(G, [N(2), N(3, 'blue')]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'any2'));
  T('K3', G.asks.length === 1 && G.cur === 0 && G.turn === 0 && ED.legalMoves(G).every(m => m.t === 'pick'));
  ED.play(G, ED.legalMoves(G)[0]); T('K3b', G.cur === 1 && G.asks.length === 0 && G.seats[0].hand.length === 3); }
// B4-two: with fair face up, one turn may hold two cards (rows and/or River); the second ends the half turn
{ const G = GB(); G.rows[0].ghost = 'fair'; hand(G, [N(3, 'green'), N(9, 'blue')]);
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 }); const mid = ED.legalMoves(G).map(m => m.t).sort().join();
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 1 });
  T('B4-two', mid.includes('stop') && G.rows[2].cards.length === 1 && G.rows[1].cards.length === 1 && G.cur === 1 && !G.half, mid); }
{ const G = GB(); G.rows[0].ghost = 'fair'; hand(G, [N(3, 'green'), N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 });
  ED.play(G, { t: 'river', card: G.seats[0].hand[0].id });
  T('B4-two-river', G.river.length === 1 && G.rows[2].cards.length === 1 && G.cur === 1 && !G.half, 'one row and the River'); }
{ const G = GB(); G.rows[0].ghost = 'fair'; hand(G, [N(3, 'green'), N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 });
  ED.play(G, { t: 'stop' }); T('B4-two-stop', G.cur === 1 && G.rows[2].cards.length === 1 && G.seats[0].hand.length === 3 && !G.half, 'stop after one'); }
{ const G = GB(); G.rows[0].ghost = 'fair'; G.river = [N(1), N(2), N(3), N(4)]; const b0 = G.bonus.length; hand(G, [N(5), N(6, 'blue'), N(7, 'green')]);
  ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); const during = ED.legalMoves(G);
  T('B4-two-five', G.river.length === 5 && !during.some(m => m.t === 'river') && during.every(m => ['field', 'stop'].includes(m.t)) && G.bonus.length === b0, 'no 6th River card');
  ED.play(G, { t: 'stop' }); T('B4-two-pay', G.river.length === 0 && G.bonus.length === b0 - 1 && G.cur === 1 && ED.checkInvariants(G).length === 0); }
{ const G = GB(); G.rows[0].ghost = 'fair'; G.rows[2].et = ['ash', 'salt', 'crown']; G.rows[2].rule = 'free'; row(G, 2, [N(1, 'red'), N(2, 'blue'), N(3, 'green')]); hand(G, [N(5, 'red'), N(9, 'blue')]);
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'crown' }); const early = G.woke.length;
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 1 });
  T('B4-two-wake', early === 0 && G.woke.length === 1 && G.woke[0].id === 'crown' && G.cur === 1, 'waking waits for the second card'); }
{ const G = GB(); G.rows[0].ghost = 'keep'; G.rows[2].et = ['ash', 'salt', 'crown']; G.rows[2].rule = 'free'; row(G, 2, [N(1, 'red'), N(2, 'blue'), N(3, 'green')]); hand(G, [N(5, 'red'), N(9, 'blue')]);
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'crown' });
  T('B4-two-off', G.woke.length === 1 && !G.half && G.cur === 1 && !ED.legalMoves(G).some(m => m.t === 'stop'), 'without fair no half turn'); }
{ const G = GB(); G.rows[2].et = []; G.rows[2].lap = 3; row(G, 2, [N(1, 'blue'), N(2), N(3, 'blue'), N(4), N(5, 'blue'), N(6, 'green')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 });
  T('K2-lap4', G.rows[2].closed && !!G.stars.lap4); }
{ const G = GB(); G.keys = 3; G.bStage = 'lantern'; G.rows[0].et = ['count']; G.rows[0].lap = 3; G.rows[0].ghost = 'fair'; row(G, 0, [N(5, 'blue'), N(1, 'red'), N(2, 'blue'), N(3, 'red'), N(4, 'blue'), N(6, 'red')]);
  hand(G, [N(9, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0 }); T('B8', G.over === 'win' && G.keys === 4); }
{ const G = GB(); G.rows[0].ghost = 'fair'; row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); hand(G, [N(9, 'blue'), N(3, 'green'), N(5)]);   // B4: the second card may fill a row, the waking comes after it
  const [a, b] = G.seats[0].hand.map(c => c.id); ED.play(G, { t: 'river', card: a }); const w = G.rows[2].et[1], m = ED.legalMoves(G).find(x => x.t === 'field' && x.card === b && x.row === 2 && x.wake === w);
  if (m) ED.play(G, m); T('B4-two-fill', !!m && G.woke.length === 1 && G.woke[0].id === w && G.cur === 1 && G.half === null); }
{ const d = ED.eternalDeck('count'); T('B1-count', d.length === 8 && d.filter(c => c.k === 'n').length === 6 && d.filter(c => c.k === 'p').length === 2); }
{ const G = GB(), H = G0(); T('N5', G.purple.map(c => c.n).join('') === '123456789' && G.purple.every(c => c.c[0] === 'purple') && !H.purple);
  G.keys = 3; G.bStage = 'lantern'; G.lost = 'x'; const q = GB(); q.stars = { g13: 1, g46: 1, e9: 1, lap4: 1 }; ED.play(q, { t: 'river', card: q.seats[0].hand[0].id }); T('K1', !q.over, 'four Stars do not win from stage B on'); }
{ // card count: the 12 published Stage A decks
  const ids = ED.FAMILIES.slice(0, 3).flat(), all = ids.flatMap(id => ED.eternalDeck(id)), c = k => all.filter(x => x.k === k).length;
  const face = id => ED.eternalDeck(id).filter(x => x.k !== 'ab').map(x => x.k === 'p' ? 'P' : x.n + x.c.map(v => v[0]).join('')).join(' ');
  T('count', ids.every(id => ED.eternalDeck(id).length === 8) && all.length === 96 && c('n') === 81 && c('p') === 4 && c('ab') === 11, [all.length, c('n'), c('p'), c('ab')].join('/'));
  T('count-faces', face('ash') === '3g 6r 6y 7r 8r 8r 9r' && face('count') === '1r 3b 3g 3y 5r 8r P P' && face('maze') === '1r 2rg 4r 4rg 5rg 9r 9rg' && face('lantern') === '2g 2p 3p 6g 8g 9p P'); }
{ let badB = 0; for (let g = 0; g < 30; g++) { const G = GB({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); badB += ED.checkInvariants(G).length; } }
  T('B-invariants', badB === 0, badB + ' broken'); }

// --- STAGES.md: set-up, new cards, all stages from B on (ids N, T, K)
const R4 = ['red', 'blue', 'green', 'yellow'], St = (stage, o) => ED.newGame(Object.assign({ seed: 5, stage }, o)), SK = c => ({ id: 't' + (uid++), k: 's', c: [c] }), W = () => ({ id: 't' + (uid++), k: 'w' });
const cell = (c, under) => ({ card: c, flip: false, by: 0, under }), cells = (G, r, a) => { G.rows[r].cards = a.map(c => c.card ? c : cell(c)); };
const mv = (G, f) => ED.legalMoves(G).find(f), go = (G, f) => { const m = mv(G, f); if (!m) return null; ED.play(G, m); return m; }, me = G => G.seats[G.cur], ev = (G, k) => G.log.find(e => e.ev === k);
const cov = (G, c, r, i, flip) => ED.coverOk(G, c, r, i, !!flip), sorted = a => a.slice().sort().join();
const faceOf = id => ED.eternalDeck(id).map(x => x.k === 's' ? 'S' + x.c[0][0] : x.n + x.c.map(v => v[0]).join('')).join(' ');
T('N2', faceOf('wind') === 'Sr Sr Sr 1r 3b 6b 6g 9g' && faceOf('ruff') === 'Sb Sb Sb 2b 2g 3g 8y 9y' && faceOf('lamp') === 'Sg Sg Sg 4g 4r 5r 6y 7y' && faceOf('ember') === 'Sy Sy Sy 3y 3b 5b 6r 9r');
{ const G = St('E'), D = G.rows[0].et.flatMap(id => G.decks[id]); T('N3', D.length === 24 && G.rows[0].et.every(id => G.decks[id].length === 8) && D.every(c => c.k === 'p' || (c.c.length === 1 && c.c[0] !== 'purple')) && new Set(D.map(c => c.id)).size === 24 && ED.eternalDeck('snow').length === 0);
  let P = 0; for (let s = 1; s < 30; s++) { const H = St('E', { seed: s, level: 'pro' }); P += H.rows[0].et.flatMap(id => H.decks[id]).filter(c => c.k === 'p').length; } T('N3-pro', P === 0, 'no Prisms in the Drift deck at Pro'); }
{ const kind = c => c.k === 's' ? c.c[0] : c.dk, want = np => [sorted([...R4, 'pair', 'shuffle', ...(np === 3 ? ['idle', 'idle'] : [])]), sorted([...R4, 'purple', 'purple', 'trip', 'shuffle'])];
  T('N4', [2, 3, 4].every(np => { const d = St('D', { players: np }).gk.deck.map(kind), h = np === 3 ? 8 : 6; return d.length === h + 8 && sorted(d.slice(0, h)) === want(np)[0] && sorted(d.slice(h)) === want(np)[1]; })); }
{ const G = St('F'), H = St('D'); T('N1', G.dk.length === 8 && G.dk.filter(c => c.k === 's').length === 6 && H.white.length === 4 && H.white.every(c => c.k === 'w') && G.dk.filter(c => c.k === 'dk').map(c => c.dk).join() === 'trip,shuffle'); }
{ const fam = id => 'ABCDE'[ED.FAMILIES.findIndex(f => f.includes(id))], S4 = sorted(['apart', 'ring', 'edges', 'odd']), S8 = sorted(['down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring']);
  const table = { A: 'ABC ABC ABC ACE', B: 'BCA BCA BCA BAE', C: 'CAB CAB CAE CDE', D: 'DBC DBC DBC DCE', E: 'EBC EBC EBC EBD' }, top = { A: 'up', B: 'ghost', C: 'mirror', D: 'up', E: 'up' }; let ok = true, bad = '';
  for (const st in table) table[st].split(' ').forEach((want, i) => { const level = ['beginner', 'standard', 'expert', 'pro'][i]; for (let s = 1; s < 12; s++) { const G = St(st, { level, seed: s * 77 }), t = G.rows.map(r => r.et.map(fam)), stk = j => G.rows[j].stack || [];
    let o = t.every((x, r) => x.every(f => f === want[r])) && G.rows[0].rule === top[st] && !G.rows[0].stack && G.rows.every(r => ED.openSpaces(r) === 4);
    if (st === 'C') { const nine = i === 1 ? sorted(['up', 'down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'free']) : sorted(['up', 'down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring']); o = o && (i === 0 ? G.rows[1].rule === 'free' && sorted(stk(2)) === sorted(['up', 'down', 'apart', 'ring']) : sorted([...stk(1), ...stk(2), G.rowOut]) === nine && stk(1).length === 4); }
    else o = o && (i === 0 ? G.rows[1].rule === 'down' && G.rows[2].rule === 'free' : i === 1 ? G.rows[1].rule === 'down' && sorted(stk(2)) === S4 : sorted([...stk(1), ...stk(2)]) === S8 && stk(1).length === 4);
    if (!o) { ok = false; bad = st + level; } } });
  T('T1', ok, bad); }
{ const out = {}; for (let s = 1; s < 60; s++) { const G = St('C', { seed: s * 77 }); ED.FAMILIES.slice(0, 3).flat().forEach(id => { if (!G.rows.some(r => r.et.includes(id))) out[id] = 1; }); } T('T2', Object.keys(out).length === 12 && St('B').rows[0].et.length === 4 && G0().rows.map(r => r.et.join()).join() === ED.ROWS.map(r => r.join()).join()); }
{ const G = St('B', { level: 'pro' }); T('T3', sorted(G.bonus.map(c => c.n)) === '1,5,9' && G.bonus.every(c => c.c[0] === 'purple') && G.purple.map(c => c.n).join('') === '234678');
  G.river = [N(1), N(2), N(3), N(4)]; hand(G, [N(5), AB('mirror')], []); const top3 = G.bonus[2].id; ED.play(G, { t: 'river', card: me(G).hand[0].id }); const a = G.seats[0].hand.some(c => c.id === top3);
  const H = St('B', { level: 'pro' }), p = N(4, 'purple'); H.discard = [N(3), p]; hand(H, [AB('mirror')]); const ms = ED.legalMoves(H).filter(m => m.t === 'ab'); ED.play(H, ms[0]); T('T3-mirror', a && ms.length === 1 && H.bonus.some(c => c.id === p.id)); }
{ const G = St('E'); G.woke = [{ id: 'snow', gem: null }]; hand(G, [N(9), N(9, 'blue'), N(9, 'green')]); T('T4', !ED.cursed(G, N(1)) && !ED.cursed(G, P()) && has(G, m => m.t === 'gem' && m.to === 0)); }
{ const G = St('C', { level: 'pro' }); G.woke = [{ id: 'ember', gem: null }]; G.rows[1].rule = 'free'; cells(G, 1, [N(3, 'red')]); T('T5', fld(G, N(3, 'blue'), 1) && !G.gk); }
{ const G = St('C'); T('K2-list', sorted(Object.keys(ED.starSet(G))) === 'e9,g13,g46,lap4,r159'); }

// --- Stage C (C1-C8)
{ const G = St('C'), on = (cs, c, f) => { cells(G, 0, cs); return fld(G, c, 0, f); }; G.rows[0].et = G.rows[0].et.slice(0, 3);   // 4 spaces: 1 2 2 1
  const a = on([N(1, 'red'), N(4, 'blue')], N(4, 'yellow')) && !on([N(1, 'red'), N(4, 'blue')], N(5, 'yellow')) && !on([N(1, 'red'), N(4, 'blue')], N(4, 'blue')) && on([N(1, 'red'), N(4, 'blue'), N(4, 'red')], N(1, 'blue')) && !on([N(1, 'red'), N(4, 'blue'), N(4, 'red')], N(2, 'blue')) && !on([N(1, 'red')], N(1, 'blue'));
  G.rows[0].et = G.rows[0].et.slice(0, 1); const six = [N(1, 'red'), N(4, 'blue'), N(8, 'yellow'), N(8, 'green'), P()];   // 6 spaces: 1 4 8 8 P 1
  T('C1', a && on(six, N(1, 'blue')) && !on(six, N(4, 'blue')) && on([P(), N(4, 'blue'), N(8), N(8, 'blue'), N(4)], N(7, 'blue')) && G.rows[0].rule === 'mirror', 'mirror'); }
T('C2', ED.PUZZLES.map(l => l.join(' ')).join(' | ') === 'r/r/r b/b/b g/g/g y/y/y | g./pr y./pb r./pg b./py | rg/gr br/rb yb/by gy/yg | b.p/.g./p.y prp/..r/..p .yg/b.b/ry. y.b/gpg/.r.');
{ let ok = true; for (let s = 1; s < 40; s++) { const p = St('C', { seed: s }).puz; ok = ok && p.level === 0 && p.stacks.every(a => a.length === 4) && p.stacks[0].every((x, i) => x !== p.stacks[1][i]); } T('C3', ok && ED.faceUp(St('C')).length === 2); }
{ const G = St('C'), at = (s, r, c) => ED.puzzleAt(G, s, r, c); cells(G, 0, [N(1, 'green'), N(2, 'blue')]); cells(G, 1, [N(3, 'purple'), N(4, 'red')]); cells(G, 2, []); const up = !!at('g./pr', 1, 1);
  cells(G, 0, []); cells(G, 1, [N(1, 'green'), N(2, 'blue')]); cells(G, 2, [N(3, 'purple'), N(4, 'red')]); const low = !!at('g./pr', 2, 1);
  cells(G, 1, [N(3, 'red'), N(4, 'purple')]); cells(G, 2, [N(5, 'blue'), N(1, 'green')]); T('C4', up && low && !at('g./pr', 2, 1), 'two heights, never turned'); }
{ const mk = () => { const G = St('C'); G.puz = { level: 0, stacks: [[0, 0, 0, 0], [1, 1, 1, 1]] }; G.rows[0].rule = 'free'; return G; };
  const G = mk(); cells(G, 0, [N(1)]); cells(G, 1, [N(2)]); hand(G, [N(3)]); ED.play(G, { t: 'field', card: me(G).hand[0].id, row: 2 }); const a = G.keys === 1 && G.puz.level === 1 && ev(G, 'puzzle').level === 1;
  const H = mk(); cells(H, 0, [N(1)]); cells(H, 1, [N(2)]); cells(H, 2, [N(3)]); hand(H, [N(5, 'blue')]); ED.play(H, { t: 'field', card: me(H).hand[0].id, row: 2 }); const b = H.keys === 0;   // lay there before: does not count
  const I = mk(); [0, 1].forEach(r => cells(I, r, [N(1, 'blue'), N(2, 'yellow'), N(3, 'blue'), N(5 + r, 'red')])); I.rows[1].et = I.rows[1].et.slice(0, 2); I.rows[0].et = I.rows[0].et.slice(0, 2); cells(I, 2, [N(1, 'blue'), N(2, 'green'), N(3, 'blue')]);
  hand(I, [N(9, 'red')]); ED.play(I, { t: 'field', card: me(I).hand[0].id, row: 2, wake: I.rows[2].et[0] }); T('C5', a && b && I.keys === 1 && I.woke.length === 1 && I.rows[2].cards.length === 0, 'only the finishing card, before the waking'); T('C7', a && I.puz.level === 1); }
{ const G = St('C'), at = () => !!ED.puzzleAt(G, 'r/r/r', 1, 0); const t = [N(2, 'red', 'green'), P(), AB('maze'), { id: 'camp', k: 'camp' }].map(c => { cells(G, 0, [N(1)]); cells(G, 1, [c]); cells(G, 2, [N(5)]); return at(); }); cells(G, 1, [SK('red')]); T('C6', t.every(Boolean) && !at() && !ED.puzzleAt(G, 'r/r/r', 0, 0)); }
{ const G = St('C'); G.woke = [{ id: 'maze', gem: null }]; hand(G, [N(9, 'red')]); G.seats[0].hand.push(N(3)); go(G, m => m.t === 'gem' && m.rec === 'n19'); const n = G.seats[0].hand.length; go(G, m => m.k === 'star' && m.v === 7); T('C8', G.seats[0].hand.length >= n && G.seats[0].hand.some(c => c.id === 'ps7') && G.purple.length === 8, 'a Star brings a purple card'); }

// --- Stage D (D1-D14)
{ const G = St('D'); T('D1', G.rows[0].rule === 'up' && !G.rows[0].stack && G.rows[0].et.every(id => ED.FAMILIES[3].includes(id)) && G.cur === 0 && G.seats[0].color === 'red'); }
{ const G = St('D'), hitWith = n => { G.over = null; G.cur = 0; G.gk.n = 0; cells(G, 2, [SK('red')]); hand(G, [N(n), N(2)], []); ED.play(G, { t: 'cover', card: me(G).hand[0].id, row: 2, idx: 0 }); return [G.keys, G.gk.hp].join(':'); };
  const got = [9, 9, 1, 8, 7, 9, 9, 9].map(hitWith).join(' '); T('D2', got === '1:20 1:11 2:20 2:12 3:20 3:11 3:2 4:20', got); T('D2-win', G.over === 'win'); }
{ const G = St('D'); cells(G, 2, [SK('red'), SK('blue')]); hand(G, [P(), N(9)], []); ED.play(G, { t: 'cover', card: me(G).hand[0].id, row: 2, idx: 0 }); const a = G.gk.hp === 20; G.cur = 0; hand(G, [N(3, 'blue', 'yellow')], [N(1)]); ED.play(G, { t: 'cover', card: me(G).hand[0].id, row: 2, idx: 1 }); T('D3', a && G.gk.hp === 17); }
{ const gk = (np, card, f) => { const G = St('D', { players: np }); G.seats.forEach(S => { S.hand = [N(2, 'purple'), N(4, 'purple')]; S.deck = []; }); G.gk.deck.unshift(card); if (f) f(G); const R = np === 2 ? 4 : np; for (let i = 0; i < R - 1; i++) ED.play(G, { t: 'give', card: me(G).hand[0].id, to: (G.cur + 1) % np }) || (G.favors = 3, ED.play(G, { t: 'give', card: me(G).hand[0].id, to: (G.cur + 1) % np })); const before = !ev(G, 'gk') && G.gk.deck[0] === card; G.favors = 3; ED.play(G, { t: 'give', card: me(G).hand[0].id, to: (G.cur + 1) % np }); return { G, before, e: ev(G, 'gk') }; };
  const a = gk(3, SK('green')), b = gk(2, SK('green'), G => { cells(G, 0, [N(2, 'green')]); }), c = gk(3, SK('red'), G => { [0, 1, 2].forEach(r => cells(G, r, [N(5, 'red')])); });
  T('D4-skull', a.before && a.e.row === 0 && a.G.rows[0].cards[0].by === -1 && b.before && b.e.row === 1 && c.e.row === null && c.G.discard.length === 1);
  const d = gk(3, { id: 'x', k: 'dk', dk: 'pair' }, G => { G.woke = [{ id: 'mirror', gem: 'x' }, { id: 'maze', gem: null }, { id: 'coil', gem: null }]; }), e = gk(3, { id: 'x', k: 'dk', dk: 'pair' }), f = gk(3, { id: 'x', k: 'dk', dk: 'pair' }, G => { G.used.pair = 1; G.woke = [{ id: 'maze', gem: null }]; });
  T('D4-gem', d.e.to === 1 && d.G.woke[1].gem === 'pair' && !!d.G.stars.g13 && d.G.seats[0].hand.some(x => x.k === 'w') && d.G.white.length === 3 && e.e.to === null && !e.G.used.pair && f.e.to === null && !f.G.woke[0].gem);
  const s = gk(4, { id: 'x', k: 'dk', dk: 'shuffle' }), i = gk(3, { id: 'x', k: 'dk', dk: 'idle' }); T('D4-other', s.G.seats.reduce((n, S) => n + S.hand.length, 0) === 8 && s.G.seats.every(S => S.hand.length === 2) && !i.G.over && i.G.discard.some(x => x.id === 'x'));
  const z = St('D', { players: 3 }); z.gk.deck = []; z.favors = 3; for (let q = 0; q < 3; q++) ED.play(z, mv(z, m => m.t === 'river')); T('D4-end', z.over === 'lose' && /Doorkeeper/.test(z.why)); }
{ const G = St('D'), on = (r, rule, cs, c) => { G.rows[r].rule = rule; cells(G, r, cs); return fld(G, c, r); }; const s = SK('green');
  const a = !on(2, 'free', [N(1, 'green')], s) && !on(2, 'free', [SK('green')], s) && on(2, 'free', [SK('red')], s) && on(0, 'up', [N(3), N(9, 'yellow')], s) && on(1, 'down', [N(1, 'red')], s) && on(2, 'ring', [N(1), SK('blue')], s) && !on(2, 'ring', [N(1)], s) && ['odd', 'even', 'edges', 'stairs', 'apart', 'mirror'].every(q => on(2, q, [N(3)], s));
  G.woke = [{ id: 'coil', gem: null }]; T('D5', a && !on(2, 'free', [], s)); }
{ const G = St('D'); G.rows[2].rule = 'free'; cells(G, 2, [N(1, 'yellow'), SK('blue'), SK('green')]);
  T('D6', cov(G, N(3, 'blue'), 2, 1) && !cov(G, N(3, 'red'), 2, 1) && cov(G, N(3, 'blue', 'yellow'), 2, 1) && cov(G, P(), 2, 1) && !cov(G, N(5, 'green'), 2, 2) && !cov(G, SK('red'), 2, 1)); T('D7', !fld(G, N(5, 'red'), 2) && !fld(G, P(), 2) && fld(G, SK('red'), 2) && ED.fieldWhy(G, P(), 2).code === 'skull');
  cells(G, 0, [N(4, 'red'), SK('blue')]); const up = cov(G, N(6, 'blue'), 0, 1) && !cov(G, N(3, 'blue'), 0, 1) && !cov(G, N(4, 'blue'), 0, 1); cells(G, 2, [N(6, 'red'), SK('blue')]); const same = !cov(G, N(6, 'blue'), 2, 1);
  G.rows[2].rule = 'ring'; cells(G, 2, [N(1), N(3, 'blue'), SK('green'), SK('yellow'), SK('red')]); const ring = cov(G, N(5, 'red', 'green'), 2, 2, false) || cov(G, N(5, 'red', 'green'), 2, 2, true); G.woke = [{ id: 'coil', gem: null }]; T('D8', up && same && ring && !cov(G, N(5, 'green'), 2, 2)); }
{ const G = St('D'); G.rows[2].rule = 'free'; cells(G, 2, [N(1), N(2, 'blue'), N(3)]); const s = SK('green'); hand(G, [s, N(8, 'green'), P()], [N(1), N(2)]); const m0 = mv(G, m => m.t === 'field' && m.row === 2); ED.play(G, m0); const a = !m0.wake && G.rows[2].cards.length === 4 && !G.woke.length;
  G.cur = 0; const c = ED.legalMoves(G).filter(m => m.t === 'cover' && m.row === 2 && m.idx === 3); ED.play(G, c[0]); T('D9', a && c.every(m => m.wake) && G.woke.length === 1 && G.discard.some(x => x.id === s.id)); }
{ const G = St('D'); G.woke = [{ id: 'maze', gem: null }]; G.favors = 1; const s = SK('red'); hand(G, [s, SK('blue'), SK('green')], []); const a = !has(G, m => m.t === 'river' || m.t === 'gem') && has(G, m => m.t === 'give'); G.favors = 0; G.seats[1].hand = [SK('red')]; G.seats[1].deck = [];
  [0, 1, 2].forEach(r => { G.rows[r].rule = 'free'; cells(G, r, [N(3, 'red')]); }); G.seats[0].hand = [N(4, 'blue')]; ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); T('D10', a && G.over === 'lose' && /could play/.test(G.why), G.why); }
{ const G = St('D'); const s = SK('red'), top = N(5, 'blue'), under = SK('blue'); cells(G, 1, [cell(s), cell(top, [under])]); const c = AB('maze'); hand(G, [c, N(1)], []); ED.play(G, { t: 'ab', card: c.id, row: 1, idx: 0 }); const a = G.seats[0].hand.some(x => x.id === s.id);
  G.cur = 0; const d = AB('maze'); hand(G, [d, N(1)], []); ED.play(G, { t: 'ab', card: d.id, row: 1, idx: 1 }); T('D11', a && G.seats[0].hand.some(x => x.id === top.id) && G.rows[1].cards[1].under[0].id === under.id); }
{ const G = St('D'); G.woke = [{ id: 'maze', gem: null }]; hand(G, [N(9), N(1)], []); go(G, m => m.t === 'gem' && m.rec === 'n19'); const w = G.seats[0].hand.find(c => c.k === 'w'), a = !!w && !G.asks.length && G.white.length === 3; G.cur = 0; G.rows[2].rule = 'free'; cells(G, 2, [SK('blue'), SK('green')]);
  const cm = ED.legalMoves(G).filter(m => m.card === w.id); const b = cm.length && cm.every(m => m.t === 'cover' || m.t === 'give') && cm.some(m => m.idx === 1); ED.play(G, { t: 'cover', card: w.id, row: 2, idx: 0 }); G.cur = 0; hand(G, [N(8, 'red')], [N(1)]);
  const c = cov(G, me(G).hand[0], 2, 0); ED.play(G, { t: 'cover', card: me(G).hand[0].id, row: 2, idx: 0 }); G.white = []; T('D12', a && b && c && G.keys === 1 && !fld(G, W(), 2)); }
{ const G = St('D'), H = k => { G.woke = [{ id: k, gem: null }]; }, on = (r, rule, cs, c, f) => { G.rows[r].rule = rule; cells(G, r, cs); return fld(G, c, r, f); };
  H('ruff'); const a = on(0, 'up', [N(3)], N(4)) && !on(0, 'up', [N(3), N(4)], N(5)) && !on(2, 'ring', [N(3), N(4, 'blue')], N(5, 'blue')) && on(2, 'ring', [N(3), N(4, 'blue'), N(5, 'purple')], N(6, 'purple')) && !on(2, 'free', [N(3)], N(3, 'blue')) && on(0, 'up', [N(3)], SK('red'));
  H('ember'); const b = on(2, 'odd', [N(3)], N(3, 'yellow')) && !on(2, 'odd', [N(3), N(3, 'yellow')], N(3, 'blue')) && on(2, 'apart', [N(3)], N(3, 'yellow')) && !on(0, 'up', [N(3)], N(3, 'yellow')) && !on(2, 'stairs', [N(3)], N(3, 'yellow')) && !on(2, 'free', [N(3)], N(4));
  H('lamp'); hand(G, [N(1), N(2), N(3)], [N(4), N(5), N(6)]); [0, 1, 2].forEach(r => cells(G, r, [])); ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); const c = G.seats[0].hand.length === 4;
  G.cur = 0; H('wind'); hand(G, [N(1), N(2), N(3)], []); ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); const d = !!G.half && G.cur === 0; ED.play(G, { t: 'stop' }); T('D13', a && b && c && d && G.cur === 1, [a, b, c, d].join());
  H('ruff'); G.woke[0].gem = 'pair'; T('D14', !on(0, 'up', [N(3)], N(4))); }

// --- Stage E (E1-E7)
{ const G = St('E', { players: 3 }); T('E1', G.rows[0].rule === 'up' && G.rows[0].et.every(id => ED.FAMILIES[4].includes(id)) && G.cur === 0); }
{ const wake = (id, f) => { const G = St('E'); G.rows[2].et = [id]; G.rows[2].w = 5; G.rows[2].rule = 'free'; G.decks[id] = [N(1), N(2), N(3), N(4), N(5), N(6), N(7), N(8)]; cells(G, 2, [N(7), N(1, 'blue'), N(2)]); hand(G, [N(3, 'green')], [N(9)]); if (f) f(G); ED.play(G, { t: 'field', card: me(G).hand[0].id, row: 2, wake: id }); return G; };
  const a = wake('snow'), s = a.seats.slice(1).every(S => S.deck.length === 1) && ev(a, 'drift').cards.length === 4; const b = wake('eye', G => { cells(G, 0, [N(1)]); cells(G, 1, [N(9), N(8, 'blue')]); }), e = b.rows[0].cards.length === 0 && b.rows[1].cards.length === 1;
  const u = wake('eye', G => { cells(G, 0, [cell(N(3, 'blue'), [SK('blue')])]); cells(G, 1, [N(9)]); }), e2 = !u.rows[0].cards.length && u.rows[1].cards.length === 1; const c = wake('pond'), p = c.bonus.length === 2 && c.discard.some(x => x.k === 'p');
  const d = wake('clay', G => { G.woke = [{ id: 'ash', gem: null }, { id: 'salt', gem: 'pair' }, { id: 'crown', gem: 'trip' }]; }), g = d.woke[1].gem === null && d.woke[2].gem === 'trip' && d.woke[3].gem === 'pair' && ED.cursed(d, N(4)), h = wake('clay').woke[0].gem === null; T('E2', s && e && e2 && p && g && h, [s, e, e2, p, g, h].join()); }
{ const G = St('E'); G.seats[0].discs = [null, null]; ED.setDisc(G, 0, 0, 1); const a = G.seats[0].discs[0] === null; G.woke = [{ id: 'maze', gem: null }, { id: 'coil', gem: null }, { id: 'mirror', gem: null }, { id: 'snow', gem: null }]; const g = (rec, to, cs) => { G.cur = 0; G.over = null; hand(G, cs, []); G.seats[1].hand = [N(7)]; ED.play(G, { t: 'gem', rec, cards: cs.map(c => c.id), to }); };
  g('n19', 0, [N(9)]); ED.setDisc(G, 0, 0, 1); const b = G.seats[0].discs[0] === 1 && !ED.tasksOpen(G); g('pair', 3, [N(7), N(7, 'blue')]); const c = ED.tasksOpen(G) && G.reveal < 0; g('r159', 1, [N(1), N(5), N(9)]); const d = G.reveal === G.turn - 1 || G.over; const H = St('E'); hand(H, [AB('crown')]); ED.play(H, { t: 'ab', card: me(H).hand[0].id }); T('E3', a && b && c && d && H.reveal === 0 && !ED.nStars(H) && !H.crown.length); }
{ const k = np => { const G = St('E', { players: np }); return G.seats.every(S => S.tasks.length === 3 && S.tasks[0].t === 'start' && S.tasks[0].c === S.color && S.tasks[1].t === 'num') && G.tpile.length === (np === 4 ? 0 : 8 - np) && new Set(G.seats.map(S => S.tasks[1].n)).size === np; }, all = [...St('E', { players: 3 }).tpile, ...St('E', { players: 3 }).seats.map(S => S.tasks[2])].map(x => x.t); T('E4', k(2) && k(3) && k(4) && sorted(all) === sorted(['star', 'star', 'gem3', 'gem3', 'late', 'column', 'hold', 'twin'])); }
const Et = (ts, np, f) => { const G = St('E', { players: np || 4 }); G.seats.forEach(S => { S.tasks = []; }); G.seats[0].tasks = ts; G.rows[2].rule = 'free'; if (f) f(G); return G; }, tk = (t, x) => Object.assign({ id: 'q' + (uid++), t }, x);
{ const near = n => G => { ['g13', 'e9', 'lap4'].slice(0, n).forEach(k => { G.stars[k] = 1; }); G.woke = [0, 1, 2, 3].map(() => ({ id: 'snow', gem: null })); }, star4 = (G, rest) => { const c = [N(7), N(7, 'yellow')]; hand(G, c.concat(rest), []); ED.play(G, { t: 'gem', rec: 'pair', cards: c.map(x => x.id), to: 3 }); return G.tdone.length; };
  const s = () => [tk('start', { c: 'red' })], a = star4(Et(s(), 4, near(2)), [N(4)]) === 1, b = star4(Et(s(), 4, near(3)), [N(4, 'red', 'green')]) === 1, c = star4(Et(s(), 4, near(1)), [N(4)]) === 0, d = star4(Et(s(), 4, near(2)), [P(), N(6)]) === 0, e = star4(Et(s(), 4, near(2)), [N(4, 'blue')]) === 0;
  const num = (n, card, stars, where) => { const G = Et([tk('num', { n })], 4, near(stars)); hand(G, [card], [N(1)]); ED.play(G, where === 'river' ? { t: 'river', card: card.id } : { t: 'field', card: card.id, row: 2 }); return G.tdone.length; };
  T('E5', a && b && c && d && e && num(7, N(7, 'green'), 2) === 1 && num(7, N(8), 0) === 0 && num(7, N(7), 3) === 0 && num(7, P(), 0) === 0 && num(7, N(7), 0, 'river') === 0, [a, b, c, d, e].join());
  const G1 = Et([tk('star')], 4, near(0)); star4(G1, [N(1)]); const G2 = Et([tk('star')], 4); hand(G2, [AB('crown')], [N(1)]); ED.play(G2, { t: 'ab', card: me(G2).hand[0].id }); T('E6-star', G1.tdone.length === 1 && G2.tdone.length === 0);
  const g3 = (rec, cs) => { const G = Et([tk('gem3')], 4, near(0)); hand(G, cs, []); ED.play(G, { t: 'gem', rec, cards: cs.map(x => x.id), to: 0 }); return G.tdone.length; }; const Gb = Et([tk('gem3')], 4, near(0)); hand(Gb, [AB('brew')], [N(1)]); ED.play(Gb, { t: 'ab', card: me(Gb).hand[0].id, rec: 'trip', to: 0 });
  T('E6-gem3', g3('col3', [N(1), N(2), N(4)]) === 1 && g3('dif3', [N(1), N(2, 'blue'), N(4, 'green')]) === 1 && g3('trip', [N(4), N(4, 'blue'), N(4, 'green')]) === 1 && g3('pair', [N(4), N(4, 'blue')]) === 0 && Gb.tdone.length === 1);
  const late = to => { const G = Et([tk('late')], 4); G.woke = [0, 1, 2, 3, 4, 5, 6].map(() => ({ id: 'snow', gem: null })); hand(G, [N(9)], [N(1)]); ED.play(G, { t: 'gem', rec: 'n19', cards: [me(G).hand[0].id], to }); return G.tdone.length; };
  const L = Et([tk('late')], 4); L.woke = [0, 1, 2, 3, 4, 5].map(i => ({ id: 'snow', gem: i ? 'x' : null })); L.rows[2].et = ['clay']; L.rows[2].w = 2; L.decks.clay = []; hand(L, [N(3)], [N(1)]); ED.play(L, { t: 'field', card: me(L).hand[0].id, row: 2, wake: 'clay' }); T('E6-late', late(6) === 1 && late(5) === 0 && L.tdone.length === 1);
  const col = (a, b, c) => { const G = Et([tk('column')], 4); cells(G, 0, [a]); cells(G, 1, [b]); hand(G, [c], [N(1)]); ED.play(G, { t: 'field', card: c.id, row: 2 }); return G.tdone.length; }; T('E6-column', col(N(1), N(9, 'red', 'green'), N(5)) === 1 && col(P(), N(9), N(5)) === 1 && col(N(1, 'blue'), N(9), N(5)) === 0);
  const tw = l => { const G = Et([tk('twin')], 4); cells(G, 2, [l]); const p = P(); hand(G, [p], [N(1)]); ED.play(G, { t: 'field', card: p.id, row: 2 }); return G.tdone.length; }; T('E6-twin', tw(P()) === 1 && tw(N(3)) === 0 && tw(AB('maze')) === 0 && tw({ id: 'camp', k: 'camp' }) === 0);
  const hold = (n, x) => { const G = Et([], 4, near(n - 1)); G.seats[2].tasks = [tk('hold')]; G.seats[2].hand = [x]; star4(G, [N(9)]); return G.tdone.length; }; T('E6-hold', hold(2, P()) === 1 && hold(4, P()) === 1 && hold(3, P()) === 0 && hold(2, N(1)) === 0); }
{ const many = () => [6, 7, 8, 9].map(n => tk('num', { n })), playN = (G, n) => { G.cur = 0; G.over = null; cells(G, 2, []); const c = N(n, 'yellow'); hand(G, [c], [N(1)]); G.seats.slice(1).forEach(S => { S.hand = [N(1)]; }); ED.play(G, { t: 'field', card: c.id, row: 2 }); }, st = G => JSON.stringify([G.kstep.red, G.kstep.blue, G.kstep.green, G.kstep.yellow, G.seats[0].tasks.length, G.tpile.length, G.keys]);
  const run = np => { const G = Et(many().slice(0, 3), np, H => { H.tpile = np === 4 ? [] : many().slice(3).concat([tk('hold'), tk('late'), tk('star')]); }); return [6, 7, 8, 9].map(n => { playN(G, n); return st(G); }).join(' '); };
  T('E7', run(4) === '[1,0,0,0,2,0,0] [2,0,0,0,0,0,1] [2,0,0,0,0,0,1] [2,0,0,0,0,0,1]' && run(3) === '[1,0,0,0,2,4,0] [2,0,0,0,2,3,1] [2,0,0,1,1,3,1] [2,0,0,2,0,3,2]' && run(2) === '[1,0,0,0,3,3,0] [2,0,0,0,3,2,1] [2,0,1,0,3,1,1] [2,0,2,0,3,0,2]', [4, 3, 2].map(run).join(' | '));
  const G = Et([tk('num', { n: 6 })], 4, H => { H.kstep = { red: 1, blue: 2, green: 2, yellow: 2 }; H.keys = 3; }); playN(G, 6); T('E7-win', G.over === 'win' && G.keys === 4); }

// --- Stage F (F1s-F13s)
{ const G = St('F'), H = St('F', { level: 'pro' }), nine = sorted(['down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring', 'mirror']); T('F1s', G.rows[0].rule === 'up' && !G.rows[0].stack && sorted([...G.rows[1].stack, ...G.rows[2].stack, G.rowOut]) === nine && sorted(G.ghost) === 'fair,keep,mist,thorn' && H.bonus.every(c => c.k === 'p')); }
{ let ok = true; for (let s = 1; s < 20; s++) ok = ok && St('F', { seed: s * 31 }).rows.every(r => [0, 1, 2].every(f => r.et.filter(id => ED.FAMILIES[f].includes(id)).length === 1)); T('F2s', ok); }
{ const G = St('F'); T('F3s', G.seats.every((S, i) => S.bright === ED.FAMILIES[3][i] && S.hand.length === 3 && S.deck.length === 5 && [...S.hand, ...S.deck].every(c => c.id.startsWith(S.bright)))); const h = ['two', 'colour', 'four', 'number'].map((k, i) => { G.cur = i; return ED.help(G, k) && ['two', 'colour', 'four', 'number'].filter(x => ED.help(G, x)).length === 1; }); T('F3s-help', h.every(Boolean)); }
const Fg = (o, f) => { const G = St('F', o); G.cur = 1; G.woke = [0, 1, 2, 3, 4, 5].map(i => ({ id: ['ash', 'salt', 'lantern', 'bones', 'mirror', 'maze'][i], gem: null })); if (f) f(G); return G; };   // seat 1: no two-card help
{ const G = St('F', { players: 2 }), H = St('F', { players: 2, bright: [0, 1] }), I = St('F', { players: 3, bright: [3, 0, 2] }); T('F3s-choice', G.seats.map(S => S.bright + S.color + S.color2).join() === 'lampgreenred,emberyellowblue' && H.seats.map(S => S.bright + S.color2).join() === 'windgreen,ruffyellow' && I.seats.map(S => S.color).join() === 'yellow,red,green'); }
{ const G = Fg(); G.used = { any3: 1, trip: 1 }; hand(G, [N(1), N(5), N(9)], [N(2)]); const a = sorted(G.recipes) === 'any3,r159,trip'; go(G, m => m.t === 'gem' && m.rec === 'r159' && m.to === 2); T('F4s', a && G.keys === 1 && !G.stars.r159 && !!G.stars.g13 && !!G.keyfrom.gems); }
{ const F = (id, cs) => ED.riverFits(cs, id), Y = 'yellow', b = 'blue', g = 'green', p = 'purple'; const C4 = [N(1), N(2, b), N(3, g), N(4, Y)];
  T('F5s', F('rv1', [...C4, AB('bones')]) && !F('rv1', [N(1), N(2, b), N(3, g), N(4, g), N(5, g)]) && F('rv2', [...C4, N(9, p)]) && !F('rv2', [...C4, N(9)]) && F('rv2', [N(1), P(), N(3, g), N(4, Y), N(9, p)]) && F('rv3', [P(), SK(g), N(1), N(2, b), N(2)]) && !F('rv3', [P(), P(), N(1), N(2, b), N(2)]) && F('rv4', [P(), SK('red'), N(1, g), N(2, Y), SK(b)]) &&
    F('rkey', [N(5), N(5, b), N(7), N(7, g), P()]) && !F('rkey', [N(5), N(5, b), N(7), N(7, g), N(6)]) && F('rstar', [N(3, g), N(3, 'red', g), N(8), N(8, b), N(8, Y)]) && !F('rstar', [N(3, g), N(3, b), N(8), N(8, b), N(8, Y)]) && F('rdisc', [P(), SK(p), N(1, p), N(2, p), N(4)]) && !F('rdisc', [P(), SK(g), N(1, p), N(2, p), N(4)]));
  const G = Fg(); G.river = [N(5, b), N(7), N(7, g), N(5, Y)]; hand(G, [N(5, g)], [N(1)]); ED.play(G, { t: 'river', card: me(G).hand[0].id }); const ks = sorted([...new Set(ED.legalMoves(G).map(m => m.v))]); const hb = G.bonus.length; ED.play(G, { t: 'pick', k: 'river', v: 'rkey' }); const one = G.asks[0].k === 'keybonus' && G.keys === 1; ED.play(G, { t: 'pick', k: 'keybonus', v: 'kriver' });
  T('F5s-play', ks === 'none,rkey,rv1' && one && G.usedr.rkey === 1 && G.river.length === 0 && G.bonus.length === hb && G.cur === 2 && G.seats[1].hand.some(c => c.river), ks); }
{ const G = Fg(); const s = SK('red'); hand(G, [s, N(2)], [N(3)]); const a = !has(G, m => m.t === 'river' && m.card === s.id); G.asks = [{ k: 'keybonus' }]; G.keys = 1; ED.play(G, { t: 'pick', k: 'keybonus', v: 'kprism' }); G.cur = 1; const b = G.river[0].id === 'kprism' && has(G, m => m.t === 'river' && m.card === s.id);
  G.river = [G.river[0], N(1), N(2), N(4)]; hand(G, [N(6), N(2)], []); G.usedr = { rv1: 1, rv2: 1, rv3: 1, rv4: 1 }; ED.play(G, { t: 'river', card: me(G).hand[0].id }); T('F6s', a && b && G.river.length === 1 && G.river[0].id === 'kprism'); }
{ const wake = (np, own, f) => { const G = Fg({ players: np, bright: np === 2 ? [0, 1] : undefined }); G.rows[1].et = ['salt', 'crown']; G.woke.pop(); G.rows[1].w = 3; G.rows[1].rule = 'free'; G.rows[1].stack = null; G.decks.crown = []; hand(G, [N(3, 'purple')], [N(2, 'purple'), N(4, 'purple')]); if (f) f(G); const m = mv(G, x => x.t === 'field' && x.row === 1 && x.wake === 'crown' && !!x.own === own); if (m) ED.play(G, m); return m && G; };
  const a = wake(4, true), b = wake(4, false), c = wake(4, true, G => { me(G).own = [{ id: 'ash', gem: null }]; }), d = wake(2, true, G => { me(G).own = [{ id: 'ash', gem: null }]; G.stones.blue = 'seat'; });
  a.cur = 1; const cur = ED.cursed(a, N(6, 'yellow')); a.cur = 2; const free = !ED.cursed(a, N(6, 'yellow')); a.cur = 1; hand(a, [N(5), N(5, 'blue'), N(5, 'green')], [N(1)]); const n = a.woke.length; go(a, m => m.t === 'gem' && m.rec === 'trip' && m.to === 'o0');
  T('F7s', a.stones.blue === 'seat' && cur && free && n === 5 && a.seats[1].own[0].gem === 'trip' && !Object.keys(a.stars).length && b.woke.length === 6 && !b.stones.blue && !c && d.stones.yellow === 'seat' && d.seats[1].own.length === 2); }
{ const G = Fg({ players: 3 }, H => { H.stones = { red: 'seat', blue: 'seat', green: 'seat' }; }); G.river = [P(), SK('purple'), N(1, 'purple'), N(2, 'purple')]; hand(G, [N(4)], [N(1)]); const a = G.keys === 0; ED.play(G, { t: 'river', card: me(G).hand[0].id }); go(G, m => m.v === 'rdisc'); const c = ED.legalMoves(G).map(m => m.v).join(); go(G, m => m.k === 'colour'); T('F8s', a && c === 'yellow' && G.stones.yellow === 'gk' && G.keys === 1 && !!G.keyfrom.stones); }
{ const G = Fg({}, H => { H.stars = { g13: 1, e9: 1, rstar: 1 }; }); hand(G, [N(4), N(4, 'blue'), N(4, 'green')], [N(1)]); go(G, m => m.t === 'gem' && m.rec === 'trip' && m.to === 4); T('F9s', sorted(Object.keys(ED.starSet(G))) === 'e9,egg,g13,g46,rstar' && ED.nStars(G) === 4 && G.keys === 1 && !!G.keyfrom.stars);
  const a = G.asks[0].k === 'dk' && ED.legalMoves(G).length === 8, t = G.dk.find(c => c.dk === 'shuffle'); ED.play(G, { t: 'pick', k: 'dk', v: t.id }); while (G.asks.length) go(G, () => true); const h = G.seats.map(S => S.hand.length); G.cur = 1; me(G).hand.push(...(me(G).hand.some(c => c.id === t.id) ? [] : [t])); G.seats.forEach(S => { S.hand = S.hand.filter(c => c.id === t.id).concat([N(1), N(2)]); }); ED.play(G, { t: 'ab', card: t.id });
  const H = Fg(), tr = H.dk.find(c => c.dk === 'trip'); H.dk = H.dk.filter(c => c !== tr); hand(H, [tr], [N(1)]); const ts = ED.legalMoves(H).filter(m => m.t === 'ab').map(m => m.to).join(); go(H, m => m.t === 'ab' && m.to === 5); T('F10s', a && h.length === 4 && G.seats.reduce((n, S) => n + S.hand.length, 0) >= 8 && ts === '0,1,2,3,4,5' && H.used.trip === 1 && H.woke[5].gem === 'trip'); }
{ const mk = (camp) => { const G = Fg({}, H => { H.woke = []; H.bonus = []; }); const R = G.rows[2]; R.et = []; R.lap = 3; R.rule = 'free'; R.stack = null; const sk = SK('blue'), cs = [N(1), N(2, 'blue'), N(3), camp ? { id: 'camp', k: 'camp' } : N(4, 'blue'), N(5), N(6, 'purple')]; R.cards = cs.map(c => cell(c)); R.cards[1].under = [sk]; const l = N(8, 'green'); hand(G, [l], []); ED.play(G, { t: 'field', card: l.id, row: 2 }); const ask = G.asks[0]; ED.play(G, { t: 'pick', k: 'dk', v: G.dk[0].id }); return { G, ask, sk, cs, l }; };
  const a = mk(false), b = mk(true), R = a.G.rows[2], S = a.G.seats[1]; const n = S.hand.length + S.deck.length; let laps = []; for (let i = 0; i < 4; i++) { laps.push(ED.openSpaces(R)); R.et.pop(); }
  T('F11s', a.ask.k === 'dk' && a.ask.egg === 1 && !!a.G.stars.egg && n === 8 && S.hand.concat(S.deck).some(c => c.id === a.l.id) && a.G.discard.some(c => c.id === a.sk.id) && b.G.seats[1].hand.length + b.G.seats[1].deck.length === 7 && a.G.wyrm === 1 && b.G.rows[2].et.length === 4 && b.G.rows[2].et.every(id => b.G.decks[id].length === 8) && b.G.rows[2].rule === 'ghost' && laps.join() === '4,5,6,7', n + ' ' + laps);
  b.G.cur = 1; b.G.river = [N(1), N(1, 'blue'), N(1), N(2)]; hand(b.G, [N(2)], [N(1)]); ED.play(b.G, { t: 'river', card: me(b.G).hand[0].id }); while (b.G.asks.length) ED.play(b.G, ED.legalMoves(b.G).slice(-1)[0]); T('F11s-wyrm', !b.G.over && !b.G.river.length); }
{ const G = Fg({}, H => { H.favors = 0; H.keys = 1; }), kb = v => { G.cur = 1; G.asks = [{ k: 'keybonus' }]; ED.play(G, { t: 'pick', k: 'keybonus', v }); }; kb('kheart'); const c = G.seats[1].hand.find(x => x.ab === 'heart'); G.cur = 1; ED.play(G, { t: 'ab', card: c.id }); const a = G.favors === 3; const n = G.bonus.length; kb('kriver'); const b = G.bonus.length === n + 1; kb('kfree'); const o = ED.legalMoves(G).map(m => m.v).join(); ED.play(G, { t: 'pick', k: 'free', v: 1 }); T('F12s', a && b && o === '0,1,2' && G.rows[1].anyLap && G.rows[1].cards[0].card.k === 'camp' && G.kb.join() === 'kprism'); }
{ const G = Fg({}, H => { H.keys = 3; H.used = { any3: 1, trip: 1 }; }); hand(G, [N(1), N(5), N(9)], [N(2)]); go(G, m => m.t === 'gem' && m.rec === 'r159'); T('F13s', G.over === 'win' && G.keys === 4); }

// --- Dusk versions (P1-P5)
{ const G = ED.newGame({ seed: 5, plus: true }); T('P1', sorted(Object.keys(ED.starSet(G))) === 'crown3,e9,lap4,r159' && !G.bonus.length && G.discard.filter(c => c.k === 'p').length === 1 && G.rows[2].et.includes('mirror') && G.rows[2].rule === 'free'); }
{ const G = St('B', { plus: true, players: 4 }); const a = G.gk.hp === null && G.gk.deck.length === 14; G.rows[0].ghost = 'fair'; hand(G, [N(1), N(2, 'blue'), N(3)], []); ED.play(G, { t: 'river', card: me(G).hand[0].id }); const b = !!G.half && !has(G, m => m.t === 'stop'); ED.play(G, mv(G, m => m.t === 'river')); const c = G.cur === 1; G.favors = 0; G.seats[2].hand = [N(4)]; G.seats[2].deck = []; hand(G, [N(1), N(2, 'blue')], []); ED.play(G, mv(G, m => m.t === 'field' || m.t === 'river')); ED.play(G, ED.legalMoves(G)[0]); T('P2', a && b && c && G.over === 'lose' && /two cards/.test(G.why), G.why); }
{ const mk = (l, r) => { const G = St('C', { plus: true }); G.puz = { level: 0, stacks: [[0, 0, 0, 0], [1, 1, 1, 1]] }; G.rows.forEach(x => { x.rule = 'free'; x.w = 9; }); cells(G, 0, [l[0], r[0]]); cells(G, 1, [l[1], r[1]]); cells(G, 2, [l[2]]); hand(G, [r[2]], [N(1)]); ED.play(G, { t: 'field', card: r[2].id, row: 2 }); return G.keys; }, b = n => N(n, 'blue'); T('P3', mk([N(1), N(2), N(3)], [b(4), b(5), b(6)]) === 1 && mk([b(1), b(2), b(3)], [N(4), N(5), N(6)]) === 0 && mk([P(), N(2), N(3)], [b(4), b(5), b(6)]) === 0 && mk([N(1), N(2), b(3)], [b(4), b(5), b(6)]) === 0); }
{ const hitWith = (np, cur, keys, hp, n) => { const G = St('D', { plus: true, players: np }); G.gk.keys = [10, 5, 0, 0].slice(keys); G.keys = keys; G.gk.hp = hp; G.cur = cur; G.rows[2].rule = 'free'; const c = G.seats[cur].color; cells(G, 2, [SK(c)]); hand(G, [N(n, c), N(2)], [N(1), N(2), N(3), N(4), N(5), N(6)]); const d = 6; ED.play(G, { t: 'cover', card: me(G).hand[0].id, row: 2, idx: 0 }); return { k: G.keys, hp: G.gk.hp, e: ev(G, 'hit'), roll: ev(G, 'roll'), over: G.over, d }; };
  const a = hitWith(4, 0, 0, 13, 5), b = hitWith(4, 3, 0, 13, 4), c = hitWith(4, 3, 3, 4, 6), d = hitWith(4, 3, 3, 4, 4), e = hitWith(2, 0, 2, 5, 5), f = hitWith(3, 1, 3, 3, 3); T('P4', St('D', { plus: true }).gk.keys.join() === '10,5,0,0' && a.k === 1 && a.e.lost === 2 && a.hp === 20 && !!a.roll && a.roll.n >= 1 && a.roll.n <= 4 && b.k === 0 && b.hp === 11 && b.e.lost === 0 && c.k === 3 && c.hp === 1 && d.k === 4 && d.over === 'win' && !d.roll && e.k === 3 && f.k === 4, JSON.stringify([a, b, c, d, e, f])); }
{ const mk = (np, f) => { const G = St('E', { plus: true, players: np || 4 }); if (f) f(G); return G; }, G = mk(); const all = [...mk(2).tpile, ...mk(2).seats.map(S => S.tasks[2])].map(x => x.t); const a = G.seats.every(S => S.discs.length === 1) && sorted(all) === sorted(['star', 'star', 'gem3', 'gem3', 'column', 'twin']) && !G.rows[0].et.flatMap(id => G.decks[id]).some(c => c.k === 'p');
  G.rows[2].rule = 'free'; G.seats[1].tasks = [tk('start', { c: 'blue' }), tk('num', { n: 7 })]; G.seats[0].tasks = [tk('num', { n: 7 })]; const c = N(7, 'yellow'); hand(G, [c], [N(1)]); ED.play(G, { t: 'field', card: c.id, row: 2 }); const b = G.kstep.blue === 1 && G.kstep.red === 0;
  const end = (keys, hs) => { const H = mk(4, x => { x.keys = keys; x.stars = { g13: 1, e9: 1, lap4: 1 }; x.kstep = { red: 2, blue: 2, green: 2, yellow: keys === 4 ? 2 : 1 }; x.woke = [0, 1, 2, 3].map(() => ({ id: 'snow', gem: null })); }); H.seats.forEach((S, i) => { S.hand = [N(hs, R4[i])]; }); H.seats[0].hand = [N(9), N(hs)]; H.seats[0].deck = []; ED.play(H, { t: 'gem', rec: 'n19', cards: [H.seats[0].hand[0].id], to: 3 }); return H.over; };
  const H2 = mk(4, x => { x.favors = 0; x.stars = { e9: 1 }; x.woke = [{ id: 'snow', gem: null }]; }); hand(H2, [N(9)], [N(1)]); ED.play(H2, { t: 'gem', rec: 'n19', cards: [me(H2).hand[0].id], to: 0 }); const H3 = mk(4, x => { x.favors = 1; }); hand(H3, [AB('crown')], [N(1)]); ED.play(H3, { t: 'ab', card: me(H3).hand[0].id });
  T('P5', a && b && end(4, 3) === 'win' && end(3, 3) === 'lose' && end(4, 7) === 'lose' && H2.favors === 3 && H3.favors === 2, [a, b, end(4, 3), end(3, 3), end(4, 7), H2.favors, H3.favors].join()); }

// --- Practice, Solo (M1, M2, N6)
{ const G = ED.newGame({ seed: 5, mode: 'practice', players: 3 }); const a = G.rows[2].et.join() === 'c1,c2,c3' && G.rows.flatMap(r => r.et).every(id => G.decks[id].length === (id === 'x' ? 0 : id[0] === 'c' && id.length === 2 ? 8 : ED.eternalDeck(id).filter(c => c.k !== 'ab').length)) && !Object.values(G.decks).flat().some(c => c.k === 'ab') && G.rows.map(r => r.rule).join() === 'up,down,free';
  G.woke = [{ id: 'ash', gem: null, by: 0 }]; hand(G, [N(9), N(1)], []); const b = !has(G, m => m.t === 'gem'); G.favors = 0; ED.play(G, mv(G, m => m.t === 'give')); const c = G.favors === 0 && G.cur === 1; G.rows[2].et = ['c1']; G.rows[2].w = 2; cells(G, 2, []); hand(G, [N(9)], []); ED.play(G, { t: 'field', card: me(G).hand[0].id, row: 2, wake: 'c1' }); const d = G.asks[0].k === 'clay'; ED.play(G, ED.legalMoves(G)[0]); const e = G.woke[0].gem === 'clay' && G.rows[2].closed && !ED.nStars(G);
  G.woke = Array.from({ length: 8 }, () => ({ id: 'ash', gem: null })); G.rows[0].et = ['salt']; G.rows[0].w = 2; G.decks.salt = []; cells(G, 0, []); hand(G, [N(9)], []); ED.play(G, { t: 'field', card: me(G).hand[0].id, row: 0, wake: 'salt' }); T('M1', a && b && c && d && e && G.over === 'win', [a, b, c, d, e, G.over].join()); }
{ const G = ED.newGame({ seed: 5, mode: 'solo' }), S = G.seats; const a = G.np === 3 && S.map(x => x.hand.length).join() === '3,2,2' && G.recipes.length === 6; const h = S[2].hand.length; ED.play(G, { t: 'draw', seat: 2 }); const b = S[2].hand.length === h + 1 && S[2].draws === 1 && G.cur === 0; ED.play(G, { t: 'draw', seat: 2 }); const c = !has(G, m => m.t === 'draw' && m.seat === 2) && has(G, m => m.t === 'draw' && m.seat === 1); ED.play(G, mv(G, m => m.t === 'river')); ED.play(G, mv(G, m => m.t === 'river')); const d = S[1].hand.length === 2;
  hand(G, [AB('lantern')], [N(1), N(2), N(3)]); S[0].deck = [N(4)]; const n = S[0].hand.length; ED.play(G, mv(G, m => m.t === 'ab')); const e = S[0].hand.length === n + 1 && G.reveal < 0; const F = ED.newGame({ seed: 5, mode: 'solo', stage: 'F' }), f = F.seats.map(x => x.hand.length + ':' + x.draws).join() === '3:1,3:1,4:1'; ED.play(F, { t: 'draw', seat: 1 }); const E = ED.newGame({ seed: 5, mode: 'solo', stage: 'E' });
  const Z = ED.newGame({ seed: 5, mode: 'solo' }); Z.seats[1].hand = []; ED.play(Z, mv(Z, m => m.t === 'river')); const z = !Z.over && ED.legalMoves(Z).every(m => m.t === 'draw'); T('M2', a && b && c && d && e && f && F.seats[1].hand.length === 5 && ED.tasksOpen(E) && z, [a, b, c, d, e, f, z].join()); }
{ const G = ED.newGame({ seed: 5, stage: 'C', dkdeck: [0] }); T('N6', G.seats[0].hand.concat(G.seats[0].deck).every(c => c.c[0] === 'purple') && sorted(G.seats[0].hand.concat(G.seats[0].deck).map(c => c.n)) === '1,2,3,4,5' && G.seats[1].hand[0].c[0] === 'blue'); }
{ // whole games of every stage, level and mode: no broken invariant, every game ends, also through a save (JSON)
  const cfg = []; for (const stage of ['A', 'B', 'C', 'D', 'E']) { for (const level of ['beginner', 'standard', 'expert', 'pro']) cfg.push({ stage, level }); cfg.push({ stage, plus: true }); cfg.push({ stage, mode: 'solo' }); } cfg.push({ stage: 'F' }, { stage: 'F', mode: 'solo' }, { mode: 'practice' });
  let bad = 0, first = ''; cfg.forEach((c, j) => { for (let g = 0; g < 12; g++) { let G = ED.newGame({ ...c, players: 2 + g % 3, seed: g * 97 + j }), t = 0, r = g + 5; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; while (!G.over && t++ < 900) { const m = g % 2 ? B.best(G) : B.randomMove(G, rnd); const inv = m && ED.play(G, m) ? ED.checkInvariants(G) : ['stuck']; if (inv.length) { bad++; first = first || JSON.stringify(c) + inv; break; } G = JSON.parse(JSON.stringify(G)); } if (!G.over) bad++; } }); T('all-modes', bad === 0, bad + ' ' + first); }
{ const h = require('crypto').createHash('sha1'); for (const level of ['beginner', 'standard', 'expert']) for (let g = 1; g <= 20; g++) { const G = ED.newGame({ seed: g * 7919, players: 2 + g % 3, level, gentle: g % 5 === 0 }); let t = 0; while (!G.over && t++ < 500) { const m = B.best(G), s = G.cur; ED.play(G, m); B.signal(G, s); h.update(JSON.stringify(m)); } h.update(G.over + Object.keys(G.stars).join()); }
  T('golden', h.digest('hex') === 'f8f1ae9457eae8339a85490b6ac0cefe95981692', 'stage A is move for move the same as before the later stages came in'); }

// --- M3 the Solo story, M4 titles and goals (STAGES.md)
{ const S3 = (st, f, o) => { const y = ED.newStory('beginner'); if (f) f(y); return ED.newGame(Object.assign({ seed: 5, mode: 'story', story: y, stage: st }, o)); }, st = (G, a) => ED.legalMoves(G).filter(m => m.t === 'st' && m.a === a);
  { const G = S3('A'); T('M3', G.np === 3 && G.seats.map(S => S.color).join() === 'red,green,yellow' && G.seats.every(S => S.st === 2 && S.hand.length === 3 && S.deck.length === 2) && G.recipes.length === 6 && !G.rows.some(r => r.et.includes('brew')) && G.drift.length === 40, 'three Clay seats, six Gems, no Brewmother, the Drift deck beside the board'); }
  { const G = S3('A'); const S = hand(G, [N(3, 'red')], [N(1), N(2), N(4)]); T('M3 stones', ED.legalMoves(G).filter(m => m.t === 'st').length === 1 && ED.play(G, st(G, 'draw')[0]) && S.hand.length === 2 && S.st === 1 && G.cur === 0, 'the first step draws one card and is no turn'); }
  { const y = ED.newStory(), w = (s, k) => ED.growWhy(y, s, k); const a = w(0, 'a2'); y.pts = 3; T('M3 grow', a === 'points' && w(0, 'a3') === 'need' && ED.grow(y, 0, 'a2') && ED.grow(y, 0, 'a3') && y.pts === 0 && w(0, 'redc') === 'store' && w(0, 'a1') === 'have', 'prices, order, gifts need a stored card'); }
  { const G = S3('A', y => y.grown[0].push('a2', 'a3')); hand(G, [N(3)], [N(1), N(2)]); T('M3 drift', st(G, 'draw').map(m => m.own + '+' + m.drift).join() === '2+0,1+1,0+2', 'two cards from own deck and Drift deck in any mix'); }
  { const G = S3('A', y => y.grown[1].push('give', 'many', 'river', 'pass')); G.cur = 1; hand(G, [N(3), N(4), N(5)]); G.river = [N(9)]; T('M3 give many', st(G, 'give').length === 14 && st(G, 'river').length === 1 && st(G, 'pass').length === 2, 'any number of cards to one seat'); const m = st(G, 'pass')[0]; ED.play(G, m); T('M3 pass', G.seats[1].st === 0 && G.seats[m.to].st === 3); }
  { const G = S3('A', y => y.grown[0].push('free')); hand(G, [N(1, 'red'), N(2, 'red')], [N(3)]); G.woke = [{ id: 'mirror', gem: null, by: 1 }]; const b = has(G, m => m.t === 'field'); ED.play(G, st(G, 'free')[0]); const a = has(G, m => m.t === 'field'); ED.play(G, ED.legalMoves(G).find(m => m.t === 'field')); T('M3 past curses', !b && a && !G.free, 'one card past all curses'); }
  { const G = S3('A', y => y.grown[2].push('last', 'face', 'fill')); G.cur = 2; hand(G, [N(4, 'yellow')], [N(1), N(2), N(3), N(5)]); row(G, 0, [N(9, 'red')]); const f = ED.legalMoves(G).find(m => m.fd && m.row === 0); T('M3 last', st(G, 'last').length === 1 && !!f && st(G, 'fill').length === 1); ED.play(G, f); T('M3 face down', G.rows[0].cards[1].card.k === 'p' && G.rows[0].cards[1].card.o.n === 4 && G.seats[2].st === 0, 'a hand card face down as a Prism, both stones'); }
  { const t = require('./content/base-modes.json').story_steps, K = { alpha: ['a1', 'a2', 'a3', 'give', 'free', 'other'], beta: ['give', 'b1', 'many', 'free', 'river', 'pass'], gamma: ['free', 'c1', 'give', 'last', 'face'] }, y = ED.newStory(); T('M3 printed prices', Object.keys(K).every((n, s) => Object.values(t[n]).map(v => typeof v === 'number' ? v : 0).join() === K[n].map(k => ED.GROW[s][k].c).join() && y.grown[s].join() === K[n][0])); }
  { const G = S3('A'); G.stars = { g13: 1, g46: 1, e9: 1, lap4: 1 }; ED.play(G, st(G, 'draw')[0]); G.cur = 1; hand(G, [N(3)], [N(1)]); G.cur = 1; T('M3 green starts by giving', st(G, 'give').length > 0 && !st(G, 'draw').length); }
  { const G = S3('A'); hand(G, [N(3, 'red'), N(4, 'red')], [N(1), N(2)]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'store')); T('M3 store', G.story.store[0].length === 1 && G.story.tok[0] === 1 && G.cur === 1, 'storing is the turn and opens a gift'); G.cur = 0; T('M3 store once', !has(G, m => m.t === 'store')); const H = S3('B', y => { y.store[0] = [{ id: 'x', k: 'n', n: 3, c: ['red'] }]; }); hand(H, [N(3, 'blue'), N(5, 'red'), P()]); T('M3 same number', ED.legalMoves(H).filter(m => m.t === 'store').length === 2, 'the same number or a Prism'); }
  { const G = S3('B', y => { y.store[0] = [{ id: 'sr1', k: 'n', n: 1, c: ['red'] }, { id: 'lantern-0', k: 'n', n: 2, c: ['green'] }]; }); T('M3 stay out', G.seats[0].hand.length + G.seats[0].deck.length === 4 && G.decks.lantern.length === 7, 'stored cards stay out of the next chapters'); }
  { const G = S3('A'); G.used = { col3: 1, dif3: 1, n19: 1, pair: 1, trip: 1 }; G.stars = { g13: 1, g46: 1, e9: 1, lap4: 1 }; const H = ED.clone(G); H.used.r159 = 1; [G, H].forEach(x => ED.play(x, ED.legalMoves(x).find(m => m.t === 'river'))); T('M3 six Gems', !G.over && H.over === 'win', 'four Stars win only with all six Gems given'); }
  { const G = S3('B'); T('M3 the Cat', G.rows[0].et.join() === 'lantern,bones,count,cat' && !G.decks.cat.length); G.rows[0].ghost = 'fair'; row(G, 0, [N(1, 'red'), N(3, 'blue'), N(5, 'red')]); hand(G, [N(7, 'blue')], [N(1), N(2), N(3)]); T('M3 the Cat last', !has(G, m => m.wake === 'cat') && has(G, m => m.wake === 'lantern')); }
  { const G = S3('C'); G.woke = [{ id: 'ash', gem: null, by: 0 }]; T('M3 its Gem', ED.play(G, ED.legalMoves(G).find(m => m.t === 'extra')) && G.woke[0].gem === 'cat' && !Object.keys(G.used).length && G.stars.g13); const H = S3('C', y => { y.cat = 1; }); H.woke = [{ id: 'ash', gem: null, by: 0 }]; T('M3 once', !has(H, m => m.t === 'extra')); }
  { const G = S3('E'); T('M3 tasks', G.seats.every(S => S.tasks.length === 2 && !S.tasks.some(x => x.t === 'start'))); hand(G, [N(3, 'red')], [N(1), N(2)]); G.woke = [{ id: 'ash', gem: null, by: 0 }]; ED.play(G, ED.legalMoves(G).find(m => m.t === 'store')); T('M3 stored Gem', G.seats[0].xgem === 1); G.keys = 4; G.used = { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 }; T('M3 nine Gems', !ED.gemsDone(G)); G.woke = ED.FAMILIES[0].concat(ED.FAMILIES[1], 'maze').map(id => ({ id, gem: 'x', by: 0 })); T('M3 nine Gems given', ED.gemsDone(G)); }
  { const G = S3('A'); G.over = 'win'; G.stars = { a: 1, b: 1, c: 1, d: 1, e: 1 }; G.favors = 3; G.story.pts = 5; const y = ED.storyEnd(G), q = ED.storyScore(y); T('M3 points', q.chapters.A === 8 && q.total === 8 && y.at === 1, 'Stars 4, Favors 2, Prisms 2 at most');
    const L = S3('B', () => { }); L.story = ED.clone(y); L.sgo = { pts: 5, store: [[], [], []], tok: [0, 0, 0], cat: 0 }; L.over = 'lose'; L.story.pts = 7; L.story.store[0].push({ k: 'n', n: 2 }); const a = ED.storyEnd(L); T('M3 lost once', a.at === 1 && a.lost === 1 && a.pts === 5 && !a.store[0].length); L.story = ED.clone(a); const b = ED.storyEnd(L); T('M3 lost twice', b.at === 2 && ED.storyScore(b).chapters.B === 0 && b.lost === 0); }
  { const y = ED.newStory(); y.at = 5; y.pts = 20; const p = s => ({ k: 'p', st: s }), n = { k: 'n', n: 4, st: 'A' }; y.store = [[n, n, p('C'), p('D'), n], [p('C'), p('D')], [n]]; 'ABCDE'.split('').forEach(s => { y.score[s] = { stars: 4, favors: 2, prisms: 2, lost: 0 }; }); const q = ED.storyScore(y); T('M3 hundred', q.store.join() === '15,9,2' && q.pts === 15 && q.total === 81, JSON.stringify(q)); }
  { const G = ED.newGame({ seed: 5, players: 2, stage: 'F', gentle: true }); T('L5 chapter F', G.rows.every(r => ED.openSpaces(r) === 3) && ED.newGame({ seed: 5, players: 2, stage: 'F' }).rows.every(r => ED.openSpaces(r) === 4)); }
  // titles
  const t = (title, o) => ED.newGame(Object.assign({ seed: 5, players: 2, title }, o));
  T('M4', Object.keys(ED.TITLES).length === 15 && Object.keys(ED.GOALS).length === 19);
  { const G = t('drifter'); T('M4 drifter', G.seats[0].hand.concat(G.seats[0].deck).length === 8 && G.seats[0].hand.every(c => /^d/.test(c.id)) && G.seats[1].deck.length === 4); }
  { const G = t('full'), H = t('two'); T('M4 hand size', G.seats[0].hand.length === 4 && H.seats[0].hand.length === 2 && G.seats[1].hand.length === 3); }
  { const G = t('ember'); G.woke = [{ id: 'ash', gem: null, by: 1 }]; hand(G, [N(2, 'red'), N(4, 'blue'), N(4, 'green')]); T('M4 red', has(G, m => m.rec === 'trip') && has(G, m => m.rec === 'dif3')); G.cur = 1; hand(G, [N(2, 'red'), N(4, 'blue'), N(4, 'green')]); T('M4 red, only mine', !has(G, m => m.rec === 'trip')); }
  { const G = t('calm'); hand(G, [N(4, 'blue'), N(3, 'blue')], [N(1), N(2)]); row(G, 0, [N(9, 'red')]); const F = ED.legalMoves(G).filter(m => m.fd); T('M4 blue', F.length === 3 && ED.play(G, F.find(m => m.row === 0)) && G.rows[0].cards[1].card.k === 'p'); G.rows[0].cards = G.rows[0].cards.concat([{ card: P(), flip: false, by: 0 }]); G.cur = 1; hand(G, [P()], [N(1)]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'field' && m.row === 0)); T('M4 face up again', G.discard.some(c => c.k === 'n' && c.n === 4 && c.c[0] === 'blue') && !ED.checkInvariants(G).length); }
  { const G = t('keeper', { stage: 'B' }); hand(G, [AB('bones')], [N(1)]); T('M4 power face down', has(G, m => m.fd) && has(G, m => m.t === 'ab')); const H = t('keeper'); hand(H, [AB('crown')], [N(1)]); T('M4 crowns stay crowns', !has(H, m => m.fd)); }
  { const G = t('leaf'); G.favors = 0; hand(G, [N(5, 'green'), N(4, 'green')], [N(1)]); const V = ED.legalMoves(G).filter(m => m.t === 'give'); T('M4 green', V.length === 1 && ED.play(G, V[0]) && G.favors === 0); const H = t('friend'); H.favors = 3; ED.play(H, ED.legalMoves(H).find(m => m.t === 'give')); T('M4 friend', H.favors === 3); T('M4 locked', !has(t('locked'), m => m.t === 'give')); }
  { const G = t('sun'); G.woke = [{ id: 'ash', gem: null, by: 1 }]; hand(G, [N(1, 'yellow'), N(1, 'red')]); T('M4 yellow', ED.legalMoves(G).filter(m => m.t === 'field').every(m => m.card === G.seats[0].hand[0].id) && has(G, m => m.t === 'field')); }
  { const G = t('plain'); hand(G, [P()]); T('M4 no Prisms', !has(G, m => m.t === 'field') && has(G, m => m.t === 'river')); const H = t('sealed'); H.favors = 1; hand(H, [AB('bones')], [N(1)]); ED.play(H, ED.legalMoves(H).find(m => m.t === 'ab')); T('M4 sealed', H.favors === 1 && H.discard.length === 1); const Q = t('quiet'); ED.setDisc(Q, 0, 0, 1); ED.setDisc(Q, 1, 0, 1); T('M4 quiet', Q.seats[0].discs[0] === null && Q.seats[1].discs[0] === 1); }
  // goals
  { const G = t(null, { goal: 'a2' }); T('M4 a2', G.out.length === 2 && Object.keys(ED.starSet(G)).length === 4); }
  { const W = (st, f) => { const G = ED.newGame({ seed: 5, players: 2, stage: st }); G.over = 'win'; G.tally = { decks: {}, gems: {}, hand: {}, keys: [0, 0, 1, 0], hits: [5, 9], exact: 1, stand: 0, start: 0 }; f && f(G); return ED.goalsWon(G).join(); };
    T('M4 goals A', W('A', G => { G.stars = { g13: 1, g46: 3, e9: 5, lap4: 7 }; }) === 'a1' && W('A', G => { G.stars = { g13: 1, g46: 2, e9: 5, lap4: 7 }; }) === '');
    T('M4 goals B', W('B', G => { G.topP = 1; }) === '' && W('B', G => { G.rows[1].closed = G.rows[2].closed = true; G.tally.keys = [1, 1, 1, 1]; }) === 'b1,bp,b3'); T('M4 goals C', W('C') === 'cs,cb' && W('C', G => { G.hint = 1; G.tally.stand = 1; }) === '');
    T('M4 goals D', W('D', G => { G.tally.other = 1; }) === 'dx' && W('D', G => { G.tally.hits = [5, 7]; G.tally.exact = 0; }) === 'd7,dc'); T('M4 goals E', W('E', G => { G.tally.start = 2; G.tally.disc = 1; }) === 'et' && W('E') === 'es'); }
  { const G = t(null, { goal: 'a5' }); G.stars = { g13: 1, g46: 3, e9: 5, lap4: 7 }; ED.play(G, ED.legalMoves(G).find(m => m.t === 'river')); const on = !G.over && G.cleared; G.seats.forEach(S => { S.hand = [N(1)]; S.deck = []; }); while (!G.over) ED.play(G, ED.legalMoves(G).find(m => m.t === 'river')); T('M4 a5', on && G.over === 'win' && !ED.goalsWon(G).includes('a5'), 'play on after the win; a loss then is still a win'); }
  { const G = t(null, { goal: 'bf', stage: 'B' }); G.rows[0].ghost = 'fair'; T('M4 bf', ED.mustTwo(G) && !G.gk); }
  { let bad = 0, seen = {}, r = 5; const rn = () => (r = r * 16807 % 2147483647) / 2147483647; for (let g = 0; g < 10; g++) { let y = ED.newStory(); for (let q = 0; y.at < 5 && q < 12; q++) { const G = ED.newGame({ seed: g * 31 + q * 7 + 1, mode: 'story', story: y, stage: 'ABCDE'[y.at] }); let k = 0; while (!G.over && k++ < 900) { const m = B.best(G, rn, 2); seen[m.t + (m.a || '')] = 1; if (!ED.play(G, m)) bad++; bad += ED.checkInvariants(G).length; for (let s = 0; s < 3; s++) Object.keys(ED.GROW[s]).forEach(x => ED.grow(G.story, s, x, G)); } if (!G.over) bad++; y = ED.storyEnd(G); } if (y.at !== 5) bad++; } T('M3 whole stories', !bad && seen.store && seen.extra && seen.stdraw, bad + ' broken'); }
}
// --- invariants over whole games at every level + sweeps
{ let bad = 0, n = 0; for (const level of ['beginner', 'standard', 'expert']) for (let g = 0; g < 40; g++) { const G = ED.newGame({ seed: g + 1, players: 2 + g % 3, level, gentle: g % 5 === 0 }); let t = 0; while (!G.over && t++ < 500) { const m = B.best(G); if (!ED.play(G, m)) bad++; bad += ED.checkInvariants(G).length; n++; } if (!G.over) bad++; }
  T('invariants', bad === 0, bad + ' broken of ' + n); }
{ let bad = 0; for (let g = 0; g < 30; g++) { let r = g + 3; const G = ED.newGame({ seed: g + 1, players: 2 + g % 3, level: ['beginner', 'standard', 'expert'][g % 3] }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.randomMove(G, () => (r = r * 16807 % 2147483647) / 2147483647)); bad += ED.checkInvariants(G).length; } } T('invariants-random', bad === 0, bad + ' broken'); }

function rateChild(np, level, policy, N) {
  let w = 0, stars = 0; for (let g = 0; g < N; g++) { const [st, md] = level.split(':'), later = /^[A-F]\+?$/.test(st) || md; const G = B.playGame({ seed: g * 13 + 5, players: np, rseed: g + 9, policy, level: later ? md && md !== 'solo' ? md : 'beginner' : level.replace('gentle ', ''), gentle: /gentle/.test(level), stage: later ? st[0] : undefined, plus: /\+/.test(st), mode: md === 'solo' ? 'solo' : undefined }); if (G.over === 'win') w++; if (!G.over) throw new Error('game did not end'); stars += G.stage ? G.keys : ED.nStars(G); }
  console.log(JSON.stringify({ np, level, policy, N, pct: Math.round(100 * w / N), stars: +(stars / N).toFixed(1) }));
}
(async () => {
  if (process.argv[2] !== '--rules') {   // rates are reported, not tuned: the rules decide how hard the game is. Random play must lose.
    const { execFile } = require('child_process'), QUICK = !!process.env.QUICK, jobs = [];
    if (!process.env.STAGES) for (const np of [4, 3, 2]) for (const level of ['gentle beginner', 'beginner', 'standard', 'expert']) { jobs.push([np, level, 'team', QUICK ? 4 : 16]); jobs.push([np, level, 'random', QUICK ? 30 : 200]); }
const LATER = process.env.STAGES ? process.env.STAGES.split(',') : ['B', 'C', 'D', 'E', 'F'];   // STAGES=C:pro,D+ node rules-test.js: only these are measured
    for (const np of [2, 3, 4]) for (const st of LATER) { jobs.push([np, st, 'random', QUICK ? 30 : 200]); jobs.push([np, st, 'team', QUICK ? 4 : 16]); }
    const out = [], next = async () => { for (let j; (j = jobs.shift());) await new Promise(ok => execFile(process.execPath, [__filename, '--rate', ...j.map(String)], (e, so, se) => { if (e) T('rate ' + j.join(' '), false, (se || e.message).slice(0, 200)); else { const r = JSON.parse(so); out.push(r); if (r.policy === 'random') T('random ' + r.np + ' ' + r.level, r.pct <= 5, r.pct + '%'); } ok(); })); };
    await Promise.all([1, 2, 3, 4].map(next));
    for (const level of ['gentle beginner', 'beginner', 'standard', 'expert', ...LATER]) for (const policy of ['team', 'bot', 'random']) { const r = out.filter(x => x.level === level && x.policy === policy).sort((a, b) => a.np - b.np); if (r.length) console.log((LATER.includes(level) ? 'Stage ' + level : level).padEnd(16) + policy.padEnd(8) + r.map(x => x.np + 'p ' + x.pct + '% (' + x.stars + (level[0] < 'G' ? ' Keys, ' : ' stars, ') + x.N + ' games)').join('   ')); }
  }
  console.log((fail ? 'FAILED ' + fail : 'rules-test OK') + ' (' + n + ' checks)'); process.exit(fail ? 1 : 0);
})();
