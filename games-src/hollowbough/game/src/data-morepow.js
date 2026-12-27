// Four more powers for the Jubilee, from the misty wood box, in our own words (content/x10.json). They join the end of the Jubilee's list, so old saves keep their numbers.
(function (g) {
  var HB = g.HB = g.HB || {};
  if (!HB.JUBILEE && typeof require === 'function') require('./data-jubilee.js');
  HB.NEEDS = Object.assign(HB.NEEDS || {}, { morepow: 'jubilee' });
  HB.MOREPOW = { name: 'Four More Powers', cards: [], powers: [
    { key: 'wings', name: 'Wide Wings', text: 'You may hold 4 more cards. You start with 12 cards and go first.' },
    { key: 'plough', name: 'Master Plough', text: 'All allotments lie in an open pile. At the start and in each new season you may play the top one free. Anyone may buy it. You take 2 point tokens when a rival plays an allotment. Yours need no space.' },
    { key: 'weaver', name: 'Web Weaver', text: 'Lay a web on a place of the board. When anyone visits it, gain 1 good you have none of and draw 1 card, then move the web. You go last.' },
    { key: 'planner', name: 'Quick Planner', text: 'After you play a card, you may discard 2 cards for 1 berry, twig or resin, or 3 cards for 1 pebble.' }
  ] };
  HB.MOREPOW.powers.forEach(function (p) { p.x = 'morepow'; HB.JUBILEE.powers.push(p); });
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'morepow', cards: [] }]);
  if (typeof module === 'object' && module.exports) module.exports = HB.MOREPOW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
