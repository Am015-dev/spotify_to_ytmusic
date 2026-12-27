// The campaign of the road (D.PUB_LIST, ids 301 to 325): what opens and closes, rewards, starter hands, secret goals from the fourth adventure on, the 22 town events.
// A campaign started on the road (c.road) has no prosperity, reputation, quests, retirement, temple or card stickers: the published game has none of them. No DOM. Loads after legacy.js; wraps, edits nothing.
(function (g) {
  'use strict';
  var D = g.WDD, C = g.WDC, T = g.WDT, L = g.WDL || {}, S = g.WDS; if (!C || !T) return;
  function pub(id) { var s = D.SCEN[id]; return s && s.pub ? s : null; }
  function open(c, id) { if (c.unlocked.indexOf(id) >= 0 || (c.closed || []).indexOf(id) >= 0) return false; c.unlocked.push(id); return true; }
  D.PUB_FIRST = 301; D.PUB_FINAL = 317;

  // ---------- new, loaded, listed ----------
  var fit = function (c) { if (!c) return c; if (!c.closed) c.closed = []; if (!c.looted) c.looted = []; open(c, 301); return c; };
  var nc = C.newCamp; C.newCamp = function () { return fit(nc.apply(C, arguments)); };
  C.newRoad = function (classes, diff) { var c = C.newCamp(classes, diff); c.road = 1; c.shop = []; c.party.forEach(function (h) { h.gold = 0; delete h.quest; }); return c; };
  var ld = C.load; C.load = function () { return fit(ld.apply(C, arguments)); };
  var ti = T.init; T.init = function (c) { if (!c || !c.road) return ti.apply(T, arguments); c.town = c.town || { pros: 0, rep: 0, seed: 97 + c.party.length * 31, deck: [], pending: null, log: [], evn: T.EVENTS.length }; c.party.forEach(function (h) { h.qp = h.qp || {}; }); return c; };
  var av = C.available; C.available = function (c) { return av(c).filter(function (id) { return (c.closed || []).indexOf(+id) < 0; }); };
  C.nextScen = function (c) { var a = C.available(c).map(Number), r = a.filter(function (i) { return pub(i) && !C.roadOpen(c, D.SCEN[i]); }), m = r.filter(function (i) { return !D.SCEN[i].side; }), o = a.filter(function (i) { return !pub(i); }), min = function (l) { return l.sort(function (x, y) { return x - y; })[0]; }; return min(c.road ? m : []) || min(o) || min(m) || min(r) || null; };
  var fin = C.finished; C.finished = function (c) { return c.road ? !!c.done[D.PUB_FINAL] : fin(c); };
  C.roadOpen = function (c, s) {   // '' or why not
    if ((c.closed || []).indexOf(s.id) >= 0) return 'closed: you took the other way'; if (s.hero && !c.party.some(function (h) { return h.cls === s.hero; })) return 'needs the ' + D.HERO[s.hero].n; return '';
  };
  if (S) { var st = S.state; S.state = function (c, s) { if (!s.pub) return st(c, s); return c.done[s.id] ? 'done' : (c.closed || []).indexOf(s.id) >= 0 ? 'locked' : c.all || c.unlocked.indexOf(s.id) >= 0 ? 'open' : 'hidden'; };
    var ob = S.opensBy; S.opensBy = function (s) { if (!s.pub) return ob(s); var ev = D.PUB_EVENTS.filter(function (e) { return e.a.fx.open === s.id || e.b.fx.open === s.id; })[0]; if (ev) return 'Opens through an event in town'; var from = D.PUB_LIST.filter(function (x) { return x.unlock.indexOf(s.id) >= 0; }).map(function (x) { return x.n; }); return from.length ? 'Opens after ' + from.join(' or ') : 'Open from the start'; };
    var en = S.ending; S.ending = function (c) { return c && c.road ? { t: 'An Ordinary Tuesday', l: [['The wells run clear. The bell under the hill has nobody left to ring it.', 'People ask where the seven missing went. You tell their families yourselves, one door at a time.'], ['The smith\'s ring goes back to the smithy.', 'In the evening Pim buys you a drink. It is the first time anybody has seen him pay.']] } : en(c); };
    var lt = S.lockText; S.lockText = function (s) { return s.pub ? 'you took the other way' : lt(s); }; }

  // ---------- who goes, with what ----------
  C.noGoals = function (id) { var s = pub(id); return !!s && s.pub < 4; };   // secret goals start with the fourth adventure
  C.xCards = function (c) { return !c.road || !!c.done[304]; };
  var pool = C.pool; C.pool = function (h, c) { var l = pool.call(C, h); return c && !C.xCards(c) ? l.filter(function (id) { return D.CARD[id].lvl !== 'X' && D.CARD[id].lvl !== 'x'; }) : l; };
  C.roadParty = function (c, id, goals) {
    var s = pub(id), l = C.partyFor(c, C.noGoals(id) ? null : goals); if (!s) return l;
    l.forEach(function (p, i) { if (c.road && s.pub <= 3) p.cards = D.stageHand(p.cls, s.pub); if (c.road && s.pub < 3) p.items = []; p.slot = i; });
    return l;
  };

  // what this adventure does not pay (reward.noXp / noGold), in words; '' when it pays both
  C.payNote = function (id) { var s = pub(id), R = s && s.reward || {}; return R.noGold && R.noXp ? 'Practice adventure: no win bonus XP, and coins are worth nothing.' : R.noXp ? 'No win bonus XP in this adventure.' : R.noGold ? 'Coins are worth nothing in this adventure.' : ''; };
  C.payLine = function (id, L) { var s = pub(id), R = s && s.reward || {}; return 'Coins worth ' + (R.noGold ? 0 : D.goldPerCoin(L)) + 'g \u00b7 win bonus ' + (R.noXp ? 0 : D.bonusXp(L)) + ' XP'; };

  // cards of `now` that carry a name already held in `before` with other powers, said in one line ('' when none)
  C.newVersions = function (before, now) {
    var n = now.filter(function (id) { var c = D.CARD[id]; return before.indexOf(id) < 0 && before.some(function (o) { return D.CARD[o].n === c.n; }); }).map(function (id) { return D.CARD[id].n; });
    return n.length ? 'New version' + (n.length > 1 ? 's' : '') + ' of ' + n.join(' and ') + ': same name, other powers. Read ' + (n.length > 1 ? 'them' : 'it') + ' again.' : '';
  };

  // ---------- after an adventure ----------
  var pe = C.perksEarned; C.perksEarned = function (h) { return pe(h) + (h.perk || 0); };
  function give(c, item, first) { var h = [c.party[first || 0]].concat(c.party).filter(function (x) { return x && x.items.indexOf(item) < 0; })[0]; if (h && C.left(c, item) > 0) { h.items.push(item); return h; } return null; }
  C.moveItem = function (c, a, b, id) { var A = c.party[a], B = c.party[b], i = A && A.items.indexOf(id); if (!A || !B || A === B || i < 0) return 'nothing to give'; if (B.items.indexOf(id) >= 0) return 'already owned'; A.items.splice(i, 1); B.items.push(id); return ''; };
  var sell = C.sell; C.sell = function (c, h, id) { if (!c || !c.road || h.items.indexOf(id) < 0) return sell(c, h, id); h.items.splice(h.items.indexOf(id), 1); h.gold += Math.ceil(D.ITEM_BY[id].cost / 2); };
  var rs = C.result; C.result = function (c, id, done) {
    var s = pub(id); if (!s) { if (!c.road) return rs(c, id, done); var t0 = JSON.stringify([c.town.pros, c.town.rep]), o = rs(c, id, done); var t1 = JSON.parse(t0); c.town.pros = t1[0]; c.town.rep = t1[1]; c.town.pending = null; o.quests = []; return o; }
    if (done.casual) { var oc = rs(c, id, done); return oc; }
    var before = c.party, who = before, R = s.reward || {}, out = { won: done.won, heroes: [], unlocked: [], shop: [], items: [], quests: [], road: 1 };
    c.tries[id] = (c.tries[id] || 0) + 1; var bonus = done.won ? D.bonusXp(done.L == null ? 1 : done.L) : 0;
    done.res.forEach(function (r, i) {
      var h = who[i]; if (!h) return; var lv = C.lvl(h), xp = r.xp - (done.won && R.noXp ? r.xp - (r.sxp || 0) : 0), gold = R.noGold ? r.gold - (r.coins || 0) * D.goldPerCoin(done.L == null ? 1 : done.L) : r.gold, goal = r.goal && !C.noGoals(id) && D.GOAL_BY[r.goal], got = !!(done.won && goal && goal.test(r));
      if (done.won) { gold += R.gold || 0; xp += R.xp || 0; } h.xp += xp; h.gold += gold; var ch = (got ? 1 : 0) + (r.check || 0) + (done.won ? R.check || 0 : 0); h.checks = Math.min(18, (h.checks || 0) + ch); if (done.won && R.perk) h.perk = (h.perk || 0) + R.perk;
      out.heroes.push({ cls: h.cls, xp: xp, gold: gold, goal: goal ? goal.n : null, gotGoal: got, lvlUp: C.lvl(h) > lv, lvl: C.lvl(h), checks: ch });
    });
    (done.looted || []).forEach(function (n) { if (n !== 99 && c.looted.indexOf(n) < 0) c.looted.push(n); });
    (done.items || []).forEach(function (t) { var h = who[+t.id.slice(1)], i = c.party.indexOf(h); if (give(c, t.item, i)) out.items.push(t.item); });
    if (done.won) {
      c.done[id] = true; c.town.next = []; c.town.off = 0; (s.closes || []).forEach(function (x) { if (!c.done[x] && c.closed.indexOf(x) < 0) c.closed.push(x); });
      s.unlock.forEach(function (u) { if (open(c, u)) out.unlocked.push(u); }); (R.shop || []).forEach(function (x) { if (c.shop.indexOf(x) < 0) { c.shop.push(x); out.shop.push(x); } }); if (R.item && give(c, R.item)) out.items.push(R.item);
      if (s.pub >= 3) draw(c);
    } else { c.town.next = []; c.town.off = 0; }
    var f = C.starFlags(done); if (C.noGoals(id)) f[2] = f[0]; var n = f.filter(Boolean).length; c.stars = c.stars || {}; out.prevStars = c.stars[id] || 0; out.got = f; out.stars = n; if (n > out.prevStars) c.stars[id] = n; c.history.push({ sc: id, won: done.won, round: done.round }); return out;
  };

  // ---------- the 22 events: shuffled once, each comes once ----------
  function rnd(c) { c.town.seed = (c.town.seed * 16807) % 2147483647; return c.town.seed / 2147483647; }
  function draw(c) {
    if (!c.town.road) { var d = D.PUB_EVENTS.map(function (e) { return e.id; }); for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(rnd(c) * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; } c.town.road = d; }
    c.town.pending = c.town.road.shift() || null; return c.town.pending;
  }
  C.drawRoadEvent = draw;
  D.PUB_EVENTS.forEach(function (e) { T.EVENT_BY[e.id] = e; });
  function share(c, n, list) {   // for the whole party together; the odd coins go to the first heroes; what is paid, everybody pays as far as he can
    var l = list || c.party; if (!l.length) return; if (n >= 0) { l.forEach(function (h, i) { h.gold += Math.floor(n / l.length) + (i < n % l.length ? 1 : 0); }); return; }
    for (var left = -n, i = 0, dry = 0; left > 0 && dry < l.length; i = (i + 1) % l.length) { if (l[i].gold > 0) { l[i].gold--; left--; dry = 0; } else dry++; }
  }
  var need = T.need; T.need = function (c, o) { if (o.who && !c.party.some(function (h) { return h.cls === o.who; })) return 'Needs the ' + D.HERO[o.who].n; return need(c, o); };
  T.roadFx = function (fx) {
    var t = []; fx = fx || {}; if (fx.share) t.push((fx.share > 0 ? '+' : '') + fx.share + ' gold together'); if (fx.each) t.push(fx.each + ' gold each'); if (fx.xp) t.push('+' + fx.xp + ' XP each'); if (fx.item) t.push(D.ITEM_BY[fx.item].n); if (fx.next) t.push('next adventure: ' + T.startText([fx.next]));
    if (fx.one) t.push('one hero: ' + (fx.one.gold ? fx.one.gold + ' gold' : T.startText([fx.one.next]))); if (fx.others) t.push('the others: +' + fx.others.share + ' gold together'); if (fx.off) t.push('shop ' + fx.off + ' gold cheaper'); if (fx.open) t.push('new adventure: ' + D.SCEN[fx.open].n); if (fx.again) t.push('another event'); return t.join(', ');
  };
  function apply(c, fx, x, res) {
    if (fx.share) share(c, fx.share); if (fx.others) share(c, fx.others.share, c.party.filter(function (h, i) { return i !== (x.hero || 0); })); if (fx.each || fx.xp) c.party.forEach(function (h) { h.gold = Math.max(0, h.gold + (fx.each || 0)); h.xp += fx.xp || 0; });
    if (fx.item) give(c, fx.item, x.hero); if (fx.next) (c.town.next = c.town.next || []).push(fx.next); if (fx.one) { var h = c.party[x.hero || 0]; if (fx.one.gold) h.gold = Math.max(0, h.gold + fx.one.gold); if (fx.one.next) c.town.next = (c.town.next || []).concat(Object.assign({ who: h.cls }, fx.one.next)); }
    if (fx.off) c.town.off = fx.off; if (fx.open) { if (open(c, fx.open)) res.unlocked.push(fx.open); }
    if (fx.swing) c.party.forEach(function (h) { var E = g.WD, G = { rs: 1 + Math.floor(rnd(c) * 2e9), v: 2, figs: [] }, dk = E._t.mkAmd(G, h.perks.map(function (i) { return D.HERO[h.cls].perks[i].fx; })), v = E.drawFor(G, dk, 0, 3).m.v, good = v >= 6, ok = v >= 4; h.gold = Math.max(0, h.gold + (ok ? 5 : -5)); if (good) c.town.next = (c.town.next || []).concat({ who: h.cls, bless: 1 }); res.swings.push({ cls: h.cls, v: v, fx: ok ? '+5 gold' + (good ? ' and a blessing' : '') : '-5 gold' }); });
  }
  var rv = T.resolve; T.resolve = function (c, pick, x) {
    var e = D.PUB_EVENT_BY[c.town.pending]; if (!e) return rv.apply(T, arguments); x = x || {}; var o = e[pick]; if (!o) return 'no option'; var why = T.need(c, o); if (why) return why; if (o.ask && x.answer == null) return 'answer first';
    var r = o.ask ? (x.answer === o.ask.right ? o.yes : o.no) : o, res = { say: r.say, fx: T.roadFx(r.fx), unlocked: [], swings: [], again: !!r.fx.again }; c.town.pending = null; apply(c, r.fx, x, res); c.town.log.push(e.n + ': ' + o.t); if (r.fx.again) res.drew = draw(c); return res;
  };
  var pr = T.price; T.price = function (c, cost) { return c.road ? Math.max(0, cost - (c.town.off || 0)) : Math.max(1, pr(c, cost) - (c.town.off || 0)); };
  // effects for one hero only: { who } in the start list
  T.startFor = function (list, cls) { return (list || []).filter(function (x) { return !x.who || x.who === cls; }); };
})(typeof window !== 'undefined' ? window : globalThis);
