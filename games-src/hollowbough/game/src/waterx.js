// Rules of "Further Upstream" (our own design). It has no state of its own: G.x.waterx = {} only says that its promises, places and events are in the piles.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), X = HB._, D = HB.DATA, { gs, P } = HB.BOXKIT, me = s => gs().x.water.pl[s];
HB.BOX.waterx = {
  // at least 1 of the 4 open special events is a new one: else the last one is changed for one of them
  setup() { const G = gs(), E = D.specialEvents; if (G.sev.some(e => E[e.k].x === 'waterx')) return; const L = E.map((e, i) => i).filter(i => E[i].x === 'waterx'); G.sev[G.sev.length - 1].k = L[X.rnd(L.length)]; },
};
Object.assign(X.FOREST, {
  forest_otter_slide: s => { X.gain(s, { twig: 1, pebble: 1 }); X.now('draw', { seat: s, n: 1 }); },
  forest_wishing_pool: s => { me(s).lan++; X.now('draw', { seat: s, n: 1 }); },
  forest_duck_ferry: s => X.gain(s, { resin: 1, pebble: 1, berry: 1 }),
  forest_drying_nets: s => { X.now('mtake', { seat: s, left: 1, opt: false, taken: [] }); X.now('gainAny', { seat: s, n: 1 }); },
});
Object.assign(X.EVFX, {
  sev_lantern_parade: s => { me(s).lan += 3; },
  sev_fish_supper: (s, ev, i) => X.now('stackN', { seat: s, i, r: 'berry' }),
  sev_heron_post: s => X.now('draw', { seat: s, n: 3 }),
  sev_bridge_of_boats: s => { me(s).pos = -1; me(s).n += 2; },
});
// events that count something at the end
HB.SEVX = {
  sev_regatta_day: s => Math.min(8, 2 * gs().x.water.fl.reduce((n, f) => n + f.by.filter(o => o === s).length, 0)),
  sev_high_tide: s => Math.min(6, P(s).city.filter(e => X.def(e.id).color === 'green').length),
};
})(typeof globalThis !== 'undefined' ? globalThis : this);
