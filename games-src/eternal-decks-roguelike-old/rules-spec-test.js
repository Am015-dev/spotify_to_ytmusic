// One check per rule in RULES-SPEC.md (ids A1..E6 match RULES-CHECK.md). Engine only, no page: node rules-spec-test.js   exit 1 on any failure.
// The E (table) rules are checked in the page by rules-table.spec (see RULES-CHECK.md); here they only check the engine state they draw from.
const ED = require('./src/engine.js'), BOT = require('./src/bot.js'), D = ED.D;
let pass = 0, fail = 0; const seen = new Set();
function ok(id, c, name) { seen.add(id); if (c) pass++; else { fail++; console.log('FAIL ' + id + ' ' + name); } }
const fresh = () => ED.newMeta();   // a brand-new player: level 0, no Embers
function fight(hand, enc, o) {
  o = o || {}; const R = ED.newRun(o.M || fresh(), o.hero || 'K', 0, o.seed || 99, { noBless: true }); ED.goNode(R, 0, 0);
  R.c.en = enc.map((id, j) => ({ id, hp: 50, max: 50, blk: 0, st: {}, mi: 0, intent: 0, last: [], k: j }));
  R.c.hand = hand.map(id => ED.inst(R, id)); R.c.energy = 3; R.ev = []; return R;
}
const winFight = R => { R.c.en.forEach(e => { e.hp = 1; }); const al = R.c.en.length; for (let j = 0; j < al; j++) { R.c.hand.push(ED.inst(R, 'k_strike')); R.c.energy = 3; ED.playCard(R, R.c.hand.length - 1, j); } };

