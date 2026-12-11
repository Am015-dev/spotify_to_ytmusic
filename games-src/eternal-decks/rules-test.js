// Eternal Decks rules tests: one test per rule id of REAL-GAME-SPEC.md (R1..R48), then bot sweeps (random must lose, AI teammates win a fair share).
// Run: node rules-test.js        QUICK=1 node rules-test.js (smaller sweeps)
const ED = require('./src/engine.js'), B = require('./src/bot.js');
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
{ const G3 = G0({ players: 3 }), G4 = G0(); T('R5', G3.recipes.length === 7 && G3.recipes.includes('any1') && !G3.recipes.includes('any2') && G4.recipes.length === 8); }
{ const G = G0(); T('R6', G.rows.every(r => r.et.length === 3 && ED.openSpaces(r) === 3)); }
{ const G = G0(); T('R7', G.rows.map(r => r.rule).join() === 'up,down,free'); }
{ const G = G0(); T('R8', G.bonus.length === 3 && G.bonus.every(c => c.k === 'p') && G.lastLight); }
{ const G = G0(); T('R9', G.favors === 3 && G.recipes.length === 8 && Object.keys(ED.STARS).length === 6); }
{ const G = G0(); const d = Object.values(G.decks); const nums = d.flat().filter(c => c.k === 'n');
  T('R10', d.length === 9 && d.every(x => x.length === 8 && x.filter(c => c.k === 'ab').length === 1) && nums.length === 63 && nums.filter(c => c.c.length === 2).length === 18 && [6, 7, 8, 9].every(v => nums.filter(c => c.n === v).length === 9)); }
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
{ const G = G0(); row(G, 0, [N(7, 'blue')]); const a = fld(G, P(), 0); row(G, 0, [N(7, 'blue'), P()]); const b = fld(G, P(), 0) && fld(G, N(8, 'blue'), 0) && !fld(G, N(6, 'red'), 0);
  T('R20', a && b, 'prism'); }
{ const G = G0(); G.woke = [{ id: 'ash', gem: null }, { id: 'mirror', gem: null }, { id: 'brew', gem: null }];
  const a = !fld(G, N(1, 'blue'), 2) && !fld(G, N(3, 'red'), 2) && !fld(G, N(3, 'red', 'green'), 2) && !fld(G, P(), 2) && fld(G, N(3, 'blue'), 2);
  hand(G, [N(1, 'blue')]); const b = has(G, m => m.t === 'river'); G.woke[0].gem = 'any2'; T('R21', a && b && fld(G, N(1, 'blue'), 2)); }
// --- waking
{ const G = G0(); row(G, 2, [N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]);
  const opts = ED.legalMoves(G).filter(m => m.t === 'field' && m.row === 2).map(m => m.wake).sort().join();
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'maze' }); T('R22', opts === 'coil,maze,mirror' && G.woke[0].id === 'maze'); }
{ const G = G0(); row(G, 2, [N(1, 'blue'), N(2, 'red')]); const S = hand(G, [N(3, 'green')]); const d0 = S.deck.length;
  ED.play(G, { t: 'field', card: S.hand[0].id, row: 2, wake: 'coil' }); T('R23', G.woke.length === 1 && S.deck.length + S.hand.length === d0 + 8 && G.decks.coil.length === 0 && G.seats[1].deck.length === 2); }
{ const G = G0(); row(G, 2, [N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]); const dc = G.discard.length;
  ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'maze' }); T('R24', G.rows[2].cards.length === 0 && G.discard.length === dc + 3 && G.rows[2].et.join() === 'mirror,coil' && ED.openSpaces(G.rows[2]) === 4 && G.rows[2].lap === 1); }
{ const G = G0(); row(G, 2, [N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'mirror' });
  T('R25', ED.cursed(G, N(5, 'red')) && !ED.cursed(G, N(5, 'blue'))); }
{ let ok = true;
  for (const r of [0, 1, 2]) { const G = G0(); G.rows[r].et = []; G.rows[r].lap = 3; G.favors = 1; G.rows[r].rule = 'free';
    row(G, r, [N(1, 'blue'), N(2, 'red'), N(3, 'blue'), N(4, 'red'), N(5, 'blue')]); hand(G, [N(9, 'green')]);
    ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: r, bonusRow: r === 0 ? 1 : undefined });
    ok = ok && G.rows[r].closed && G.rows[r].cards.length === 6 && !fld(G, N(7, 'yellow'), r);
    if (r === 2) ok = ok && !!G.stars.lap4; if (r === 1) ok = ok && G.favors === 3; if (r === 0) ok = ok && G.rows[1].rule === 'free'; }
  T('R26', ok); }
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
  T('R40', G.rows[0].cards[1].card.ab === 'maze' && G.seats[0].hand.some(c => c.id === x.id) && fld(G, N(3, 'blue'), 0)); }
{ const G = G0(); G.river = [N(1), N(2), N(3)]; const ids = G.river.slice(1).map(c => c.id); hand(G, [AB('coil')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, take: ids });
  T('R41', G.river.length === 1 && ids.every(id => G.seats[0].hand.some(c => c.id === id))); }
