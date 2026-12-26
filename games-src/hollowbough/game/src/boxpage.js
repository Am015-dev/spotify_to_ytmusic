// ===================== "Boxes and cards" (shell/gx-boxes.js): every card and tile, box by box =====================
// One entry per box of coverage.json. Ids and counts come from the data tables. The switches are those of the title (boxesOn, key hb_boxes2).
// The boxes after the base box are our own design in place of a published one; `book` is that published box's number of different pieces with a text.
// the Station Yard borrows paintings and short lines the game already has
const ARTAS = { forest_twig_stack: 'forest_bumper_bramble', forest_resin_shed: 'forest_sapwell_copse', forest_signpost: 'forest_echoing_meadow', bev_full_house: 'bev_elders_council', bev_high_flags: 'bev_harvest_gathering' };
if (HB.RAILWAY) { HB.RAILWAY.sevs.forEach(e => { ARTAS[e.key] = 'sev_toll_holiday'; }); HB.RAILWAY.cards.forEach(c => { ARTAS[c.key] = c.pic; });
  if (typeof HB_ART !== 'undefined') for (const k in ARTAS) HB_ART[k] = HB_ART[ARTAS[k]]; Object.assign(PV_DOES, Object.fromEntries(HB.RAILWAY.cards.map(c => [c.key, c.does])));
  Object.assign(FIC, { forest_twig_stack: [['twig', 4]], forest_resin_shed: [['twig', 2], ['resin', 1]], forest_signpost: [['copy', '']] }); PV_SPECIAL.forest_signpost = ['Copy a forest place', 'even a taken one', 'copy']; }
