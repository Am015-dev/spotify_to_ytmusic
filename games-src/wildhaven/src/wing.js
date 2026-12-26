// Sea Wing, printed content (switch sets.wing). What each card does is the printed one (content/x2.json: rule book, glossary, photo); names, pictures
// and words are ours. sea.js and tide.js keep our own Sea Wing cards, now an extra of their own (sets.sea).
var WH_WING = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function', D = NODE ? require('./data.js') : WH_DATA, E;
  if (NODE) require('./sea.js');
  function P(G, s) { return G.pl[s]; }
  function on(G) { return !!(G.sets && G.sets.wing); }

  // ---- animals: no, name, cost, size, tank room (-1: land only), icons, continent, printed appeal, reef effect, abilities, more
  var SAY = {
    MARK: function () { return 'After the action, put your token on a display animal: thrown away, it comes to you; taken any other way, you get 2 money.'; },
    WAVE: function (v) { return '+' + v + ' appeal.'; }, TIP: function (v) { return '+' + v + ' money.'; }, FAME: function (v) { return '+' + v + ' reputation.'; }, INVENTIVE: function (v) { return '+' + v + ' X-token.'; },
    TRADE: function () { return 'Change 1 X-token into 5 money, or 5 money into 1 X-token.'; }, SEA_MAGNET: function () { return 'Take every sea card in the display.'; },
    POSTURING: function () { return 'Place a kiosk or pavilion for free.'; }, VENOM: function () { return 'Sting: each zoo ahead on appeal gets 1 sting token (alone: 1 X-token).'; },
    SYMBIOSIS: function () { return 'Use one ability of another sea animal of yours (never a reef effect).'; }, BOOST_SPONSORS: function () { return 'After the action, Sponsors may go to slot 1 or 5.'; },
    TAKE: function () { return 'Take 1 card from the deck or within reputation range.'; }, CONSTRICTION: function () { return 'Squeeze: each zoo ahead of you gets squeeze tokens (alone: a card to slot 1).'; },
    CLEVER: function () { return 'After the action, any action card may go to slot 1.'; }, DIGGING: function () { return 'Once: throw away a display card, or swap a hand card for a new one.'; },
    SHIFT: function () { return 'Bring 1 helper back from the board.'; }, CONS: function () { return '+1 conservation.'; },
    GLIDE: function (v) { return 'Discard up to ' + v + ' cards. For each sea icon on them: 1 reputation, 2 appeal or a free kiosk or pavilion.'; },
    SHARK: function (v) { return 'Throw away up to ' + v + ' display animal' + (v > 1 ? 's' : '') + ' in reputation range and gain half their appeal, rounded down.'; },
    CUT_DOWN: function () { return 'Remove 1 empty standard enclosure and get 2 money for each of its spaces.'; },
    CAMOUFLAGE: function () { return 'The next animal you play this turn may miss 1 condition.'; }, POUCH: function () { return 'Tuck 1 hand card under it for 2 appeal.'; },
    SCUBA: function () { return 'Turn over one card per sea and reptile icon of yours, keep 1 sponsor.'; }, MARKETING: function () { return 'You may play a hand sponsor by paying its level.'; },
    ADAPT: function (v) { return 'Draw ' + v + ' final card' + (v > 1 ? 's' : '') + ', then discard ' + v + '.'; }, PILFERING_1: function () { return 'The zoo with most appeal gives you 5 money or a hand card (alone: draw 1).'; },
    BOOST_ASSOCIATION: function () { return 'After the action, Association may go to slot 1 or 5.'; }, PETTING_ZOO_ANIMAL: function () { return '3 appeal for each farm friend icon in your zoo.'; },
    GANG: function () { return 'Turn cards over until a primate icon shows, keep that card; the others go under the deck.'; }, JUMPING: function (v) { return 'Break marker +' + v + ', gain ' + v + ' money.'; },
    HUNTER: function (v) { return 'Turn over ' + v + ' cards, keep 1 animal.'; }
  };
  var art = {}, PICS = [601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616];
  var animals = [];
  function A(no, name, cost, size, tank, cat, cont, ap, reef, abs, o) {
    var k = function (x) { var p = x.split(':'); return { k: p[0], v: p[1] == null ? null : +p[1] }; };
    var a = { id: 'a' + no, name: name, cost: cost, size: size, rock: 0, water: 0, req: {}, cat: cat.split(' '), cont: cont ? [cont] : [], sp: tank >= 0 ? [{ t: 'aq', n: tank }] : [], std: false, ap: ap, cp: 0, rp: 0, ab: abs ? abs.split(' ').map(k) : [], set: 'wing' };
    if (reef) a.reef = k(reef);
    if (cat.indexOf('sea') === 0) a.tide = 1;   // the wave mark
    for (var q in o || {}) a[q] = o[q];
    var t = function (x) { return SAY[x.k](x.v == null ? 1 : x.v); };
    a.text = a.ab.map(t).concat(a.reef ? ['Reef: ' + t(a.reef)] : []).join(' ');
    art[no] = o && o.pic || PICS[(no - 529) % PICS.length];
    animals.push(a);
  }
  A(529, 'Waving Anemone', 6, 1, 1, 'sea', 'aus', 3, 'MARK', '');
  A(530, 'Clown Darter', 10, 1, 1, 'sea', 'aus', 3, 'WAVE:2', '');
  A(531, 'Palette Tang', 9, 1, 1, 'sea', 'asi', 4, 'TRADE', '');
  A(532, 'Drifting Bloom', 4, 1, 0, 'sea', null, 1, null, 'SEA_MAGNET');
  A(533, 'Pearl Nautilus', 11, 2, 1, 'sea', 'aus', 4, 'POSTURING', '');
  A(534, 'Bluering Octopus', 12, 2, 1, 'sea', 'aus', 4, 'TIP:3', 'VENOM:1');
  A(535, 'Mimic Cuttle', 7, 1, 1, 'sea', 'ame', 2, null, 'SYMBIOSIS');
  A(536, 'Zebra Moray', 9, 2, 1, 'sea', 'afr', 4, 'BOOST_SPONSORS', '');
  A(537, 'Coil Kraken', 14, 2, 1, 'sea', 'afr', 5, 'TAKE', 'CONSTRICTION', { req: { uni: 1 } });
  A(538, 'Spine Lionfish', 16, 2, 1, 'sea', 'asi', 6, 'INVENTIVE:1', 'VENOM:1', { req: { sci: 1 } });
  A(539, 'Sunburst Grouper', 12, 1, 1, 'sea', 'ame', 5, 'CLEVER', '');
  A(540, 'Banded Sea Snail', 15, 2, 2, 'sea', 'asi', 5, 'FAME:1', 'VENOM:1');
  A(541, 'Goatfish Shoal', 16, 2, 1, 'sea', 'asi', 7, 'DIGGING:1', '');
  A(542, 'Cleaner Wrasse Court', 22, 3, 2, 'sea', 'afr', 6, 'SHIFT', '', { cp: 1, req: { uni: 1 } });
  A(543, 'Cloak Manta', 23, 5, 4, 'sea', 'asi', 8, 'CONS', 'GLIDE:3', { rp: 1, req: { a2: 1 } });
  A(544, 'Sand Fang Shark', 20, 4, 3, 'sea pred', 'ame', 5, 'SHARK:1', '', { rp: 1 });
  A(545, 'Toothed Skimmer', 21, 4, 3, 'sea sea', 'afr', 9, null, 'CUT_DOWN', { cp: 1, req: { sea: 1 } });
  A(546, 'Great Banner Shark', 32, 5, 4, 'sea pred', 'aus', 8, null, 'SHARK:2', { cp: 1, rock: 1, req: { a2: 1 } });
  A(547, 'Stone Mimic', 8, 1, 0, 'sea', 'eur', 3, null, 'SYMBIOSIS', { rock: 1 });
  A(548, 'Sand Sole', 7, 1, 1, 'sea', 'eur', 2, null, 'CAMOUFLAGE POUCH:1', { rock: 1 });
  A(549, 'Rock Octopus', 9, 3, 2, 'sea', 'eur', 5, null, 'CAMOUFLAGE', { rock: 1, req: { sci: 1 } });
  A(550, 'Fan Ray', 10, 3, 2, 'sea', 'eur', 6, null, 'GLIDE:2', { req: { rep: 3 } });
  var rh = function (n) { return [{ t: 'aq', n: n }, { t: 'rh', n: n }]; };
  A(551, 'Old Shellback', 23, 4, 3, 'sea rept', 'eur', 8, null, 'SCUBA MARKETING', { sp: rh(3), pic: 610 });
  A(552, 'Reef Hawksbill', 17, 3, 2, 'sea rept', 'ame', 6, null, 'SCUBA', { sp: rh(2), pic: 610 });
  A(553, 'Seagrass Cow', 15, 1, 1, 'sea herb', 'ame', 5, null, 'ADAPT:1');
  A(554, 'Cape Waddler', 18, 3, 2, 'sea bird', 'afr', 6, null, 'ADAPT:2', { std: true, rock: 1, water: 1, rp: 1, req: { a2: 1 }, pic: 616 });
  A(555, 'Ridge Baboon', 18, 3, -1, 'prim', 'asi', 6, null, 'PILFERING_1', { std: true, rock: 1, cp: 1, req: { sci: 1 }, pic: 502 });
  A(556, 'Glutton Cub', 15, 3, -1, 'bear pred', 'eur', 5, null, 'BOOST_ASSOCIATION', { std: true, rock: 1, rp: 1, pic: 620 });
  A(557, 'Meadow Alpaca', 7, 1, -1, 'pet', null, 0, null, 'PETTING_ZOO_ANIMAL', { sp: [{ t: 'pz', n: 1 }], pic: 519 });
  A(558, 'Treetop Howler', 16, 4, -1, 'prim', 'ame', 6, null, 'GANG', { std: true, rock: 1, cp: 1, req: { uni: 1 }, pic: 619 });
  A(559, 'Cliff Gelada', 17, 3, -1, 'prim', 'afr', 7, null, 'GANG JUMPING:2', { std: true, rock: 1, pic: 619 });
  A(560, 'Sunset Galah', 12, 3, -1, 'bird', 'aus', 6, null, 'HUNTER:2', { std: true, rock: 1, water: 1, sp: [{ t: 'av', n: 1 }], pic: 621 });

  function S(n, name, lvl, req, icons, rp, text, kinds, tide) { return { id: 's' + n, n: n, name: name, lvl: lvl, req: req, rock: 0, water: 0, icons: icons, ap: 0, cp: 0, rp: rp, text: text, kinds: kinds, bld: false, house: [], tide: tide ? 1 : 0, set: 'wing' }; }
  var sponsors = [
    S(265, 'Stall Chain', 4, { kiosk: 1 }, [], 0, 'Now: a free kiosk. Each break: 1 money per kiosk in the other zoos. End: 1 conservation for 5 kiosks.', ['IMMEDIATE', 'INCOME', 'ENDGAME']),
    S(266, 'Tide Scholar', 4, {}, ['sea'], 0, 'Each sea icon played into any zoo: 3 money.', ['PASSIVE'], 1),
    S(267, 'Barn Mouser', 5, { maxAppeal: 25 }, ['pred'], 0, 'Now: 1, 3 or 5 appeal for 1, 4 or 7 kiosks and pavilions. End: 1 conservation per kiosk with 3 empty spaces beside it, at most 3.', ['IMMEDIATE', 'ENDGAME']),
    S(268, 'Europe Summit', 5, {}, ['eur'], 0, 'Now: 2, 5 or 10 money for 1, 3 or 5 Europe icons. Each Europe icon you add: mark a display animal after the action. End: 1 conservation for 3 donations.', ['IMMEDIATE', 'PASSIVE', 'ENDGAME']),
    S(270, 'Deep Dive Crew', 5, {}, ['sci'], 0, 'Each sea icon you add: retire a person sponsor of yours for 1 conservation, or turn over 3 cards and keep 1 sponsor.', ['PASSIVE'], 1),
    S(272, 'Edge Annex', 5, { s2: 1 }, [], 0, 'Now: a free 3-space enclosure. Your 3-space enclosures on the border count as 5 spaces. End: 1 conservation if every border space is covered.', ['IMMEDIATE', 'ENDGAME']),
    S(273, 'Field Journal', 4, { sci: 1 }, ['sci'], 0, 'Now: you may make 1 donation. Every donation costs 1 less per research icon of yours.', ['IMMEDIATE', 'PASSIVE']),
    S(275, 'Stable Friend', 3, { rep: 6 }, ['pet'], 0, 'Now: you may take 1 farm friend from the discard pile. Each farm friend icon played into any zoo: 2 money.', ['IMMEDIATE', 'PASSIVE']),
    S(276, 'Path Gardener', 6, {}, [], 0, 'Now: a free pavilion, then 1 appeal per pavilion of yours. Each pavilion you place: 1 X-token, at most 1 an action.', ['IMMEDIATE', 'PASSIVE']),
    S(277, 'Orca Survey', 3, { sci: 2, sea: 1 }, ['sci'], 3, 'Now: 3 reputation.', ['IMMEDIATE'], 1)];
  var projects = [{ id: 'p133', name: 'Ocean Fund', kind: 'base', icon: 'sea', slots: [{ cp: 5, rp: 0, need: 5 }, { cp: 4, rp: 0, need: 4 }, { cp: 2, rp: 0, need: 2 }], set: 'wing' }];
  var finals = [
    { id: 'f012', name: 'Shape Parade', key: 'shapes', th: [4, 6, 7, 8], text: 'Different building shapes in your zoo' },
    { id: 'f013', name: 'One Homeland', key: 'oneland', th: [3, 4, 5, 6], text: 'Icons of one continent you supported no continent project for' },
    { id: 'f014', name: 'One Family', key: 'onekind', th: [3, 4, 5, 6], text: 'Icons of one animal kind you supported no kind project for' },
    { id: 'f015', name: 'Picnic Corners', key: 'pairs', th: [2, 3, 4, 5], text: 'Pairs of a kiosk and a pavilion' },
    { id: 'f016', name: 'Open Gates', key: 'conds', th: [4, 7, 10, 12], text: 'Conditions printed on the cards in your zoo' },
    { id: 'f017', name: 'World Zoo', key: 'intl', th: [], text: '1 conservation for each continent where you have more icons than the zoo on your right, partner zoos count twice, at most 4' }];
  D.wing = { animals: animals, sponsors: sponsors, projects: projects, finals: finals, art: art, sponsorArt: { 270: 209, 272: 263, 265: 210, 266: 236, 267: 252, 268: 211, 273: 208, 275: 253, 276: 215, 277: 209 }, finalArt: { 12: 4, 13: 9, 14: 9, 15: 2, 16: 3, 17: 9 } };

  // ---------------------------------------------------------------- abilities the base game does not have
  function after(G, e) { (G.afterQ = G.afterQ || []).push(e); }
  function top(G, s, n, filter, why) { var l = []; for (var i = 0; i < n; i++) { var c = E.drawOne(G); if (c) l.push(c); } E.push(G, { k: 'keepOf', seat: s, pool: l, keep: 1, why: why, filter: filter }); }
  function isSea(c) { var x = E.CARD[c]; return (x.cat || x.icons || []).indexOf('sea') >= 0; }
  function ability(G, s, k, v, a, again) {   // true: handled here
    var p = P(G, s), why = a.name, i, c;
    switch (k) {
      case 'MARK': after(G, { k: 'mark', seat: s, why: why }); return true;
      case 'TRADE': E.push(G, { k: 'trade', seat: s, why: why }); return true;
      case 'SEA_MAGNET': G.disp.forEach(function (c, i) { if (c && isSea(c)) { E.takeDisp(G, s, i); E.log(G, s, 'takes ' + E.nameOf(c), why); } }); return true;
      case 'SYMBIOSIS': E.push(G, { k: 'symb', seat: s, from: a.id, why: why }); return true;
      case 'TAKE': E.push(G, { k: 'take', seat: s, n: 1, why: why }); return true;
      case 'SHIFT': if (p.wFree < p.wTotal) p.wFree++; return true;
      case 'CONS': E.gainCons(G, s, 1, why); return true;
      case 'GLIDE': E.push(G, { k: 'glide', seat: s, n: v, why: why }); return true;
      case 'SHARK': E.push(G, { k: 'shark', seat: s, n: v, sum: 0, why: why }); return true;
      case 'CUT_DOWN': E.push(G, { k: 'cut', seat: s, why: why }); return true;
      case 'CAMOUFLAGE': p.camo = G.turn + 1; return true;
      case 'SCUBA': var ic = E.icons(G, s); top(G, s, (ic.sea || 0) + (ic.rept || 0), 'sponsor', why); return true;
      case 'MARKETING': E.push(G, { k: 'okapi', seat: s, free: true, why: why }); return true;
      case 'ADAPT': for (i = 0; i < v; i++) if (G.finDeck.length) p.finals.push(G.finDeck.pop()); for (i = 0; i < v; i++) E.push(G, { k: 'finalDrop', seat: s }); return true;
      case 'GANG': var out = []; while ((c = E.drawOne(G)) && out.length < 300) { if ((E.CARD[c].cat || E.CARD[c].icons || []).indexOf('prim') >= 0) { p.hand.push(c); E.log(G, s, 'finds ' + E.nameOf(c), why); break; } out.push(c); } out.forEach(function (x) { G.deck.unshift(x); }); return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- sponsors
  function count(p, t) { return p.bld.filter(function (b) { return b.type === t; }).length; }
  function has(p, n) { return p.spons.indexOf('s' + n) >= 0; }
  function sponsor(G, s, sp) {
    var p = P(G, s);
    switch (sp.n) {
      case 265: return E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk'], n: 1, why: sp.name });
      case 267: var st = count(p, 'kiosk') + count(p, 'pavilion'); return E.gainAppeal(G, s, st >= 7 ? 5 : st >= 4 ? 3 : st >= 1 ? 1 : 0, sp.name);
      case 268: var e = E.icons(G, s).eur || 0; return E.gainMoney(G, s, e >= 5 ? 10 : e >= 3 ? 5 : e >= 1 ? 2 : 0, sp.name);
      case 272: return E.push(G, { k: 'freeBuild', seat: s, types: ['enc3'], n: 1, why: sp.name });
      case 273: return E.push(G, { k: 'gift', seat: s, why: sp.name });
      case 275: return E.push(G, { k: 'horse', seat: s, why: sp.name });
      case 276: E.push(G, { k: 'gardener', seat: s, why: sp.name }); return E.push(G, { k: 'freeBuild', seat: s, types: ['pavilion'], n: 1, why: sp.name });
    }
  }
  function income(G, s, sp) { if (sp.n === 265) E.gainMoney(G, s, G.pl.reduce(function (n, q, i) { return n + (i === s ? 0 : count(q, 'kiosk')); }, 0), sp.name); }
  function endCons(G, s, sp) {
    var p = P(G, s);
    if (sp.n === 265) return count(p, 'kiosk') >= 5 ? 1 : 0;
    if (sp.n === 268) return (p.donations || 0) >= 3 ? 1 : 0;
    if (sp.n === 272) return Object.keys(E.mapInfo(p).border).every(function (k) { return E.covered(p)[k]; }) ? 1 : 0;
    if (sp.n !== 267) return 0;
    var I = E.mapInfo(p), cov = E.covered(p);
    return Math.min(3, p.bld.filter(function (b) { return b.type === 'kiosk' && I.nb[b.cells[0]].filter(function (k) { return I.buildable(k) && !cov[k]; }).length >= 3; }).length);
  }
  function icons(G, s, cnt) {   // cnt: icons just added to the zoo of seat s
    G.pl.forEach(function (q, i) {
      for (var j = 0; j < (cnt.sea || 0); j++) if (has(q, 266)) E.gainMoney(G, i, 3, 'Tide Scholar');
      for (j = 0; j < (cnt.pet || 0); j++) if (has(q, 275)) E.gainMoney(G, i, 2, 'Stable Friend');
    });
    for (j = 0; j < (cnt.sea || 0); j++) if (has(P(G, s), 270)) E.push(G, { k: 'dive', seat: s, why: 'Deep Dive Crew' });
    for (j = 0; j < (cnt.eur || 0); j++) if (has(P(G, s), 268)) after(G, { k: 'mark', seat: s, why: 'Europe Summit' });
  }
  function placed(G, s, type) { var p = P(G, s); if (type === 'pavilion' && has(p, 276) && !p.x276) { p.x276 = true; E.gainX(G, s, 1, 'Path Gardener'); } }

  // ---------------------------------------------------------------- final cards
  function shape(type) {   // one mark per outline, however it is turned
    var c = D.shapes[type] || [[0, 0]], best = null;
    for (var r = 0; r < 6; r++) {
      var mq = Math.min.apply(null, c.map(function (x) { return x[0]; })), mr = Math.min.apply(null, c.map(function (x) { return x[1]; }));
      var k = c.map(function (x) { return (x[0] - mq) + ',' + (x[1] - mr); }).sort().join(' ');
      if (!best || k < best) best = k;
      c = c.map(function (x) { return [-x[1], x[0] + x[1]]; });
    }
    return best;
  }
  var KINDCARD = { p108: 'bird', p109: 'pred', p110: 'herb', p111: 'rept', p112: 'prim', p133: 'sea', p601: 'sea' }, LANDCARD = { p103: 'afr', p104: 'ame', p105: 'aus', p106: 'asi', p107: 'eur' };
  function finalCount(G, s, key) {
    var p = P(G, s), c = E.icons(G, s);
    function one(list, cards) { var used = {}; p.supported.forEach(function (id) { var k = E.CARD[id].icon; if (cards[id]) used[k] = 1; }); return list.reduce(function (m, k) { return used[k] ? m : Math.max(m, c[k] || 0); }, 0); }
    switch (key) {
      case 'shapes': var seen = {}; p.bld.forEach(function (b) { seen[shape(b.type)] = 1; }); return Object.keys(seen).length;
      case 'oneland': return one(E.CONTS, LANDCARD);
      case 'onekind': return one(E.CATS, KINDCARD);
      case 'pairs': return Math.min(count(p, 'kiosk'), count(p, 'pavilion'));
      case 'conds': return p.zoo.concat(p.spons).reduce(function (n, id) { var r = E.CARD[id].req || {}; return n + Object.keys(r).reduce(function (m, k) { return m + (/^(a2|s2|rep|maxAppeal|pz|uni|kiosk)$/.test(k) ? 1 : r[k]); }, 0); }, 0);
    }
    return null;
  }
  function intl(G, s) {
    if (G.n < 2) return 0;
    var c = E.icons(G, s), r = E.icons(G, (s + G.n - 1) % G.n), mine = P(G, s).partners;
    return Math.min(4, E.CONTS.filter(function (k) { return (c[k] || 0) + mine.filter(function (z) { return z === k; }).length > (r[k] || 0); }).length);
  }

  // ---------------------------------------------------------------- tokens on display animals
  function marks(G) {
    for (var id in G.marks || {}) {
      if (G.disp.indexOf(id) >= 0) continue;
      var s = G.marks[id], i = G.disc.indexOf(id); delete G.marks[id];
      if (i >= 0) { G.disc.splice(i, 1); P(G, s).hand.push(id); E.log(G, s, 'gets the marked ' + E.nameOf(id), 'Mark'); } else E.gainMoney(G, s, 2, 'Mark');
    }
  }

  function install(api) {
    E = api; var H = E.H;
    function freeSpot(G) { var out = []; G.disp.forEach(function (c, i) { if (c && E.CARD[c].type === 'animal' && !(G.marks && G.marks[c] != null)) out.push(i); }); return out; }
    H.mark = { moves: function (G) { return freeSpot(G).map(function (i) { return { t: 'mark', i: i }; }); }, apply: function (G, e, mv) { (G.marks = G.marks || {})[G.disp[mv.i]] = e.seat; E.log(G, e.seat, 'marks ' + E.nameOf(G.disp[mv.i]), e.why); } };
    H.trade = {
      moves: function (G, e) { var p = P(G, e.seat), out = []; if (p.x > 0) out.push({ t: 'trade', o: 'money' }); if (p.money >= 5 && p.x < E.D.maxX) out.push({ t: 'trade', o: 'x' }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { var p = P(G, e.seat); if (mv.o === 'money') { p.x--; E.gainMoney(G, e.seat, 5, e.why); } else if (mv.o === 'x') { p.money -= 5; E.gainX(G, e.seat, 1, e.why); } }
    };
    H.symb = {
      moves: function (G, e) { var out = []; E.uniq(P(G, e.seat).zoo).forEach(function (id) { var a = E.CARD[id]; if (id !== e.from && a.cat.indexOf('sea') >= 0) a.ab.forEach(function (x, i) { if (x.k !== 'SYMBIOSIS') out.push({ t: 'symb', c: id, i: i }); }); }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var x = E.CARD[mv.c].ab[mv.i]; E.ability(G, e.seat, x.k, x.v, E.CARD[e.from]); }
    };
    H.glide = {
      moves: function (G, e) { var out = E.uniq(P(G, e.seat).hand).filter(function (c) { var x = E.CARD[c]; return (x.cat || x.icons || []).indexOf('sea') >= 0; }).map(function (c) { return { t: 'glide', c: c }; }); return out.length ? out.concat({ t: 'stop' }) : []; },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return;
        var p = P(G, e.seat), x = E.CARD[mv.c], k = (x.cat || x.icons || []).filter(function (q) { return q === 'sea'; }).length;
        p.hand.splice(p.hand.indexOf(mv.c), 1); E.discard(G, mv.c); if (e.n > 1) E.push(G, { k: 'glide', seat: e.seat, n: e.n - 1, why: e.why });
        for (var i = 0; i < k; i++) E.push(G, { k: 'glideGain', seat: e.seat, why: e.why });
      }
    };
    H.glideGain = {
      moves: function () { return ['rep', 'appeal', 'stall'].map(function (o) { return { t: 'glideGain', o: o }; }); },
      apply: function (G, e, mv) { if (mv.o === 'rep') E.gainRep(G, e.seat, 1, e.why); else if (mv.o === 'appeal') E.gainAppeal(G, e.seat, 2, e.why); else E.push(G, { k: 'freeBuild', seat: e.seat, types: ['kiosk', 'pavilion'], n: 1, why: e.why }); }
    };
    H.shark = {
      moves: function (G, e) { var p = P(G, e.seat), out = []; if (e.n > 0) G.disp.forEach(function (c, i) { if (c && E.inRange(p, i) && E.CARD[c].type === 'animal') out.push({ t: 'shark', i: i }); }); return out.length ? out.concat({ t: 'stop' }) : []; },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return H.shark.empty(G, e);
        var c = G.disp[mv.i]; G.disp[mv.i] = null; e.sum += E.CARD[c].ap; e.n--; E.log(G, e.seat, 'the shark takes ' + E.nameOf(c), e.why); E.discard(G, c); E.push(G, e);
      },
      empty: function (G, e) { if (e.sum) E.gainAppeal(G, e.seat, Math.floor(e.sum / 2), e.why); e.sum = 0; }
    };
    H.cut = {
      moves: function (G, e) { var out = []; P(G, e.seat).bld.forEach(function (b, i) { if (/^enc/.test(b.type) && !b.occ && !b.an.length) out.push({ t: 'cut', i: i }); }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var p = P(G, e.seat), b = p.bld.splice(mv.i, 1)[0]; p.full = false; E.gainMoney(G, e.seat, 2 * D.buildings[b.type].size, e.why); }
    };
    H.gift = {   // Field Journal: one donation now, whatever side the Association card shows
      moves: function (G, e) { return E.donationCost(G, e.seat) <= P(G, e.seat).money ? [{ t: 'donate' }, { t: 'skip' }] : []; },
      apply: function (G, e, mv) { if (mv.t !== 'skip') E.donate(G, e.seat); }
    };
    H.horse = {
      moves: function (G) { var out = E.uniq(G.disc).filter(function (c) { return E.CARD[c].type === 'animal' && E.CARD[c].cat.indexOf('pet') >= 0; }).map(function (c) { return { t: 'horse', c: c }; }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; G.disc.splice(G.disc.indexOf(mv.c), 1); P(G, e.seat).hand.push(mv.c); E.log(G, e.seat, 'takes ' + E.nameOf(mv.c), e.why); }
    };
    H.dive = {
      moves: function (G, e) { return P(G, e.seat).spons.filter(function (id) { return D.people.indexOf(E.CARD[id].n) >= 0; }).map(function (id) { return { t: 'dive', c: id }; }).concat({ t: 'dive' }); },
      apply: function (G, e, mv) { if (!mv.c) return top(G, e.seat, 3, 'sponsor', e.why); var p = P(G, e.seat); p.spons.splice(p.spons.indexOf(mv.c), 1); E.discard(G, mv.c); E.gainCons(G, e.seat, 1, e.why); }
    };
    H.gardener = { auto: function (G, e) { E.gainAppeal(G, e.seat, count(P(G, e.seat), 'pavilion'), e.why); } };
  }
  return { install: install, on: on, ability: ability, sponsor: sponsor, income: income, endCons: endCons, icons: icons, placed: placed, finalCount: finalCount, intl: intl, marks: marks, shape: shape };
})();
if (typeof module !== 'undefined') module.exports = WH_WING;
