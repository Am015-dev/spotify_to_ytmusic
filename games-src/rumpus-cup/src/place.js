/* Rumpus Cup: the clay map of the lakes, in the form shell/gx-journey.js reads (RCPlace.tall, .wide). The pictures are baked by tools/bake-map.js,
   which reads the stops from here: move a stop, bake again. */
window.RCPlace = (function () { 'use strict';
  function place(n, L) {
    L.under = function () { return '<image href="media/map-' + n + '.webp?v=@M@" x="0" y="0" width="' + L.w + '" height="' + L.h + '" preserveAspectRatio="none"/>'; };
    L.over = function () { return ''; }; L.u = 1; L.bleed = '#86b446'; return L;
  }
  return {
    tall: place('tall', { w: 402, h: 1560, near: 300, start: [40, 1530],
      stops: [[105, 1430], [170, 1295], [320, 1240], [285, 1085], [170, 930], [52, 860], [184, 805], [190, 655], [330, 610], [360, 430], [310, 190], [125, 165]],
      signs: [[342, 1510], [100, 1150], [200, 735], [90, 240]], boss: { 11: [62, 190, 96] }, quiet: [[120, 280, 270, 450]] }),
    wide: place('wide', { w: 2048, h: 940, near: 700, start: [-40, 600],
      stops: [[110, 590], [290, 540], [500, 610], [700, 545], [890, 400], [960, 220], [1010, 500], [1205, 640], [1340, 770], [1560, 700], [1850, 690], [1965, 330]],
      signs: [[290, 850], [640, 160], [1110, 850], [1330, 190]], boss: { 11: [1970, 230, 110] }, quiet: [[1520, 320, 1760, 530]] })
  };
})();
