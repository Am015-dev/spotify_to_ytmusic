// Pancake Derby: names, colours and every short sentence of the table (PDW).
window.PDW = (function () {
  'use strict';
  var RACER = [
    { n: 'Blueberry', fig: 'beryl', c: '#1d55c0', sugar: '#7fb2f5', num: '#0c2352', skin: { rim: '#86b9f5', top: '#5690e2', brown: '#3664b8', sauce: '#1f3fae', limb: '#27479c', ink: '#1d55c0' } },
    { n: 'Matcha', fig: 'matcha', c: '#3f7314', sugar: '#b5d25a', num: '#1f3a06' },
    { n: 'Strawberry', fig: 'rosie', c: '#c2143a', sugar: '#ff9fb0', num: '#5e0618' },
    { n: 'Honey', fig: 'sid', c: '#946200', sugar: '#ffdc4a', num: '#4a3000' },
    { n: 'Plum', fig: 'cocoa', c: '#6f2a94', sugar: '#c08ade', num: '#33094a', skin: { rim: '#b77fd6', top: '#9257b8', brown: '#5f2c80', sauce: '#4a1768', limb: '#5a2378', ink: '#6f2a94' } },
    { n: 'Cocoa', fig: 'rita', c: '#5a2f16', sugar: '#7a4524', num: '#fff1d8', skin: { rim: '#94593a', top: '#6e3e22', limb: '#4a2413' } },
    { n: 'Cream', fig: 'bert', c: '#7d5b1c', sugar: '#fbe9c0', num: '#5a3a08', skin: { rim: '#f8e2ae', top: '#ecc987', limb: '#b98a45' } }];
  var SEAT = [{ n: 'You', c: '#0f716d' }, { n: 'Dot', c: '#b9480d' }, { n: 'Baz', c: '#3a3842' }, { n: 'Nell', c: '#7c5a33' }, { n: 'Theo', c: '#4b6b78' }, { n: 'Mim', c: '#8d3b2c' }, { n: 'Gus', c: '#5d6a1f' }, { n: 'Ivy', c: '#84406b' }];
  var R = function (i) { return RACER[i].n; }, P = function (i) { return SEAT[i].n; }, v = function (s, you, he) { return s === 0 ? 'You ' + you : P(s) + ' ' + he; }, PL = ['', '1st', '2nd', '3rd', '4th', '5th'], coin = function (n) { return Math.abs(n) + (Math.abs(n) === 1 ? ' coin' : ' coins'); };
  function say(e) {
    switch (e.e) {
      case 'ticket': return v(e.seat, 'bet', 'bets') + ' on ' + R(e.c) + ' for ' + e.v + '.';
      case 'lay': return v(e.seat, 'lay', 'lays') + ' ' + e.side + ' on ' + e.at + '.';
      case 'bet': return v(e.seat, 'bet', 'bets') + ' on the race ' + (e.on === 'first' ? 'winner' : 'loser') + '.';
      case 'partner': return P(e.seat) + ' and ' + (e.with ? P(e.with) : 'you') + ' are partners this leg.';
      case 'shake': return v(e.seat, 'shake', 'shakes') + ': ' + (e.die === 5 ? 'a waffle' : R(e.die)) + ' runs ' + e.n + '.';
      case 'waffle': return e.why === 'carries' ? R(e.who) + ' runs back, because it has riders.' : e.why === 'on top' ? R(e.who) + ' runs back, because it is on top.' : 'The ' + e.face + ' side is up: ' + R(e.who) + ' runs back.';
      case 'napkin': return (e.owner ? P(e.owner) + ' gets' : 'You get') + ' 1 coin. ' + (e.side === 'syrup' ? 'Syrup: one further!' : 'Crumbs: one back, underneath!');
      case 'cross': return e.way === 'finish' ? R(e.who) + ' is through the finish!' : R(e.who) + ' runs back over the line!';
    } return '';
  }
  return { RACER: RACER, SEAT: SEAT, R: R, P: P, PL: PL, say: say, coin: coin, signed: function (n) { return n < 0 ? '\u2212' + -n : n ? '+' + n : '0'; }, face: function (i) { return window.PD_ART[i]; }, img: function (i, cls) { return '<img alt="" class="f ' + (cls || '') + '" src="' + window.PD_ART[i] + '">'; } };
})();
