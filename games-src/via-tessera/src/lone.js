// Via Tessera: Nemo, the lone rival. He has houses, carts, ships and cards, but no hand, goods or coins: after your card he answers as that card says.
// Three ways to play: solo (you against him), coop (two partners against him), third (two players, he is the third one at the table).
// His cards and the reactions are read from the rule books. The dice: card and Trader die are read from the printed pieces, crew and Patron die are partly our best guess (rules-notes.md).
(function (root) {
var VTD = root.VTD, mk = VTD.mkCard, L = VTD.LONE = {};
L.NAME = 'Nemo';
L.DICE = { card: [1, 2, 3, 4, 5, 1], crew: ['L', 'S', 1, 'L', 'S', 1], trade: ['food', 'food', 'brick', 'brick', 'wine', 'tool'], buy: ['best', 'tool', 'food', 'brick', 'wine', 'cloth'] };
// start = your points at the start; track = his houses waiting on the points track; adv = he starts beside the capital with a house
// the cards show three levels. A choice or saved game from a removed level (six indexes before) falls to the printed one beside it
var STD = { n: 'Standard', start: 20 }, VET = { n: 'Veteran', start: 10, adv: 1 }, EXP = { n: 'Expert', start: 0, track: 10 };
L.LEVELS = [STD, STD, VET, VET, EXP, EXP]; L.PRINTED = [1, 2, 4];
L.level = function (i) { return L.PRINTED[i >> 1] || 1; };
var gov = function (o) { return mk('pref', 'sickle', {}, 0, Object.assign({ pm: 1, nm: 'Regent' }, o)); };
L.GOV = gov(); L.GOV2 = gov({ gods: ['sickle', 'sickle'] });
L.HIS = [mk('pref', 'sickle', {}, 0), gov(), mk('merc', 'wing', {}, 0, { coins: 3 }), mk('arch', 'eagle', {}, 0, { gods: ['eagle', 'eagle'] }), mk('sen', 'shield', {}, 0)];
L.HIS2 = [mk('duo', 'shield', {}, 0), mk('pref', 'sickle', {}, 0, { gods: ['sickle', 'sickle'] }), gov({ god: 'rose' }), mk('merc', 'wing', {}, 0, { coins: 5 }), L.HIS[3]];
L.HIS2.forEach(function (id) { var c = VTD.CARDS[id]; if (c.pm) c.god = 'rose'; });
// deck II of his market holds the Regent with the double bonus
L.GRAND = mk('pref', 'sickle', { wine: 1 }, 2, { pm: 1, nm: 'Regent' });
// team hands against him: Quaestor of the first partner scores 2 for Nemo, that of the second builds; the Courier scores for Rose alone
var DUO2 = mk('duo', 'hearth', {}, 0, { two: 1 }), COUR = mk('legat', 'rose', {}, 0), ENV2 = mk('dipl', 'eagle', {}, 0, { gods: ['eagle', 'eagle'] });
var act = function (id) { return VTD.CARDS[id].act; }, H = VTD.START_HAND;
L.hand = function (G, seat) {
  if (seat === G.np) return (G.lone.mode === 'coop' ? L.HIS2 : L.HIS).slice();
  if (G.lone.mode === 'coop') return [H[0], seat === G.lone.fst ? L.HIS[3] : ENV2, seat === G.lone.fst ? L.HIS2[1] : L.GOV2,   // the first partner: a Builder with 2 patrons and the plain Regent, the same faces as his
       H[3], seat === G.lone.fst ? DUO2 : VTD.DUO, COUR];
  if (G.lone.mode === 'third' && seat === G.lone.fst) return H.slice();
  return H.map(function (id, i) { return i === 2 && G.lone.mode === 'solo' ? L.GOV : id; });
};
L.stacks = function (G) {
  var s = VTD.DECK_STACKS(G.lone.mode === 'solo' ? 2 : 3).map(function (d) { return d.slice(); }), find = function (d, a) { return d.findIndex(function (id) { return act(id) === a; }); };
  s[1][find(s[1], 'pref')] = L.GRAND; if (G.lone.mode !== 'coop') return s;
  var t = VTD.STACKS({ np: 6, team: true }), two = function (k) { return t[k].filter(function (id) { return VTD.CARDS[id].acts; })[0]; };
  s[1][find(s[1], 'cons')] = t[1].filter(function (id) { return act(id) === 'procon'; })[0]; s[2][find(s[2], 'cons')] = t[2].filter(function (id) { return act(id) === 'procon'; })[0];
  s[0][find(s[0], 'pref')] = two(0); s[1][find(s[1], 'arch')] = two(1); s[2][find(s[2], 'merc')] = two(2);
  return s;
};
var DOWN = ['cloth', 'wine', 'tool', 'food', 'brick'];

// E = what the engine lends: gain, lg, addHouse, triggerEnd, routesAt, toSquares, refill, finishTurn, settle
L.make = function (VT, E) {
  var D = VTD, bot = function (G) { return G.pl[G.np]; };
  function say(G, s) { G.nemo.txt.push(s); E.lg(G, L.NAME + ' ' + s + '.'); }
  function roll(G, die) { return L.DICE[die][Math.floor(VT.rnd(G) * 6)]; }
  L.seat = function (G) {   // his place at the table: called once, after the city goods are laid out and the market is open
    var lv = L.LEVELS[G.lone.lvl], p = { name: L.NAME, bot: 1, ai: null, coins: 0, goods: {}, hand: [], disc: D.HAND(G, G.np), down: [], houses: [], cols: [], laurel: false, pts: 0, track: [] }, me = G.np;
    D.GOODS.forEach(function (g) { p.goods[g] = 0; }); if (G.mk) p.fish = 0; if (G.forum) p.tiles = [];
    D.START_COLS.forEach(function (c) { p.cols.push({ t: c.t, at: null }); }); G.pl.push(p);
    if (lv.track) for (var i = 1; i < 6; i++) p.track.push(i * lv.track);
    var one = G.disp.findIndex(function (id) { return id != null && D.CARDS[id].act === 'spec'; }); if (one < 0) one = 0; p.disc.push(G.disp[one]); G.disp[one] = null; E.refill(G);
    var L1 = p.cols[0], S1 = p.cols[1]; if (D.M.SAIL) { var sh = Object.keys(D.M.SAIL); S1.at = { c: sh[0] }; p.cols[4].at = { c: sh[1] }; } else { L1.at = { c: D.START.L[0] }; S1.at = D.M.wait ? { w: 1 } : { c: D.START.S[0] }; }
    if (lv.adv) {   // veteran: beside the dearest cities next to the start
      var opts = []; p.cols.forEach(function (c) { if (!c.at || !c.at.c) return; var r = VT.reach(G, me, p.cols.indexOf(c), 1); for (var id in r) [VT.ROUTE[id].a, VT.ROUTE[id].b].forEach(function (cid) { if (G.city[cid]) opts.push({ c: c, r: id, cid: cid, v: D.CITY_COIN[G.city[cid].g] || 5 }); }); });
      opts.sort(function (a, b) { return b.v - a.v || (a.cid < b.cid ? -1 : 1); }); var a = opts[0], b2 = a && opts.filter(function (o) { return o.c !== a.c && o.cid !== a.cid && o.r !== a.r; })[0];
      if (a) { a.c.at = { r: a.r }; E.addHouse(G, me, a.cid); } if (b2) b2.c.at = { r: b2.r };
    }
    if (D.M.TRACK) S1.at = { tr: 0 };
    G.pl.forEach(function (q, i) { if (i < G.np) q.pts = G.lone.start; });
  };
  L.points = function (G, n) {
    var p = bot(G), lv = p.pts; p.pts += n; say(G, 'scores ' + n + (n === 1 ? ' point' : ' points'));
    while (p.track.length && p.track[0] > lv && p.track[0] <= p.pts) { p.track.shift(); say(G, 'reaches a house on the points track'); build(G, roll(G, 'trade'), true); }
  };
  // which good his best Maker card asks for (salt cities first)
  function best(G) { if (G.salt && cityFor(G, 'salt')) return 'salt'; var s = bot(G).disc.map(function (id) { return D.CARDS[id].spec; }); return DOWN.filter(function (g) { return s.indexOf(g) >= 0; })[0] || 'brick'; }
  // every city he could build in: the piece, the line and the steps it takes
  function reachable(G) {
    var me = G.np, p = bot(G), st = VT.steps(p), out = {}, add = function (cid, k, r, d) { if (G.city[cid] && G.city[cid].h.indexOf(me) < 0 && VT.stage(G, VT.CITY[cid].p) < 3 && VT.CITY[cid].site == null && (!out[cid] || d < out[cid].d)) out[cid] = { k: k, r: r, d: d }; };
    p.cols.forEach(function (c, k) { if (!c.at || c.at.w || c.at.q || c.at.tr != null) return; if (c.at.r != null) [VT.ROUTE[c.at.r].a, VT.ROUTE[c.at.r].b].forEach(function (cid) { add(cid, k, null, 0); }); var r = VT.reach(G, me, k, st); for (var id in r) [VT.ROUTE[id].a, VT.ROUTE[id].b].forEach(function (cid) { add(cid, k, id, r[id]); }); });
    return out;
  }
  function cityFor(G, g) {
    var me = G.np, p = bot(G), R = reachable(G), l = D.CITIES.filter(function (c) { return R[c.id] && G.city[c.id].g === g; }), regs = {}; p.houses.forEach(function (c) { regs[VT.CITY[c].p] = 1; }); if (!l.length) return null;
    var harb = D.M.HARB || (D.M.INC ? D.CITIES.filter(function (c) { return D.M.INC.indexOf(c.p) >= 0 && E.routesAt(c.id, 'sea').length; }).map(function (c) { return c.id; }) : []), need = harb.length && !p.houses.some(function (c) { return harb.indexOf(c) >= 0; });
    var key = function (c) { return [need && harb.indexOf(c.id) >= 0 ? 0 : 1, G.city[c.id].h.length ? 1 : 0, regs[c.p] ? 1 : 0, c.n]; };
    l.sort(function (a, b) { var x = key(a), y = key(b); for (var i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; });
    return { c: l[0].id, by: R[l[0].id] };
  }
  // a house in a city of good g, else the next lower good, after brick cloth. Returns the city, or null (then he sets a cart or ship)
  function build(G, g, noCrew) {
    var p = bot(G), me = G.np, i = g === 'salt' ? 0 : DOWN.indexOf(g), hit = g === 'salt' ? cityFor(G, 'salt') : null, k = 0;
    if (VT.built(p) + p.track.length >= D.HOUSES && p.track.length) p.track.pop();   // supply empty: the far end of the points track
    if (VT.built(p) >= D.HOUSES) return null;
    for (; !hit && k < 5; k++) hit = cityFor(G, DOWN[(i + k) % 5]);
    if (!hit) { if (!noCrew) crew(G, roll(G, 'crew')); return null; }
    if (hit.by.r != null) p.cols[hit.by.k].at = { r: hit.by.r };
    G.nemo.at.push(hit.c); say(G, 'builds in ' + VT.CITY[hit.c].n); E.addHouse(G, me, hit.c); E.toSquares(G, me); shipOn(G); return hit.c;
  }
  // Seven Quarters: with every house his foremost ship sails on: Kartara, Atenara, then the last space, where he scores his best patron
  function shipOn(G) {
    if (!D.M.TRACK) return; var p = bot(G), me = G.np, stops = D.M.TRACK.map(function (s, i) { return s.s || s.god ? i : -1; }).filter(function (i) { return i > 0; }), s = p.cols.filter(function (c) { return c.at && c.at.tr != null && c.at.tr < stops[2]; }).sort(function (a, b) { return b.at.tr - a.at.tr; })[0]; if (!s) return;
    var to = stops.filter(function (i) { return i > s.at.tr; })[0], sp = D.M.TRACK[to]; s.at = { tr: to }; say(G, 'sails to ' + sp.n);
    if (sp.god) { var g = VT.godMoves(G, me).sort(function (a, b) { return b.pts - a.pts; })[0]; if (g) { p.marks = (p.marks || []).concat(g.id); p.byz = (p.byz || 0) + g.pts; say(G, 'scores ' + g.pts + ' points there'); if (VT.built(p) >= D.HOUSES) E.triggerEnd(G, me, 'placed the last house'); } }
    else if (L.LEVELS[G.lone.lvl].adv || L.LEVELS[G.lone.lvl].track) { var v = die(G, 'buy'), c = sp.s.filter(function (id) { return G.city[id].g === v && G.city[id].h.indexOf(me) < 0; })[0]; if (c && VT.built(p) + p.track.length < D.HOUSES) { say(G, 'builds there'); E.addHouse(G, me, c); } }
  }
  function crew(G, v) {
    var p = bot(G); if (v === 1) { card(G, 1); return; }
    var home = p.cols.filter(function (c) { return !c.at; }), c = home.filter(function (x) { return x.t === v; })[0] || home[0]; if (!c) { card(G, 1); return; }
    var spot = D.M.SAIL ? p.houses.filter(function (x) { return E.routesAt(x, c.t === 'L' ? 'land' : 'sea').length; })[0] : D.START[c.t][0];
    if (c.t === 'S' && D.M.INC) { var red = p.houses.filter(function (x) { return D.M.INC.indexOf(VT.CITY[x].p) >= 0 && E.routesAt(x, 'sea').length; })[0]; if (red && !p.cols.some(function (x) { return x.at && x.at.q === 'incense'; })) spot = red; }
    if (!spot) { card(G, 1); return; }
    c.at = D.M.TRACK && c.t === 'S' ? { tr: 0 } : { c: spot }; G.nemo.at.push(spot); say(G, 'sends a new ' + (c.t === 'L' ? 'cart' : 'ship') + ' from ' + VT.CITY[spot].n);
  }
  function card(G, pos) {
    var p = bot(G), i = G.disp[pos - 1] != null ? pos - 1 : G.disp.findIndex(function (x) { return x != null; });
    if (i < 0) { build(G, die(G, 'buy'), true); return; }
    var id = G.disp[i]; G.disp[i] = null; p.disc.push(id); say(G, 'takes the ' + D.CARDS[id].n + ' card'); E.refill(G);
    if (!G.deck.length && G.disp.every(function (x) { return x == null; })) E.triggerEnd(G, G.np, 'took the last card');
  }
  function die(G, d) { var v = roll(G, d); return v === 'best' ? best(G) : v; }
  function region(G, cid) {   // after the Trader: the region of his new house produces, or all markers come back
    var pid = VT.CITY[cid].p, pv = G.prov[pid], off = 0; for (var k in G.prov) if (!G.prov[k].up) off++;
    if (VT.stage(G, pid) > 3) return;
    if (pv.up) {
      D.CITIES.forEach(function (c) { if (c.p === pid && G.city[c.id]) G.city[c.id].h.forEach(function (o) { if (o < G.np) E.gain(G, o, G.city[c.id].g, 1); }); });
      if (G.mk) { bot(G).fish += pv.f; pv.f = 0; pv.up = false; } else if (!pv.any) pv.up = false; say(G, 'makes ' + E.provName(pid) + ' produce');
    } else if (off >= 3) { for (var q in G.prov) { var x = G.prov[q]; if (VT.stage(G, q) > 3) continue; if (G.mk) { if (!x.f && !x.ash) x.f = 1; } else if (x.any) x.g = null; x.up = true; } say(G, 'turns all region markers back'); }
  }
  // the answer to a card: a list of steps; a step with a die may be asked about first (veto, third player only)
  L.plan = function (G) {
    var r = G.re, c = D.CARDS[r.id], a = r.a; if (!c) return [];
    if (a === 'pref') return [{ k: 'pts', n: r.k === 'prov' ? Math.max(c.pm ? 2 : 1, r.n) : 2 }];
    if (a === 'arch') return [{ k: 'card', die: 'card' }]; if (a === 'merc') return [{ k: 'trade', die: 'trade' }];
    if (a === 'duo' && c.two) return [{ k: 'pts', n: 2 }];
    if (a === 'sen' || a === 'cons' || a === 'duo' || a === 'procon') return [{ k: 'build', die: 'buy' }];
    if (a === 'trib') return (D.M.VOLC ? [{ k: 'volc' }] : []).concat({ k: 'best' }, { k: 'crew', die: 'crew' });
    if (a === 'colo') return r.k === 'place' ? [{ k: 'crew', die: 'crew' }] : [{ k: 'pts', n: 2 }];
    if (a === 'spec') return [{ k: 'pts', n: 3 }];
    return [];
  };
  L.start = function (G) { var pl = G.pl[G.re.pi]; G.nemo = { turn: G.turn, txt: [], at: [], id: G.re.id, who: pl.name }; G.rq = L.plan(G); return L.run(G); };
  L.run = function (G) {
    while (G.rq.length) {
      var s = G.rq[0]; if (s.die && s.v == null) s.v = roll(G, s.die);
      if (s.die && G.lone.mode === 'third') { s.ask = s.ask || []; var who = [0, 1].filter(function (i) { return G.pl[i].veto && s.ask.indexOf(i) < 0; })[0]; if (who != null) { G.act = who; G.pend = { h: 'veto', die: s.die, v: s.v }; return G; } }
      G.rq.shift(); var v = s.v === 'best' ? best(G) : s.v;
      if (s.k === 'volc') { E.drawVolcano(G, G.np); say(G, 'draws a volcano tile'); } else if (s.k === 'pts') L.points(G, s.n); else if (s.k === 'card') card(G, v); else if (s.k === 'crew') crew(G, v); else if (s.k === 'best') build(G, best(G)); else { var at = build(G, v); if (s.k === 'trade' && at) region(G, at); }
    }
    G.rq = null; G.re = null; G.act = null; G.pend = null; if (!G.nemo.txt.length) say(G, 'does nothing');
    E.settle(G); return E.finishTurn(G);
  };
  L.veto = function (G, m, pi) {
    var s = G.rq[0]; if (m.t === 'veto') { G.pl[pi].veto = 0; E.lg(G, G.pl[pi].name + ' uses the veto: the die is rolled again.'); s.v = null; s.ask = []; } else s.ask.push(pi);
    G.act = null; G.pend = null; return L.run(G);
  };
};
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : global);
