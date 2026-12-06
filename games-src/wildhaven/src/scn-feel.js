/* Wildhaven feel scenarios (?scn=): living zoo, HUD, start screen, lesson celebration. Real taps, verified against the engine / DOM;
   one named mutant each (scripts/scenario-mutate.js). Inlined after scn-journey.js. */
(function () {
  var sc = function (q) { return function () { var e = document.querySelector(q); if (e && e.closest('.wh-chips')) try { e.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) { } return e; }; };
  if (!window.GXS) return;
  var LS = { 'wh-speed': 'tap', 'wh-mute': '1' };
  var when = function () { return window.WHP && window.WH && window.WHAI && window.WHZ; };
  var top = function (G) { return G.pend[G.pend.length - 1]; };
  // a real mid-game zoo: both seats played by the AI for N moves, then seat 0 is yours again (legal by construction)
  function played(seed, moves) {
    var G = WH.newGame({ players: 2, seats: [{ ai: 'normal', name: 'You' }, { ai: 'normal', name: 'Rival' }], seed: seed, map: 'A' });
    for (var i = 0; i < moves && !G.over; i++) WH.apply(G, WHAI.choose(G, 'normal'));
    while (!G.over && top(G).seat !== 0) WH.apply(G, WHAI.choose(G, 'normal'));
    G.seats[0].ai = null; return G;
  }
  GXS.add({ id: 'wh-zoo', name: 'Living zoo: animals, visitors, day tint', ask: 'Do the animals and visitors live on the map?', ls: LS, when: when,
    setup: function () { WHP.load(played(61, 260), { noSave: true }); },
    checks: [{ kind: 'fn', name: 'one animal token per animal in an enclosure, visitors walk, phase set', fn: function () {
      var p = G.pl[0], inEnc = 0; p.bld.forEach(function (b) { inEnc += Math.min(3, (b.an || []).length); });
      var toks = document.querySelectorAll('#wh-map .wh-animal').length, vis = document.querySelectorAll('#wh-map .wh-visitor').length, ph = document.querySelector('#wh-map .wh-mapsvg').getAttribute('data-phase');
      return (inEnc > 0 && toks === inEnc && vis >= 2 && /day|afternoon|dusk/.test(ph)) || 'tokens ' + toks + '/' + inEnc + ' visitors ' + vis + ' phase ' + ph; } },
      { kind: 'play', name: 'build: a new building group appears on the map', snap: function () { return { n: G.pl[0].bld.length }; },
        steps: [{ sel: '[data-act="build"]', after: 150 }, { sel: '#wh-go', after: 200 }, { sel: sc('.wh-chip.wh-ok'), after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 400 }],
        idle: function () { return WHP.idle() || top(G).k === 'build'; },
        verify: function (b) { var n = G.pl[0].bld.length; return (n === b.n + 1 && !!document.querySelector('#wh-map .wh-bld[data-bld="' + (n - 1) + '"]')) || 'buildings ' + b.n + ' -> ' + n; } }],
    mut: [{ name: 'animals not drawn on the map', js: 'var _m=WHR.map;WHR.map=function(){var s=_m.apply(this,arguments);[].forEach.call(s.querySelectorAll(".wh-animal"),function(e){e.remove()});return s}' }] });
  GXS.add({ id: 'wh-hud', name: 'HUD: three big numbers + break meter', ask: 'Can you read money, appeal and conservation at a glance?', ls: LS, when: when,
    setup: function () { WHP.load(played(62, 120), { noSave: true }); },
    checks: [{ kind: 'fn', name: 'HUD numbers = engine, break meter = engine, text >= 14 px', fn: function () {
      var p = G.pl[0], v = function (k) { var e = document.querySelector('.wh-hud .wh-s-' + k + ' .wh-sv'); return e && +e.textContent; };
      var m = document.querySelector('.wh-hud .wh-brk span'), small = [].filter.call(document.querySelectorAll('.wh-hud *'), function (e) { return e.offsetParent && e.childNodes.length && e.firstChild.nodeType === 3 && parseFloat(getComputedStyle(e).fontSize) < 14; });
      return (v('money') === p.money && v('appeal') === p.appeal && v('cons') === p.cons && m && m.textContent === 'Break ' + G.brk + '/' + G.brkMax && !small.length) || 'hud ' + [v('money'), v('appeal'), v('cons')] + ' vs ' + [p.money, p.appeal, p.cons] + ' small ' + small.length; } },
      { kind: 'play', name: 'Zoo sheet opens with every number', snap: function () { return {}; }, steps: [{ sel: '#wh-sheetbtn,.wh-tracks', after: 300 }],
        idle: function () { return true; }, verify: function () { return !innerWidth || innerWidth >= 1000 && !matchMedia('(orientation:portrait)').matches ? !!document.querySelector('.wh-tracks') || 'no tracks' : (!!document.querySelector('.wh-sheet .wh-tracks') || 'no zoo sheet'); } }],
    mut: [{ name: 'HUD shows stale money', js: 'var _h=WHR.hud;WHR.hud=function(G,s){var e=_h(G,s);var v=e.querySelector(".wh-s-money .wh-sv");if(v)v.textContent=String(+v.textContent+1);return e}' }] });
  GXS.add({ id: 'wh-start', name: 'Start screen: one Play, three tiles', ask: 'Is there ONE lit button and three big tiles?', ls: LS, when: when,
    setup: function () { WHP.title(); },
    checks: [{ kind: 'fn', name: 'one primary, 3 tiles >= 48 px, title readable', fn: function () {
      var T = document.querySelector('#wh-title'), prim = T.querySelectorAll('.wh-primary'), tiles = [].filter.call(T.querySelectorAll('.wh-tile'), function (t) { var r = t.getBoundingClientRect(); return r.height >= 48 && r.width >= 48; });
      return (prim.length === 1 && tiles.length === 3 && parseFloat(getComputedStyle(T.querySelector('.ttl')).fontSize) >= 40) || 'primary ' + prim.length + ' tiles ' + tiles.length; } },
      { kind: 'play', name: 'Quick game tile opens the rivals window and starts', snap: function () { return {}; },
        steps: [{ sel: '#wh-quick', after: 300 }, { sel: '#wh-qstart', after: 400 }],
        idle: function () { return !!window.G && document.querySelector('#wh-title').hidden; },
        verify: function () { return (G.n === 2 && !G.over) || 'players ' + (window.G && G.n); } }],
    mut: [{ name: 'Quick game tile dead', js: 'document.addEventListener("click",function(e){if(e.target.closest("#wh-quick"))e.stopImmediatePropagation()},true)' }] });
  GXS.add({ id: 'wh-lfun', name: 'Lesson 1: goal banner, cheer per step', ask: 'Does every step celebrate?', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l1'); },
    checks: [{ kind: 'fn', name: 'goal banner with step bar, one ring', fn: function () { var b = document.querySelector('#wh-lgoal'); return (b && b.querySelectorAll('.wh-lgbar i').length === 3 && b.querySelector('.wh-lgbar').getAttribute('aria-label') === 'Step 1 of ' + WHL.cur().steps.length && document.querySelectorAll('.wh-coach-t').length === 1) || 'banner ' + !!b; } },
      { kind: 'play', name: 'two steps = two cheers, bar advances', snap: function () { return { c: WHL.cheers() }; },
        steps: [{ sel: '[data-act="build"]', after: 300 }, { sel: sc('[data-bld="enc3"]'), after: 300 }],
        idle: function () { return top(G).k === 'build'; },
        verify: function (b) { var on = ((document.querySelector('#wh-lgoal .wh-lgbar') || {}).getAttribute || function () { return ''; }).call(document.querySelector('#wh-lgoal .wh-lgbar'), 'aria-label'); return (WHL.cheers() === b.c + 2 && on === 'Step 3 of ' + WHL.cur().steps.length && !!document.querySelector('#wh-cheer[data-n]')) || 'cheers ' + b.c + ' -> ' + WHL.cheers() + ' bar ' + on; } }],
    mut: [{ name: 'no cheer', js: 'WHL.cheers=function(){return 0}' }] });
})();
