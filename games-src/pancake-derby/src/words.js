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
    { n: 'Butter', fig: 'bert', c: '#7d5b1c', sugar: '#fbe9c0', num: '#5a3a08', skin: { rim: '#f8e2ae', top: '#ecc987', limb: '#b98a45' } }];
  var SEAT = [{ n: 'You', c: '#0f716d' }, { n: 'Dot', c: '#b9480d' }, { n: 'Baz', c: '#3a3842' }, { n: 'Nell', c: '#7c5a33' }, { n: 'Theo', c: '#4b6b78' }, { n: 'Mim', c: '#8d3b2c' }, { n: 'Gus', c: '#5d6a1f' }, { n: 'Ivy', c: '#84406b' }];
  var R = function (i) { return RACER[i].n; }, P = function (i) { return SEAT[i].n; }, PL = ['', '1st', '2nd', '3rd', '4th', '5th'], coin = function (n) { return Math.abs(n) + (Math.abs(n) === 1 ? ' coin' : ' coins'); };
  // one line, at most 7 words, a verb first; what I did or what to look at
  function say(e) {
    var me = e.seat === 0, w = 'Watch ' + (e.seat ? P(e.seat) : '');
    switch (e.e) {
      case 'ticket': return me ? 'Cheer for ' + R(e.c) + '!' : w + ' bet on ' + R(e.c) + '.';
      case 'lay': return me ? 'Hope somebody stops on ' + e.at + '.' : w + ' lay a napkin on ' + e.at + '.';
      case 'bet': return me ? 'Keep your race bet secret.' : w + ' bet on who ' + (e.on === 'first' ? 'wins all.' : 'comes last.');
      case 'camera': return me ? 'Hope a pile stops on ' + e.at + '.' : w + ' set the camera on ' + e.at + '.';
      case 'place': return me ? 'Cheer: ' + R(e.c) + ' to end ' + PL[e.pos] + '.' : w + ' bet ' + R(e.c) + ' ends ' + PL[e.pos] + '.';
      case 'photo': return 'Watch the photo: ' + coin(e.n) + '!';
      case 'partner': return me || !e.with ? 'Share this leg with ' + P(e.seat || e.with) + '.' : w + ' team up with ' + P(e.with) + '.';
      case 'cup': return me ? 'Watch the cup.' : w + ' shake the cup.';
      case 'shake': return 'Watch ' + (e.die === 5 ? 'a waffle' : R(e.die)) + ' run ' + e.n + '.';
      case 'waffle': return e.why !== 'colour' && e.who !== (e.face === 'light' ? 6 : 5) ? 'Watch ' + R(e.who) + ' run instead: ' + (e.why === 'carries' ? 'it has riders.' : 'it\u2019s on top.') : 'Watch ' + R(e.who) + ' run back: ' + (e.why === 'carries' ? 'it has riders.' : e.why === 'on top' ? 'it\u2019s on top.' : e.face === 'light' ? 'light die.' : 'dark die.');
      case 'carry': return 'Watch ' + R(e.who) + ' carry ' + (e.carries.length > 1 ? e.carries.length + ' riders' : R(e.carries[0])) + '.';
      case 'napkin': return e.back ? e.side === 'syrup' ? 'Watch syrup push the waffle 1 on.' : 'Watch crumbs pull the waffle 1 back.' : e.side === 'syrup' ? 'Watch the syrup push it 1 on.' : e.alone ? 'Watch the crumbs pull it 1 back.' : 'Watch it go back, under the pile.';
      case 'cross': return 'Watch ' + R(e.who) + (e.way === 'finish' ? ' cross the finish!' : ' run back over it!');
    } return '';
  }
  return { RACER: RACER, SEAT: SEAT, R: R, P: P, PL: PL, say: say, coin: coin, signed: function (n) { return n < 0 ? '\u2212' + -n : n ? '+' + n : '0'; }, who: function (i) { return window.PD_SEAT ? '<i class="who" style="--c:' + SEAT[i].c + '"><img alt="" src="' + PD_SEAT[i] + '"></i>' : '<i style="background:' + SEAT[i].c + '">' + (i ? SEAT[i].n[0] : 'You') + '</i>'; }, face: function (i) { return window.PD_ART[i]; }, img: function (i, cls) { return '<img alt="" class="f ' + (cls || '') + '" src="' + window.PD_ART[i] + '">'; } };
})();
