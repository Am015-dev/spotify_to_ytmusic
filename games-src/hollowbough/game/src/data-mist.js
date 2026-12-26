// Box "Deep in the Mist": the printed cards of the misty wood box (8 allotments, 5 founder cards, 10 legends) under our own names and words. Table: ../../content/x10.json
(function (g) {
  var HB = g.HB = g.HB || {};
  var cost = function (t, r, p, b) { var o = {}; if (t) o.twig = t; if (r) o.resin = r; if (p) o.pebble = p; if (b) o.berry = b; return o; };
  var card = function (key, name, type, kind, unique, c, pts, pic, text, more) { var o = { key: key, name: name, text: text, copies: 1, type: type, color: { production: 'green', traveler: 'tan', destination: 'red', governance: 'blue', prosperity: 'purple' }[type], kind: kind, unique: unique, cost: c, pts: pts, linked: null, pic: pic }; for (var k in more) o[k] = more[k]; return o; };
  var farm = function (key, name, c, text, more) { return card(key, name, 'production', 'construction', false, c, 1, 'bramble_allotment', text, Object.assign({ as: 'bramble_allotment', farm: 1 }, more)); };
  // a founder building houses every critter of its colour for free; a founder critter moves into any building of its colour
  var legend = function (key, name, type, kind, unique, c, pts, as, text) { return card(key, name, type, kind, unique, c, pts, as, text, { as: as, leg: 1, fixed: 1 }); };
  var Q = HB.MIST = {
    name: 'Deep in the Mist',
    cards: [
      farm('mist_farm_honey', 'Honey Allotment', cost(2, 2), 'Gain 1 berry, or gain 1 resin.'),
      farm('mist_farm_snow', 'Snowbound Allotment', cost(2, 1), 'Gain 1 berry, or draw 2 cards.'),
      farm('mist_farm_rain', 'Rainpool Allotment', cost(2, 2), 'Gain 1 berry, or run 1 green card of your city.'),
      farm('mist_farm_sheaf', 'Sheaf Allotment', cost(2, 2), 'Gain 1 berry, or take 1 point token.'),
      farm('mist_farm_fallow', 'Fallow Allotment', cost(2, 2), 'Gain 1 berry, or clear this allotment away for 1 twig, 1 resin and 1 drawn card.'),
      farm('mist_farm_sill', 'Windowsill Allotment', cost(2, 1), 'Gain 1 berry. It needs no room in your city.', { nospace: 1 }),
      farm('mist_farm_coppice', 'Coppice Allotment', cost(2, 1), 'Gain 1 berry, or gain 2 twigs.'),
      farm('mist_farm_sprout', 'Sprout Allotment', cost(1, 1), 'Gain 1 berry.'),
      card('mist_crowned', 'Tansy the Crowned', 'prosperity', 'critter', true, cost(0, 0, 0, 5), 4, 'bramble_sovereign', 'At the end, 1 point for each purple card in one rival city. Free by token on any of your purple buildings.', { home: 'purple' }),
      card('mist_shield', 'Tansy the Shield', 'traveler', 'critter', true, cost(0, 0, 0, 4), 2, 'trailwarden_fox', 'Hand rivals up to 8 cards or goods, 1 point token each. No room needed. Free by token on any red building.', { home: 'red', nospace: 1 }),
      card('mist_guide', 'Tansy the Guide', 'governance', 'critter', true, cost(0, 0, 0, 3), 1, 'chronicle_owl', 'Whenever you draw, you may pass 1 of the new cards to a rival for 1 point token. Free by token on any blue building.', { home: 'blue' }),
      card('mist_camp', 'Tansy\'s Last Camp', 'destination', 'construction', true, cost(0, 0, 1), 0, 'lantern_rest', 'Visit: use a place a rival stands on (not glade, shrine, cloister, legends, goals or road). No room needed. Houses any tan critter free.', { hosts: 'tan', nospace: 1 }),
      card('mist_gourd', 'Tansy\'s First Gourd', 'production', 'construction', true, cost(1, 1, 1), 1, 'midsummer_green', 'Gain 1 berry and 1 more per allotment of your rivals; they draw 1 card per allotment. Houses any green critter free.', { hosts: 'green' }),
      legend('mist_bastion', 'Ironroot Bastion', 'prosperity', 'construction', true, cost(4, 4, 4), 4, 'stonecrown_keep', 'At the end, 2 points for each common building in your city.'),
      legend('mist_gaol', 'Deepwater Gaol', 'traveler', 'construction', true, cost(2, 2, 2), 3, 'thornhold_cells', 'Send away up to 2 critters of your city: each gives any 3 goods and 3 point tokens.'),
      legend('mist_barrow', 'Lantern Barrow', 'destination', 'construction', true, cost(1, 0, 3), 2, 'mossgrave_glade', 'Visit: play a card free; the worker stays for good. A second spot opens with a Hollow Sexton.'),
      legend('mist_emporium', 'Bustling Emporium', 'production', 'construction', false, cost(2, 2, 1), 4, 'cranny_market', 'Gain 3 berries, and any 1 good for each of your allotments.'),
      legend('mist_sweep', 'Cinderpaw Twice-Quick', 'production', 'critter', false, cost(0, 0, 0, 4), 4, 'tinder_chipmunk', 'Run 2 different green cards of your city, once a turn. Not other legends.'),
      legend('mist_skylark', 'Skylark Virtuoso', 'traveler', 'critter', true, cost(0, 0, 0, 4), 4, 'ballad_finch', 'Take 1 point token for each card in your hand, at most 8.'),
      legend('mist_strongbox', 'Founder\'s Strongbox', 'governance', 'construction', true, cost(3, 0, 3), 4, 'dewdrop_belfry', 'Holds 4 point tokens. As you play a card, each token spent from here cuts 2 goods off; no other discount with it.'),
      legend('mist_matron', 'Matron Plumtail', 'prosperity', 'critter', false, cost(0, 0, 0, 4), 5, 'goodwife_vole', 'May share a space with a Goodman Vole: 5 more points if paired and you have an allotment.'),
      legend('mist_scout', 'Duskcoat Scout', 'destination', 'critter', true, cost(0, 0, 0, 4), 4, 'trailwarden_fox', 'Visit: use up to 2 workers standing on basic or forest places, yours or a rival\'s, for yourself.'),
      legend('mist_clover', 'Old Clover Trader', 'governance', 'critter', true, cost(0, 0, 0, 5), 4, 'tallyshop_mouse', 'After you play a critter, gain any 1 good. After you play a building, draw 2 cards.')
    ]
  };
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'mist', cards: Q.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = Q;
})(typeof globalThis !== 'undefined' ? globalThis : this);
