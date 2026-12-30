// The four stages of the first game: names, cards, goals and score reasons. Pure text from the table; first-ui.js shows it, first.js deals. (FLAG: none)
var TT_STAGES = (function () {
  var E = TT.E, N = 4, LAST = 6;   // stage 4 begins when so many cards are left in Age III
  var NAME = [0, 'Age 1, goods and points', 'Age 2, war and science', 'Age 3, the guilds', 'The last cards'];
  var GOAL = [0, 'own 2 goods cards and 2 blue cards.', 'earn a bonus token, or push the pawn 3 steps.', 'own a guild or 2 wonders.', 'finish with more points than your rival.'];
  function n(k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); }
  function left(G) { return G.pyr.filter(function (c) { return !c.taken; }).length; }
  function goods(G) { return E.count(G, 0, 'brown') + E.count(G, 0, 'grey'); }
  function title(s) { return 'Stage ' + s + ' of ' + N + ': ' + NAME[s]; }
  function news(G, s) {
    return s === 1 ? ['A game has three ages of 20 cards. Most points at the end win.', 'On your turn take one glowing card: build it, sell it, or put it under a wonder.', 'Brown and grey cards make goods. Blue cards give points.'] :
      s === 2 ? ['Red cards push the pawn. At the far end you win at once.', 'Six different green symbols also win at once. Two of the same symbol earn a bonus token.', 'Goods your rival makes cost you more.'] :
      s === 3 ? ['The last 20 cards, with the most points.', 'Purple guilds pay for the city that has more of something.', 'Watch the pawn and the rival\'s green symbols: both can end the game.'] :
      ['Only ' + n(left(G), 'card') + ' are left. Then the points are counted.', 'Goods are worth no points. Every 3 coins are worth 1.'];
  }
  function did(G, s) {
    if (s === 1) return 'You own ' + n(goods(G), 'goods card') + ' and ' + n(E.count(G, 0, 'blue'), 'blue card') + '.';
    if (s === 2) return 'You own ' + n(G.players[0].tokens.length, 'bonus token') + '. The pawn is ' + (G.mil ? n(Math.abs(G.mil), 'step') + ' toward ' + (G.mil > 0 ? 'your rival' : 'you') : 'in the middle') + '.';
    return 'You own ' + n(E.count(G, 0, 'purple'), 'guild') + ' and ' + n(E.count(G, 0, 'wonder'), 'wonder') + '.';
  }
  function met(G, s) { return s === 1 ? goods(G) >= 2 && E.count(G, 0, 'blue') >= 2 : s === 2 ? G.players[0].tokens.length > 0 || G.mil >= 3 : E.count(G, 0, 'purple') > 0 || E.count(G, 0, 'wonder') >= 2; }
  function over(G, s) { return s < 3 ? G.age > s : s === 3 && G.age === 3 && left(G) <= LAST && !G.pend.length && E.sideToAct(G) === 0; }
  var ROW = { blue: 'points printed on blue cards', green: 'points printed on green cards', yellow: 'points printed on yellow cards', guild: 'paid for the city that has more', wonder: 'points of the wonders you built', token: 'points of bonus tokens', coins: '1 for every 3 coins', mil: 'how far the pawn is: 2, 5 or 10' };
  function openHtml(G, s) {
    return '<div id="fgend" class="open" role="dialog" aria-label="' + title(s) + '"><h3>' + title(s) + '</h3><ul>' + news(G, s).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="goal"><b>Your goal:</b> ' + GOAL[s] + '</p><div class="fgb"><button class="btn" data-first-next="1">Start</button><button class="btn alt" data-know="1">I know this</button></div></div>';
  }
  function doneHtml(G, s, verdict) {
    return '<div id="fgend" class="open done" role="dialog" aria-label="Stage ' + s + ' done"><h3>Stage ' + s + ' done</h3><p>' + did(G, s) + '</p><p><b>' + verdict + '</b></p><p>' + (met(G, s) ? 'Goal met.' : 'Goal not met. You can still do it in the next stage.') + '</p><p>Next: <b>' + title(s + 1) + '</b></p><ul>' + news(G, s + 1).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="goal"><b>Your goal:</b> ' + GOAL[s + 1] + '</p><div class="fgb"><button class="btn" data-first-next="1">Start stage ' + (s + 1) + '</button><button class="btn alt" data-know="1">I know this: skip stage ' + (s + 1) + '</button></div></div>';
  }
  return { N: N, title: title, met: met, goal: function (s) { return GOAL[s]; }, over: over, openHtml: openHtml, doneHtml: doneHtml, row: function (k) { return ROW[k] || ''; } };
})();
