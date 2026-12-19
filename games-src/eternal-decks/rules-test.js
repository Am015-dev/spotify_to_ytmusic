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
// owner note 20261219-170402 "rules do not apply": a Mazehorn counts as a Prism on the Field (R40), so an uncovered Brewmother curse (no Prisms, R21) blocks the swap; a Gem lifts it
{ const G = G0(); row(G, 0, [N(2), N(5, 'blue')]); G.woke = [{ id: 'brew', gem: null, by: 0 }]; hand(G, [AB('maze')]);
  const a = !has(G, m => m.t === 'ab') && !ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, row: 0, idx: 1 }) && G.rows[0].cards[1].card.k === 'n';
  G.woke[0].gem = 'any2'; T('R40b', a && has(G, m => m.t === 'ab' && m.row === 0), 'Mazehorn swap under the no-Prism curse'); }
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

// --- Stage B (REAL-GAME-SPEC.md B1-B14; engine option stage:'B', off by default)
const GB = o => ED.newGame(Object.assign({ seed: 5, stage: 'B' }, o));
{ const G = GB(); T('B1', G.keys === 0 && G.bStage === null && !G0().stage); }
{ const G = GB(); T('B2', G.rows.map(r => r.rule).join() === 'ghost,down,free' && G.rows[0].et.length === 4 && G.rows[1].et.join() === 'ash,salt,crown' && G.rows[2].et.join() === 'mirror,maze,coil' && ED.openSpaces(G.rows[0]) === 2); }
{ const G = GB(); T('B3', G.ghost.slice().sort().join() === 'fair,keep,mist,thorn' && G.rows[0].ghost === G.ghost[0]); }
{ const G = GB(); G.rows[0].et = ['count']; const g = k => { G.rows[0].ghost = k; };
  g('keep'); row(G, 0, [N(3, 'red')]); const k = fld(G, N(5, 'red'), 0) && fld(G, N(5, 'purple'), 0) && !fld(G, N(5, 'blue'), 0) && !fld(G, N(2, 'red'), 0);
  row(G, 0, [N(3, 'red'), N(4, 'purple')]); const k2 = fld(G, N(6, 'red'), 0) && !fld(G, N(6, 'blue'), 0);   // purple never resets the colour (FAQ)
  g('mist'); row(G, 0, [N(4, 'red')]); const m = fld(G, N(4, 'blue'), 0) && !fld(G, N(4, 'red'), 0) && !fld(G, N(5, 'blue'), 0);
  g('thorn'); row(G, 0, [N(4, 'green')]); const t = fld(G, N(7, 'green'), 0) && fld(G, N(1, 'green'), 0) && !fld(G, N(6, 'green'), 0) && !fld(G, N(8, 'blue'), 0);
  g('fair'); row(G, 0, [N(4, 'green')]); const f = fld(G, N(2, 'red'), 0) && !fld(G, N(2, 'green'), 0) && !fld(G, N(4, 'red'), 0);
  T('B4', k && k2 && m && t && f && ED.ghostWhy(G.rows[0], N(4, 'red'), false).code === 'same'); }
{ const G = GB(); G.rows[0].ghost = 'fair'; row(G, 0, [N(1, 'red')]); hand(G, [N(9, 'blue')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'hex' });
  T('B5', G.keys === 1 && G.bStage === 'hex' && G.woke.length === 0 && G.rows[0].et.length === 3 && G.seats[0].deck.slice(-8).every(c => c.id.startsWith('hex')) && G.rows[0].ghost === G.ghost[1]); }
{ const G = GB(); G.bStage = 'count'; T('B6', !fld(G, N(3, 'purple'), 2) && fld(G, N(3, 'red'), 2) && ED.fieldWhy(G, N(3, 'purple'), 2).w === 'B'); G.bGem = 'b2'; T('B6b', fld(G, N(3, 'purple'), 2)); }
{ const G = GB(); G.bStage = 'shade'; const S = hand(G, [N(4, 'red'), N(2), N(8, 'blue')]); const ms = ED.legalMoves(G).filter(m => m.to === 'B');
  T('B7', ms.some(m => m.rec === 'b4' && m.cards.length === 1) && ms.some(m => m.rec === 'b2') && !ms.some(m => m.rec === 'b4' && m.cards[0] !== S.hand[0].id));
  ED.play(G, ms.find(m => m.rec === 'b4')); T('B7b', G.bGem === 'b4' && G.river.length === 1 && !G.used.b4 && !ED.legalMoves(G).some(m => m.to === 'B')); }
{ const G = GB(); G.bStage = 'shade'; G.bGem = 'b2'; G.bBy = 1; G.keys = 1; G.rows[0].et = ['warden', 'hex', 'count']; G.rows[0].lap = 1; row(G, 0, [N(1, 'red'), N(2, 'blue')]); G.rows[0].ghost = 'fair';
  hand(G, [N(7, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0, wake: 'count' });
  T('B8', G.bStage === 'count' && G.bGem === null && G.woke.length === 1 && G.woke[0].id === 'shade' && G.woke[0].gem === null && G.keys === 2 && !fld(G, N(5, 'red'), 2)); }
{ const G = GB(); hand(G, [AB('crown')]); G.seats[0].hand[0].of = 'ash'; ED.play(G, { t: 'ab', card: G.seats[0].hand[0].id, pick: 3 });
  T('B9', G.crown.length === 0 && G.discard.length === 1 && G.seats[0].hand.some(c => c.id === 'ps3') && G.purple.length === 8); }
{ const G = GB(); for (let i = 0; i < 7; i++) G.woke.push({ id: 'ash', gem: i < 6 ? 'x' : null }); hand(G, [N(1), N(5, 'blue'), N(9)]);
  ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'r159' && m.to === 6));
  T('B10', !!G.stars.g79 && !!G.stars.r159 && Object.keys(ED.STARS_B).length === 4 && !G0().stars.g79); }
{ const G = GB(); G.woke.push({ id: 'ash', gem: null }); hand(G, [N(2), N(3, 'blue')]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'gem' && m.rec === 'any2'));
  T('B11', G.purple.length === 8 && !G.purple.some(c => c.n === 9) && ED.checkInvariants(G).length === 0); }
{ const G = GB(); G.rows[2].et = []; G.rows[2].lap = 3; row(G, 2, [N(1, 'blue'), N(2), N(3, 'blue'), N(4), N(5, 'blue')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 });
  T('B12', G.rows[2].closed && !G.stars.lap4); }
{ const G = GB(); G.keys = 3; G.bStage = 'shade'; G.rows[0].et = ['count']; G.rows[0].lap = 3; G.rows[0].ghost = 'fair'; row(G, 0, [N(1, 'red'), N(2, 'blue'), N(3, 'red'), N(4, 'blue')]);
  hand(G, [N(9, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 0 }); T('B13', G.over === 'win' && G.keys === 4); }
{ const d = ED.eternalDeck('count', 12); T('B14', d.length === 8 && d.every(c => c.k === 'n')); }
{ let badB = 0; for (let g = 0; g < 30; g++) { const G = GB({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); badB += ED.checkInvariants(G).length; } }
  T('B-invariants', badB === 0, badB + ' broken'); }

// --- Stage C (REAL-GAME-SPEC.md C1-C8; engine option stage:'C', off by default)
const GC = o => ED.newGame(Object.assign({ seed: 5, stage: 'C' }, o));
const finish = (G, r, cards, last) => { G.rows[r].et = G.rows[r].et.slice(0, 1); G.rows[r].lap = 2; row(G, r, cards); hand(G, [last]); ED.play(G, { t: 'field', card: last.id, row: r }); };
{ const G = GC(); T('C1', G.keys === 0 && !G0().stage && Object.keys(G.puz).length === 0 && Object.keys(ED.PUZZLES).length === 4 && G.rows.map(r => r.rule).join() === 'up,down,free'); }
{ const G = GC(); T('C2', G.rows[0].et.join() === 'ash,salt,crown' && G.rows[2].et.join() === 'mirror,maze,coil' && G.rows.every(r => !r.ghost)); }
{ const H = GC(); H.woke.push({ id: 'ash', gem: null }); hand(H, [N(2), N(3, 'blue')]); ED.play(H, ED.legalMoves(H).find(m => m.t === 'gem' && m.rec === 'any2'));
  T('C3', H.purple.length === 8 && H.seats[0].hand.some(c => c.n === 9 && c.c[0] === 'purple') && ED.checkInvariants(H).length === 0 && H.over !== 'win'); }
{ const G = GC(); finish(G, 2, [N(2, 'red'), N(3, 'blue'), N(7, 'red'), N(8, 'blue')], N(1, 'red'));   // no riddle fits
  const a = G.keys === 0; const H = GC(); finish(H, 2, [N(1, 'red'), N(2, 'blue'), N(3, 'red'), N(4, 'blue')], N(9, 'green'));
  T('C4', a && H.keys === 1 && !!H.puz.ladder && !H.puz.twins && H.rows[2].cards.length === 0, 'keys ' + H.keys); }
{ const G = GC(); G.rows[2].lap = 2; G.rows[2].et = ['coil']; row(G, 2, [N(4, 'red'), N(5, 'blue'), N(2, 'green'), N(7, 'red'), N(9, 'blue')]); const t = ED.PUZZLES.ladder.test;
  const W = a => a.map(card => ({ card }));
  T('C5', t(W([N(4), N(5, 'blue'), N(6)])) && t(W([N(2), N(9), N(6), N(5, 'blue'), N(4)])) && !t(W([N(4), N(5, 'blue')])) && !t(W([N(4), N(6, 'blue'), N(8), N(9)])) && !t(W([N(4), N(5, 'blue'), P(), N(6), N(7)])) && G.rows[2].cards.length === 5); }
{ const t = ED.PUZZLES.rainbow.test, W = a => a.map(card => ({ card })); T('C6', t(W([N(1, 'red'), N(2, 'blue'), N(3, 'green'), N(4, 'yellow'), N(5, 'purple')])) && t(W([N(1, 'red', 'green'), N(2, 'blue', 'yellow'), N(3, 'purple')])) && !t(W([N(1, 'red'), N(2, 'blue'), N(3, 'green'), N(4, 'yellow')])) && !t(W([N(1, 'red'), N(2, 'red'), N(3, 'blue'), N(4, 'green'), N(5, 'yellow'), P()]))); }
{ const t = ED.PUZZLES.twins.test, W = a => a.map(card => ({ card })); T('C7', t(W([N(4, 'red'), N(6, 'blue'), N(4, 'green')])) && !t(W([N(4, 'red'), N(6, 'blue'), N(5, 'green')])) && !t(W([P(), P()]))); }
{ const t = ED.PUZZLES.tide.test, W = a => a.map(card => ({ card })); T('C8', t(W([N(6), N(9, 'blue'), N(7, 'green'), N(8)])) && !t(W([N(6), N(4, 'blue'), N(7, 'green'), N(8)])) && !t(W([N(6), N(9, 'blue'), N(7, 'green')])) && !t(W([N(6), N(9, 'blue'), N(7, 'green'), P()])) && ED.puzzleHits(GB(), { cards: [] }).length === 0); }
{ const G = GC(); G.keys = 3; G.puz = { ladder: 1, rainbow: 1, twins: 1 }; finish(G, 2, [N(6, 'red'), N(7, 'blue'), N(8, 'green'), N(7, 'yellow')], N(9, 'red', 'green'));
  T('C9', G.keys === 4 && G.over === 'win', G.over + ' ' + G.keys); }
{ let badC = 0; for (let g = 0; g < 30; g++) { const G = GC({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); badC += ED.checkInvariants(G).length; } }
  T('C-invariants', badC === 0, badC + ' broken'); }

// --- Stage D (REAL-GAME-SPEC.md D1-D8; engine option stage:'D', off by default)
const GD = o => ED.newGame(Object.assign({ seed: 5, stage: 'D' }, o));
{ const G = GD(); T('D1', G.hp === 22 && G.hpMax === 22 && !G0().stage && G.rows.map(r => r.rule).join() === 'up,down,free' && G.rows[0].et.length === 3); }
{ const G = GD(); G.stars = { g13: 1, lap4: 1, e9: 1 }; G.seats[0].hand = [N(2), N(3), N(4)]; ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); T('D2', !G.over && G.hp === 22); }
{ const G = GD(); row(G, 2, [N(1, 'blue'), N(2, 'red')]); hand(G, [N(3, 'green')]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2, wake: 'maze' }); T('D3', G.hp === 21); }
{ const G = GD(); G.woke = [{ id: 'coil', gem: null }]; hand(G, [N(9)]); ED.play(G, { t: 'gem', rec: 'n19', cards: [G.seats[0].hand[0].id], to: 0 }); T('D4', G.hp === 21); }
{ const G = GD(); G.rows[2].et = []; G.rows[2].lap = 3; row(G, 2, [N(1, 'blue'), N(2), N(3, 'blue'), N(4), N(5, 'blue')]); hand(G, [N(9)]); ED.play(G, { t: 'field', card: G.seats[0].hand[0].id, row: 2 }); T('D5', G.hp === 20); }
{ const G = GD(); G.hp = 10; G.river = [N(1), N(2), N(3), N(4)]; hand(G, [N(5), N(6)]); ED.play(G, { t: 'river', card: G.seats[0].hand[0].id }); const a = G.hp === 11;
  const H = GD(); H.river = [N(1), N(2), N(3), N(4)]; hand(H, [N(5), N(6)]); ED.play(H, { t: 'river', card: H.seats[0].hand[0].id }); T('D6', a && H.hp === 22, 'heal'); }
{ const G = GD(); const S = hand(G, [N(4), N(4, 'blue'), N(7)]); const ms = ED.legalMoves(G).filter(m => m.t === 'strike'); T('D7', ms.length === 1 && ms[0].cards.length === 2 && !ED.legalMoves(GB()).some(m => m.t === 'strike') && !ED.legalMoves(G0()).some(m => m.t === 'strike'));
  ED.play(G, ms[0]); T('D7b', G.hp === 20 && G.river.length === 2 && ED.checkInvariants(G).length === 0 && !ED.isLegal(G, { t: 'strike', cards: ['x', 'y'], card: 'x' })); }
{ const G = GD(); G.hp = 2; G.seats[1].hand = []; G.seats[1].deck = []; hand(G, [N(4), N(4, 'blue'), N(7)]); ED.play(G, ED.legalMoves(G).find(m => m.t === 'strike')); T('D8', G.over === 'win' && G.hp === 0, G.over + ' ' + G.hp); }
{ let badD = 0; for (let g = 0; g < 30; g++) { const G = GD({ seed: g + 1, players: 2 + g % 3 }); let t = 0; while (!G.over && t++ < 500) { ED.play(G, B.best(G)); badD += ED.checkInvariants(G).length; } }
  T('D-invariants', badD === 0, badD + ' broken'); }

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
  T('ai-' + np, s >= 40 && s <= 70, 'AI team wins ' + s + '% (band 40-70)');
}
for (const np of [2, 3, 4]) {   // Stage B: random must lose; the AI rates are reported (Stage B is off in the UI until it is tuned)
  const r = rate(np, 'random', NG, { stage: 'B' }), h = rate(np, 'bot', NG, { stage: 'B' });
  out.push('Stage B ' + np + 'p random ' + r + '%, habits ' + h + '% (' + NG + ' games)'); T('B-random-' + np, r <= 5, 'random wins ' + r + '%');
}
for (const np of [2, 3, 4]) {   // Stage C: random must lose; the AI team must land in the band (Stage C is off in the UI until it has screens)
  const r = rate(np, 'random', NG, { stage: 'C' }), s = rate(np, 'team', np === 4 ? NS : NG, { stage: 'C' });
  out.push('Stage C ' + np + 'p random ' + r + '%, AI team ' + s + '% (' + (np === 4 ? NS : NG) + ' games)'); T('C-random-' + np, r <= 5, 'random wins ' + r + '%'); T('C-ai-' + np, s >= 40 && s <= 70, 'Stage C AI team wins ' + s + '% (band 40-70)');
}
for (const np of [2, 3, 4]) {   // Stage D: random must lose; the AI team must land in the band
  const r = rate(np, 'random', NG, { stage: 'D' }), s = rate(np, 'team', np === 4 ? NS : NG, { stage: 'D' });
  out.push('Stage D ' + np + 'p random ' + r + '%, AI team ' + s + '% (' + (np === 4 ? NS : NG) + ' games)'); T('D-random-' + np, r <= 5, 'random wins ' + r + '%'); T('D-ai-' + np, s >= 40 && s <= 70, 'Stage D AI team wins ' + s + '% (band 40-70)');
}
console.log(out.join('\n'));
console.log((fail ? 'FAILED ' + fail : 'rules-test OK') + ' (' + n + ' checks)'); process.exit(fail ? 1 : 0);