const BXP = (() => {
  const REG = {}, D = HB.DATA;
  const grp = (k, l, t, list, mk) => ({ k, l, ids: list.map(e => { const id = t + ':' + e.key; REG[id] = () => mk(e); return id; }) });
  const cid = k => { for (let i = 0; i < HB.NALL; i++) if (HB.cardKey(i) === k) return i; throw new Error('no card ' + k); };
  const own = e => !e.x, ofBox = x => e => e.x === x, cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const art = k => '<img alt="" src="' + HBKit.paintedHref(k) + '">', icon = k => ic(k, 120).outerHTML;
  const nameOf = k => { const c = D.cards.concat(...HB.EXTRA.map(e => e.cards)).find(x => x.key.replace(/_/g, '') === String(k).replace(/_/g, '')); return c ? c.name : ''; };
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const deck = c => ({ n: c.name, ty: cap(c.type) + ' ' + (c.kind === 'critter' ? 'critter' : 'building') + (c.unique ? ', unique' : ', common'), face: cardEl(cid(c.key), 104).outerHTML, x: c.text,
    foot: ['Costs ' + costText(c.cost) + '.', pl(c.pts, 'point') + ', a ' + c.color + ' card.', pl(c.copies, 'copy').replace('copys', 'copies') + ' in the deck.'].concat(c.linked && nameOf(c.linked) ? ['Goes with ' + nameOf(c.linked) + '.'] : []) });
  const cards = (l, list) => grp('c', l, 'c', list, deck);
  const tile = (ty, pic, extra) => e => Object.assign({ n: e.name, ty, pic: pic(e), x: e.text }, extra ? extra(e) : {});
  const place = (l, list, ty, pic) => grp(ty, l, ty, list, tile(ty, pic));
  const forest = list => place('Forest places', list, 'Forest place', e => art(e.key));
  const events = (k, l, list, ty) => grp(k, l, k, list, tile(ty, e => art(e.like || e.key), e => { const req = (e.req || []).map(nameOf).filter(Boolean); return { ty: ty + (e.pts ? ', ' + pl(e.pts, 'point') : ''), y: req.length ? [['Needs', req.join(' and ') + ' in your city']] : [] }; }));
  const promises = list => grp('pr', 'Promises', 'pr', list, tile('Secret promise', () => icon('flag')));
  const W = HB.WATER, R = HB.RIDGE, RX = HB.RIDGEX, F = HB.FAIR, J = HB.JUBILEE, L = HB.RAILS, Q = HB.FOG, M = HB.PLANS;
  const ledges = list => grp('lg', 'Ledges', 'lg', list, tile('Ledge', e => art('ledge_' + e.key), e => ({ ty: e.high ? 'Ledge, step 3 or 4' : 'Ledge, step 1 or 2' })));
  const songs = list => grp('so', 'Songs', 'so', list, tile('Song of the bell', () => icon('star')));
  const GR = {
    base: () => [cards('Deck cards', D.cards),
      grp('bp', 'Basic places', 'bp', D.basic, tile('Basic place', e => art(e.key))), forest(D.forest.filter(own)),
      grp('hv', 'Haven', 'hv', [D.haven], tile('Basic place, shared', () => art('cranny_market'))),
      grp('jr', 'Journey spots', 'jr', D.journey.map(j => Object.assign({ key: j.points }, j)), j => ({ n: D.journeyName + ': ' + j.points + ' points', ty: 'Journey spot' + (j.shared ? ', shared' : ''), pic: icon('road'), x: 'Autumn only. Discard ' + j.discard + ' cards; the worker stays there and scores ' + j.points + ' points.' })),
      events('bv', 'Basic events', D.basicEvents.filter(own), 'Basic event'), events('sv', 'Special events', D.specialEvents.filter(own), 'Special event')],
    lodgers: () => [cards('Cards', HB.LODGERS.cards)],
    players: () => [cards('Cards', HB.PLAYERS.cards)],
    plans: () => [grp('pn', 'Plans', 'pn', M.plans, tile('Plan, everybody gets 2', e => art('plan_' + e.key)))],
    river: () => [cards('Cards', HB.RIVER.cards), grp('rs', 'River cards', 'rs', HB.RIVER.dests, tile('River card', () => icon('road'))),
      grp('rk', 'Keepsakes', 'rk', HB.RIVER.keeps, tile('Keepsake, 1 pearl', () => icon('star'), e => ({ x: e.now, y: [['At the end', e.end]] }))),
      grp('rw', 'Great works', 'rw', HB.RIVER.works, tile('Great work', () => icon('flag'), e => ({ x: e.pts + ' points. Costs ' + costText(e.cost) + ', ' + e.pearl + ' pearls and ' + e.drop + ' cards.' }))),
      forest(HB.RIVER.forest), events('sv', 'Special events', HB.RIVER.events, 'Special event')],
    riverx: () => [], trailx: () => [],
    water: () => [cards('Cards', W.cards), grp('la', 'Landings', 'la', W.landings, tile('Landing', e => art('land_' + e.key))),
      grp('fl', 'Floats', 'fl', W.floats, e => ({ n: e.name, ty: 'Float of the parade', pic: art('float_' + e.key), x: W.parts.map(p => p.name + ': ' + pl(p.lantern, 'lantern') + ' and ' + p.goods + ' ' + rname(e.good, p.goods) + ', ' + pl(p.pts, 'point')).join('. ') + '.' })),
      promises(W.promises.filter(own))],
    waterx: () => [promises(W.promises.filter(ofBox('waterx'))), forest(D.forest.filter(ofBox('waterx'))), events('sv', 'Special events', D.specialEvents.filter(ofBox('waterx')), 'Special event')],
    jubilee: () => [events('bv', 'Basic event', J.basic, 'Basic event'), events('sv', 'Special events', J.special, 'Special event'), grp('jf', 'Forest places', 'jf', J.forest, tile('Forest place', e => art(e.like))),
      grp('rb', 'Ribbon prizes', 'rb', J.ribbons, tile('Ribbon prize, 1 drawn each game', () => icon('star'))), grp('mk', 'Market stalls', 'mk', J.tokens, tile('Market token', () => art('contest_full_basket'))), grp('pw', 'Powers', 'pw', J.powers, tile('Power, keep 1 of 2', () => icon('paw')))],
    fair: () => [cards('Cards', F.cards), grp('ct', 'Contests', 'ct', F.contests, tile('Contest', e => art('contest_' + e.key))), grp('ta', 'Talents', 'ta', F.talents, tile('Talent, keep 1 of 2', () => icon('paw')))],
    trail: () => [grp('we', 'Weather', 'we', [].concat(...HB.TRAIL.weather), tile('Weather of a season', () => icon('flag'))), grp('fi', 'Find cards', 'fi', HB.TRAIL.finds, tile('Find card', e => art(e.pic), e => ({ ty: e.kind === 'beast' ? 'Great beast' : 'Find, ' + HB.TRAIL.areas[e.area] })))],
    ridge: () => [cards('Cards', R.cards), ledges(R.ledges.filter(own)), grp('sk', 'Skies', 'sk', R.skies, tile('Sky of a season', e => icon(e.get ? Object.keys(e.get)[0] : 'flag'))), songs(R.songs.filter(own))],
    ridgex: () => [grp('be', 'Great beasts', 'be', RX.beasts, tile('Great beast', e => art('beast_' + e.key))), ledges(R.ledges.filter(ofBox('ridgex'))), songs(R.songs.filter(ofBox('ridgex')))],
    rails: () => [cards('Cards', L.cards), grp('st', 'Stations', 'st', L.stations, tile('Station', e => art('station_' + e.key))), grp('pa', 'Parcels', 'pa', L.parcels, tile('Parcel', () => icon('road'), e => ({ ty: 'Parcel for station ' + (e.to + 1) })))],
    mist: () => [cards('Cards', HB.MIST.cards)],
    fog: () => [cards('Cards', Q.cards), grp('wo', 'Wonders', 'wo', Q.wonders, tile('Wonder', e => art('wonder_' + e.key), e => ({ ty: 'Wonder, costs ' + pl(e.price, 'wisp') })))],
    railway: () => [cards('Cards', HB.RAILWAY.cards), forest(HB.RAILWAY.forest), events('bv', 'Basic events', HB.RAILWAY.bevs, 'Basic event'), events('sv', 'Special events', HB.RAILWAY.sevs, 'Special event'),
      grp('gu', 'Guests', 'gu', HB.RAILWAY.guests, tile('Guest', () => icon('paw'))), grp('yp', 'Powers', 'yp', HB.RAILWAY.powers, tile('Power, 1 each', () => icon('paw')))],
    none: () => [], promos: () => [cards('Cards', HB.PROMOS.cards)]
  };
  const box = (b, n, d, book, p, o) => Object.assign({ b, n, d, k: GR[b] && b !== 'base' && b !== 'none' ? [b] : null, book, what: 'cards and tiles', p, groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  const B = [
    box('base', 'Base box', 'The deck, the places and the events.', 92, 'Also: workers in 4 colours (6 each), the four kinds of goods, point and occupied tokens, the die of the solo rival and the board. All drawn on the screen.'),
    box('lodgers', 'Three Odd Lodgers', 'Our own box, in place of the old schemer cards.', 3, 'The 3 printed cards (swap hands; score a rival\'s events; steal a green card) are not here yet: their price in goods is not public.'),
    box('players', 'The Travelling Players', 'Our own box, in place of the fairground news cards.', 6, 'The printed set (15 cards, 6 different: a fair, a caller, a juggler, a champion, a ball ground, a news sheet) is not here yet: the price in goods is not public.'),
    box('plans', 'Master Plans', 'Our own box, in place of the first renowned cards.', 10, 'The 10 printed renowned cards are not here yet: their price in goods is not public.'),
    box('river', 'The River Deep', 'The river box as printed, in our words. On for a new player.', 46, 'All 46 printed cards and tiles work: 8 new deck cards (20 copies), 12 river cards, 12 keepsakes, 4 great works, 6 special events, 4 forest places. From one list only: the river cards, events, forest places and prices. Three free-building pairs are read from the names. New paintings are still to come.', { say: '46 of 46 printed cards and tiles' }),
    box('riverx', 'River extras', 'The printed extras of the river box.', 14, 'None of the 14 printed cards is here: 4 keepsakes, 4 forest places and 6 special events whose names and effects are not public.', { k: null, say: 'none: 14 printed cards not public', inL: 'missing', inT: 'not in the game' }),
    box('water', 'Our own extras: High Water', 'Our own box, not a printed one. Off unless you switch it on.', 0, '', { off: ['waterx'] }),
    box('waterx', 'Our own extras: Further Upstream', 'Our own add-on to High Water. Off unless you switch it on.', 0, ''),
    box('jubilee', 'The Jubilee', 'The jubilee box as printed, in our own words and pictures. On for a new player.', 40, 'Not here: 4 of the 7 ribbon prizes (what they count is not public), seats for 5 and 6 players, the 5 optional solo variants, its boards and figures. Pictures for the new places, events and powers still need painting.', { say: 'printed: 36 of 40 pieces with a text' }),
    box('fair', 'Our own extras: The Harvest Fair', 'Our own box, not a printed one. Off unless you switch it on.', 0, ''),
    box('trail', 'The Mountain Trail', 'The mountain box as printed, in our words. Off unless you switch it on.', 69, 'The printed weather (12), 30 find cards and 5 great beasts work, in our words. Off unless you switch it on. Not here: the 24 map tiles (cost and points not public), so no closing journey, and the 3 find cards that need it. Also not public: points on the other find cards, if any. New paintings are still to come.', { say: '42 of 69 printed cards and tiles' }),
    box('ridge', 'Our own extras: The Bell Ridge', 'Our own box, not a printed one. Off unless you switch it on.', 0, '', { off: ['ridgex'] }),
    box('ridgex', 'Our own extras: Ridge Companions', 'Our own add-on to The Bell Ridge. Off unless you switch it on.', 0, ''),
    box('trailx', 'Mountain Trail extras', 'The printed extras of the mountain box.', 9, 'None is in the game: 2 great beasts and 9 find cards are not public, and the third beast is only partly known.', { k: null, say: 'none: the printed extras are not public', inL: 'missing', inT: 'not in the game' }),
    box('railway', 'The Station Yard', 'The railway box as printed, in our own words and pictures. Off unless you switch it on.', 92, 'Not here: the 18 car rewards (no public list of them), so a station card brings no extra reward. Also not here: its board and figures. From one list only; 4 building colours are read from how the card works. New paintings are still to come.', { say: 'printed: 74 of 92 cards and tiles' }),
    box('rails', 'Our own extras: The Acorn Line', 'Our own box, not a printed one. Off unless you switch it on.', 0, ''),
    box('mist', 'Deep in the Mist', 'The cards of the misty wood box as printed, in our words. Off unless you switch it on.', 106, 'In the game: the 8 new allotments, the 5 founder cards and the 10 legends. Not here: the 4 player powers (not built yet) and the spider rival with her 20 action, 5 scoring, 8 mood, 13 long plan and 33 plot cards (the icon actions of her action cards are not public). Pictures for the new cards still need painting.', { say: 'printed: 23 of 106 cards' }),
    box('fog', 'Our own extras: The Quiet Fog', 'Our own box, not a printed one. Off unless you switch it on.', 0, ''),
    box('none', 'Collector table pieces', 'Nicer table pieces only, no rule changes.', 0, '30 metal point tokens, 6 rival figures, 20 occupied tokens and a deluxe die are not here. The game draws its own.', { say: 'no cards: 0 of 57 table pieces', inL: 'missing', inT: 'not in the game' }),
    box('promos', 'Six Stray Cards', 'Our own box, in place of the give-away cards.', 0, 'No printed give-away card has both a public effect and a public price. None of them is here.')
  ];
  const total = b => b.groups().reduce((s, g) => s + g.ids.length, 0);
  B.forEach(b => { if (b.b === 'base' || b.say) return; const n = total(b); b.say = 'ours: ' + n + (b.book ? '; printed: 0 of ' + b.book : ' cards'); });
  B.forEach(b => { b.d += clashLine(b.b); });
  const save = () => {};
  return GXBOX({ boxes: B, card: id => REG[id] ? REG[id]() : (B.forEach(b => b.groups()), REG[id]()), open: '[data-bx-open]', get: k => !!boxesOn()[k],
    put: (k, v) => { const o = boxesOn(); o[k] = v; if (v && HB.NEEDS[k]) o[HB.NEEDS[k]] = true; oneBig(o, k); try { localStorage.setItem('hb_boxes2', JSON.stringify(o)); } catch (e) { } }, save,
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { const b = $('#start [data-a="play"]'); if (b) b.click(); } });
})();
