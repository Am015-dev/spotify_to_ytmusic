/* Eternal Decks bot: plays whole runs headless (balance sweeps) and suggests the best card in the page (hint).
   Combat: greedy one-card lookahead on a cloned state (ED.preview-style), scoring damage, kills, useful block and statuses. */
var EDBOT = (function () {
  'use strict';
  var ED = (typeof window !== 'undefined' && window.ED) ? window.ED : (typeof ED_GLOBAL !== 'undefined' ? ED_GLOBAL : require('./engine.js'));
  var D = ED.D, B = {};

  function incoming(R) {
    var t = 0; R.c.en.forEach(function (e, j) { var it = ED.intent(R, j); if (it && it.a) t += it.a * it.x; }); return t;
  }
  function score(R0, S) {
    if (S.screen === 'won' || (S.c && S.c.over && S.hp > 0)) return 1e6 + S.hp;
    if (S.hp <= 0) return -1e6;
    var s = 0, C0 = R0.c, C = S.c;
    C0.en.forEach(function (e, j) {
      var f = C.en[j]; var lost = (e.hp - f.hp); s += lost * 1.0 + (e.blk - f.blk) * 0.5;
      if (e.hp > 0 && f.hp <= 0) s += 12 + (ED.intent(R0, j) ? (ED.intent(R0, j).a || 0) * (ED.intent(R0, j).x || 1) : 0);
      ['venom', 'burn'].forEach(function (k) { s += ((f.st[k] || 0) - (e.st[k] || 0)) * 1.1; });
      ['exposed', 'dazed'].forEach(function (k) { s += ((f.st[k] || 0) - (e.st[k] || 0)) * 2.2; });
      s += -((f.st.might || 0) - (e.st.might || 0)) * 3;
    });
    var inc = incoming(R0), needBlk = Math.max(0, inc - C0.pl.blk), gotBlk = C.pl.blk - C0.pl.blk;
    s += Math.min(gotBlk, needBlk) * 1.3 + Math.max(0, gotBlk - needBlk) * 0.08;
    s += (S.hp - R0.hp) * 1.6;
    var pw = ['might', 'grit', 'armor', 'spikes', 'fury', 'miasma', 'envenom', 'insight', 'echoblk', 'venomup', 'focus', 'pyre', 'kindle', 'surge', 'echo', 'quiver', 'flow', 'edge', 'cuts', 'guard', 'jugg', 'regen'];
    var turnsLeft = Math.max(1, 6 - R0.c.turn);
    pw.forEach(function (k) { var d = (C.pl.st[k] || 0) - (C0.pl.st[k] || 0); if (d) s += d * (k === 'surge' || k === 'insight' ? 9 : k === 'guard' ? 6 : 3.2) * Math.min(3, turnsLeft / 2); });
    s += (C.hand.length - C0.hand.length + 1) * 1.2;           // drawing is good
    s += (C.energy - (C0.energy - 0)) * 0.6;
    s += ((S.gold || 0) - (R0.gold || 0)) * 0.05;
    return s;
  }
  // best play now: {hi, j, v} or null (end turn)
  B.bestPlay = function (R) {
    var best = null;
    for (var hi = 0; hi < R.c.hand.length; hi++) {
      if (!ED.canPlay(R, hi)) continue;
      var c = R.c.hand[hi], targets = ED.needsTarget(c) ? R.c.en.map(function (e, j) { return e.hp > 0 ? j : -1; }).filter(function (j) { return j >= 0; }) : [null];
      for (var t = 0; t < targets.length; t++) {
        var S = ED.clone(R); S.ev = []; S.preview = 1;
        ED.playCard(S, hi, targets[t]);
        var v = score(R, S) - ED.costOf(c) * 0.4;
        if (!best || v > best.v) best = { hi: hi, j: targets[t], v: v };
      }
    }
    return best && best.v > 0.2 ? best : null;
  };
  // worst card in hand for a discard/exhaust pick (curses and statuses first), best one for an upgrade
  B.pickHand = function (R) {
    var C = R.c, op = C.pend.op, best = -1, bv = 1e9;
    C.hand.forEach(function (c, i) { if (!ED.canChoose(R, i)) return; var d = D.CARDS[c.id], v = d.rar === 't' || d.type === 'cur' || d.type === 'sts' ? -10 : B.cardValue(R, c.id) + (ED.costOf(c) > C.energy ? -2 : 0); if (op === 'up') v = -v; if (v < bv) { bv = v; best = i; } });
    return best;
  };
  // drink potions in hard fights, or when low
  B.potions = function (R) {
    var C = R.c; if (C.pend || C.played) return false;
    for (var s = 0; s < R.potions.length; s++) {
      var id = R.potions[s]; if (!id) continue; var P = D.POTIONS[id];
      var heal = /heal/.test(P.ops);
      if ((heal && R.hp < R.maxhp * 0.45) || (!heal && (C.kind !== 'n' || R.hp < R.maxhp * 0.35))) { var al = ED.alive(R); ED.usePotion(R, s, al.length ? C.en.indexOf(al[0]) : null); return true; }
    }
    return false;
  };
  B.combatStep = function (R) {
    if (R.c.pend) { ED.choose(R, B.pickHand(R)); R.ev = []; return; }
    if (B.potions(R)) { R.ev = []; return; }
    var p = B.bestPlay(R); if (p) ED.playCard(R, p.hi, p.j); else ED.endTurn(R); R.ev = [];
  };

  // card value for picks (rough tier list from rarity + type + deck needs)
  B.cardValue = function (R, id) {
    var c = D.CARDS[id], v = { c: 4, u: 6, r: 8 }[c.rar] || 0;
    var atk = R.deck.filter(function (x) { return D.CARDS[x.id].type === 'atk'; }).length;
    if (c.type === 'pow') v += 1.5;
    if (c.type === 'atk' && atk < R.deck.length * 0.4) v += 1;
    if (/aoe|rnd/.test(c.ops)) v += 1;
    if (/draw|en /.test(c.ops)) v += 1;
    if (R.deck.length > 25) v -= 2;
    return v;
  };
  B.runStep = function (R, M) {
    var s = R.screen;
    if (s === 'combat') return B.combatStep(R);
    if (s === 'map') {
      var ch = ED.choices(R), hpF = R.hp / R.maxhp;
      var pref = function (t) { return { rest: hpF < 0.5 ? 9 : 2, elite: hpF > 0.75 ? 6 : hpF > 0.55 ? 3 : -5, shop: R.gold >= 150 ? 7 : 1, event: 4, treasure: 8, fight: 4, boss: 5 }[t] || 0; };
      // look one step ahead
      var bestC = ch[0], bv = -99;
      ch.forEach(function (c) { var n = R.map.rows[c.r][c.i], v = pref(n.t); var nx = R.map.rows[c.r + 1]; if (nx) v += 0.3 * Math.max.apply(null, n.nx.map(function (i) { return pref(nx[i].t); })); v += ED.rnd({ rs: R.rs + c.i }) * 0.01; if (v > bv) { bv = v; bestC = c; } });
      ED.goNode(R, bestC.r, bestC.i); R.ev = []; return;
    }
    if (s === 'bless') { var order = ['relic', 'card rare', 'maxhp 10', 'potion 2', 'upgrade', 'gold 100', 'remove']; var bi0 = 0, bs = 99; R.bless.forEach(function (b, i) { var k = order.indexOf(D.BLESS[b][0]); if (k < 0) k = 50; if (k < bs) { bs = k; bi0 = i; } }); ED.bless(R, bi0); R.ev = []; return; }
    if (s === 'reward' && R.reward.boss) { var pref = R.reward.boss.map(function (id) { return D.RELICS[id].pas && /energy/.test(D.RELICS[id].pas + D.RELICS[id].ops) ? (/norest/.test(D.RELICS[id].pas) ? 2 : 3) : 1; }); var bb = pref.indexOf(Math.max.apply(null, pref)); ED.takeBossRelic(R, bb); R.ev = []; return; }
    if (s === 'reward') {
      var cards = R.reward.cards || [], bi = -1, bvv = 4.6;
      cards.forEach(function (c, i) { var v = B.cardValue(R, c.id) + (c.up ? 1 : 0); if (v > bvv) { bvv = v; bi = i; } });
      ED.pickCard(R, bi); R.ev = []; return;
    }
    if (s === 'rest') {
      var up = R.deck.map(function (c, i) { return i; }).filter(function (i) { return ED.canUpgrade(R.deck[i]); });
      if (!ED.relicPassive(R, 'norest') && (R.hp / R.maxhp < 0.6 || !R.feats.upgrades || !up.length)) ED.rest(R, 'heal');
      else if (!up.length) { ED.rest(R, 'up', -1); R.screen = 'map'; ED.afterNode(R); }
      else { up.sort(function (a, b) { return B.cardValue(R, R.deck[b].id) - B.cardValue(R, R.deck[a].id); }); ED.rest(R, 'up', up[0]); }
      R.ev = []; return;
    }
    if (s === 'shop') {
      var S = R.shop, k;
      for (k = 0; k < S.relics.length; k++) if (!S.relics[k].sold && R.gold >= S.relics[k].cost) ED.buy(R, 'relic', k);
      for (k = 0; k < (S.potions || []).length; k++) if (!S.potions[k].sold && R.gold >= S.potions[k].cost + 90) ED.buy(R, 'potion', k);
      var basic = R.deck.findIndex(function (c) { return D.CARDS[c.id].type === 'cur'; });
      if (basic < 0) basic = R.deck.findIndex(function (c) { return D.CARDS[c.id].rar === 's' && D.CARDS[c.id].type === 'atk' && !c.et; });
      if (basic >= 0 && R.gold >= S.remove) ED.buy(R, 'remove', 0, basic);
      S.cards.forEach(function (c, i) { if (!c.sold && R.gold >= c.cost && B.cardValue(R, c.id) >= 7) ED.buy(R, 'card', i); });
      ED.leaveShop(R); R.ev = []; return;
    }
    if (s === 'event') {
      var ev = D.EVENTS.filter(function (e) { return e.id === R.event; })[0], ok = [];
      ev.opts.forEach(function (o, i) { if (!o.need || R.gold >= o.need) { if (/hp -/.test(o.ops) && R.hp < 25) return; ok.push(i); } });
      ED.eventOpt(R, ok.length ? ok[0] : ev.opts.length - 1); R.ev = []; return;
    }
    if (s === 'pick') {
      var op = R.pend.op, idx = -1;
      if (op === 'remove') { idx = R.deck.findIndex(function (c) { return D.CARDS[c.id].type === 'cur'; }); if (idx < 0) idx = R.deck.findIndex(function (c) { return D.CARDS[c.id].rar === 's' && !c.et; }); }
      else if (op === 'upgrade') idx = R.deck.findIndex(function (c) { return ED.canUpgrade(c); });
      else idx = R.deck.findIndex(function (c) { return D.CARDS[c.id].rar === 'r' || D.CARDS[c.id].rar === 'u'; });
      ED.pickDeck(R, idx); R.ev = []; return;
    }
  };
  // play a whole run; returns R
  B.playRun = function (M, hero, asc, seed, opt) {
    var R = ED.newRun(M, hero, asc, seed, opt), n = 0;
    while (R.screen !== 'over' && R.screen !== 'victory' && n++ < 20000) { B.runStep(R, M); var p = ED.check(R); if (p.length) throw new Error('invariant: ' + p.join(', ') + ' seed ' + seed); }
    if (n >= 20000) throw new Error('stuck run seed ' + seed + ' screen ' + R.screen);
    return R;
  };
  B.eternalPick = function (R) { var ch = ED.eternalChoices(R), bi = -1, bv = -1; ch.forEach(function (i) { var v = B.cardValue(R, R.deck[i].id) + (R.deck[i].up ? 1 : 0); if (v > bv) { bv = v; bi = i; } }); return bi; };
  return B;
})();
if (typeof module !== 'undefined') module.exports = EDBOT;
