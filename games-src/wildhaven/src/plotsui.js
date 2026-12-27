// What a player sees of the five plots, of the zones and shelter of Ferry Steps and Old Quarry, and of the kept tiles: icons, words, the marks on the map.
// Drawn in the hand of render.js (24-unit icons, flat warm colours). PURPOSE: pictures and words only, no rule lives here (rules: plots.js, tide.js).
var WH_PUI = (function () {
  'use strict';
  var IC = WHR.IC, B = WHR.BONUS, PL = WH.PLOTS, svg = function (s) { return '<svg viewBox="0 0 24 24">' + s + '</svg>'; };
  IC.gear = svg('<path d="M10.500 2h3l.6 2.700 2 .9 2.400-1.500 2.100 2.100-1.500 2.400.9 2 2.700.6v3l-2.700.6-.9 2 1.500 2.400-2.100 2.100-2.400-1.500-2 .9-.6 2.300h-3l-.6-2.300-2-.9-2.400 1.500-2.100-2.100 1.500-2.400-.9-2L1.800 14.200v-3l2.700-.6.9-2-1.500-2.400L6 4.100l2.400 1.500 2-.9z" fill="#dca25b"/><circle cx="12" cy="12.500" r="3.600" fill="#fffaf0"/>');
  IC.lantern = svg('<path d="M9 4.500a3 3 0 016 0" fill="none" stroke="#6b5468" stroke-width="1.800"/><path d="M7.500 5h9v2.500h-9zM7.500 18.500h9V21h-9z" fill="#6b5468"/><path d="M6.500 7.500h11l1 5.500-1 5.500h-11l-1-5.500z" fill="#f7c23c"/><path d="M12 9.500q3.500 4 0 7q-3.500-3 0-7z" fill="#e2684c"/>');
  IC.rescue = svg('<path d="M3 12l9-8 9 8v9H3z" fill="#96c3a0"/><path d="M12 19.500C6 15.500 7.500 11 10 11.300c1.200.1 2 1.200 2 1.200s.8-1.100 2-1.200c2.500-.3 4 4.200-2 8.200z" fill="#e2684c"/>');
  IC.zone = svg('<path d="M6 21V4" stroke="#6b5468" stroke-width="2.200" stroke-linecap="round"/><path d="M7 4.500q4-2.500 7 0t6 0v8q-3 2.500-6 0t-7 0z" fill="#4f9fc4"/><path d="M3 21q3-2 6 0t6 0 6 0" stroke="#4f9fc4" stroke-width="2" fill="none"/>');
  IC.cave = svg('<path d="M2 21Q2 6 11 4q9-1 11 17z" fill="#a99ca6"/><path d="M7 21q0-10 5-10t5 10z" fill="#4a3540"/><path d="M10 15h4v5h-4z" fill="#fffaf0"/>');
  IC.pass = svg('<rect x="3" y="5" width="18" height="14" rx="2.500" fill="#fffaf0" stroke="#c08f63" stroke-width="1.600"/><path d="M7.500 12.500l3 3 6-7" fill="none" stroke="#39b64d" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>');
  IC.wild = svg('<path d="M12 2.500l2.800 6 6.500.8-4.800 4.500 1.300 6.500L12 17.100l-5.800 3.200 1.300-6.500L2.700 9.300l6.500-.8z" fill="#f7c23c" stroke="#c08f63" stroke-width="1.200" stroke-linejoin="round"/>');
  var add = {
    gear: ['gear', 'Gear', 'Your lowest slot without a gear gets 1 stronger for the rest of the game.', ''],
    lantern: ['lantern', 'Lantern', 'Find the next sponsor in the deck. You may play it at once for free.', ''],
    rescue: ['rescue', 'Shelter', 'Take in an animal from your hand or the display. Only its icons count.', ''],
    zone: ['zone', 'Landing', 'Open one of your landings and take its reward.', ''],
    a1: ['appeal', '1 appeal', 'Gain 1 appeal.', '1'],
    store: ['cave', 'Store', 'Put 1 hand card in the notebook, 3 at most: outside your hand limit, safe from thieves, 2 money at each break.', ''],
    shift: ['worker', 'Helper back', 'One busy helper comes home.', ''],
    mark: ['zone', 'Mark', 'After this action mark a display animal: thrown away, it comes to you; taken any other way, you get 2 money.', ''],
    adapt1: ['card', 'New goal', 'Draw 1 final scoring card, then discard 1.', '1'],
    adapt3: ['card', '3 new goals', 'Draw 3 final scoring cards, then discard 3.', '3'],
    shark: ['appeal', 'Shark', 'Throw away 1 display animal in reach and gain half its appeal, rounded down.', '½'],
    ishark: ['appeal', 'Shark', 'Throw away 1 display animal in reach and gain half its appeal, rounded down.', '½'],
    scav3: ['again', 'Rummage', 'Shuffle the discard pile, draw 3 cards from it and keep 1.', '3'],
    wave: ['water', 'Wave', 'The oldest display card leaves and a new one comes.', ''],
    dark: ['gear', 'Dark mark', 'Your lowest open slot number of 1, 2, 4 and 5 is covered. That slot counts as the next open number.', ''],
    find: ['patron', 'Find a person', 'Turn deck cards over until a person sponsor shows and take it.', ''],
    iperson: ['patron', 'Free person', 'Play a person sponsor from your hand for free.', ''],
    icard: ['card', 'Card, and a trick', 'Take 1 card from the deck or from the display in reach. From now on you may put away 1 hand card a turn: an action gets 1 stronger.', ''],
    rep3: ['rep', '3 reputation', 'Gain 3 reputation.', '3'],
    magnet: ['folder', 'All display animals', 'Take every animal card in the display.', ''],
    kcond3: ['pass', 'Free pass', 'Keep it. On a turn of yours an animal may miss 3 conditions.', ''],
    stalls3: ['kiosk', '3 free stalls', 'Place 3 kiosks or pavilions for free, in any mix.', '3'],
    pocket: ['folder', 'Big pocket', 'Take any 1 display card. Your hand limit is 1 higher from now on.', '+1'],
    goal: ['card', 'New goal', 'Look at 2 final scoring cards and keep 1.', ''],
    kwork: ['worker', 'Helper back', 'Keep it. On a turn of yours one busy helper comes home.', ''],
    kcond: ['pass', 'Free pass', 'Keep it. On a turn of yours an animal may miss 2 conditions.', ''],
    kicon: ['wild', 'Any icon', 'Keep it. It counts as 1 missing icon for a base project.', ''],
    kslot: ['clever', 'Card to slot 1', 'Keep it. Before an action, move any action card to slot 1.', ''],
    kspon: ['spon', 'Sponsor for money', 'Keep it. On a turn of yours pay a hand sponsor with money equal to its level.', ''] };
  for (var k in add) B[k] = add[k];
  var T = WHR.MAPTX;
  T.K = 'Five landings: the first animal of each continent at home there wins its reward. A building beside water brings 1 money.';
  T.L = 'A shelter takes in an animal: only its icons count. A building beside 2 rock spaces brings 1 appeal.';
  T.M = 'Build beside a cave and it stores a hand card: outside your hand limit, safe from thieves, 1 money at each break.';
  T.N = 'Three gears: each one you build over makes one more action slot 1 stronger, from slot 1 up.';
  T.O = 'Start on the star in the middle. A full garden brings 4 appeal, and 2 money now and at every break.';
  T.P = 'Three lanterns: each finds a sponsor, and you may play it at once for free.';
  T.Q = 'After your first project: put away 1 hand card a turn, and your action is 1 stronger.';

  T.T = 'Three store spaces: put a hand card in the notebook. It is outside your hand limit, safe from thieves, and pays 2 money at each break.';
  T.U = 'Four dark marks (two on the map, the second university, the third helper) cover slot numbers 1, 2, 4, 5: those slots count as the next open number.';
  T.V = 'A pen stands in the middle. Fill a corner: its bonus comes now and at every break. A full map pays nothing.';
  T.W = 'You find a person sponsor at the start and with every new helper. One left-edge bonus plays a person for free at every break.';
  T.X = 'Free the first left-edge bonus: then you may put away 1 hand card a turn, and an action is 1 stronger.';
  T.R = 'Five continent areas: an animal at home in its own area clears the marker and you pick 1 of 5 rewards. All five: 1 conservation.';
  T.S = 'Three rescue spaces: swap 1 card; a thrown-away animal may slide under the map, up to 3. It counts for its icons only.';
  var GIFT = { rep: '1 reputation', m4: '4 money', clever: 'a card to slot 1', a2: '2 appeal', kfree: 'a free kiosk or pavilion' };

  var NEAR = { afr: '#f0a43c', ame: '#d8604c', asi: '#c98bd0', aus: '#3f9fb0', eur: '#5b7fd0', 1: '#d8604c', 2: '#5b7fd0', 3: '#c98bd0', 4: '#f0a43c' }, LET = { a: 'afr', m: 'ame', s: 'asi', u: 'aus', e: 'eur' };
  function put(g, sv, icon, x, y, w) { var h = sv('g', {}); h.innerHTML = icon.replace('<svg viewBox', '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" viewBox'); while (h.firstChild) g.appendChild(h.firstChild); }
  var CORNER = { m3: ['money', '3 money', '', '3'], a2: ['appeal', '2 appeal', '', '2'], hunter4: ['card', '1 of 4 cards, an animal', '', '4'] };
  /* the marks of a map under its buildings. h = render.js helpers. A zone: one coloured outline and its sign on a rock or water space (never built over) */
  function ground(s, I, p, h) {
    var sv = h.sv, at = function (k) { var c = I.cells[k]; return h.center(c.r, c.c); }, cov = {}; p.bld.forEach(function (b) { b.cells.forEach(function (k) { cov[k] = 1; }); });
    var title = function (g, t) { var e = sv('title', {}); e.textContent = t; g.appendChild(e); };
    if (I.m.zones) {
      var Z = PL.zones(I.id);
      Object.keys(Z).forEach(function (z) {
        var land = PL.LAND[z], done = land ? p.land && p.land[z] : p.gard && p.gard.indexOf(z) >= 0, g = sv('g', { class: 'wh-zone', 'data-zone': z, 'pointer-events': 'none' });
        g.appendChild(sv('path', { d: h.fenceD(I, Z[z]), stroke: NEAR[z], 'stroke-width': 3.6, 'stroke-linecap': 'round', fill: 'none', opacity: .85 }));
        var sign = I.keys.filter(function (k) { var c = I.cells[k], q = (I.m.zones[c.r] || '')[c.c]; return (LET[q] || q) === z && (I.m.ability === 'realms' ? !c.bonus : !I.buildable(k)) && !cov[k]; })[0];
        if (sign) { var c = at(sign), e = h.upright(sv('g', { class: 'wh-zsign' }), c[0], c[1]);
          title(e, I.m.areas ? 'Corner: ' + (done ? 'full, it pays at each break' : 'fill it for ' + (B[I.m.areas[z]] || CORNER[I.m.areas[z]])[1].toLowerCase() + ' now and at every break') : I.m.ability === 'realms' ? h.name(z) + ' area: ' + (done ? 'marker cleared' : 'marker still here') : land ? h.name(z) + ' landing: ' + (done ? 'open' : B[land][1]) : 'Garden: ' + (done ? 'full, 2 money at each break' : 'fill it for 4 appeal and 2 money at every break'));
          e.appendChild(sv('rect', { x: c[0] - 22, y: c[1] - 12, width: 44, height: 24, rx: 12, fill: '#fffaf0', stroke: NEAR[z], 'stroke-width': 2.4 }));
          if (I.m.areas) { var ab = B[I.m.areas[z]] || CORNER[I.m.areas[z]]; put(e, sv, IC[ab[0]], c[0] - 19, c[1] - 9, 18); var an = sv('text', { x: c[0] + 9, y: c[1] + 5.500, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:800', fill: '#4a3540' }); an.textContent = ab[3]; e.appendChild(an); }
          else if (land) { e.appendChild(sv('image', { href: WHART.icon(z), x: c[0] - 20, y: c[1] - 9.500, width: 19, height: 19 })); put(e, sv, done ? IC.pass : IC[I.m.ability === 'realms' ? 'zone' : B[land][0]], c[0] + 1, c[1] - 9, 18); }
          else { put(e, sv, done ? IC.money : IC.appeal, c[0] - 19, c[1] - 9, 18); var n = sv('text', { x: c[0] + 9, y: c[1] + 5.500, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:800', fill: '#4a3540' }); n.textContent = done ? '2' : '4'; e.appendChild(n); }
          g.appendChild(e); }
        s.appendChild(g);
      });
    }
    (I.m.dark || []).forEach(function (k) {   // Thinking Machine: a dark mark on a building space
      if (cov[k]) return; var c = at(k), g = h.upright(sv('g', { class: 'wh-dark', 'pointer-events': 'none' }), c[0], c[1]); title(g, 'Dark mark: build over it and a slot number is covered');
      g.appendChild(sv('rect', { x: c[0] - 15, y: c[1] - 15, width: 30, height: 30, rx: 6, fill: '#2f2730', stroke: '#f7c23c', 'stroke-width': 2.6 })); put(g, sv, IC.gear, c[0] - 10, c[1] - 10, 20); s.appendChild(g); });
    if (I.m.hub && !cov[I.m.hub]) { var c0 = at(I.m.hub), g0 = h.upright(sv('g', { class: 'wh-hub', 'pointer-events': 'none' }), c0[0], c0[1]); title(g0, 'Your first building covers this space'); g0.appendChild(sv('circle', { cx: c0[0], cy: c0[1], r: 16, fill: '#fffaf0', stroke: '#e2684c', 'stroke-width': 2.4 })); put(g0, sv, IC.wild, c0[0] - 13, c0[1] - 13, 26); s.appendChild(g0); }
    if (I.m.ability === 'caves') WH.MAP.groups(I.id, 'R').forEach(function (g) {   // a dark mouth in each rock; a light inside once the shelf is open
      var k = g.filter(function (x) { return !cov[x]; })[0]; if (!k) return; var c = at(k), open = g.some(function (x) { return I.nb[x].some(function (n) { return cov[n]; }); }), e = h.upright(sv('g', { class: 'wh-cave', 'pointer-events': 'none' }), c[0], c[1]), q = sv('g', { transform: 'translate(' + c[0] + ' ' + c[1] + ')' });
      title(e, open ? 'Cave: its shelf is open' : 'Cave: build beside it to open a shelf');
      q.innerHTML = '<path d="M-13 12q0-23 13-23t13 23z" fill="#8d7f8b"/><path d="M-8.500 12q0-17 8.500-17t8.500 17z" fill="' + (open ? '#f7c23c' : '#4a3540') + '"/>' + (open ? '<path d="M-4.500 0h9v11h-9z" fill="#fffaf0" stroke="#c08f63" stroke-width="1.300"/>' : ''); e.appendChild(q); s.appendChild(e); });
  }
  function describe(G, m) {
    if (m.t === 'pep') return 'Put away ' + WHR.nm(m.c) + ': 1 strength more';
    if (m.t === 'cave') return 'Store ' + WHR.nm(m.c);
    if (m.t === 'zone') return m.o ? WHR.iconName(m.z) + ' area: ' + GIFT[m.o] : WHR.iconName(m.z) + ' landing: ' + B[PL.LAND[m.z]][1];
    if (m.t === 'slide') return 'Slide the animal under the map';
    if (m.t === 'saved') return B[m.o][1] + ': ' + { kwork: 'one helper comes home', kcond: 'an animal may miss 2 conditions this turn', kcond3: 'an animal may miss 3 conditions this turn', kslot: 'move an action card to slot 1', kspon: 'play a hand sponsor for money' }[m.o];
    return m.t;
  }
  // the one line of the table for the new choices, and once per map what its power is. fresh(key, page, text) says a new thing one time
  function caption(G, P, t, me, fresh) {
    var p = G.pl[me], id = p.map, k = t.k, U = WHP.ui();
    if (k === 'cave' && t.one && PL.stored(p).length >= 3) return 'Notebook full: tap a stored card to take it back';
    if (k === 'cave' && t.one) return P.selCard ? 'Tap it again to store it' : 'Store a hand card in the notebook?';
    if (k === 'cave') return P.selCard ? 'Tap it again to store it in the cave' : 'Cave: store a card outside your hand limit?';
    if (k === 'dig' && t.rescue) return U.dighand ? 'Shelter a hand animal: only its icons count' : 'Shelter an animal: only its icons count';
    if (k === 'zone') return id === 'R' ? 'Clear a marker: pick 1 reward' : 'Open a landing and take its reward';
    if (k === 'tuck') return 'Keep ' + WHR.nm(t.c) + ' under the map for its icons?';
    if (k === 'finalDrop' && p.finals.length > 2) { var fd = G.pend.filter(function (d) { return d.k === 'finalDrop' && d.seat === me; }).length; return 'Drop ' + fd + ' final scoring card' + (fd > 1 ? 's' : ''); }
    if (k === 'tile15') return 'Reputation 15: take the tile or 1 appeal';
    if (k === 'okapi' && t.person) return 'Play a person sponsor for free, or skip';
    if (k === 'spDrop' && t.play) return 'Discard a card to play a sponsor for its level?';
    if (k === 'spDrop' && t.less) return 'Discard a card: a sponsor counts 2 levels less';
    if (k === 'okapi' && t.gift) return 'Lantern: play this sponsor for free, or skip';
    if (k === 'build' && id === 'O' && !p.bld.length) return U.mv ? '' : U.bld ? 'Tap a lit space: it must cover the star' : 'Pick a pen. It starts on the star in the middle';
    if (k !== 'turn' || U.act || P.xpick) return '';
    if (id === 'Q' && p.supports || id === 'X' && p.leftUsed[0]) { var q = fresh('ring', id === 'X' ? 'pack' : 'plots2', 'Put away a card: your action gets 1 stronger'); if (q) return q; }
    if (p.saved && p.saved.length) { q = fresh('kept', 'sea3', p.saved[0] === 'kicon' ? 'Kept tile: 1 missing icon for a base project' : 'You kept a tile: use it on a turn of yours'); if (q) return q; }
    var S = { R: 'An animal in its own area earns a reward', S: 'Rescue spaces keep animals for their icons', K: 'Animals open the landing of their continent', L: 'The shelter takes in an animal for its icons', M: 'Build beside a cave to store a hand card', N: 'Build over a gear: a slot gets stronger', O: 'Start on the star, then fill whole gardens', P: 'A lantern finds a sponsor to play for free', T: 'A store space keeps a hand card for you', U: 'Build over a dark mark: slots get stronger', V: 'Fill a corner: it pays at every break', W: 'Every new helper finds a person sponsor', X: 'Free the first left-edge bonus for a trick' }[id];
    return S ? fresh('map' + id, /[KLRS]/.test(id) ? 'newmaps' : /[TUVWX]/.test(id) ? 'pack' : /[PQ]/.test(id) ? 'plots2' : 'plots', S) : '';
  }
  function tilesWin(list) {   // before the action: the kept tiles and the ring, each with what it does
    var w = WHR.el('div', 'wh-tiles15');
    list.forEach(function (q) { var b = WHR.el('button', 'wh-tile15', ''); b.type = 'button'; b.appendChild(WHR.el('b', '', q.label)); b.appendChild(WHR.el('span', '', q.sub)); b.onclick = function () { try { GX.close(); } catch (e) { } q.fn(); }; w.appendChild(b); });
    WHP.openWin('Before your action', w);
  }
  return { tilesWin: tilesWin, ground: ground, describe: describe, caption: caption };
})();
