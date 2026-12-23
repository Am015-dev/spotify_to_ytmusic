// Part of engine.js (same closure, put in by build.py at /*PART:engine-modes.js*/): daily climb and custom run, quick start and catch up, the goals.
  // the daily climb's modifiers that change the set-up
  function setMods() {
    if (M('many')) 'wsam'.split('').forEach(function (k) { if (!G.rd[k]) { G.rd[k] = pool(k, 0); G.rr[k] = pool(k, 1); } });
    G.hs.forEach(function (h, i) {
      var k; if (M('many')) h.rel.push('prism-shard');
      if (M('gifts')) { var cl = shuffle(D.ORDER.filter(function (id) { return D.CARDS[id].hero === 'n'; })); for (k = 0; k < 5; k++) { h.deck.push(mk(cl[k])); var at = G.cl.indexOf(cl[k]); if (at >= 0) G.cl.splice(at, 1); } }
      if (M('bright')) rares(h.k, 5).forEach(function (id) { h.deck.push(mk(id)); });
      if (M('heir')) gainRelic(G.bk.pop(), i);
      if (M('ill')) for (k = 0; k < 2; k++) addCurse(h);
    });
  }
  // quick start (and catch up): the table's rows from the top, one reward at a time, each hero of the list in turn
  function quickSteps(act, who) {
    var out = [], col = Math.min(4, act) - 2;
    X9.QUICK.forEach(function (row) {
      var k = row[0], n = row[1][col]; if (k === 'bless') return;
      if (k === 'shop' || k === 'boss') { for (var j = 0; j < n; j++) out.push({ k: k, who: who }); return; }
      for (var i = 0; i < n; i++) who.forEach(function (h) { if (k === 'gold' && i) return; out.push({ k: k, h: h, n: n }); });
    });
    return out;
  }
  function quickStep(s) {
    var h = s.h;
    if (s.k === 'gold') grant(h, { gold: X9.QUICK[1][1][Math.min(4, G.act) - 2] }); else if (s.k === 'card' || s.k === 'card2') grant(h, { card: 1 }); else if (s.k === 'xform') grant(h, { xform: 1 }); else if (s.k === 'pot') grant(h, { pot: 1 });
    else if (s.k === 'relic') grant(h, { relic: 1 }); else if (s.k === 'rare') grant(h, { rare: 1 }); else if (s.k === 'rem') grant(h, { rem: 1 }); else if (s.k === 'upg') grant(h, { upg: 1 });
    else if (s.k === 'die') { var v = ri(6) + 1; fx('die', 'p', v); G.msg = D.H[G.hs[h].k].name.split(' ')[0] + ' rolls ' + v + '.'; grant(h, Object.assign({}, X9.QDIE[v - 1])); }
    else if (s.k === 'boss') { var c = s.who.length, all = c === G.hs.length; G.rw = { gold: 0, cards: {}, pots: [], relics: G.bk.splice(-(all && c === 1 ? 3 : c + 1)), took: {}, boss: 1, nrel: c, to: s.who, quick: 1 }; G.scr = 'reward'; }
    else if (s.k === 'shop') genShop(s.who);
  }
  function qsNext() { while (G.qs && G.qs.length && G.scr === 'map' && !G.td.length && !G.evn) quickStep(G.qs.shift()); }
  // catch up: a new hero joins at the start of an act and plays the quick start table alone
  function canJoin() { return G.scr === 'map' && G.act > 1 && G.at < 0 && G.hs.length < 4 && !(G.qs && G.qs.length) && !G.td.length; }
  function join(k) {
    if (!canJoin() || !D.H[k] || !boxIn(D.H[k]) || G.hs.some(function (h) { return h.k === k; })) return false;
    var H = D.H[k], i = G.hs.length, hp = H.hp - (G.asc >= 2 ? 1 : 0), h = { k: k, hp: hp - (G.asc >= 9 ? 1 : 0), mhp: hp, deck: H.start.map(function (id) { return mk(id); }), dead: 0, row: i, rel: [H.relic] };
    if (G.asc >= 5) h.deck.push(mk('climbers-bane')); if (G.gentle) { h.mhp *= D.GENTLE.hp; h.hp = h.mhp; }
    G.hs.push(h); G.relics.push(H.relic); G.pslots += G.asc >= 4 ? 2 : 3; var solo = G.hs[0].rel.indexOf('loaded-die'); if (solo >= 0) { G.hs[0].rel.splice(solo, 1); G.relics.splice(G.relics.indexOf('loaded-die'), 1); }   // the solo die is for one player
    if (!G.rd[k]) { G.rd[k] = pool(k, 0); G.rr[k] = pool(k, 1); } if (M('many')) h.rel.push('prism-shard');
    G.qs = quickSteps(G.act, [i]); var bl = [], dk = shuffle(D.BLESS.map(function (b, j) { return j; }).filter(function (j) { return !noCl(D.BLESS[j]); })); bl[i] = dk[0]; G.evn = { bl: bl, who: i, res: null, start: 1, out: [] }; G.scr = 'event'; resetCombat(); bless(); return true;
  }
  // a card reward under the daily modifiers: a transform instead, or three cards each from a deck of your choice
  function cardTd(up) { return M('turn') ? { k: 'xform' } : M('many') ? { k: 'deck', up: up, picks: [] } : { k: 'card', up: up }; }
  function deckOk(t, k) { return t.picks.indexOf(k) < 0 && (k === 'n' ? !t.rare && G.cl.length > 0 : (t.rare ? G.rr[k] : G.rd[k]).length > 0); }
  function pickDeck(t, i) {
    if (i < 0) { G.td.shift(); return; } t.picks.push(DECKS[i]); if (t.picks.length < 3 && DECKS.some(function (k) { return deckOk(t, k); })) return;
    t.ids = []; t.picks.forEach(function (k) { t.ids = t.ids.concat(k === 'n' ? G.cl.splice(-1) : t.rare ? rares(k, 1) : reveal(k, 1)); });
  }
  // the goals of the box: most are seen at the table, the rest when a boss falls
  function goals(b, kind, a) {
    if (kind !== 'b') return; var al = aliveHs(), rel = function (h) { return h.rel.filter(function (r) { return /^[cb]$/.test(D.RELICS[r].rar); }).length; }, all = function (f) { return G.hs.every(f); };
    if (b.turn === 1) goal('boss1'); if (all(function (h) { return !h.dead && h.hp === h.mhp; })) goal('whole'); if (a !== 3 || b.xr) return;
    if (G.hs.length === 4) goal('four'); al.forEach(function (h) { goal(h.k); }); if (G.daily) goal('daily');
    if (all(function (h) { return h.deck.length <= 5; })) goal('thin'); if (all(function (h) { return !h.deck.some(function (c) { return /^[ur]$/.test(D.CARDS[c.id].rar); }); })) goal('plain'); if (all(function (h) { return rel(h) >= 12; })) goal('hoard'); if (all(function (h) { return !rel(h); })) goal('bare');
  }
