// Via Tessera: the fish market, two boards with the same ten stalls. f = fish to pay. Order and prices read from the published pictures; names are ours.
(function (root) {
var VTD = root.VTD;
VTD.STALLS = {
  card: { f: 2, n: 'Card seller', w: 'Buy 1 card', t: 'Buy 1 card from the market. You also pay its goods' }, brick: { f: 1, n: 'Bricks', w: '1 brick', g: ['brick'] },
  trade: { f: 1, n: 'Trader', w: '2 coins, trade 1 kind', t: 'Take 2 coins, then trade 1 kind of good' }, fine: { f: 1, n: 'Wine and cloth', w: '1 wine or cloth', g: ['wine', 'cloth'] },
  crew: { f: 1, n: 'Harbour crew', w: 'New cart or ship', t: 'A new cart or ship for 1 grain or 1 tool' }, purse8: { f: 2, n: 'Big buyer', w: '8 coins', c: 8 }, food: { f: 1, n: 'Grain', w: '1 grain', g: ['food'] },
  house: { f: 1, n: 'Mason', w: '1 step, 1 house', t: 'Move 1 step, then build 1 house' }, tool: { f: 1, n: 'Tools', w: '1 tool', g: ['tool'] }, purse3: { f: 1, n: 'Small buyer', w: '3 coins', c: 3 } };
// one entry per place, in walking order; on the hillside every step has two stalls
VTD.FMARKET = { coast: [['card'], ['brick'], ['trade'], ['fine'], ['crew'], ['purse8'], ['food'], ['house'], ['tool'], ['purse3']],
  hill: [['purse8', 'purse3'], ['crew', 'brick'], ['house', 'food'], ['trade', 'tool'], ['card', 'fine']] };
VTD.GOOD_NAME.fish = 'fish';
VTD.FISH_COINS = 3;   // a fish in the storehouse counts 3 coins for Hearth
VTD.FISH_SALE = [0, 3, 8];
})(typeof window !== 'undefined' ? window : global);