// --- stars
function gemTo(slot, rec) { const G = G0(); for (let i = 0; i <= slot; i++) G.woke.push({ id: ED.ROWS[i % 3][Math.floor(i / 3)], gem: i < slot ? 'x' : null }); const S = hand(G, [N(1), N(5, 'blue'), N(9)]);
  ED.play(G, rec === 'r159' ? { t: 'gem', rec, cards: S.hand.map(c => c.id), to: slot } : { t: 'gem', rec: 'n19', cards: [S.hand[0].id], to: slot }); return G; }
T('R42', !!gemTo(2).stars.g13 && !gemTo(2).stars.g46);
T('R43', !!gemTo(4).stars.g46 && !gemTo(6).stars.g46);
{ const G = G0(); G.woke = ['ash', 'salt', 'lantern', 'bones', 'brew', 'mirror', 'maze', 'coil'].map(id => ({ id, gem: 'x' })); G.rows[0].et = ['crown']; G.rows[0].lap = 2;
  row(G, 0, [N(1), N(2, 'blue'), N(3), N(4, 'blue')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'crown' }); T('R44', !!G.stars.e9); }
T('R45', !!gemTo(6, 'r159').stars.r159 && !gemTo(6).stars.r159);
{ const G = G0(); G.rows[2].et = []; G.rows[2].lap = 3; row(G, 2, [N(1, 'blue'), N(2), N(3, 'blue'), N(4), N(5, 'blue')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 }); T('R46', !!G.stars.lap4); }
{ const G = G0(); G.crown = [AB('crown'), AB('crown')]; hand(G, [AB('crown')]); ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id }); T('R47', !!G.stars.crown3); }
{ const G = G0(); ED.setDisc(G, 2, 0, 1); const turn = G.turn; B.signal(G, 1); T('R48', G.seats[2].discs[0] === 1 && G.turn === turn && G.seats[1].discs[0] !== undefined); }

// --- invariants over whole games + sweeps
const QUICK = !!process.env.QUICK, NG = QUICK ? 30 : 200, NS = QUICK ? 6 : 30;
let bad = 0; for (let g = 0; g < 40; g++) { const G = ED.newGame({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); bad += ED.checkInvariants(G).length; } }
T('invariants', bad === 0, bad + ' broken');
const rate = (np, policy, N, o) => { let w = 0; for (let g = 0; g < N; g++) if (B.playGame(Object.assign({ seed: g * 13 + 5, players: np, rseed: g + 9, policy }, o)).over === 'win') w++; return Math.round(100 * w / N); };
const out = [];
for (const np of [2, 3, 4]) {
  const r = rate(np, 'random', NG), h = rate(np, 'bot', NG), s = rate(np, 'team', np === 4 ? NS : NG);
  out.push(np + 'p random ' + r + '% (' + NG + ' games), habits ' + h + '% (' + NG + '), in-game AI team ' + s + '% (' + (np === 4 ? NS : NG) + ')');
  T('random-' + np, r <= 5, 'random wins ' + r + '%');
  T('ai-' + np, s >= 40 && s <= 75, 'AI team wins ' + s + '% (band 40-75)');
}
console.log(out.join('\n'));
console.log((fail ? 'FAILED ' + fail : 'rules-test OK') + ' (' + n + ' checks)'); process.exit(fail ? 1 : 0);