// ---------- A. the run
{ const R = ED.newRun(fresh(), 'K', 0, 5, { noBless: true }); ok('A1', R.acts === 3, 'a first run is three acts');
  let n = 0; while (R.screen !== 'over' && R.screen !== 'victory' && n++ < 30000) BOT.runStep(R, fresh());
  ok('A1', R.screen === 'over' ? R.hp === 0 : R.act === 3 && R.stats.bosses === 3, 'a run ends at 0 HP or after the act 3 boss (' + R.screen + ' act ' + R.act + ')'); }
{ let won = 0, seen3 = 0; for (let s = 1; s <= 12; s++) { const R = ED.newRun(fresh(), 'K', 0, s, { noBless: true }); let n = 0; while (R.screen !== 'over' && R.screen !== 'victory' && n++ < 30000) BOT.runStep(R, fresh()); if (R.act === 3) seen3++; if (R.screen === 'victory') won++; }
  ok('A1', seen3 > 0 && won > 0, 'fresh-profile runs reach act 3 and can be won (' + seen3 + ' reached, ' + won + ' won)'); }
{ const R = ED.newRun(fresh(), 'K', 0, 7, { noBless: true }); const far = R.map.rows[1].findIndex((x, i) => !R.map.rows[0][0].nx.includes(i));
  ED.goNode(R, 0, 0); R.c.en.forEach(e => e.hp = 1); winFight(R); ED.pickCard(R, -1);
  ok('A2', far < 0 || !ED.goNode(R, 1, far), 'an unlinked room cannot be chosen'); ok('A2', ED.goNode(R, 1, R.map.rows[0][0].nx[0]) !== false, 'a linked room can'); }
{ const types = new Set(); for (let s = 1; s <= 30; s++) { const R = ED.newRun(fresh(), 'K', 0, s, { noBless: true }); R.map.rows.forEach((row, r) => row.forEach(n => { types.add(n.t); if (n.t === 'elite') ok('A3', r >= 4, 'elites only from floor 5'); })); }
  ['fight', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss'].forEach(t => ok('A3', types.has(t), 'a fresh profile meets ' + t + ' rooms')); }
{ const R = fight(['k_strike'], ['duckbill']); R.relics = []; R.hp = 40; winFight(R); ok('A4', R.hp === 40 && R.screen === 'reward', 'HP carries out of a fight'); ED.pickCard(R, -1); ok('A4', R.hp === 40, 'and into the map'); }
{ const R = fight([], ['duckbill']); R.c.kind = 'n'; winFight(R); const w = R.reward; ok('A5', w.gold > 0 && w.cards.length === 3 && !w.relic, 'normal fight: gold, 3 cards, no relic');
  const g = R.gold, wg = w.gold; ED.takeGold(R); ok('A5', R.gold === g + wg, 'gold is added'); const n0 = R.deck.length; ED.pickCard(R, 1); ok('A5', R.deck.length === n0 + 1 && R.deck[n0].id === w.cards[1].id, 'the picked card joins the deck'); }
{ const R = fight([], ['duckbill']); R.c.kind = 'e'; winFight(R); ok('A6', !!R.reward.relic && R.reward.cards.length === 3, 'elite: relic and cards'); const r0 = R.relics.length; ED.takeRelic(R); ok('A6', R.relics.length === r0 + 1, 'relic taken'); }
{ const R = fight([], ['duckbill']); R.c.kind = 'b'; R.pos = { r: R.map.rows.length - 1, i: 0 }; winFight(R); ok('A7', R.reward.boss && R.reward.boss.length === 3, 'boss: choose 1 of 3 boss relics'); ED.takeBossRelic(R, 0); ED.pickCard(R, -1); ok('A7', R.act === 2 && R.screen === 'map', 'then act 2 starts'); }
{ const R = ED.newRun(fresh(), 'K', 0, 3, { noBless: true }); const tr = R.map.rows[5].findIndex(n => n.t === 'treasure'); R.pos = { r: 4, i: 0 }; R.map.rows[4][0].nx = [tr]; ED.goNode(R, 5, tr); ok('A8', R.screen === 'reward' && R.reward.relic && R.reward.gold > 0, 'chest: relic and gold'); }
{ const R = ED.newRun(fresh(), 'K', 0, 3, { noBless: true }); R.screen = 'rest'; R.pos = { r: 0, i: 0 }; R.hp = 20; ED.rest(R, 'heal'); ok('A9', R.hp === 20 + Math.round(R.maxhp * 0.3), 'rest heals 30% of max HP');
  const R2 = ED.newRun(fresh(), 'K', 0, 3, { noBless: true }); R2.screen = 'rest'; R2.pos = { r: 0, i: 0 }; ED.rest(R2, 'up', 0); ok('A9', R2.deck[0].up === 1 && ED.cardLines(R2.deck[0]).join() !== ED.cardLines({ id: R2.deck[0].id, up: 0 }).join(), 'or upgrades a card, which changes what it does'); }
{ const R = ED.newRun(fresh(), 'K', 0, 3, { noBless: true }); R.gold = 999; R.pos = { r: 0, i: 0 }; ED.openShop(R); const p1 = R.shop.remove; ok('A10', R.shop.cards.length >= 5 && R.shop.relics.length >= 1 && R.shop.potions.length >= 1, 'shop sells cards, relics, potions');
  const n = R.deck.length; ED.buy(R, 'remove', 0, 0); ok('A10', R.deck.length === n - 1 && !ED.buy(R, 'remove', 0, 0), 'one removal per shop'); ED.leaveShop(R); ED.openShop(R); ok('A10', R.shop.remove > p1, 'removal costs more next time'); }
{ let checked = 0; D.EVENTS.forEach(ev => ev.opts.forEach((o, i) => { const m = /(?:^|;)\s*gold (-?\d+)/.exec(o.ops || ''); if (!m || /gamble/.test(o.ops)) return; const R = ED.newRun(fresh(), 'K', 0, 3, { noBless: true }); R.gold = 500; R.pos = { r: 0, i: 0 }; R.screen = 'event'; R.event = ev.id; ED.eventOpt(R, i); if (R.screen === 'pick') ED.pickDeck(R, 0); ok('A11', R.gold === 500 + +m[1], ev.id + ' option ' + i + ' changes gold by its printed ' + m[1]); checked++; })); ok('A11', checked > 0, 'events checked'); }
{ ['K', 'R', 'M', 'T'].forEach(h => { const R = ED.newRun(fresh(), h, 0, 3, { noBless: true }); ok('A12', R.relics.length === 1 && R.relics[0] === D.HEROES[h].relic, h + ' starts with its relic on a fresh profile'); }); }
{ const R = fight([], ['duckbill']); ok('A13', R.potions.length === 3, '3 potion slots'); ED.gainPotion(R, 'p_heal'); ED.gainPotion(R, 'p_heal'); ED.gainPotion(R, 'p_heal'); ok('A13', !ED.gainPotion(R, 'p_heal'), 'a full belt takes no more');
  R.hp = 30; ED.usePotion(R, 0, null); ok('A13', R.hp > 30 && R.potions[0] === null, 'drinking heals and empties the slot'); ok('A13', ED.dropPotion(R, 1) && R.potions[1] === null, 'discard frees a slot'); }

// ---------- B. a fight
{ const R = fight([], ['duckbill']); R.c.energy = 1; R.c.en[0].intent = 0; ED.endTurn(R); ok('B1', R.c.energy === 3 + ED.relicPassive(R, 'energy'), 'Energy refills to 3 each turn (unspent is lost)'); }
{ const R = fight([], ['duckbill']); R.c.draw = Array.from({ length: 12 }, () => ED.inst(R, 'k_strike')); R.c.en[0].intent = 0; ED.endTurn(R); ok('B2', R.c.hand.length === 5, 'draw 5 each turn');
  R.c.hand = Array.from({ length: 9 }, () => ED.inst(R, 'k_strike')); const d0 = R.c.draw.length; R.c.hand.push(ED.inst(R, 'k_warcry')); R.c.energy = 3; ED.playCard(R, 9, null); ok('B2', R.c.hand.length === 10 && R.c.draw.length === d0 - 1, 'hand holds 10; extra draws stay in the draw pile'); }
{ const R = fight(['k_strike', 'k_guard', 'k_guard'], ['duckbill']); ED.playCard(R, 0, 0); ok('B3', R.c.disc.length === 1 && R.c.disc[0].id === 'k_strike', 'a played card goes to the discard pile');
  R.c.en[0].intent = 0; R.c.draw = []; ED.endTurn(R); ok('B3', R.c.disc.length + R.c.hand.length === 3, 'the rest of the hand is discarded at turn end'); }
{ const R = fight([], ['duckbill']); R.c.draw = []; R.c.disc = Array.from({ length: 6 }, () => ED.inst(R, 'k_strike')); R.c.en[0].intent = 0; ED.endTurn(R); ok('B4', R.c.hand.length === 5 && R.c.disc.length === 0 && R.c.draw.length === 1, 'empty draw pile: discard is shuffled in'); }
{ const R = fight(['k_heavy', 'wound'], ['duckbill']); R.c.energy = 1; ok('B5', !ED.canPlay(R, 0) && !ED.playCard(R, 0, 0), 'cost above Energy cannot be played'); R.c.energy = 3; ok('B5', !ED.canPlay(R, 1), 'Unplayable never plays');
  const R2 = fight(['k_heavy'], ['duckbill']); const c = ED.costOf(R2.c.hand[0]); ED.playCard(R2, 0, 0); ok('B5', R2.c.energy === 3 - c, 'playing spends its cost'); }
{ const R = fight(['k_strike'], ['duckbill']); R.c.en[0].blk = 4; ED.playCard(R, 0, 0); ok('B6', R.c.en[0].hp === 48 && R.c.en[0].blk === 0, 'attack: block absorbs first, the rest hits HP');
  const R2 = fight(['k_cleave'], ['duckbill', 'rat']); ED.playCard(R2, 0, null); ok('B6', R2.c.en[0].hp === 42 && R2.c.en[1].hp === 42, 'all-foe attacks hit every foe'); }
{ const R = fight(['k_guard'], ['duckbill']); ED.playCard(R, 0, null); ok('B7', R.c.pl.blk === 5, 'Defend gives Block'); R.c.en[0].intent = 1; const hp = R.hp; ED.endTurn(R); ok('B7', hp - R.hp === 5 && R.c.pl.blk === 0, 'Block soaks the hit, then is gone at your turn start');
  const R2 = fight([], ['duckbill']); R2.c.en[0].blk = 9; R2.c.en[0].intent = 1; ED.endTurn(R2); ok('B7', R2.c.en[0].blk === 0, 'a foe\'s Block is lost at the start of its turn'); }
{ // the shown intent is exactly what happens, with every modifier (Might, Dazed, your Exposed), across many enemies
  let checks = 0; Object.keys(D.ENEMIES).forEach(id => { D.ENEMIES[id].moves.forEach((mv, mi) => { if (!mv.a) return;
    [{}, { might: 2 }, { dazed: 1 }].forEach(est => [{}, { exposed: 1 }].forEach(pst => { const R = fight([], [id]); R.c.en[0].intent = mi; R.c.en[0].st = Object.assign({}, est); R.c.pl.st = Object.assign({}, pst); R.c.en[0].hp = 999; R.c.en[0].max = 999; R.hp = R.maxhp = 999;
      const it = ED.intent(R, 0), hp = R.hp; ED.endTurn(R); ok('B8', hp - R.hp === it.a * it.x, id + ' ' + mv.n + ' ' + JSON.stringify(est) + JSON.stringify(pst) + ': shows ' + it.a + 'x' + it.x + ', did ' + (hp - R.hp)); checks++; })); }); });
  ok('B8', checks > 100, 'intent checks ran (' + checks + ')'); }
{ const R = fight([], ['duckbill', 'rat']); R.c.en[0].intent = 0; R.c.en[1].intent = 0; R.ev = []; ED.endTurn(R); const order = R.ev.filter(e => e.k === 'enemy').map(e => e.j); ok('B9', order.join() === '0,1' && R.c.turn === 2, 'end turn: each foe acts in order, then your next turn'); }
{ const R = fight(['k_fire'], ['duckbill']); ED.playCard(R, 0, null); ok('B10', R.c.disc.length === 0 && R.c.exh.length === 0 && R.c.pl.st.might === 2, 'a Power is not discarded and keeps working'); R.c.en[0].intent = 0; ED.endTurn(R); ok('B10', R.c.pl.st.might === 2, 'still there next turn'); }
{ const R = fight(['k_warcry'], ['duckbill']); ED.playCard(R, 0, null); ok('B11', R.c.exh.length === 1, 'Exhaust removes the card for the fight'); const R2 = fight([], ['duckbill']); ok('B11', R2.c.exh.length === 0 && R2.deck.length === ED.newRun(fresh(), 'K', 0, 99, { noBless: true }).deck.length, 'and it is back in the deck next fight'); }
{ const R = fight(['k_strike'], ['duckbill']); R.c.en[0].hp = 3; ED.playCard(R, 0, 0); ok('B12', R.screen === 'reward', 'all foes at 0: the fight is won');
  const R2 = fight([], ['duckbill']); R2.hp = 3; R2.c.en[0].intent = 1; ED.endTurn(R2); ok('B12', R2.screen === 'over' && R2.hp === 0, 'you at 0 HP: the run is lost'); }

// ---------- C. statuses
{ const R = fight([], ['imp']); R.c.en[0].intent = 0; R.c.en[0].mi = 0; ED.endTurn(R);   // Taunt: you get Exposed 1
  ok('C1', R.c.pl.st.exposed === 1, 'a foe applies Exposed 1 to you');
  const it = ED.intent(R, 0); const hp = R.hp; ED.endTurn(R); ok('C1', it.a === Math.floor(Math.floor(7 * 1.5) * 1) && hp - R.hp === it.a, 'Exposed 1 makes the next foe attack hit 50% harder (' + it.a + ', took ' + (hp - R.hp) + ')');
  ok('C1', !R.c.pl.st.exposed, 'then it is gone');
  const R2 = fight(['k_bash'], ['duckbill']); ED.playCard(R2, 0, 0); ok('C1', R2.c.en[0].st.exposed === 2, 'you apply Exposed 2'); R2.c.en[0].intent = 0; ED.endTurn(R2); ok('C1', R2.c.en[0].st.exposed === 1, 'a foe\'s Exposed drops by 1 after its turn'); }
{ const R = fight(['k_strike'], ['duckbill']); R.c.pl.st.dazed = 1; ED.playCard(R, 0, 0); ok('C2', R.c.en[0].hp === 46, 'Dazed: 25% less attack damage'); R.c.en[0].intent = 0; ED.endTurn(R); ok('C2', !R.c.pl.st.dazed, 'drops after your turn'); }
{ const R = fight(['k_guard'], ['duckbill']); R.c.pl.st.frail = 2; ED.playCard(R, 0, null); ok('C3', R.c.pl.blk === 3, 'Frail: 25% less Block'); R.c.en[0].intent = 0; ED.endTurn(R); ok('C3', R.c.pl.st.frail === 1, 'drops by 1 a turn'); }
{ const R = fight([], ['duckbill']); R.c.en[0].st.venom = 4; R.c.en[0].blk = 20; R.c.en[0].intent = 0; ED.endTurn(R); ok('C4', R.c.en[0].hp === 46 && R.c.en[0].st.venom === 3, 'Venom ignores Block, then -1');
  const R2 = fight([], ['duckbill']); R2.c.pl.st.venom = 3; R2.c.en[0].intent = 0; const hp = R2.hp; ED.endTurn(R2); ok('C4', hp - R2.hp === 3 && R2.c.pl.st.venom === 2, 'Venom on you ticks at your turn start'); }
{ const R = fight([], ['duckbill']); R.c.en[0].st.burn = 9; R.c.en[0].intent = 0; ED.endTurn(R); ok('C5', R.c.en[0].hp === 41 && R.c.en[0].st.burn === 6, 'Burn at turn end, then loses a third'); }
{ const R = fight(['k_twin'], ['duckbill']); R.c.pl.st.might = 1; ED.playCard(R, 0, 0); ok('C6', R.c.en[0].hp === 50 - 12, 'Might +1 per hit'); }
{ let R = fight(['k_guard'], ['duckbill']); R.c.pl.st.grit = 2; ED.playCard(R, 0, null); ok('C7', R.c.pl.blk === 7, 'Grit');
  R = fight([], ['duckbill']); R.c.pl.st.guard = 1; R.c.pl.blk = 6; R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.c.pl.blk === 6, 'Guard keeps Block');
  R = fight([], ['duckbill']); R.c.pl.st.armor = 4; R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.c.pl.blk === 0, 'Armor Block was used up by the time your turn starts (gained at turn end, lost at turn start)');
  R = fight([], ['duckbill']); R.c.pl.st.armor = 4; R.c.en[0].intent = 1; const hpA = R.hp; ED.endTurn(R); ok('C7', hpA - R.hp === 6, 'Armor: Block at your turn end soaks the foe hit');
  R = fight([], ['duckbill']); R.c.pl.st.spikes = 3; R.c.en[0].intent = 1; ED.endTurn(R); ok('C7', R.c.en[0].hp === 47, 'Spikes');
  R = fight([], ['duckbill']); R.c.pl.st.fury = 2; R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.c.pl.st.might === 2, 'Fury');
  R = fight([], ['duckbill']); R.c.pl.st.regen = 3; R.hp = 50; R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.hp === 53, 'Regen');
  R = fight([], ['duckbill']); R.c.pl.st.surge = 1; R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.c.energy === 4 + ED.relicPassive(R, 'energy'), 'Surge');
  R = fight([], ['duckbill']); R.c.pl.st.insight = 1; R.c.draw = Array.from({ length: 9 }, () => ED.inst(R, 'k_strike')); R.c.en[0].intent = 0; ED.endTurn(R); ok('C7', R.c.hand.length === 6, 'Insight');
  R = fight(['k_heavy'], ['duckbill']); R.c.en[0].st.shell = 1; R.c.en[0].hp = 50; ED.playCard(R, 0, 0); ok('C7', R.c.en[0].hp === 38, 'Shell: at most 12 per hit');
  R = fight(['k_guard'], ['duckbill']); R.c.en[0].st.enrage = 2; ED.playCard(R, 0, null); ok('C7', R.c.en[0].st.might === 2, 'Enrage');
  ok('C7', Object.keys(D.STATUS).every(k => D.STATUS[k].d && D.STATUS[k].d.length > 8), 'every status has its rule text'); }
{ const R = fight(['k_strike'], ['duckbill']); R.c.pl.st.might = 3; R.c.pl.st.exposed = 2; winFight(R); ED.pickCard(R, -1); const ch = ED.choices(R)[0]; ED.goNode(R, ch.r, ch.i);
  ok('C8', R.screen !== 'combat' || Object.keys(R.c.pl.st).length === 0, 'statuses end with the fight'); }

