// Wickdeep town layer (campaign between scenarios): prosperity (shop stock), reputation (shop prices, event options),
// town events (one after each won scenario, two choices) and a personal quest per hero. DOM-free: Node tests load it.
// Original writing. Loads after camp.js and wraps C.newCamp / C.load / C.result / C.canBuy / C.buy.
(function (g) {
  var D = g.WDD, C = g.WDC, T = g.WDT = {};
  T.PROS = [0, 4, 9, 15, 22, 30, 39, 50, 64];   // prosperity points needed for town level 1..9
  T.prosLevel = function (c) { var p = (c.town || {}).pros || 0, l = 1; T.PROS.forEach(function (t, i) { if (p >= t) l = i + 1; }); return l; };
  T.repName = function (r) { return r >= 15 ? 'Honoured' : r >= 8 ? 'Trusted' : r >= 3 ? 'Liked' : r > -3 ? 'Unknown' : r > -8 ? 'Doubted' : r > -15 ? 'Feared' : 'Hated'; };
  T.discount = function (c) { var r = (c.town || {}).rep || 0; return Math.max(-3, Math.min(5, Math.trunc(r / 3))); };   // gold off each item (negative = surcharge)
  T.price = function (c, cost) { return Math.max(1, cost - T.discount(c)); };
  // shop stock grows with prosperity: every item up to this cost is for sale
  T.stockCap = function (c) { return 25 + 10 * T.prosLevel(c); };
  T.QUESTS = [
    { id: 'q1', n: 'The Rat Tithe', text: 'Defeat 25 monsters', k: 'kills', goal: 25 },
    { id: 'q2', n: 'Coin for the Candle Fund', text: 'Pick up 25 coins in the dark', k: 'coins', goal: 25 },
    { id: 'q3', n: 'Unbowed', text: 'Finish 4 scenarios without being exhausted', k: 'unbowed', goal: 4 },
    { id: 'q4', n: 'Bell-Breaker', text: 'Win 2 boss scenarios', k: 'boss', goal: 2 },
    { id: 'q5', n: 'Map of the Deep', text: 'Win 6 scenarios', k: 'wins', goal: 6 },
    { id: 'q6', n: 'Scarred Like Tallow', text: 'Take 60 damage in total', k: 'taken', goal: 60 },
    { id: 'q7', n: 'Wrecking Wick', text: 'Deal 120 damage in total', k: 'dealt', goal: 120 },
    { id: 'q8', n: 'Lore of the Flame', text: 'Reach level 4', k: 'level', goal: 4 }
  ];
  T.QUEST_BY = {}; T.QUESTS.forEach(function (q) { T.QUEST_BY[q.id] = q; });
  T.QUEST_REWARD = 'Reward: 40 gold, 2 perk checks, +1 prosperity, then a new quest';
  // fx: gold / xp = each hero; rep, pros = town; checks = each hero; need: { rep: n } or { gold: n } (each hero pays gold)
  T.EVENTS = [
    { id: 'e01', n: 'The Chandlers’ Strike', text: 'The candle-makers stop work. Without new wax, the street lamps will gutter by week’s end.',
      a: { t: 'Pay the chandlers out of your purses', fx: { gold: -10, rep: 2, pros: 1 }, need: { gold: 10 } }, b: { t: 'Tell them the deep is worse than dark streets', fx: { rep: -1 } } },
    { id: 'e02', n: 'A Rat in the Bread', text: 'The baker swears a rat the size of a dog climbed out of his flour bin, and he blames the heroes for stirring the cellars.',
      a: { t: 'Hunt it down tonight', fx: { xp: 5, rep: 1 } }, b: { t: 'Buy him a new bin and say sorry', fx: { gold: -5, rep: 2 }, need: { gold: 5 } } },
    { id: 'e03', n: 'Keeper Tallis Teaches', text: 'Keeper Tallis offers a long night of lessons on the old wards cut into the abbey stones.',
      a: { t: 'Study until dawn', fx: { xp: 8 } }, b: { t: 'Help her trim the Deep Flame instead', fx: { rep: 1, pros: 1 } } },
    { id: 'e04', n: 'Smugglers at the Salt Gate', text: 'Saltknife smugglers offer the party a cut of their haul if the watch looks away.',
      a: { t: 'Take the coin', fx: { gold: 15, rep: -3 } }, b: { t: 'Hand them to the watch', fx: { rep: 3 } } },
    { id: 'e05', n: 'The Bell Tolls Thirteen', text: 'At midnight the abbey bell rings thirteen times. People lock their doors and look at you.',
      a: { t: 'Climb the tower and look', fx: { xp: 6, rep: 1 } }, b: { t: 'Calm the square with a song and a round of ale', fx: { gold: -5, rep: 2 }, need: { gold: 5 } } },
    { id: 'e06', n: 'A Widow’s Lantern', text: 'An old widow asks you to carry her husband’s lantern into the deep and leave it burning there.',
      a: { t: 'Promise to do it', fx: { rep: 2, checks: 1 } }, b: { t: 'Sell the lantern to a collector', fx: { gold: 10, rep: -2 } } },
    { id: 'e07', n: 'Market Day', text: 'Traders from the coast set up stalls. With guards about, more of them will stay.',
      a: { t: 'Stand guard all day', fx: { pros: 2 } }, b: { t: 'Spend the day shopping for bargains', fx: { gold: 5 } } },
    { id: 'e08', n: 'The Drowned Pilgrim', text: 'A pilgrim crawls out of the well, salt in his beard, babbling about the Abbot’s choir singing below.',
      a: { t: 'Listen to every word', fx: { xp: 5 } }, b: { t: 'Pay a healer to tend him', fx: { gold: -8, rep: 3 }, need: { gold: 8 } } },
    { id: 'e09', n: 'Wax in the Water', text: 'The town well tastes of tallow. Children are sick. The Wax Matron’s work, or just bad luck?',
      a: { t: 'Drain and scrub the well', fx: { rep: 2, pros: 1 } }, b: { t: 'Sell clean water from your own barrels', fx: { gold: 12, rep: -3 } } },
    { id: 'e10', n: 'A Rival Company', text: 'Hired blades from the city arrive to "clean up the cellars" and laugh at your scars.',
      a: { t: 'Challenge them to a friendly brawl', fx: { xp: 4, rep: 1 } }, b: { t: 'Hire them to guard the town while you are away', fx: { gold: -10, pros: 2 }, need: { gold: 10 } } },
    { id: 'e11', n: 'The Mayor’s Feast', text: 'The mayor throws a feast in your honour, if your name is good enough to be invited.',
      a: { t: 'Attend and give a speech', fx: { gold: 10, rep: 1 }, need: { rep: 3 } }, b: { t: 'Stay home and sharpen blades', fx: { xp: 3 } } },
    { id: 'e12', n: 'Shadows in the Shrine', text: 'Someone snuffed the shrine candles and wrote UNLIT on the wall in soot.',
      a: { t: 'Keep watch through the night', fx: { xp: 4, rep: 2 } }, b: { t: 'Relight them and say nothing', fx: { pros: 1 } } },
    // these also reach into the next scenario (fx.next: every hero starts it damaged, cursed, blessed or with a condition)
    { id: 'e13', n: 'The Glass Eye', text: 'A pedlar sells a glass eye that weeps before danger. It is weeping now.',
      a: { t: 'Buy it and carry it down', fx: { gold: -8, next: { bless: 1 } }, need: { gold: 8 } }, b: { t: 'Tell the pedlar to leave town', fx: { rep: 1 } } },
    { id: 'e14', n: 'Ash on the Doorstep', text: 'Someone draws your names in ash on the shrine step. The keeper says it is a curse, and cheap to lift.',
      a: { t: 'Pay for the washing', fx: { gold: -5, rep: 1 }, need: { gold: 5 } }, b: { t: 'Laugh and walk over it', fx: { xp: 5, next: { crs: 1 } } } },
    { id: 'e15', n: 'The Collapsed Cellar', text: 'A cellar falls in with a family underneath. The beams are still moving.',
      a: { t: 'Dig until your hands bleed', fx: { rep: 3, next: { dmg: 2 } } }, b: { t: 'Shore up the street for the diggers', fx: { pros: 1 } } },
    { id: 'e16', n: 'Black Honey', text: 'The beekeeper offers honey from hives that touch the abbey wall. It hums in the jar.',
      a: { t: 'Eat a spoonful each', fx: { next: { cond: 'str' }, rep: -1 } }, b: { t: 'Burn the hives', fx: { rep: 1, gold: 3 } } },
    { id: 'e17', n: 'The Clerk’s Ledger', text: 'A tax clerk finds that the abbey paid for forty coffins last spring. Nobody died last spring.',
      a: { t: 'Read the ledger with him', fx: { xp: 6 } }, b: { t: 'Nail the ledger to the town hall door', fx: { rep: 2, pros: 1, gold: -5 }, need: { gold: 5 } } },
    { id: 'e18', n: 'Fog at Noon', text: 'Fog rolls out of the drains and does not lift. The market will not open in it.',
      a: { t: 'Light every lamp you own', fx: { pros: 2, next: { cond: 'mud' } } }, b: { t: 'Wait it out by the fire', fx: { xp: 3 } } },
    { id: 'e19', n: 'A Duel at Dusk', text: 'A young knight wants to fight the famous heroes, first blood, in front of everyone.',
      a: { t: 'Give the crowd a fight', fx: { rep: 2, next: { dmg: 1 } } }, b: { t: 'Teach the knight three good parries', fx: { xp: 4 } } },
    { id: 'e20', n: 'The Salt Priest', text: 'A priest will bless your blades if the town trusts you, or sell you the blessing if it does not.',
      a: { t: 'Kneel with the town watching', fx: { next: { bless: 2 } }, need: { rep: 5 } }, b: { t: 'Pay for a quick prayer', fx: { gold: -10, next: { bless: 1 } }, need: { gold: 10 } } },
    { id: 'e21', n: 'Children of the Drain', text: 'Three children know a way under the wall. They want to come with you.',
      a: { t: 'Let them show you the way, then send them home', fx: { xp: 5, rep: -1 } }, b: { t: 'Brick the hole up', fx: { rep: 1, pros: 1 } } },
    { id: 'e22', n: 'The Last Good Barrel', text: 'The inn has one barrel left from before the candles died. The keeper pours for you first.',
      a: { t: 'Share it with the whole street', fx: { rep: 2 } }, b: { t: 'Drink like it is the end of the world', fx: { checks: 1, next: { cond: 'mud' } } } }
  ];
  T.EVENT_BY = {}; T.EVENTS.forEach(function (e) { T.EVENT_BY[e.id] = e; });
  function rnd(c) { c.town.seed = (c.town.seed * 16807) % 2147483647; return c.town.seed / 2147483647; }
  function shuffle(c, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(c) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  T.init = function (c) {
    if (!c) return c;
    if (!c.town) c.town = { pros: 0, rep: 0, seed: 97 + (c.party || []).length * 31, deck: [], pending: null, log: [] };
    if (c.town.deck && c.town.evn !== T.EVENTS.length) { var old = c.town.evn || 12; c.town.evn = T.EVENTS.length; if (c.town.deck.length) c.town.deck = shuffle(c, c.town.deck.concat(T.EVENTS.slice(old).map(function (e) { return e.id; }))); }   // an older save gets the newer events
    if (!c.town.deck || !c.town.deck.length) c.town.deck = shuffle(c, T.EVENTS.map(function (e) { return e.id; }));
    (c.party || []).forEach(function (h, i) { if (!h.quest) newQuest(c, h, i); if (!h.qp) h.qp = {}; if (!h.qdone) h.qdone = 0; });
    return c;
  };
  function newQuest(c, h, i) {
    var taken = (c.party || []).map(function (x) { return x.quest; }), pool = T.QUESTS.filter(function (q) { return taken.indexOf(q.id) < 0 && q.id !== h.quest; });
    h.quest = pool[Math.floor(rnd(c) * pool.length)].id; h.qp = {};
  }
  T.questProgress = function (c, h) { var q = T.QUEST_BY[h.quest]; if (!q) return { q: null, v: 0 }; var v = q.k === 'level' ? C.lvl(h) : (h.qp[q.k] || 0); return { q: q, v: Math.min(v, q.goal), done: v >= q.goal }; };
  T.need = function (c, opt) { var n = opt.need || {}; if (n.rep != null && c.town.rep < n.rep) return 'Needs reputation ' + n.rep; if (n.gold && c.party.some(function (h) { return h.gold < n.gold; })) return 'Each hero needs ' + n.gold + ' gold'; return ''; };
  T.applyFx = function (c, fx) {
    fx = fx || {}; var before = T.prosLevel(c);
    c.party.forEach(function (h) { if (fx.gold) h.gold = Math.max(0, h.gold + fx.gold); if (fx.xp) h.xp += fx.xp; if (fx.checks) h.checks += fx.checks; });
    if (fx.rep) c.town.rep = Math.max(-20, Math.min(20, c.town.rep + fx.rep));
    if (fx.pros) c.town.pros += fx.pros;
    if (fx.next) (c.town.next = c.town.next || []).push(fx.next);
    if (T.prosLevel(c) > before) restock(c);
  };
  function restock(c) { var cap = T.stockCap(c); D.ITEM.forEach(function (it) { if (it.cost <= cap && c.shop.indexOf(it.id) < 0) c.shop.push(it.id); }); }
  // what the heroes start a scenario with (sc.start and event effects), in words
  T.startText = function (list) { return (list || []).map(function (x) { return x.dmg ? 'start with ' + x.dmg + ' damage' : x.crs ? 'a curse card in each deck' : x.bless ? (x.bless > 1 ? x.bless + ' bless cards' : 'a bless card') + ' in each deck' : 'start ' + { str: 'Strong', mud: 'Muddled', poi: 'Poisoned', wnd: 'Wounded', imm: 'Stuck' }[x.cond]; }).join(', '); };
  T.fxText = function (fx) {
    var t = []; fx = fx || {};
    if (fx.gold) t.push((fx.gold > 0 ? '+' : '') + fx.gold + ' gold each'); if (fx.xp) t.push('+' + fx.xp + ' XP each'); if (fx.checks) t.push('+' + fx.checks + ' perk check each');
    if (fx.rep) t.push((fx.rep > 0 ? '+' : '') + fx.rep + ' reputation'); if (fx.pros) t.push('+' + fx.pros + ' prosperity');
    if (fx.next) t.push('next scenario: ' + T.startText([fx.next]));
    return t.join(', ');
  };
  // after each scenario: quest progress, prosperity for a win, a town event waits for the next visit to town
  T.after = function (c, scId, done, out) {
    T.init(c); if (scId < 100) c.town.next = [];   // event effects last for one scenario
    var sc = D.SCEN[scId] || {}, boss = sc.goal && sc.goal.t === 'boss';
    out.quests = [];
    (done.res || []).forEach(function (r, i) {
      var h = c.party[i]; if (!h) return; var p = h.qp;
      p.kills = (p.kills || 0) + (r.kills || 0); p.coins = (p.coins || 0) + (r.coins || 0); p.taken = (p.taken || 0) + (r.taken || 0); p.dealt = (p.dealt || 0) + (r.dealt || 0);
      if (done.won) { p.wins = (p.wins || 0) + 1; if (!r.exh) p.unbowed = (p.unbowed || 0) + 1; if (boss) p.boss = (p.boss || 0) + 1; }
      var qp = T.questProgress(c, h);
      if (qp.done) { h.gold += 40; h.checks += 2; h.qdone++; c.town.pros += 1; out.quests.push({ cls: h.cls, n: qp.q.n }); c.town.log.push(D.HERO[h.cls].n + ' fulfilled "' + qp.q.n + '"'); newQuest(c, h, i); }
    });
    if (done.won && scId < 100) { var before = T.prosLevel(c); c.town.pros += boss ? 2 : 1; if (T.prosLevel(c) > before) restock(c); c.town.pending = c.town.deck.shift() || null; if (!c.town.deck.length) c.town.deck = shuffle(c, T.EVENTS.map(function (e) { return e.id; })); }
    return out;
  };
  T.resolve = function (c, pick) {
    var e = T.EVENT_BY[c.town.pending]; if (!e) return '';
    var o = e[pick]; if (!o) return 'no option'; var why = T.need(c, o); if (why) return why;
    T.applyFx(c, o.fx); c.town.log.push(e.n + ': ' + o.t); c.town.pending = null; return '';
  };
  // wrap the campaign so every camp carries a town
  var _nc = C.newCamp; C.newCamp = function () { return T.init(_nc.apply(C, arguments)); };
  var _ld = C.load; C.load = function () { return T.init(_ld.apply(C, arguments)); };
  var _rs = C.result; C.result = function (c, scId, done) { var out = _rs.apply(C, arguments); return done.casual ? out : T.after(c, scId, done, out); };
  var _cb = C.canBuy; C.canBuy = function (c, h, id) { if (!c || !c.town || !D.ITEM_BY[id]) return _cb.apply(C, arguments); var d = D.ITEM_BY[id].cost - T.price(c, D.ITEM_BY[id].cost); return _cb(c, Object.assign({}, h, { gold: h.gold + d }), id); };
  var _by = C.buy; C.buy = function (c, h, id) { if (!c || !c.town || !D.ITEM_BY[id]) return _by.apply(C, arguments); var d = D.ITEM_BY[id].cost - T.price(c, D.ITEM_BY[id].cost); h.gold += d; var why = _by(c, h, id); if (why) h.gold -= d; return why; };
})(typeof window !== 'undefined' ? window : global);
