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
{ const S = require('fs').readFileSync(__dirname + '/campaign.json', 'utf8'); T('no-invented-stages', !/"stage": *"[CD]"/.test(S) && !ED.PUZZLES && !G0({ stage: 'C' }).puz && !G0({ stage: 'D' }).hp, 'invented Stages C and D stay out'); }

// --- Stage B (REAL-GAME-SPEC.md B1-B14; engine option stage:'B', off by default)
const GB = o => ED.newGame(Object.assign({ seed: 5, stage: 'B' }, o));
{ const G = GB(); T('B1', G.keys === 0 && G.bStage === null && !G0().stage); }
{ const G = GB(); T('B2', G.rows.map(r => r.rule).join() === 'ghost,down,free' && G.rows[0].et.join() === 'lantern,bones,brew,count' && G.rows[1].et.join() === 'mirror,maze,coil' && G.rows[2].et.join() === 'ash,salt,crown' && G.rows.every(r => ED.openSpaces(r) === 4)); }
{ const G = GB(), laps = [4, 3, 2, 1].map(n => { G.rows[0].et = G.rows[0].et.slice(0, n); return ED.openSpaces(G.rows[0]); }); T('B-laps', laps.join() === '4,5,6,7', laps.join()); }
{ const G = GB(); T('B3', G.ghost.slice().sort().join() === 'fair,keep,mist,thorn' && G.rows[0].ghost === G.ghost[0]); }
{ const G = GB(); G.rows[0].et = ['count']; const g = k => { G.rows[0].ghost = k; };
  g('keep'); row(G, 0, [N(3, 'red')]); const k = fld(G, N(5, 'red'), 0) && fld(G, N(5, 'purple'), 0) && !fld(G, N(5, 'blue'), 0) && !fld(G, N(2, 'red'), 0);
  row(G, 0, [N(3, 'red'), N(4, 'purple')]); const k2 = fld(G, N(6, 'red'), 0) && !fld(G, N(6, 'blue'), 0);   // purple never resets the colour (FAQ)
  g('mist'); row(G, 0, [N(4, 'red')]); const m = fld(G, N(4, 'blue'), 0) && !fld(G, N(4, 'red'), 0) && !fld(G, N(5, 'blue'), 0);
  g('thorn'); row(G, 0, [N(4, 'green')]); const t = fld(G, N(7, 'green'), 0) && fld(G, N(1, 'green'), 0) && !fld(G, N(6, 'green'), 0) && !fld(G, N(8, 'blue'), 0);
  g('fair'); row(G, 0, [N(4, 'green')]); const f = fld(G, N(2, 'red'), 0) && !fld(G, N(2, 'green'), 0) && !fld(G, N(4, 'red'), 0);
  T('B4', k && k2 && m && t && f && ED.ghostWhy(G.rows[0], N(4, 'red'), false).code === 'same'); }
{ const G = GB(); G.rows[0].ghost = 'fair'; row(G, 0, [N(2, 'blue'), N(1, 'red'), N(4, 'red')]); hand(G, [N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'brew' });
  T('B5', G.keys === 1 && G.bStage === 'brew' && G.woke.length === 0 && G.rows[0].et.length === 3 && G.seats[0].deck.slice(-8).every(c => c.id.startsWith('brew')) && G.rows[0].ghost === G.ghost[1]); }
{ const G = GB(); G.bStage = 'count'; T('B6', !fld(G, N(3, 'purple'), 2) && fld(G, N(3, 'red'), 2) && ED.fieldWhy(G, N(3, 'purple'), 2).w === 'B'); G.bGem = 'b2'; T('B6b', fld(G, N(3, 'purple'), 2)); }
{ const G = GB(); G.bStage = 'lantern'; const S = hand(G, [N(4, 'red'), N(2), N(8, 'blue')]); const ms = ED.legalMoves(G).filter(m => m.to === 'B');
  T('B7', ms.some(m => m.rec === 'b4' && m.cards.length === 1) && ms.some(m => m.rec === 'b2') && !ms.some(m => m.rec === 'b4' && m.cards[0] !== S.hand[0].id));
  ED.play(G, ms.find(m => m.rec === 'b4')); T('B7b', G.bGem === 'b4' && G.river.length === 1 && !G.used.b4 && !ED.legalMoves(G).some(m => m.to === 'B')); }
{ const G = GB(); G.bStage = 'lantern'; G.bGem = 'b2'; G.bBy = 1; G.keys = 1; G.rows[0].et = ['bones', 'brew', 'count']; G.rows[0].lap = 1; row(G, 0, [N(3, 'green'), N(1, 'red'), N(2, 'blue'), N(4, 'red')]); G.rows[0].ghost = 'fair';
  hand(G, [N(7, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'count' });
  T('B8', G.bStage === 'count' && G.bGem === null && G.woke.length === 1 && G.woke[0].id === 'lantern' && G.woke[0].gem === null && G.keys === 2 && !fld(G, N(5, 'red'), 2)); }
{ const G = GB(); hand(G, [AB('crown')]); G.seats[0].hand[0].of = 'ash'; ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id });
  const M = ED.legalMoves(G); ED.play(G, { t: 'pick', k: 'star', v: 3 });
  T('B9', M.length === 9 && M.every(m => m.t === 'pick') && G.crown.length === 0 && G.discard.length === 1 && G.seats[0].hand.some(c => c.id === 'ps3') && G.purple.length === 8 && !G.asks.length); }
{ const G = GB(); for (let i = 0; i < 7; i++) G.woke.push({ id: 'ash', gem: i < 6 ? 'x' : null }); hand(G, [N(1), N(5, 'blue'), N(9)]);
  ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'r159' && m.to === 6));
  T('B10', !!G.stars.r159 && Object.keys(ED.STARS_B).join() === 'g13,g46,e9,r159,lap4' && !!ED.STARS_B.e9 && !!ED.STARS_B.lap4); }
{ const G = GB(); G.woke.push({ id: 'ash', gem: null }); hand(G, [N(2), N(3, 'blue')]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'any2'));
  const M = ED.legalMoves(G); ED.play(G, { t: 'pick', k: 'star', v: 9 });
  T('B11', M.length === 9 && M.every(m => m.t === 'pick') && G.purple.length === 8 && !G.purple.some(c => c.n === 9) && G.seats[0].hand.some(c => c.id === 'ps9') && ED.checkInvariants(G).length === 0); }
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
  T('B12', G.rows[2].closed && !!G.stars.lap4); }
{ const G = GB(); G.keys = 3; G.bStage = 'lantern'; G.rows[0].et = ['count']; G.rows[0].lap = 3; G.rows[0].ghost = 'fair'; row(G, 0, [N(5, 'blue'), N(1, 'red'), N(2, 'blue'), N(3, 'red'), N(4, 'blue'), N(6, 'red')]);
  hand(G, [N(9, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0 }); T('B13', G.over === 'win' && G.keys === 4); }
{ const G = GB(); G.rows[0].ghost = 'fair'; row(G, 2, [N(7, 'red'), N(1, 'blue'), N(2, 'red')]); hand(G, [N(9, 'blue'), N(3, 'green'), N(5)]);   // B4: the second card may fill a row, the waking comes after it
  const [a, b] = G.seats[0].hand.map(c => c.id); ED.play(G, { t: 'river', card: a }); const w = G.rows[2].et[1], m = ED.legalMoves(G).find(x => x.t === 'field' && x.card === b && x.row === 2 && x.wake === w);
  if (m) ED.play(G, m); T('B4-two-fill', !!m && G.woke.length === 1 && G.woke[0].id === w && G.cur === 1 && G.half === null); }
{ const d = ED.eternalDeck('count'); T('B14', d.length === 8 && d.filter(c => c.k === 'n').length === 6 && d.filter(c => c.k === 'p').length === 2); }
{ // card count: the 12 published Stage A decks
  const ids = ED.FAMILIES.flat(), all = ids.flatMap(id => ED.eternalDeck(id)), c = k => all.filter(x => x.k === k).length;
  const face = id => ED.eternalDeck(id).filter(x => x.k !== 'ab').map(x => x.k === 'p' ? 'P' : x.n + x.c.map(v => v[0]).join('')).join(' ');
  T('count', ids.every(id => ED.eternalDeck(id).length === 8) && all.length === 96 && c('n') === 81 && c('p') === 4 && c('ab') === 11, [all.length, c('n'), c('p'), c('ab')].join('/'));
  T('count-faces', face('ash') === '3g 6r 6y 7r 8r 8r 9r' && face('count') === '1r 3b 3g 3y 5r 8r P P' && face('maze') === '1r 2rg 4r 4rg 5rg 9r 9rg' && face('lantern') === '2g 2p 3p 6g 8g 9p P'); }
{ let badB = 0; for (let g = 0; g < 30; g++) { const G = GB({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); badB += ED.checkInvariants(G).length; } }
  T('B-invariants', badB === 0, badB + ' broken'); }

// --- invariants over whole games at every level + sweeps
{ let bad = 0, n = 0; for (const level of ['beginner', 'standard', 'expert']) for (let g = 0; g < 40; g++) { const G = ED.newGame({ seed: g + 1, players: 2 + g % 3, level, gentle: g % 5 === 0 }); let t = 0; while (!G.over && t++ < 500) { const m = B.best(G); if (!ED.play(G, m)) bad++; bad += ED.checkInvariants(G).length; n++; } if (!G.over) bad++; }
  T('invariants', bad === 0, bad + ' broken of ' + n); }
{ let bad = 0; for (let g = 0; g < 30; g++) { let r = g + 3; const G = ED.newGame({ seed: g + 1, players: 2 + g % 3, level: ['beginner', 'standard', 'expert'][g % 3] }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.randomMove(G, () => (r = r * 16807 % 2147483647) / 2147483647)); bad += ED.checkInvariants(G).length; } } T('invariants-random', bad === 0, bad + ' broken'); }

