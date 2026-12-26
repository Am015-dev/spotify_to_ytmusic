// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every card, tile, map and building, box by box =====================
// book = the printed number of different cards, tiles, maps and buildings of that box (coverage.json); every id comes from the game's data tables.
// The switches are the four extra boxes of the New game window (WHP.boxes, same saved choice). Guests holds two of the printed boxes.
var WHBX = (function () {
  var D = WH.DATA, N = window.WH_NAMES || {};
  var tag = function (t, L) { return L.map(function (x) { return t + ':' + x; }); }, ids = function (L) { return L.map(function (x) { return x.id; }); };
  var of = function (L, k, v) { return L.filter(function (x) { return (x[k] && x[k].indexOf ? x[k][0] : x[k]) === v; }); };
  var icon = function (k) { return WHR.iconName(k); };
  var img = function (u) { return u ? '<img src="' + u + '" alt="">' : ''; };
  var G = function (k, l, list) { return { k: k, l: l, ids: list }; };
  var tanks = function (on) { return Object.keys(D.buildings).filter(function (k) { return !!D.buildings[k].set === on; }); };
  var bld = function (L) { return L.filter(function (s) { return s.bld; }).map(function (s) { return 'B:' + s.id; }); };
  var newTiles = function () { return WH_SEA2.tiles(D.bonusTiles).filter(function (t) { return D.bonusTiles.indexOf(t) < 0; }); };
  var KINDS = [['pred', 'Predators'], ['herb', 'Grazers'], ['prim', 'Primates'], ['rept', 'Reptiles'], ['bird', 'Birds'], ['pet', 'Farm friends']];
  var GR = {
    base: function () {
      var acts = []; Object.keys(N.actions).forEach(function (a) { acts.push('A:' + a + '-1', 'A:' + a + '-2'); });
      return KINDS.map(function (k) { return G(k[0], k[1], tag('c', ids(of(D.animals, 'cat', k[0])))); }).concat([
        G('s', 'Sponsors', tag('c', ids(D.sponsors))), G('p', 'Projects', tag('c', ids(D.projects))), G('f', 'Final scoring', tag('c', ids(D.finals))),
        { k: 'A', l: 'Action cards', note: 'Five actions with two sides each, the same in all four player colours.', ids: acts },
        G('u', 'Universities', tag('u', ids(D.unis))), G('z', 'Partner zoos', tag('z', ids(D.zoos))), G('t', 'Bonus tiles', tag('t', D.bonusTiles)),
        G('m', 'Zoo maps', tag('m', ids(D.maps))), G('b', 'Buildings', tag('b', tanks(false))), G('B', 'Special buildings', bld(D.sponsors))]);
    },
    x1: function () { return [G('m', 'Zoo maps', tag('m', ids(D.printedMaps)))]; },
    x2: function () {
      var W = D.wing;
      return [G('a', 'Sea and shore animals', tag('c', ids(W.animals))), G('s', 'Sponsors', tag('c', ids(W.sponsors))), G('p', 'Projects', tag('c', ids(W.projects))), G('f', 'Final scoring', tag('c', ids(W.finals))), G('x', 'Alternate action cards', tag('x', ids(W.alts))),
        G('b', 'Tanks', tag('b', tanks(true))), G('u', 'Animal schools', tag('u', ids(D.sea.schools)))];
    },
    x3: function () { return []; },
    x4: function () { return [G('c', 'Cards', tag('c', ['a561', 's282']))]; },
    x5: function () { return [G('c', 'Card', tag('c', ['s281'])), G('B', 'Special building', bld(D.promo.sponsors))]; },
    own: function () { var S = D.sea; return [G('s', 'Our sea cards', tag('c', ids(S.animals.concat(S.sponsors, S.projects, S.finals)))), G('w', 'Action twists', tag('w', ids(S.twists))), G('B', 'Sea buildings', bld(S.sponsors)), G('t', 'Kept tiles', tag('t', newTiles())), G('c', 'Cards', tag('c', ['a651', 's651', 's652'])), G('B', 'Special building', bld(D.guests.sponsors)), G('m', 'Zoo maps', tag('m', ids(D.newMaps.concat(D.plotMaps))))]; },
    x6: function () { return []; }
  };
  // the printed rule text of an action card: the pages of the rules book about that action
  function rule(page) {
    var p = WH_RULEBOOK().filter(function (x) { return x.id === page; })[0];
    return p.blocks.filter(function (b) { return b[0] !== 'note' && b[0] !== 'table'; }).map(function (b) { return b[0] === 'row' ? b[2] + ': ' + b[3] : b[0] === 'line' || b[0] === 'step' ? b[1] : ''; }).filter(function (t) { return typeof t === 'string' && t; })
      .map(function (t) { return t.replace(/<[^>]+>/g, '').replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1'); });
  }
  var PAGE = { animals: 'animals', build: 'build', cards: 'cards', assoc: 'assoc', sponsors: 'sponsors' };
  var actPic = function (a) { return img(WHART.url('ui-act-' + (a === 'assoc' ? 'association' : a))); };
  function shape(k) {   // the outline of a building on the hex map, as the map draws it
    var cells = D.shapes[k], pts = cells.map(function (c) { return [c[0] * 18, (c[1] + c[0] / 2) * 20.8]; });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x = Math.min.apply(null, xs) - 14, y = Math.min.apply(null, ys) - 12;
    return '<svg viewBox="' + [x, y, Math.max.apply(null, xs) - x + 14, Math.max.apply(null, ys) - y + 12].join(' ') + '">' + pts.map(function (p) {
      return '<path d="M' + [[-12, 0], [-6, -10.4], [6, -10.4], [12, 0], [6, 10.4], [-6, 10.4]].map(function (q) { return (p[0] + q[0]) + ' ' + (p[1] + q[1]); }).join('L') + 'Z" fill="#f3d9a8" stroke="#4b2450" stroke-width="1.6"/>'; }).join('') + '</svg>';
  }
  function play(c) {   // animal, sponsor, project and final scoring cards
    var pic = img(WHART.card(c.id)), y = [], need = c.req && Object.keys(c.req).length ? WHR.reqChips(c.id) : null;
    if (need) y.push(['Needs', need.getAttribute('aria-label').replace(/^needs /, '')]);
    var gain = [c.ap ? c.ap + ' appeal' : '', c.cp ? c.cp + ' conservation' : '', c.rp ? c.rp + ' reputation' : ''].filter(Boolean).join(', ');
    var out = { n: WHR.nm(c.id), pic: pic, y: y };
    if (c.type === 'animal') {
      out.ty = 'Animal, costs ' + c.cost + ' money';
      y.push(['Kind', (c.cat || []).concat(c.cont || []).map(icon).join(', ')], ['Lives in', WHR.homeName(c) || 'an enclosure of size ' + c.size]);
      if (c.rock || c.water) y.push(['Beside', [c.rock ? c.rock + ' rock' : '', c.water ? c.water + ' water' : ''].filter(Boolean).join(', ')]);
      out.x = c.text || 'No special ability.';
    } else if (c.type === 'sponsor') {
      out.ty = 'Sponsor, level ' + c.lvl; out.x = c.text;
      if ((c.icons || []).length) y.push(['Icons', c.icons.map(icon).join(', ')]);
      if (D.people.indexOf(c.n) >= 0) y.push(['Kind', 'Person']);
    } else if (c.type === 'project') {
      out.ty = 'Conservation project' + ({ base: ', base', release: ', return to the wild', breeding: ', breeding' }[c.kind] || '');
      out.x = c.text || 'A project with these levels. You may support it once.';
      (c.slots || []).forEach(function (s, i) { y.push(['Level ' + (i + 1), 'needs ' + s.need + ', gives ' + s.cp + ' conservation' + (s.rp ? ' and ' + s.rp + ' reputation' : '')]); });
    } else { out.ty = 'Final scoring card'; out.x = c.text + ': ' + c.th.join(', ') + ' score 1 to 4 conservation.'; }
    if (gain) y.push(['Gives', gain]);
    return out;
  }
  function card(id) {
    var t = id[0], k = id.slice(2);
    if (t === 'c') return play(WH.CARD[k] || D.finals.concat(D.sea.finals, D.wing.finals).filter(function (f) { return f.id === k; })[0] || D.projects.concat(D.sea.projects).filter(function (p) { return p.id === k; })[0]);
    if (t === 'A') { var a = k.split('-')[0], two = k.split('-')[1] === '2', L = rule(a === 'animals' && two ? 'animals2' : PAGE[a]); return { n: N.actions[a] + (two ? ', side II' : ', side I'), ty: 'Action card', pic: actPic(a), y: L.map(function (s) { var i = s.indexOf(': '); return i > 0 && i < 24 ? [s.slice(0, i), s.slice(i + 2)] : ['Rule', s]; }) }; }
    if (t === 'x') { var x = D.wing.alts.filter(function (a) { return a.id === k; })[0]; return { n: x.name, ty: 'Alternate ' + D.wing.altName[x.kind] + ' card', pic: actPic(x.kind), x: x.text }; }
    if (t === 'u') { var u = WH.API.uniOf(k); return { n: u.name, ty: u.cat ? 'Animal school' : 'University', pic: img(WHART.url(u.cat ? 'ui-cat-' + { bird: 'bird', pred: 'predator', herb: 'herbivore', rept: 'reptile', prim: 'primate', sea: 'sea' }[u.cat] : 'u-U' + k.slice(1))), x: [u.cat ? 'One ' + icon(u.cat) + ' icon and the next card of that kind.' : '', u.hand ? 'Hand limit ' + u.hand + '.' : '', u.sci ? u.sci + ' Research.' : '', u.rp ? u.rp + ' reputation.' : ''].filter(Boolean).join(' ') }; }
    if (t === 'z') { var z = D.zoos.filter(function (x) { return x.id === k; })[0]; return { n: z.name, ty: 'Partner zoo', pic: img(WHART.url('z-PZ-' + { afr: 'Africa', ame: 'Americas', asi: 'Asia', aus: 'Australia', eur: 'Europe' }[z.cont])), x: 'One ' + icon(z.cont) + ' icon. Animals of that continent cost 3 money less.' }; }
    if (t === 't') { var b = WHR.BONUS[k] || ({ x3: ['x', '3 X-tokens', 'Take 3 X-tokens.'], enc3: ['pen', 'Size 3 pen', 'Build a size 3 pen for free.'], card3: ['card', '3 cards', 'Take 3 cards.'] })[k]; return { n: b[1], ty: 'Bonus tile', pic: WHR.IC[b[0]] || WHR.IC.x, x: b[2] }; }
    if (t === 'm') { var i = WHR.mapInfo(k); return { n: i.name, ty: 'Zoo map, ' + i.tag, pic: WHR.mapPreview(k).outerHTML, x: i.text }; }
    if (t === 'w') { var w = WH.API.twistOf(k); return { n: w.name, ty: 'Action twist for ' + N.actions[w.a], pic: actPic(w.a), x: w.text }; }
    if (t === 'b') { var d = D.buildings[k], tank = /^tank(\d)/.exec(k); return { n: N.buildings[k] || 'Tank of size ' + tank[1], ty: tank ? 'Tank' : 'Building', pic: shape(k), x: 'Covers ' + d.size + (d.size > 1 ? ' spaces' : ' space') + ' and costs ' + d.cost + ' money.' + (d.cap ? ' Holds ' + d.cap + ' tokens.' : '') + (d.side > 1 ? ' Needs the upgraded Build card.' : '') + (d.once ? ' Once per zoo.' : '') }; }
    var s = WH.CARD[k]; return { n: s.name, ty: 'Special building, ' + D.shapes[k].length + ' spaces', pic: shape(k), x: 'Built with its sponsor card. ' + s.text };
  }
  var box = function (b, n, d, k, book, o) { return Object.assign({ b: b, n: n, d: d, k: k, book: book, what: 'cards and tiles', groups: GR[b] }, o || {}); };
  var B = [
    box('base', 'Base box', 'Animals, sponsors, projects, action cards, maps and buildings.', null, 297, { p: 'Also in the box, with no text of their own: the game board and the helper board, enclosure, kiosk and pavilion tiles without limit, money, X-tokens, double, sting and squeeze tokens, the break token, the solo tile and each player’s counters, helpers and cubes. The rules are under Rules and Words.' }),
    box('x1', 'Ravine Maps', 'Two more zoo maps. Switch: New maps.', ['maps'], 2, { what: 'maps' }),
    box('x2', 'Sea Wing', 'Sea animals, tanks, schools, sponsors, alternate action cards and final cards. Not complete, so it starts off.', ['wing'], 139, { p: 'Missing: 4 sponsors (their special buildings have outlines that were never published), 6 plan projects, 7 replaced final cards, 3 replaced projects, 8 replaced sponsors, 2 alternate action cards (one Association, one Sponsors: the record of what they do is not complete) and 4 special buildings. The 20 new layouts of the action cards work as the base cards do.' }),
    box('x3', 'Five Plots', 'Five more zoo maps with their own powers.', null, 5, { what: 'maps', say: 'missing: all 5 maps', inL: 'missing', inT: 'not in the game', p: 'Missing, all five: the map with caves that store cards, the map with four strength covers, the map with four areas to fill, the map that finds people and the tournament map. Their powers are public; their spaces are not recorded yet, so they are not built.' }),
    box('x4', 'Guest Cards', 'Two more cards. The Guests switch also turns the Game Hall.', ['guests'], 2, { what: 'cards' }),
    box('x5', 'Game Hall', 'One card and its building. The Guests switch also turns the Guest Cards.', ['guests'], 2),
    box('x6', 'Redrawn Maps', 'New boards for the base maps, sold with an accessory set.', null, 0, { say: 'missing: all its maps', inL: 'missing', inT: 'not in the game', p: 'Missing, all eight: the new boards for the eight special base maps. They have not been copied yet, so they are not built.' }),
    box('own', 'Our own extras', 'Three cards, seven maps and our own sea cards. Off unless you switch it on.', ['own'], 60)];
  return GXBOX({
    boxes: B, card: card, title: function () { var T = document.querySelector('#wh-title'); return !!T && !T.hidden; },
    get: function (k) { return WHP.boxes.get(k); }, put: function (k, v) { WHP.boxes.put(k, v); }, save: function () { WHP.boxes.save(); },
    render: function () { var T = document.querySelector('#wh-title'); if (T && !T.hidden) WHP.title(); }, play: function () { var b = document.querySelector('#wh-start'); if (b) b.click(); }
  });
})();
