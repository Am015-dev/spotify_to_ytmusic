// Rules of the six stray cards (our own design). Night Postman draws for red cards, Weathervane pays at each prepare,
// Snail Courier brings a worker back, Seed Library and Choir Cricket produce, Moon Garden scores the hand at the end.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), X = HB._, { P, has } = HB.BOXKIT;
const bonusFor = (s, o, k, b) => { for (const e of P(s).city) if (X.key(e.id) === k && b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } };

X.ONPLAY.night_postman = s => X.draw(s, Math.min(3, P(s).city.filter(e => X.def(e.id).color === 'red').length));
X.ONPLAY.snail_courier = s => X.now('recallOne', { seat: s });
X.PROD.seed_library = s => { X.gain(s, { berry: 1 }); X.now('draw', { seat: s, n: 1 }); }; X.SIMPLE.seed_library = 1;
X.PROD.choir_cricket = s => { P(s).pts += Math.floor(P(s).city.length / 5); }; X.SIMPLE.choir_cricket = 1;

HB.BOX.promos = {
  prepare(s) { if (has(s, 'weathervane')) X.now('gainAny', { seat: s, n: 1 }); },
  score(s, o) { bonusFor(s, o, 'moon_garden', Math.min(4, P(s).hand.length >> 1)); },
};
Object.assign(HB.BOXV = HB.BOXV || {}, { night_postman: () => 1.5, weathervane: (rem, fut) => 0.6 * fut, snail_courier: () => 1, seed_library: rem => 0.9 * rem, choir_cricket: () => 1.2, moon_garden: () => 2 });
})(typeof globalThis !== 'undefined' ? globalThis : this);