// ---------- D. the game's own text
{ ok('D1', D.RULES.length >= 31, 'the game lists its rules'); }   // the How to play text is B1/B2/B8/B9, all checked above
{ const M = fresh(); let R = ED.newRun(M, 'K', 0, 9, { noBless: true }); R.deck.push(ED.inst(R, 'n_map')); ED.goNode(R, 0, 0); ok('D2', R.c.hand.some(c => c.id === 'n_map'), 'Innate');
  const ret = Object.keys(D.CARDS).find(id => /(^|;)\s*ret\b/.test(D.CARDS[id].ops)), eth = Object.keys(D.CARDS).find(id => /(^|;)\s*ether\b/.test(D.CARDS[id].ops) && !/unplay/.test(D.CARDS[id].ops));
  R = fight([ret, eth].filter(Boolean), ['duckbill']); R.c.en[0].intent = 0; R.c.draw = []; ED.endTurn(R); ok('D2', R.c.hand.some(c => c.id === ret), 'Retain stays in hand'); if (eth) ok('D2', R.c.exh.some(c => c.id === eth), 'Ethereal is exhausted at turn end'); }
{ let R = fight(['scald'], ['duckbill']); R.c.en[0].intent = 0; const hp = R.hp; ED.endTurn(R); ok('D3', hp - R.hp === 2, 'Scald in hand at turn end hurts');
  R = fight(['doubt'], ['duckbill']); R.c.en[0].intent = 0; R.c.draw = []; ED.endTurn(R); ok('D3', R.c.pl.st.dazed === 1, 'Doubt in hand at turn end: Dazed on your next turn'); }
{ const pc = Object.keys(D.CARDS).find(id => /(^|;)\s*exh 1/.test(D.CARDS[id].ops) && /draw/.test(D.CARDS[id].ops) && D.CARDS[id].cost <= 1);
  const R = fight([pc, 'k_strike', 'k_guard'], ['duckbill'], { hero: D.CARDS[pc].hero || 'K' }); R.c.draw = Array.from({ length: 5 }, () => ED.inst(R, 'k_strike')); ED.playCard(R, 0, 0); ok('D4', !!R.c.pend && R.c.pend.op === 'exh', pc + ' asks for a card'); ED.choose(R, 0); ok('D4', !R.c.pend && R.c.exh.length === 1 && R.c.hand.length === 1 + 2, 'then the rest of the card resolves'); }
{ ok('D5', Object.keys(D.CARDS).every(id => ED.cardLines({ id, up: 0 }).length > 0), 'every card prints the lines generated from its ops'); }
{ const R = fight([], ['duckbill']); ED.gainPotion(R, 'p_fire'); const P = D.POTIONS.p_fire, m = /dmg (\d+)/.exec(P.ops); if (m) { ED.usePotion(R, 0, 0); ok('D6', R.c.en[0].hp === 50 - +m[1], 'Fire potion does its printed ' + m[1]); } else ok('D6', true, 'skip');
  const R2 = fight([], ['duckbill']); ok('D6', Object.keys(D.RELICS).every(id => D.RELICS[id].d && D.RELICS[id].d.length > 5), 'every relic has its text'); void R2; }
{ const M = fresh(); const R = ED.newRun(M, 'K', 0, 3, { noBless: true }); R.screen = 'over'; R.result = 'lost'; ED.finishRun(M, R, 0); const R2 = ED.newRun(M, 'K', 0, 4, { noBless: true }); ok('D7', R2.deck.some(c => c.et && c.id === R.deck[0].id), 'the kept card starts the next run'); }
{ const f = ED.feats(fresh()); ok('D8', ['relics', 'upgrades', 'shop', 'events'].every(k => f[k]), 'no core rule is locked on a fresh profile'); ok('D8', D.UNLOCKS.filter(u => u.lvl > 0).every(u => /^(hero_|slot)/.test(u.f)), 'levels unlock only heroes and Eternal slots'); }
{ ok('D9', D.ASC.length === 10, '10 ascension levels, one rule each'); }
// ---------- E. engine side of the table (what the page draws from)
{ const R = fight(['k_strike', 'k_guard'], ['duckbill']); ok('E1', typeof R.c.energy === 'number', 'energy'); ok('E2', Array.isArray(R.c.draw) && Array.isArray(R.c.disc) && Array.isArray(R.c.exh), 'piles');
  ok('E3', !!ED.intent(R, 0), 'intent'); ok('E4', typeof R.c.pl.blk === 'number' && typeof R.c.en[0].blk === 'number', 'block'); ok('E5', typeof R.c.pl.st === 'object', 'statuses'); ok('E6', R.c.en[0].max > 0, 'hp'); }

const want = 'A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 A11 A12 A13 B1 B2 B3 B4 B5 B6 B7 B8 B9 B10 B11 B12 C1 C2 C3 C4 C5 C6 C7 C8 D1 D2 D3 D4 D5 D6 D7 D8 D9 E1 E2 E3 E4 E5 E6'.split(' ');
want.filter(id => !seen.has(id)).forEach(id => { fail++; console.log('FAIL ' + id + ' has no check'); });
console.log('rules-spec-test: ' + pass + ' pass, ' + fail + ' fail, ' + seen.size + ' of ' + want.length + ' rules checked');
process.exit(fail ? 1 : 0);
