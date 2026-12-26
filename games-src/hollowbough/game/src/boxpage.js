// ===================== "Boxes and cards" (shell/gx-boxes.js): every card and tile, box by box =====================
// One entry per box of coverage.json. Ids and counts come from the data tables. The switches are those of the title (boxesOn, key hb_boxes2).
// The boxes after the base box are our own design in place of a published one; `book` is that published box's number of different pieces with a text.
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
  const events = (k, l, list, ty) => grp(k, l, k, list, tile(ty, e => art(e.key), e => { const req = (e.req || []).map(nameOf).filter(Boolean); return { ty: ty + (e.pts ? ', ' + pl(e.pts, 'point') : ''), y: req.length ? [['Needs', req.join(' and ') + ' in your city']] : [] }; }));
  const promises = list => grp('pr', 'Promises', 'pr', list, tile('Secret promise', () => icon('flag')));
  const W = HB.WATER, R = HB.RIDGE, RX = HB.RIDGEX, F = HB.FAIR, L = HB.RAILS, Q = HB.FOG, M = HB.PLANS;
  const ledges = list => grp('lg', 'Ledges', 'lg', list, tile('Ledge', e => art('ledge_' + e.key), e => ({ ty: e.high ? 'Ledge, step 3 or 4' : 'Ledge, step 1 or 2' })));
  const songs = list => grp('so', 'Songs', 'so', list, tile('Song of the bell', () => icon('star')));
  const GR = {
    base: () => [cards('Deck cards', D.cards),
      grp('bp', 'Basic places', 'bp', D.basic, tile('Basic place', e => art(e.key))), forest(D.forest.filter(own)),
      grp('hv', 'Haven', 'hv', [D.haven], tile('Basic place, shared', () => art('cranny_market'))),
      grp('jr', 'Journey spots', 'jr', D.journey.map(j => Object.assign({ key: j.points }, j)), j => ({ n: D.journeyName + ': ' + j.points + ' points', ty: 'Journey spot' + (j.shared ? ', shared' : ''), pic: icon('road'), x: 'Autumn only. Discard ' + j.discard + ' cards; the worker stays there and scores ' + j.points + ' points.' })),
      events('bv', 'Basic events', D.basicEvents, 'Basic event'), events('sv', 'Special events', D.specialEvents.filter(own), 'Special event')],
    lodgers: () => [cards('Cards', HB.LODGERS.cards)],
    players: () => [cards('Cards', HB.PLAYERS.cards)],
    plans: () => [grp('pn', 'Plans', 'pn', M.plans, tile('Plan, everybody gets 2', e => art('plan_' + e.key)))],
    water: () => [cards('Cards', W.cards), grp('la', 'Landings', 'la', W.landings, tile('Landing', e => art('land_' + e.key))),
      grp('fl', 'Floats', 'fl', W.floats, e => ({ n: e.name, ty: 'Float of the parade', pic: art('float_' + e.key), x: W.parts.map(p => p.name + ': ' + pl(p.lantern, 'lantern') + ' and ' + p.goods + ' ' + rname(e.good, p.goods) + ', ' + pl(p.pts, 'point')).join('. ') + '.' })),
      promises(W.promises.filter(own))],
    waterx: () => [promises(W.promises.filter(ofBox('waterx'))), forest(D.forest.filter(ofBox('waterx'))), events('sv', 'Special events', D.specialEvents.filter(ofBox('waterx')), 'Special event')],
    fair: () => [cards('Cards', F.cards), grp('ct', 'Contests', 'ct', F.contests, tile('Contest', e => art('contest_' + e.key))), grp('ta', 'Talents', 'ta', F.talents, tile('Talent, keep 1 of 2', () => icon('paw')))],
    ridge: () => [cards('Cards', R.cards), ledges(R.ledges.filter(own)), grp('sk', 'Skies', 'sk', R.skies, tile('Sky of a season', e => icon(e.get ? Object.keys(e.get)[0] : 'flag'))), songs(R.songs.filter(own))],
    ridgex: () => [grp('be', 'Great beasts', 'be', RX.beasts, tile('Great beast', e => art('beast_' + e.key))), ledges(R.ledges.filter(ofBox('ridgex'))), songs(R.songs.filter(ofBox('ridgex')))],
    rails: () => [cards('Cards', L.cards), grp('st', 'Stations', 'st', L.stations, tile('Station', e => art('station_' + e.key))), grp('pa', 'Parcels', 'pa', L.parcels, tile('Parcel', () => icon('road'), e => ({ ty: 'Parcel for station ' + (e.to + 1) })))],
    fog: () => [cards('Cards', Q.cards), grp('wo', 'Wonders', 'wo', Q.wonders, tile('Wonder', e => art('wonder_' + e.key), e => ({ ty: 'Wonder, costs ' + pl(e.price, 'wisp') })))],
    none: () => [], promos: () => [cards('Cards', HB.PROMOS.cards)]
  };
  const box = (b, n, d, book, p, o) => Object.assign({ b, n, d, k: GR[b] && b !== 'base' && b !== 'none' ? [b] : null, book, what: 'cards and tiles', p, groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  const B = [
    box('base', 'Base box', 'The deck, the places and the events.', 92, 'Also: workers in 4 colours (6 each), the four kinds of goods, point and occupied tokens, the die of the solo rival and the board. All drawn on the screen.'),
    box('lodgers', 'Three Odd Lodgers', 'Our own box, in place of the old schemer cards.', 3, 'The 3 printed cards are not here: their cost and points are not public.'),
    box('players', 'The Travelling Players', 'Our own box, in place of the fairground news cards.', 6, 'The printed set (15 cards, 6 different) is not here: cost, colour and points are not public.'),
    box('plans', 'Master Plans', 'Our own box, in place of the first renowned cards.', 10, 'The 10 printed renowned cards are not here: cost and points are not public.'),
    box('water', 'High Water', 'Our own box, in place of the river box.', 46, 'Not here from the printed box: 8 new deck cards, 12 keepsakes, 12 river places, 4 great works, 6 special events, 4 forest places, its boards, pearls, tokens and frog figures.', { off: ['waterx'] }),
    box('waterx', 'Further Upstream', 'Our own add-on to High Water, in place of the river extras.', 14, 'The 14 printed cards are not here: their names and effects are not public. Goes with High Water.'),
    box('fair', 'The Harvest Fair', 'Our own box, in place of the jubilee box.', 40, 'Not here from the printed box: 15 player powers, 9 special events, 4 forest places, 7 ribbon prizes, 4 market tokens, 1 basic event, its boards and figures.'),
    box('ridge', 'The Bell Ridge', 'Our own box, in place of the mountain box.', 69, 'Not here from the printed box: 12 weather cards, 33 find cards, 24 map tiles, its board, figures and tokens. Also ours: cairns and the bell.', { off: ['ridgex'] }),
    box('ridgex', 'Ridge Companions', 'Our own add-on to The Bell Ridge, in place of the mountain extras.', 12, 'The 9 printed find cards and 3 great beasts are not here: most are not public. Goes with The Bell Ridge.'),
    box('rails', 'The Acorn Line', 'Our own box, in place of the railway box.', 92, 'Not here from the printed box: 24 new deck cards, 32 guests, 18 car rewards, 11 events, 4 player powers, 3 forest places, its board and figures. Also ours: the train and 3 lamp posts for each player.'),
    box('fog', 'The Quiet Fog', 'Our own box, in place of the misty wood box.', 106, 'Not here from the printed box: the solo and rival set of the spider queen (her activity, plot, plan, mood and scoring cards), 5 founder cards, 8 allotment cards, 10 renowned cards, 4 player powers and its pieces. Also ours: wisps and fog patches.'),
    box('none', 'Collector table pieces', 'Nicer table pieces only, no rule changes.', 0, '30 metal point tokens, 6 rival figures, 20 occupied tokens and a deluxe die are not here. The game draws its own.', { say: 'no cards: 0 of 57 table pieces', inL: 'missing', inT: 'not in the game' }),
    box('promos', 'Six Stray Cards', 'Our own box, in place of the give-away cards.', 0, 'How many printed give-away cards have their own effect is not public. None of them is here.')
  ];
  const total = b => b.groups().reduce((s, g) => s + g.ids.length, 0);
  B.forEach(b => { if (b.b === 'base' || b.say) return; const n = total(b); b.say = 'ours: ' + n + (b.book ? '; printed: 0 of ' + b.book : ' cards'); });
  const save = () => {};
  return GXBOX({ boxes: B, card: id => REG[id] ? REG[id]() : (B.forEach(b => b.groups()), REG[id]()), open: '[data-bx-open]', get: k => !!boxesOn()[k],
    put: (k, v) => { const o = boxesOn(); o[k] = v; if (v && HB.NEEDS[k]) o[HB.NEEDS[k]] = true; try { localStorage.setItem('hb_boxes2', JSON.stringify(o)); } catch (e) { } }, save,
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { const b = $('#start [data-a="play"]'); if (b) b.click(); } });
})();
