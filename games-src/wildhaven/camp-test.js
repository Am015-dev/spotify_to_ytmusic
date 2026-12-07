// Wildhaven journey checks: node camp-test.js   (headless; the same data the page will use)
const WH = require('./src/engine.js'), SC = require('./src/scenarios.js'), NAMES = require('./src/names.js'), DATA = require('./campaign.json');
let fails = 0, checks = 0;
const ok = (c, what) => { checks++; if (!c) { fails++; console.log('FAIL ' + what); } };
const chs = SC.chapters(), ids = chs.map(c => c.id);
const FEAT_ORDER = ['animals', 'build', 'cards', 'assoc', 'sponsors', 'break', 'conservation', 'partners', 'universities', 'finals', 'upgrades'];

// ---- structure
ok(chs.length >= 40, 'at least 40 scenarios (have ' + chs.length + ')');
ok(new Set(ids).size === ids.length, 'unique ids');
ok(DATA.acts.length >= 5, '5+ acts');
DATA.acts.forEach(a => {
  const inAct = chs.filter(c => c.act === a.act);
  ok(inAct.length >= 5, 'act ' + a.act + ' has 5+ scenarios');
  ok(inAct.some(c => c.boss), 'act ' + a.act + ' has a boss');
  ok(inAct[inAct.length - 1].boss, 'act ' + a.act + ' ends on its boss');
});
const plain = /^[A-Za-z0-9 ,.'!?:;+%()\/-]*$/;
const cardNames = {}; Object.keys(NAMES.cards).forEach(k => { cardNames[(NAMES.cards[k].name || NAMES.cards[k]).toString().toLowerCase()] = 1; });
const banned = /claude|anthropic|opus|sonnet|haiku|co-authored|session_/i;
chs.forEach(c => {
  ok(c.intro.length >= 2 && c.intro.length <= 4, c.id + ' intro 2-4 lines');
  ok(c.outro.length >= 1 && c.outro.length <= 3, c.id + ' outro 1-3 lines');
  c.intro.concat(c.outro).forEach(l => { ok(DATA.cast[l.who], c.id + ' speaker ' + l.who + ' is in the cast'); ok(l.text.length <= 110, c.id + ' line <= 110 chars: ' + l.text); ok(plain.test(l.text) && !banned.test(l.text), c.id + ' plain words: ' + l.text); });
  ok(plain.test(c.title) && !cardNames[c.title.toLowerCase()], c.id + ' plain title not a card name');
  ok(c.stars.length === 3 && c.stars.every(s => s.text && s.test), c.id + ' 3 stars with tests');
  ok(c.stars.every(s => plain.test(s.text) && !/\{v\}/.test(s.text)), c.id + ' star text filled');
  ok(plain.test(c.goal.text) && !/\{n\}/.test(c.goal.text), c.id + ' goal text filled');
  ok(c.goal.lim >= 6, c.id + ' round limit');
  ok(!c.twist || (plain.test(c.twist.text) && DATA.twists.some(t => t.id === c.twist.id)), c.id + ' twist id in the menu');
  ok(c.act >= 1 && c.opponent && c.opponent.aiLevel, c.id + ' opponent');
  (c.ifs || []).forEach(f => ok(DATA.choices.some(h => h.id === f.flag && h.options.some(o => o.v === f.v)), c.id + ' flag ' + f.flag + ' is a declared choice'));
  if (c.boss) ok(c.opponent.taunt && c.opponent.praise, c.id + ' boss has taunt and praise');
});
Object.keys(DATA.cast).forEach(k => ok(plain.test(DATA.cast[k].name) && !/[^\x00-\x7f]/.test(JSON.stringify(DATA.cast[k])), 'cast ' + k + ' plain, no emoji'));
ok(!/[^\x00-\x7f]/.test(JSON.stringify(DATA)), 'campaign.json is plain ASCII (no emoji)');
ok(!banned.test(JSON.stringify(DATA)), 'campaign.json has no AI attribution words');
DATA.choices.forEach(h => { ok(ids.includes(h.after), 'choice ' + h.id + ' follows a scenario'); ok(h.options.length === 2, 'choice ' + h.id + ' has two options'); });

// ---- progressive unlock: monotone, chapters 1-3 only Animals + Build
let seen = [], last = -1;
ids.forEach(id => {
  const f = SC.feats(id); ok(f.length >= seen.length && seen.every(x => f.includes(x)), id + ' features never go away');
  f.forEach(x => { const o = FEAT_ORDER.indexOf(x); ok(o >= 0, 'known feature ' + x); });
  seen = f;
});
ok(SC.feats('s01').join() === 'animals,build,cards' && SC.feats('s05').join() === 'animals,build,cards', 'starter tables s01-s05: 3 action cards (Animals, Build, Cards)');
{ const g = SC.start('s01', {}, {}); ok(g.scn.cover === 6, 'starter table s01 covers map columns 6+'); }
ok(SC.feats('s04').includes('cards') && !SC.feats('s05').includes('assoc'), 'cards arrive at s04, association later');
ok(SC.feats('s45').length === FEAT_ORDER.length, 'every feature unlocked at the end');
DATA.feats.forEach(f => ok(SC.feats(f.at).includes(f.id) && (!ids[ids.indexOf(f.at) - 1] || !SC.feats(ids[ids.indexOf(f.at) - 1]).includes(f.id)), 'feature ' + f.id + ' first appears at ' + f.at));
// filter: locked actions are removed from seat 0's turn, never leaving an empty list
{
  const G = SC.start('s01', {}, {});
  while (G.pend[G.pend.length - 1].k === 'keep') WH.apply(G, WH.legal(G)[0]);
  const raw = WH.legal(G), f = SC.filter(G, raw);
  ok(raw.length > f.length && f.length > 0 && f.every(m => m.a === 'animals' || m.a === 'build' || m.a === 'cards'), 'filter keeps only Animals, Build and Cards in s01');
}

// ---- setup: legal for every scenario, with no perks, all perks, both choice branches, easier mode
const allPerks = {}; DATA.perks.forEach(p => { allPerks[p.id] = p.levels.length; });
chs.forEach(c => {
  [[{}, { loan: 'a', cub: 'a', lab: 'a', flood: 'a', offer: 'a' }, false], [allPerks, { loan: 'b', cub: 'b', lab: 'b', flood: 'b', offer: 'b' }, true], [{}, {}, 'easier']].forEach(([perks, flags, mode]) => {
    let G;
    try { G = SC.start(c.id, perks, flags, { easier: mode === 'easier' }); } catch (e) { ok(false, c.id + ' setup throws ' + e.message); return; }
    ok(WH.legal(G).length > 0, c.id + ' legal moves at start');
    ok(SC.filter(G, WH.legal(G)).length > 0, c.id + ' filtered legal moves at start');
    ok(G.scn && G.scn.id === c.id && G.scn.lim >= c.goal.lim, c.id + ' G.scn set');
    const g = SC.goal(G, c.id);
    ok(g && !g.done && !g.lost && typeof g.progressText === 'string' && g.progressText.length > 0, c.id + ' goal() works at start: ' + (g && g.progressText));
    ok(G.pl.length === (c.setup.np || 2), c.id + ' players');
    ok(G.pl[0].money >= 0 && G.pl.every(p => p.appeal >= 0 && p.appeal <= 113), c.id + ' sane tracks');
    // play three real moves with the first legal choice to prove the state is drivable
    for (let i = 0; i < 6 && !G.over; i++) { const L = WH.legal(G); if (!L.length) { ok(false, c.id + ' ran out of moves'); break; } WH.apply(G, L[0]); }
  });
  // determinism
  const a = JSON.stringify(SC.start(c.id, {}, {})), b = JSON.stringify(SC.start(c.id, {}, {}));
  ok(a === b, c.id + ' setup is deterministic');
});
// perks change the start through setup params only
{
  const base = SC.start('s09', {}, {}), rich = SC.start('s09', { purse: 3, fame: 3, draft: 1, press: 1, helper: 1, xtok: 2, build: 1, slot: 1 }, {});
  ok(rich.pl[0].money === base.pl[0].money + 15 && rich.pl[0].appeal === base.pl[0].appeal + 6, 'perks: money +15, appeal +6');
  ok(rich.pl[0].rep === base.pl[0].rep + 1 && rich.pl[0].wTotal === base.pl[0].wTotal + 1 && rich.pl[0].x === base.pl[0].x + 2, 'perks: reputation, helper, X-tokens');
  ok(rich.pl[0].up.build === true && !base.pl[0].up.build && rich.pl[0].slots.indexOf('animals') === 2, 'perks: upgraded card, Animals in slot 3');
  ok(rich.pend.filter(p => p.k === 'keep' && p.seat === 0)[0].n === 5, 'perks: keep 5 of 8');
  ok(SC.perkCost('draft', 1) === 8 && SC.perkCost('purse', 4) === null, 'perk costs');
  const A = SC.start('s09', {}, { loan: 'a' }), B = SC.start('s09', {}, { loan: 'b' });
  ok(A.pl[0].money === base.pl[0].money + 8 && B.pl[0].rep === base.pl[0].rep + 1, 'choice flags change the setup');
  const blocked = SC.start('s11', {}, {}); ok(blocked.pl[0].bld.filter(b => b.blocked).length === 6, 's11 blocks 6 hexes');
  const rm = SC.start('s16', {}, {}); ok(rm.pl[1].map === 'C' && rm.pl[0].map === 'B', 'rival map differs in s16');
  const pre = SC.start('s02', {}, {}); ok(pre.pl[0].bld.some(b => b.pre && b.type === 'enc2'), 's02 pre-built enclosure');
  const solo = SC.start('s27', {}, {}); ok(solo.solo && solo.n === 1, 's27 is solo');
  const three = SC.start('s25', {}, {}); ok(three.n === 3, 's25 has two rivals');
}
// ---- goal function on synthetic metrics: done, lost, stars
chs.forEach(c => {
  const m = { rounds: 3, breaks: 0 }; Object.keys(SC.LBL).forEach(k => { m[k] = 0; }); m.won = 0;
  const lim = c.goal.lim; let r = SC.evalGoal(c, m, false, lim);
  ok(!r.done && !r.lost && r.stars === 0, c.id + ' goal not met at the start');
  const m2 = Object.assign({}, m, { won: 1, margin: 99, appeal: 200, rounds: 2 }); c.goal.tests.forEach(t => { if (!SC.isLimit(t)) m2[t.m] = Math.max(m2[t.m] || 0, t.v); });
  c.stars.forEach(s => { if (s.test.op === '>=') m2[s.test.m] = Math.max(m2[s.test.m] || 0, s.test.v); });
  r = SC.evalGoal(c, m2, true, lim);
  ok(r.done && r.stars >= 1, c.id + ' goal met -> done');
  const m3 = Object.assign({}, m, { rounds: lim }); r = SC.evalGoal(c, m3, false, lim);
  ok(r.lost && !r.done, c.id + ' limit reached -> lost');
  ok(SC.evalGoal(c, Object.assign({}, m2, { rounds: 1 }), true, lim).stars === 3, c.id + ' best result earns 3 stars');
});
// ---- balance and hours (written by camp-sim.js)
const bal = chs.filter(c => c.bal);
if (bal.length) {
  ok(bal.length === chs.length, 'every scenario has measured balance');
  bal.forEach(c => ok(c.bal.p >= 0.35 && c.bal.p <= 0.85, c.id + ' stand-in win rate 35-85%: ' + c.bal.p));
  const hours = bal.reduce((a, c) => a + c.bal.minutes, 0) / 60;
  ok(hours >= 40, 'total play time >= 40 h (sim says ' + hours.toFixed(1) + ')');
  console.log('balance ' + Math.min(...bal.map(c => c.bal.p)) + '-' + Math.max(...bal.map(c => c.bal.p)) + ', hours ' + hours.toFixed(1));
} else ok(false, 'no balance data: run node camp-sim.js --tune --apply');
console.log(fails ? 'FAIL ' + fails + ' of ' + checks : 'PASS ' + checks + ' checks, ' + chs.length + ' scenarios');
process.exit(fails ? 1 : 0);
