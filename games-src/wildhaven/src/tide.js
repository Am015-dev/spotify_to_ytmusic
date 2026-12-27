// Sea Wing, second half (ours like the first): six shore animals, the tide mark, seven bonus tiles of which five are kept and used later, the tile at
// reputation 15, and the appeal limit of sponsors in a solo game. Only a game with sets.sea meets any of it.
var WH_SEA2 = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function', D = NODE ? require('./data.js') : WH_DATA, E;
  if (NODE) require('./sea.js');
  function A(id, name, cost, size, cat, cont, rock, water, req, ap, rp, ab, text, sp) {
    return { id: id, name: name, cost: cost, size: size, rock: rock, water: water, req: req, cat: cat, cont: cont, sp: sp || [], std: cat[0] !== 'pet', ap: ap, cp: 0, rp: rp, ab: ab, text: text, set: 'sea' };
  }
  D.sea.animals.push(
    A('a617', 'Marsh Pony', 14, 3, ['herb'], ['eur'], 0, 1, {}, 5, 0, [{ k: 'POSTURING', v: 1 }], 'Show-off: Place 1 kiosk or pavilion for free.'),
    A('a618', 'Driftwood Otter', 10, 2, ['pred'], ['ame'], 0, 1, {}, 4, 0, [{ k: 'DIGGING', v: 2 }], 'Rummage: Up to 2 times, swap a hand card for a new one or throw away a display card.'),
    A('a619', 'Mangrove Monkey', 15, 3, ['prim'], ['asi'], 0, 1, {}, 6, 0, [{ k: 'SPRINT', v: 2 }], 'Dash: Draw 2 deck cards.'),
    A('a620', 'Berry Bear', 17, 3, ['bear', 'pred'], ['eur'], 1, 0, { sci: 1 }, 6, 1, [{ k: 'INVENTIVE', v: 1 }], 'Inventive: Gain 1 X-token.'),
    A('a621', 'Dune Goose', 11, 2, ['bird'], ['aus'], 0, 0, {}, 4, 0, [{ k: 'SNAPPING_1', v: null }], 'Snap: Take 1 display card.', [{ t: 'av', n: 1 }]),
    A('a622', 'Puddle Duck', 9, 1, ['pet'], [], 0, 0, {}, 0, 0, [{ k: 'PETTING_ZOO_ANIMAL', v: null }, { k: 'INVENTIVE', v: 1 }], 'Farm friend: 3 appeal for each farm friend icon in your zoo. Inventive: Gain 1 X-token.', [{ t: 'pz', n: 1 }]));
  var TIDE = { a602: 1, a606: 1, a609: 1, a612: 1, a614: 1 };
  D.sea.animals.forEach(function (a) { if (TIDE[a.id]) { a.tide = 1; a.text = (a.text + ' Tide: the oldest display card leaves.').trim(); } });
  // bonus tiles: pocket and goal act at once; the k-tiles are kept. kspon stands in for the base tile that must be used at once
  var NEW = ['pocket', 'goal', 'kwork', 'kcond', 'kicon', 'kslot'];
  var PRINTED = ['kcond3', 'kwork', 'kicon', 'stalls3', 'adapt3', 'pocket'];   // the six of the printed box: content/x2.json
  function tiles(l, wing) { return l.map(function (t) { return t === 'spon' ? 'kspon' : t; }).concat(wing ? PRINTED : NEW); }

  function on(G) { return !!(G.sets && (G.sets.sea || G.sets.wing)); }
  function has(p, t) { return !!(p.saved && p.saved.indexOf(t) >= 0); }
  function drop(p, t) { p.saved.splice(p.saved.indexOf(t), 1); }
  function bonus(G, s, code, why) {
    var p = G.pl[s];
    if (code === 'a1') return E.gainAppeal(G, s, 1, why);
    if (code === 'pocket') { p.handLimit++; p.pocket = (p.pocket || 0) + 1; E.log(G, s, 'may keep ' + p.handLimit + ' cards from now on', why); return E.push(G, { k: 'snap', seat: s, n: 1, why: why }); }
    if (code === 'goal') { var f = G.finDeck.splice(-2); if (f.length) E.push(G, { k: 'keepFinal', seat: s, pool: f, why: why }); return; }
    if (code === 'stalls3') return E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk', 'pavilion'], n: 3, why: why });
    if (/^k(work|cond3?|icon|slot|spon)$/.test(code)) { (p.saved = p.saved || []).push(code); E.log(G, s, 'keeps a bonus tile for later', why); }
  }
  function helps(G, s, n) { var p = G.pl[s]; return p.hand.some(function (c) { var a = E.CARD[c]; return a.type === 'animal' && !E.reqOk(G, s, a) && E.reqOk(G, s, a, { miss: n }); }); }
  function extra(G, e) {   // the kept tiles that do something now, before the action of the turn. The any-icon tile is spent when a project uses it
    var p = G.pl[e.seat], s = e.seat; if (e.k !== 'turn' || !p.saved || !p.saved.length) return [];
    return E.uniq(p.saved).filter(function (t) { return t === 'kwork' ? p.wFree < p.wTotal : t === 'kslot' ? true : t === 'kspon' ? E.sponsorOptions(G, s, 1, 99, { handOnly: true, payLevel: true }).length > 0 : /^kcond/.test(t) ? !p.miss && helps(G, s, t === 'kcond' ? 2 : 3) : false; }).map(function (t) { return { t: 'saved', o: t }; });
  }
  function use(G, s, t) {   // the open turn decision stays where it is
    var p = G.pl[s]; E.log(G, s, 'uses a kept tile', '');
    if (/^kcond/.test(t)) { p.miss = t === 'kcond' ? 2 : 3; return; }   // spent only when an animal really needed it
    drop(p, t); G.afterQ = [];
    if (t === 'kwork') p.wFree++;
    else if (t === 'kslot') E.push(G, { k: 'slotMove', seat: s, kinds: null, to: [1], why: 'Kept tile' });
    else if (t === 'kspon') E.seq(G, [{ k: 'okapi', seat: s, free: true, why: 'Kept tile' }, { k: 'after', seat: s }]);
  }
  function paidMiss(G, s, a) { var p = G.pl[s]; if (!p.miss) return; var m = p.miss; p.miss = 0; if (E.reqOk(G, s, a)) p.miss = m; else drop(p, m === 3 ? 'kcond3' : 'kcond'); }
  function rep15(G, s, n) { if (G.tile15) E.push(G, { k: 'tile15', seat: s, why: 'Reputation 15' }); else if (n) E.gainAppeal(G, s, n, 'reputation overflow'); }
  function limit(G, n) { return n + (G.solo && on(G) ? { easy: 20, normal: 20, hard: 10 }[G.diff] || 0 : 0); }   // solo starts with appeal: the limit starts there too
  function refill(G, l) {   // the display is full again; every tide card that came out washes the oldest card away
    var t = l.fresh; for (var i = 0; i < 12 && t > 0 && l.cards.length === 6; i++) { t--; var c = E.drawOne(G); if (!c) return; E.discard(G, l.cards.shift()); l.cards.push(c); if (E.CARD[c].tide) t++; E.log(G, null, 'the tide takes a card from the display', ''); }
  }
  function install(api) {
    E = api;
    E.H.tile15 = {
      moves: function (G) { return G.tile15 ? [{ t: 'choose', o: G.tile15 }, { t: 'choose', o: 'a1' }] : []; },
      apply: function (G, e, mv) { if (mv.o !== 'a1') G.tile15 = null; E.bonus(G, e.seat, mv.o, e.why); },
      empty: function (G, e) { E.gainAppeal(G, e.seat, 1, 'reputation overflow'); }
    };
  }
  return { install: install, tiles: tiles, bonus: bonus, extra: extra, use: use, has: has, drop: drop, paidMiss: paidMiss, rep15: rep15, limit: limit, refill: refill, NEW: NEW, PRINTED: PRINTED };
})();
if (typeof module !== 'undefined') module.exports = WH_SEA2;
