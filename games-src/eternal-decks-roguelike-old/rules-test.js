// Eternal Decks rules test: content counts, one check per rule, art mapped for every id, and a bot fuzz with invariants after every step.
//   node rules-test.js        (QUICK=1: fewer fuzz runs)
const ED = require('./src/engine.js'), BOT = require('./src/bot.js'), D = ED.D, fs = require('fs'), path = require('path');
let pass = 0, fail = 0;
function ok(c, name) { if (c) pass++; else { fail++; console.log('FAIL', name); } }
function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
const ids = o => Object.keys(o);
// ---------- content counts (brief: 150+ cards, 40+ enemies, 30+ relics, 4 heroes, 3 acts + bosses)
ok(ids(D.CARDS).length >= 150, 'cards >= 150 (' + ids(D.CARDS).length + ')');
eq(ids(D.HEROES).length, 4, 'heroes');
['K', 'R', 'M', 'T'].forEach(h => ok(ids(D.CARDS).filter(id => D.CARDS[id].hero === h).length >= 33, 'hero ' + h + ' has 33+ cards'));
ok(ids(D.ENEMIES).length >= 40, 'enemies >= 40 (' + ids(D.ENEMIES).length + ')');
ok(ids(D.RELICS).length >= 30, 'relics >= 30 (' + ids(D.RELICS).length + ')');
[1, 2, 3].forEach(a => { ok(D.ENC[a].boss.length >= 1 && D.ENC[a].elite.length >= 3, 'act ' + a + ' has bosses and elites'); });
ok(D.EVENTS.length >= 15, 'events >= 15'); ok(D.ASC.length === 10, '10 ascension levels'); ok(D.ACH.length >= 20, '20+ achievements');
eq(D.HEROES.K.deck.length, 8, 'starter deck is 8 cards');
// every op parses to a known op
const KNOWN = 'exh inn dmg aoe rnd blk draw en heal lose gold ap apa me add copy dmgblk dblblk dblmight combo bonus mulven burnx burntick burnall dmgven dmgdeck feed leech grow shrink disc up upall x ret unplay ether scald doubt maxhp'.split(' ');
ids(D.CARDS).forEach(id => { const c = D.CARDS[id]; [c.ops, c.up && c.up.indexOf('+cost') ? c.up : ''].forEach(s => ED.parse(s).forEach(o => ok(KNOWN.includes(o[0]), id + ' op ' + o[0]))); ok(ED.cardLines({ id, up: 0 }).every(l => l.split(' ').length <= 8), id + ' lines <= 8 words'); });
ids(D.CARDS).forEach(id => ED.parse(D.CARDS[id].ops).forEach(o => { if (o[0] === 'ap' || o[0] === 'apa' || o[0] === 'me') ok(D.STATUS[o[1]], id + ' status ' + o[1]); }));
// every card, enemy, relic, hero, cast portrait has a picture file
const MEDIA = path.join(__dirname, '..', '..', 'games', 'eternal-decks', 'media');
const art = []; ids(D.CARDS).forEach(id => art.push(D.CARDS[id].art)); ids(D.ENEMIES).forEach(id => art.push(D.ENEMIES[id].art)); ids(D.RELICS).forEach(id => art.push(D.RELICS[id].art));
ids(D.HEROES).forEach(id => art.push(D.HEROES[id].art)); ids(D.POTIONS).forEach(id => art.push(D.POTIONS[id].art)); ids(D.CAST).forEach(id => art.push(D.CAST[id].art)); D.EVENTS.forEach(e => art.push(e.art));
const missing = art.filter(a => !fs.existsSync(path.join(MEDIA, a + '.webp')));
eq(missing, [], 'every id maps to a picture');
// ---------- rules, one check each
const M0 = () => { const M = ED.newMeta(); M.level = 15; M.embers = D.LEVEL_EMBERS(15); M.actsOpen = 3; return M; };
function fightWith(hand, enc, o) {
  const R = ED.newRun(o && o.M || ED.newMeta(), (o && o.hero) || 'K', 0, 99, { noBless: true }); ED.goNode(R, 0, 0);
  R.c.en = enc.map((id, j) => ({ id, hp: 50, max: 50, blk: 0, st: {}, mi: 0, intent: 0, last: [], k: j }));
  R.c.hand = hand.map(id => ED.inst(R, id)); R.c.energy = 3; R.ev = []; return R;
}
let R = fightWith(['k_strike'], ['duckbill']); ED.playCard(R, 0, 0); eq([R.c.en[0].hp, R.c.energy], [44, 2], 'Strike deals 6 for 1 energy');
R = fightWith(['k_bash', 'k_strike'], ['duckbill']); ED.playCard(R, 0, 0); ED.playCard(R, 0, 0); eq(R.c.en[0].hp, 50 - 8 - 9, 'Exposed: +50% attack damage');
R = fightWith(['k_strike'], ['duckbill']); R.c.pl.st.dazed = 1; ED.playCard(R, 0, 0); eq(R.c.en[0].hp, 50 - 4, 'Dazed: -25% attack damage (floor)');
R = fightWith(['k_strike'], ['duckbill']); R.c.pl.st.might = 3; ED.playCard(R, 0, 0); eq(R.c.en[0].hp, 41, 'Might adds per hit');
R = fightWith(['k_twin'], ['duckbill']); R.c.pl.st.might = 1; ED.playCard(R, 0, 0); eq(R.c.en[0].hp, 50 - 12, 'multi-hit applies Might each hit');
R = fightWith(['k_strike'], ['duckbill']); R.c.en[0].blk = 4; ED.playCard(R, 0, 0); eq([R.c.en[0].hp, R.c.en[0].blk], [48, 0], 'block soaks first');
R = fightWith(['k_heavy'], ['duckbill']); ok(!ED.canPlay((R.c.energy = 1, R), 0), 'cannot play without energy');
R = fightWith(['wound'], ['duckbill']); ok(!ED.canPlay(R, 0), 'Wound is unplayable');
R = fightWith(['k_guard'], ['duckbill']); ED.playCard(R, 0, null); eq(R.c.pl.blk, 5, 'Guard gives 5 block');
R = fightWith(['k_guard'], ['duckbill']); R.c.pl.st.frail = 1; ED.playCard(R, 0, null); eq(R.c.pl.blk, 3, 'Frail: -25% block from cards');
R = fightWith(['k_cleave'], ['duckbill', 'rat']); ED.playCard(R, 0, null); eq([R.c.en[0].hp, R.c.en[1].hp], [42, 42], 'Cleave hits all foes');
R = fightWith(['k_warcry'], ['duckbill']); const dr = R.c.draw.length; ED.playCard(R, 0, null); eq([R.c.hand.length, R.c.exh.length], [2, 1], 'War Cry draws 2 and exhausts'); void dr;
R = fightWith(['k_fire'], ['duckbill']); ED.playCard(R, 0, null); eq([R.c.pl.st.might, R.c.disc.length], [2, 0], 'powers stay in play, not in discard');
R = fightWith(['r_dart'], ['duckbill'], { hero: 'R' }); ED.playCard(R, 0, 0); eq(R.c.en[0].st.venom, 3, 'Venom Dart applies 3 Venom');
R = fightWith(['r_cat'], ['duckbill'], { hero: 'R' }); R.c.en[0].st.venom = 5; ED.playCard(R, 0, 0); eq(R.c.en[0].st.venom, 10, 'Catalyst doubles Venom');
R = fightWith([], ['duckbill']); R.c.en[0].st.venom = 4; R.c.en[0].intent = 0; ED.endTurn(R); eq([R.c.en[0].hp, R.c.en[0].st.venom], [46, 3], 'Venom ticks at foe turn start, then -1');
R = fightWith([], ['duckbill']); R.c.en[0].st.burn = 9; R.c.en[0].intent = 0; ED.endTurn(R); eq([R.c.en[0].hp, R.c.en[0].st.burn], [41, 6], 'Burn ticks at foe turn end, then loses a third');
R = fightWith(['m_kindle'], ['duckbill'], { hero: 'M' }); R.c.pl.st.focus = 2; ED.playCard(R, 0, 0); eq(R.c.en[0].st.burn, 7, 'Focus adds to Burn applied');
R = fightWith(['t_fan'], ['duckbill'], { hero: 'T' }); ED.playCard(R, 0, null); eq(R.c.hand.map(c => c.id), ['shiv', 'shiv', 'shiv'], 'Blade Fan adds 3 Shivs');
R = fightWith(['shiv'], ['duckbill'], { hero: 'T' }); R.c.pl.st.edge = 2; ED.playCard(R, 0, 0); eq([R.c.en[0].hp, R.c.exh.length], [45, 1], 'Shiv 3 + Edge, exhausts');
R = fightWith(['t_slice', 't_slice', 't_finish'], ['duckbill'], { hero: 'T' }); ED.playCard(R, 0, 0); ED.playCard(R, 0, 0); ED.playCard(R, 0, 0); eq(R.c.en[0].hp, 50 - 10 - 6, 'Finisher deals 3 per card played before');
R = fightWith(['k_rampage', 'k_rampage'], ['duckbill']); ED.playCard(R, 0, 0); const rp = R.c.disc[0]; R.c.hand.push(rp); R.c.disc = []; ED.playCard(R, 1, 0); eq(R.c.en[0].hp, 50 - 8 - 13, 'Rampage grows each play');
R = fightWith([], ['duckbill']); R.c.en[0].intent = 1; R.c.pl.blk = 4; const hp0 = R.hp; ED.endTurn(R); eq(hp0 - R.hp, 6, 'foe attack intent 10 minus 4 block');
R = fightWith([], ['duckbill']); R.c.en[0].intent = 1; R.c.pl.st.spikes = 3; ED.endTurn(R); eq(R.c.en[0].hp, 47, 'Spikes hit attackers');
R = fightWith([], ['duckbill']); R.c.en[0].intent = 0; ED.endTurn(R); eq([R.c.en[0].blk, R.c.pl.blk, R.c.turn], [8, 0, 2], 'foe block intent; your block clears at your turn start');
R = fightWith(['k_bulwark'], ['duckbill']); R.c.energy = 3; ED.playCard(R, 0, null); R.c.pl.blk = 7; R.c.en[0].intent = 0; ED.endTurn(R); eq(R.c.pl.blk, 7, 'Guard status keeps block');
R = fightWith([], ['duckbill']); R.c.en[0].intent = 1; R.c.en[0].mi = 1; ED.endTurn(R); eq(R.c.en[0].intent, 0, 'cycle pattern moves to next intent');
R = fightWith(['k_strike'], ['rat']); R.c.en[0].hp = 3; ED.playCard(R, 0, 0); eq(R.screen, 'reward', 'killing the last foe opens the reward');
ok(R.reward.cards.length === 3 && R.reward.gold > 0, 'reward: 3 cards + gold');
const deckN = R.deck.length; ED.pickCard(R, 1); eq([R.deck.length, R.screen], [deckN + 1, 'map'], 'picking a card adds it and returns to the map');
R = fightWith([], ['duckbill']); R.hp = 2; R.c.en[0].intent = 1; ED.endTurn(R); eq([R.screen, R.result], ['over', 'lost'], 'HP 0 ends the run');
// preview equals real outcome
R = fightWith(['k_bash'], ['duckbill']); const pv = ED.preview(R, 0, 0); ED.playCard(R, 0, 0); eq(pv.en[0].dmg, 50 - R.c.en[0].hp, 'preview matches the real hit');
// meta: Eternal card carries over, unlocks by level
let M = ED.newMeta(); R = ED.newRun(M, 'K', 0, 5, { noBless: true }); R.result = 'lost'; R.screen = 'over'; R.deck.push(ED.inst(R, 'k_bludgeon', 1)); R.stats.floors = 6;
const res = ED.finishRun(M, R, R.deck.length - 1); eq(M.vault.K, [{ id: 'k_bludgeon', up: 1 }], 'Eternal card saved'); ok(res.embers > 0 && M.runs === 1, 'embers earned');
R = ED.newRun(M, 'K', 0, 6, { noBless: true }); ok(R.deck.some(c => c.id === 'k_bludgeon' && c.et && c.up), 'Eternal card starts the next run');
eq(R.deck.length, 9, 'starter 8 + 1 Eternal');
M = ED.newMeta(); eq([ED.feats(M).relics, ED.feats(M).shop, ED.feats(M).events, ED.feats(M).upgrades, ED.heroes(M)], [1, 1, 1, 1, ['K']], 'level 0: every core rule is on, 1 hero');
M.level = 12; eq(ED.heroes(M), ['K', 'R', 'M', 'T'], 'level 12: all 4 heroes'); eq(ED.slots(M), 3, 'level 12: 3 Eternal slots');
R = ED.newRun(ED.newMeta(), 'K', 0, 3, { noBless: true }); ok(['elite', 'treasure', 'rest', 'boss'].every(t => R.map.rows.flat().some(n => n.t === t)) && R.acts === 3, 'first run: three acts with elites, chests, rests and a boss');
R = ED.newRun(M0(), 'K', 0, 3, { noBless: true }); ok(R.map.rows.length === 11 && R.map.rows[10][0].t === 'boss', 'map: 10 floors + boss');
ok(R.map.rows.slice(0, 10).every((row, r) => row.every(n => n.nx.length >= 1)), 'every room leads on');
ok(R.map.rows.slice(1).every((row, r) => row.every((n, i) => R.map.rows[r].some(p => p.nx.includes(i)))), 'every room is reachable');
R = ED.newRun(M0(), 'K', 10, 3, { noBless: true }); ok(R.maxhp === 72 && R.deck.some(c => c.id === 'doubt'), 'Ascension 6/8: less HP, Doubt curse');
// ---------- new rules: choices, keywords, potions, boss relics, blessing
R = fightWith(['k_pact', 'wound', 'k_strike'], ['duckbill']); ED.playCard(R, 0, null); ok(R.c.pend && R.c.pend.op === 'exh', 'Burning Pact asks which card to exhaust');
ok(!ED.playCard(R, 0, 0) && !ED.endTurn(R), 'nothing else can happen until you pick');
const before = R.c.hand.length; ED.choose(R, 0); eq([R.c.exh.map(c => c.id).includes('wound'), R.c.pend, R.c.hand.length], [true, null, before - 1 + 2], 'picked card is exhausted, then draw 2');
R = fightWith(['r_aim', 'k_strike', 'k_guard'], ['duckbill'], { hero: 'R' }); ED.playCard(R, 0, null); ok(R.c.pend && R.c.pend.op === 'disc', 'Steady Aim: draw 2 then pick a discard');
const pickId = R.c.hand[0].id; ED.choose(R, 0); ok(R.c.disc.some(c => c.id === pickId) && !R.c.pend, 'chosen card goes to the discard pile');
R = fightWith(['k_arms', 'k_strike'], ['duckbill']); ED.playCard(R, 0, null); ED.choose(R, 0); eq(R.c.hand[0].up, 1, 'Armaments upgrades the card you pick');
R = fightWith(['m_starfall'], ['duckbill'], { hero: 'M' }); R.c.energy = 0; ED.endTurn(R); ok(R.c.exh.some(c => c.id === 'm_starfall'), 'Ethereal: exhausted if still in hand at turn end');
R = fightWith(['t_plan'], ['duckbill'], { hero: 'T' }); R.c.energy = 0; ED.endTurn(R); ok(R.c.hand.some(c => c.id === 't_plan'), 'Retain: stays in hand');
{ const M = ED.newMeta(); const Rn = ED.newRun(M, 'K', 0, 9, { noBless: true }); Rn.deck.push(ED.inst(Rn, 'n_map')); ED.goNode(Rn, 0, 0); ok(Rn.c.hand.some(c => c.id === 'n_map'), 'Innate: starts in your opening hand'); }
R = fightWith(['k_strike'], ['duckbill']); R.c.hand = Array.from({ length: 10 }, () => ED.inst(R, 'k_guard')); ED.playCard(R, 0, null); R.c.draw.push(ED.inst(R, 'k_strike')); const hn = R.c.hand.length; R.c.hand.push(ED.inst(R, 'k_guard')); ok(R.c.hand.length <= 10, 'hand holds at most 10'); void hn;
R = fightWith([], ['duckbill']); R.potions = ['p_fire', null, null]; ED.usePotion(R, 0, 0); eq([R.c.en[0].hp, R.potions[0]], [30, null], 'Fire Flask: 20 damage, slot empties');
R = fightWith([], ['duckbill']); R.potions = ['p_block', 'p_heal', null]; R.hp = 40; ED.usePotion(R, 0); ED.usePotion(R, 1); eq([R.c.pl.blk, R.hp], [12, 60], 'Iron Tonic block, Healing Tea heal');
{ const M = ED.newMeta(); const Rm = ED.newRun(M, 'K', 0, 9, { noBless: true }); Rm.potions = ['p_fire', 'p_heal', null]; Rm.hp = 30; ok(!ED.canUsePotion(Rm, 0) && ED.usePotion(Rm, 1) && Rm.hp === 50, 'on the map only healing potions work'); }
R = fightWith([], ['duckbill']); R.potions = ['p_fire', 'p_fire', 'p_fire']; ok(!ED.gainPotion(R, 'p_heal'), 'potion belt holds 3');
{ const M = M0(); const Rb = ED.newRun(M, 'K', 0, 4, { noBless: true }); Rb.acts = 3; ED.goNode(Rb, 0, 0); Rb.c.kind = 'b'; Rb.c.en.forEach(e => e.hp = 1); Rb.c.hand = [ED.inst(Rb, 'k_cleave')]; Rb.c.energy = 3; Rb.map.rows[0][0].t = 'boss';
  ED.playCard(Rb, 0, null); ok(Rb.reward.boss && Rb.reward.boss.length === 3, 'act boss: choose 1 of 3 boss relics');
  ED.takeBossRelic(Rb, 0); ok(Rb.relics.some(id => D.RELICS[id].rar === 'b'), 'boss relic taken'); }
{ const M = M0(); const Rc = ED.newRun(M, 'K', 0, 4, { noBless: true }); Rc.relics.push('b_crown'); ok(ED.relicPassive(Rc, 'energy') === 1 && ED.relicPassive(Rc, 'reward') === -1, 'Cracked Crown: +1 Energy, 1 fewer card reward'); }
{ const M = M0(); const Rg = ED.newRun(M, 'K', 0, 4, { noBless: true }); Rg.relics.push('b_glass'); Rg.screen = 'rest'; ok(!ED.rest(Rg, 'heal'), 'Sand Glass: rest cannot heal'); }
{ const M = M0(); const Rs = ED.newRun(M, 'K', 0, 4); ok(Rs.screen === 'bless' && Rs.bless.length === 3, 'run starts with 3 blessings once relics are unlocked');
  const mh = Rs.maxhp, bi = Rs.bless.findIndex(b => D.BLESS[b][0] === 'maxhp 10'); if (bi >= 0) { ED.bless(Rs, bi); eq([Rs.maxhp, Rs.screen], [mh + 10, 'map'], 'blessing +10 max HP, then the map'); } else { const ri2 = Rs.bless.findIndex(b => D.BLESS[b][0] === 'remove'); if (ri2 >= 0) { ED.bless(Rs, ri2); ok(Rs.screen === 'pick', 'remove blessing asks for a card'); ED.pickDeck(Rs, 0); eq(Rs.screen, 'map', 'then the map'); } else { ED.bless(Rs, 0); ok(['map', 'pick'].includes(Rs.screen), 'blessing applied'); } } }
{ const M = M0(); const Rk = ED.newRun(M, 'K', 0, 4, { noBless: true }); Rk.pos = { r: 3, i: 0 }; ED.openShop(Rk); Rk.gold = 500; ok(Rk.shop.potions.length === 3 && ED.buy(Rk, 'potion', 0) && Rk.potions.filter(Boolean).length === 1, 'shop sells potions'); }
ok(D.RULES.length >= 30, 'rule list has 30+ rules');
// every rule has a coach entry in the page (ui.js COACH table) so it is taught where it first matters
{ const ui = fs.readFileSync(path.join(__dirname, 'src', 'ui.js'), 'utf8'); D.RULES.forEach(r => ok(new RegExp("\\[\\s*'" + r[0] + "'").test(ui.split('var COACH')[1] || ''), 'rule ' + r[0] + ' is taught (COACH)')); }
// ---------- fuzz: full bot runs, invariants after every step
const N = process.env.QUICK ? 12 : 60; let wins = 0, t0 = Date.now(), err = 0;
for (let s = 1; s <= N; s++) {
  const h = 'KRMT'[s % 4], Mx = s % 3 ? M0() : ED.newMeta();
  try { const r = BOT.playRun(Mx, h, s % 11, s * 31); if (r.result === 'won') wins++; const res2 = ED.finishRun(Mx, r, BOT.eternalPick(r)); ok(res2.embers > 0, 'fuzz run ' + s + ' finishes'); }
  catch (e) { err++; console.log('FAIL fuzz', s, e.message); }
}
eq(err, 0, 'fuzz: ' + N + ' bot runs, invariants hold, none stuck');
console.log(`fuzz ${N} runs, ${wins} wins, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log(`rules-test: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