function rateChild(np, level, policy, N) {
  let w = 0, stars = 0; for (let g = 0; g < N; g++) { const G = B.playGame({ seed: g * 13 + 5, players: np, rseed: g + 9, policy, level: level.replace('gentle ', '').replace('B', 'beginner'), gentle: /gentle/.test(level), stage: level === 'B' ? 'B' : undefined }); if (G.over === 'win') w++; if (!G.over) throw new Error('game did not end'); stars += ED.nStars(G); }
  console.log(JSON.stringify({ np, level, policy, N, pct: Math.round(100 * w / N), stars: +(stars / N).toFixed(1) }));
}
(async () => {
  if (process.argv[2] !== '--rules') {   // rates are reported, not tuned: the rules decide how hard the game is. Random play must lose.
    const { execFile } = require('child_process'), QUICK = !!process.env.QUICK, jobs = [];
    for (const np of [4, 3, 2]) for (const level of ['gentle beginner', 'beginner', 'standard', 'expert']) { jobs.push([np, level, 'team', QUICK ? 4 : 16]); jobs.push([np, level, 'random', QUICK ? 30 : 200]); }
    for (const np of [2, 3, 4]) { jobs.push([np, 'B', 'random', QUICK ? 30 : 200]); jobs.push([np, 'B', 'bot', QUICK ? 30 : 200]); }
    const out = [], next = async () => { for (let j; (j = jobs.shift());) await new Promise(ok => execFile(process.execPath, [__filename, '--rate', ...j.map(String)], (e, so, se) => { if (e) T('rate ' + j.join(' '), false, (se || e.message).slice(0, 200)); else { const r = JSON.parse(so); out.push(r); if (r.policy === 'random') T('random ' + r.np + ' ' + r.level, r.pct <= 5, r.pct + '%'); } ok(); })); };
    await Promise.all([1, 2, 3, 4].map(next));
    for (const level of ['gentle beginner', 'beginner', 'standard', 'expert', 'B']) for (const policy of ['team', 'bot', 'random']) { const r = out.filter(x => x.level === level && x.policy === policy).sort((a, b) => a.np - b.np); if (r.length) console.log((level === 'B' ? 'Stage B' : level).padEnd(16) + policy.padEnd(8) + r.map(x => x.np + 'p ' + x.pct + '% (' + x.stars + ' stars, ' + x.N + ' games)').join('   ')); }
  }
  console.log((fail ? 'FAILED ' + fail : 'rules-test OK') + ' (' + n + ' checks)'); process.exit(fail ? 1 : 0);
})();
