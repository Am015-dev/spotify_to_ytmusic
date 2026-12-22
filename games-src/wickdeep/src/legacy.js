// Wickdeep legacy layer (campaign rules from RULES-TRUTH CAMP / PERK / XP): retirement on a finished personal quest unlocks a
// hero class, the sanctuary (10 gold = 2 bless cards next scenario, every 10 gifts = 1 prosperity), card enhancements bought in town,
// the reputation price table, the 18-check perk cap, new heroes starting at the town's prosperity level. No DOM. Loads after town.js.
(function (g) {
  'use strict';
  var D = g.WDD, C = g.WDC, T = g.WDT; if (!C || !T) return;
  var L = {};
  // ---- reputation price table (CAMP-4): gold off each item (negative = surcharge)
  L.repMod = function (r) { var a = Math.abs(r), m = a >= 19 ? 5 : a >= 15 ? 4 : a >= 11 ? 3 : a >= 7 ? 2 : a >= 3 ? 1 : 0; return r >= 0 ? m : -m; };
  T.discount = function (c) { return L.repMod((c.town || {}).rep || 0); };
  // ---- perks: one per level above 1, one per 3 checks, checks count up to 18 (PERK-2/4), +1 legacy perk after a retirement (CAMP-8)
  C.perksEarned = function (h) { return (C.lvl(h) - 1) + Math.floor(Math.min(18, h.checks || 0) / 3) + (h.legacy || 0); };
  // ---- personal quest -> retirement (CAMP-6/7): the quest's class unlocks, +1 prosperity; the hero must retire before the next scenario
  T.QUESTS.forEach(function (q, i) { q.unlock = D.HERO_UNLOCK[i % D.HERO_UNLOCK.length]; });
  T.QUEST_REWARD = 'Reward: retire with honour, unlock a new hero, +1 prosperity';
  var _after = T.after;
  T.after = function (c, scId, done, out) {
    // finishing a quest now means retirement: mark it instead of paying and dealing a new quest
    var before = c.party.map(function (h) { return h.quest; });
    var res = _after.call(T, c, scId, done, out);
    c.party.forEach(function (h, i) {
      if ((out.quests || []).some(function (q) { return q.cls === h.cls; }) && !h.retire) {
        var q = T.QUEST_BY[before[i]]; h.gold -= 40; h.checks -= 2; c.town.pros -= 1;   // undo the old repeatable reward
        h.retire = before[i]; h.quest = before[i]; c.town.pros += 1;
        c.unlockedCls = c.unlockedCls || []; if (q && q.unlock && c.unlockedCls.indexOf(q.unlock) < 0) { c.unlockedCls.push(q.unlock); (out.unlockCls = out.unlockCls || []).push(q.unlock); }
      }
    });
    return res;
  };
  L.mustRetire = function (c) { return (c.party || []).map(function (h, i) { return h.retire ? i : -1; }).filter(function (i) { return i >= 0; }); };
  L.classesFor = function (c, i) {   // classes a retiring player may start: starters + unlocked, not already in the party
    var inParty = c.party.map(function (h, j) { return j === i ? null : h.cls; });
    return D.HERO_ORDER.concat(c.unlockedCls || []).filter(function (k) { return inParty.indexOf(k) < 0 && k !== c.party[i].cls; });
  };
  L.retire = function (c, i, cls) {
    var old = c.party[i]; if (!old || !old.retire) return 'not retiring';
    if (L.classesFor(c, i).indexOf(cls) < 0) return 'class not available';
    var lvl = Math.min(9, T.prosLevel(c));   // XP-9: may start at the town's prosperity level
    (old.items || []).forEach(function (id) { if (c.shop.indexOf(id) < 0) c.shop.push(id); });   // items go back to the shop
    c.retired = (c.retired || []).concat([{ cls: old.cls, quest: old.retire, lvl: C.lvl(old) }]);
    var h = { cls: cls, xp: D.XP_LEVEL[lvl - 1], gold: 15 * (lvl + 1), picked: [], hand: D.defaultHand(cls), perks: [], checks: 0, items: [], legacy: (old.legacy || 0) + 1, qp: {}, qdone: 0 };
    c.party[i] = h; T.init(c);
    return '';
  };
  // ---- sanctuary (CAMP-12/13)
  L.donate = function (c, h) {
    if (h.gold < 10) return 'not enough gold'; if (h.bless) return 'already blessed for the next scenario';
    h.gold -= 10; h.bless = 2; c.town.gifts = (c.town.gifts || 0) + 1; if (c.town.gifts % 10 === 0) c.town.pros += 1; return '';
  };
  // ---- enhancements (CAMP-15): a sticker on one half of a card, permanent. Cost by kind + 25 per card level above 1 + 75 per sticker already on the card.
  L.ENH = { mv: { n: '+1 move', cost: 30 }, atk: { n: '+1 attack', cost: 50 }, rng: { n: '+1 range', cost: 30 }, shd: { n: '+1 shield', cost: 100 }, heal: { n: '+1 heal', cost: 30 },
    poi: { n: 'adds poison', cost: 75 }, wnd: { n: 'adds wound', cost: 75 }, mud: { n: 'adds muddle', cost: 50 }, imm: { n: 'adds immobilize', cost: 100 }, push: { n: '+1 push', cost: 30 }, pierce: { n: '+1 pierce', cost: 30 } };
  function first(acts, t) { for (var i = 0; i < acts.length; i++) if (acts[i].t === t) return acts[i]; return null; }
  L.enhOptions = function (h, id, half) {   // which stickers fit this half
    var c = D.CARD[id], acts = g.WD.parse(L.cardText(h, id, half)), o = [];
    if (first(acts, 'move')) o.push('mv');
    var a = first(acts, 'atk'); if (a) { o.push('atk', 'poi', 'wnd', 'mud', 'imm', 'pierce'); if (a.r) o.push('rng'); if (a.push) o.push('push'); }
    if (first(acts, 'shield')) o.push('shd'); if (first(acts, 'heal')) o.push('heal');
    return o.filter(function (k) { return !(h.enh && (h.enh[id] || []).some(function (e) { return e.h === half && e.k === k; })); });
  };
  L.enhCost = function (h, id, k) { var lv = D.CARD[id].lvl, n = typeof lv === 'number' ? lv - 1 : 0; return L.ENH[k].cost + 25 * n + 75 * ((h.enh && h.enh[id]) || []).length; };
  L.enhance = function (c, h, id, half, k) {
    if (L.enhOptions(h, id, half).indexOf(k) < 0) return 'does not fit';
    var cost = L.enhCost(h, id, k); if (h.gold < cost) return 'not enough gold';
    h.gold -= cost; h.enh = h.enh || {}; (h.enh[id] = h.enh[id] || []).push({ h: half, k: k }); return '';
  };
  // the card text with stickers applied (the engine plays this text)
  L.cardText = function (h, id, half) {
    var t = D.CARD[id][half]; ((h && h.enh && h.enh[id]) || []).filter(function (e) { return e.h === half; }).forEach(function (e) { t = L.applyEnh(t, e.k); });
    return t;
  };
  L.applyEnh = function (t, k) {
    var parts = t.split(','), find = function (re) { for (var i = 0; i < parts.length; i++) if (re.test(parts[i].trim())) return i; return -1; };
    var bump = function (i, re) { parts[i] = parts[i].replace(re, function (m, a, b) { return a + (+b + 1); }); };
    var i;
    if (k === 'mv' && (i = find(/^[mj]\d/)) >= 0) bump(i, /^(\s*[mj])(\d+)/);
    else if (k === 'atk' && (i = find(/^a\d/)) >= 0) bump(i, /^(\s*a)(\d+)/);
    else if (k === 'shd' && (i = find(/^s\d/)) >= 0) bump(i, /^(\s*s)(\d+)/);
    else if (k === 'heal' && (i = find(/^h\d/)) >= 0) bump(i, /^(\s*h)(\d+)/);
    else if ((i = find(/^a\d/)) >= 0) {
      if (k === 'rng') bump(i, /(\sr)(\d+)/);
      else if (k === 'push') bump(i, /(\spush)(\d+)/);
      else if (k === 'pierce') { if (/\sP\d/.test(parts[i])) bump(i, /(\sP)(\d+)/); else parts[i] += ' P1'; }
      else parts[i] += ' ' + k;
    }
    return parts.join(',');
  };
  // ---- the party a scenario starts with carries bless cards and sticker text
  var _pf = C.partyFor;
  C.partyFor = function (c, goals) {
    return _pf.call(C, c, goals).map(function (p, i) { var h = c.party[i]; p.bless = h.bless || 0; if (h.enh) { p.ctext = {}; Object.keys(h.enh).forEach(function (id) { ['top', 'bot'].forEach(function (half) { p.ctext[id + ':' + half] = L.cardText(h, id, half); }); }); } return p; });
  };
  var _res = C.result;
  C.result = function (c, scId, done) { var out = _res.apply(C, arguments); if (!done.casual) c.party.forEach(function (h) { h.bless = 0; }); return out; };
  g.WDL = L;
})(typeof window !== 'undefined' ? window : globalThis);
