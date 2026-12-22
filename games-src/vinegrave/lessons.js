// Vinegrave: scenario lessons on the shared engine (shell/gx-scenario-tutor.js, docs shell/GXST.md).
// Each lesson stacks a real 2-seat table (the real engine VG), scripts the rival (he always passes), and judges the real state.
// RULE -> LESSON: free actions = play · camps = dig · trip signs = travel · 2 coins = a Plane = plane · ruins and idols = discover · guardians = overcome · items = market · bridges = research · helpers = helper
(function () {
  if (!window.GXST) return;
  var $ = function (s) { return document.querySelector(s); };
  var L = { on: false, n: 0, bought: null, passed: false, c0: 0 };   // n = my own main actions in this lesson (for par)
  var me = function () { return G.p[0]; };
  var site = function (id) { return G.sites.filter(function (s) { return s.id === id; })[0]; };
  var siteEl = function (id) { var i = G.sites.indexOf(site(id)); return document.querySelectorAll('.site')[i] || null; };
  var ready = function () { return typeof G !== 'undefined' && typeof startGame === 'function' && typeof VG !== 'undefined' && typeof VAI !== 'undefined' && typeof render === 'function'; };
  var settled = function () { return !!G && !UI.busy && ((G.phase === 'play' && VG.actor(G) === 0) || G.phase === 'over'); };

  // start a lesson table: seat 0 is me, seat 1 the scripted rival; fix(G) rewrites my hand, res, row and sites
  function stack(sp) {
    try { GX.close(); } catch (e) { }
    L.on = true; L.n = 0; L.bought = null; L.passed = false; L.c0 = 0;
    UI.fast = true;
    startGame('vs', { np: 2, lvl: 'easy', seed: sp.seed || 5 });
    if (sp.fix) sp.fix(G);
    if (sp.stall) UI.stall = true;
    render();
    return new Promise(function (r) { setTimeout(r, 400); });
  }

  var ok1 = function () { return me().res.compass >= 1 + L.c0; };
  var ok2 = function () { return me().res.tablet >= 1; };
  var ok3 = function () { return G.sites[7].occ === 0; };
  var ok4 = function () { return G.sites[11].occ === 0; };

  var lessons = [
    { id: 'play', title: 'Free actions', par: 0, moves: function () { return L.n; },
      rule: 'Cards with the lightning sign are free. Play them, then still do your main action.',
      goal: 'Gain a compass without using up your turn.',
      setup: function () { return stack({ fix: function (g) { L.c0 = g.p[0].res.compass; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; } }); },
      success: ok1,
      fail: function () { if (ok1()) return false; if (L.passed) return 'Passing ends your round with nothing gained.'; if (L.n >= 1) return 'That was your main action. Trail Notes give a compass for free.'; return false; },
      hints: ['Which card says compass?', { say: 'Tap Trail Notes, then Play it.', target: function () { return $('#hand .cd[data-id="trail"]'); } }],
      debrief: 'Free actions cost no turn. Play as many as you like before your main action.' },

    { id: 'dig', title: 'Dig at a camp', par: 1, moves: function () { return L.n; },
      rule: 'Each camp has its own goods. The card you pay with leaves your hand.',
      goal: 'Dig where tablets are waiting.',
      setup: function () { return stack({ fix: function (g) { g.p[0].hand = ['dread', 'grant', 'trail', 'dread', 'trail2']; } }); },
      success: ok2,
      fail: function () { if (ok2()) return false; if (L.n >= 1) return 'That camp gave other goods. Each camp has its own.'; return false; },
      hints: ['Read each camp. Which one gives tablets?', { say: 'Tap Lookout Cliff, then Dig.', target: function () { return siteEl('c-cliff'); } }],
      debrief: 'A camp costs one Boot, and every card can pay a Boot. Pay with Dread first.' },

    { id: 'travel', title: 'Pay a trip', par: 1, moves: function () { return L.n; },
      rule: 'A Boat place needs a Boat card. A Boat card can also pay a Boot.',
      goal: 'Dig at the Frog Pool. It needs a Boat.',
      setup: function () { return stack({ fix: function (g) { g.sites[7].tile = 'frog-pool'; g.sites[7].idol = null; g.p[0].res.coin = 0; g.p[0].hand = ['lamp', 'dread', 'dread', 'grant', 'trail']; } }); },
      success: ok3,
      fail: function () { if (ok3()) return false; if (L.passed || L.n >= 1) return 'You went elsewhere. The Frog Pool shows a Boat, and one of your cards does too.'; return false; },
      hints: ['Which of your cards shows a Boat?', { say: 'Tap the Frog Pool, then Dig.', target: function () { return document.querySelector('.site[data-i="7"]'); } }],
      debrief: 'Boat and Jeep pay themselves or a Boot. A Plane pays everything.' },

    { id: 'plane', title: 'Hire a Plane', par: 1, moves: function () { return L.n; },
      rule: 'Two coins hire a Plane. A Plane pays any trip.',
      goal: 'Dig at the Moth Cave. You hold no Plane card.',
      setup: function () { return stack({ fix: function (g) { g.sites[11].tile = 'moth-cave'; g.sites[11].idol = null; g.p[0].hand = ['dread', 'dread', 'trail', 'grant', 'trail2']; g.p[0].res.coin = 2; } }); },
      success: ok4,
      fail: function () { if (ok4()) return false; if (L.n >= 1) return 'You did not reach the Moth Cave. Two coins hire a Plane.'; return false; },
      hints: ['You hold two coins. What can they do?', { say: 'Tap the Moth Cave, then Dig.', target: function () { return document.querySelector('.site[data-i="11"]'); } }],
      debrief: '2 coins hire a Plane, any time.' },

    { id: 'discover', title: 'Find a ruin', par: 1, moves: function () { return L.n; },
      rule: 'Three compasses and a trip open a hidden ruin. You see its idol before you go.',
      goal: 'Discover a hidden ruin and take its idol.',
      setup: function () { return stack({ fix: function (g) { g.sites[5].idol = 'idol-owl'; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; g.p[0].res.compass = 3; } }); },
      success: function () { return me().idols.length >= 1; },
      fail: function () { if (me().idols.length >= 1) return false; if (L.n >= 1) return 'That was a camp. A hidden ruin needs 3 compasses and gives an idol.'; return false; },
      hints: ['Which places carry a question mark?', { say: 'Tap the hidden ruin, then Discover.', target: function () { return document.querySelector('.site[data-i="5"]'); } }],
      debrief: 'An idol is 3 points. You also get its gift and the goods. A guardian wakes there.' },

    { id: 'overcome', title: 'Beat a guardian', par: 1, moves: function () { return L.n; },
      rule: 'Beat a guardian where your explorer stands: pay its price for 5 points and a gift.',
      goal: 'Beat the guardian at your ruin.',
      setup: function () { return stack({ fix: function (g) { var x = g.sites[5]; x.tile = 'fern-steps'; x.idol = null; x.guard = 'rootback-boar'; x.occ = 0; g.p[0].ex = 1; g.p[0].res = { coin: 1, compass: 1, tablet: 0, arrow: 2, jewel: 0 }; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; } }); },
      success: function () { return me().guards.length >= 1; },
      fail: function () { if (me().guards.length >= 1) return false; if (L.n >= 1) return 'You left it standing. At the end of the round it sends a Dread card home with you.'; return false; },
      hints: ['Its price is on the slip. Can you pay it?', { say: 'Tap your ruin, then Beat it.', target: function () { return document.querySelector('.site[data-i="5"]'); } }],
      debrief: '5 points and a gift for later. Leave it standing and you take a Dread card.' },

    { id: 'market', title: 'Buy a card', par: 1, moves: function () { return L.n; },
      rule: 'Items cost coins and go under your deck. The star shows their points.',
      goal: 'Buy the item worth 2 points.',
      setup: function () { return stack({ stall: true, fix: function (g) { g.p[0].res.coin = 3; g.row[0] = 'ledger'; g.row[1] = 'lantern'; g.row[2] = 'pickaxe'; g.row[3] = 'codebook'; g.row[4] = 'canteen'; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; } }); },
      success: function () { return L.bought === 'lantern'; },
      fail: function () { if (L.bought && L.bought !== 'lantern') return 'That card is worth less. The star shows the points.'; return false; },
      hints: ['Which item shows a 2 beside the star?', { say: 'Buy the Storm Lantern.', target: function () { return document.querySelectorAll('#row .cd')[1] || null; } }],
      debrief: 'It comes back to your hand in a later round, and its points count at the end.' },

    { id: 'research', title: 'Climb', par: 1, moves: function () { return L.n; },
      rule: 'Each bridge has its price. Lead with the magnifier: up in the temple it is worth 23.',
      goal: 'Bring your magnifier to step 2.',
      setup: function () { return stack({ fix: function (g) { g.p[0].glass = 1; g.p[0].gs = 0; g.p[0].res = { coin: 0, compass: 0, tablet: 1, arrow: 1, jewel: 0 }; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; } }); },
      success: function () { return me().glass === 2; },
      fail: function () { if (me().glass === 2) return false; if (L.n >= 1) return 'That was another action. A tablet and an arrowhead pay a bridge to step 2.'; return false; },
      hints: ['Where can a tablet and an arrowhead take you?', { say: 'Tap the climb, then Climb.', target: function () { return document.querySelector('#track'); } }],
      debrief: 'The first one on a stone takes the extra that lies there.' },

    { id: 'helper', title: 'Hire a helper', par: 1, moves: function () { return L.n; },
      rule: 'Your notebook follows the magnifier. On steps 1 and 2 it hires a helper.',
      goal: 'Hire a helper with your notebook.',
      setup: function () { return stack({ fix: function (g) { g.p[0].glass = 1; g.p[0].gs = 0; g.p[0].res = { coin: 0, compass: 1, tablet: 0, arrow: 1, jewel: 0 }; g.p[0].hand = ['dread', 'dread', 'grant', 'trail', 'trail2']; } }); },
      success: function () { return me().helpers.length >= 1; },
      fail: function () { if (me().helpers.length >= 1) return false; if (L.n >= 1 && !G.q) return 'No helper yet. The notebook needs a compass and an arrowhead for step 1.'; return false; },
      hints: ['Which marker is still at the bottom?', { say: 'Tap the climb, then move the notebook.', target: function () { return document.querySelector('#track'); } }],
      debrief: 'A helper works once every round, for free. Steps 3 and 4 train one to gold.' }
  ];

  var go = function () {
    if (!ready()) { setTimeout(go, 200); return; }
    // the rival is scripted in a lesson: he always passes at once
    var oc = VAI.choose;
    VAI.choose = function (Gx, level) {
      if (L.on && GXST.active()) {
        var p = VG.moves(Gx).filter(function (m) { return m.t === 'pass'; })[0];
        if (p) return p;
      }
      return oc.apply(this, arguments);
    };
    // lessons never overwrite the saved game
    var osv = save; save = function () { if (!GXST.active()) return osv.apply(this, arguments); };
    // count my own main actions (free moves and answers do not count)
    var od = doMove; doMove = function (m) {
      if (L.on && VG.actor(G) === 0 && !m.free && m.t !== 'ans') {
        L.n++;
        if (m.t === 'buy') L.bought = G.row[m.r];
        if (m.t === 'pass') L.passed = true;
      }
      return od.apply(this, arguments);
    };
    var slot = document.createElement('div'); slot.id = 'gxst-slot'; slot.hidden = true; document.body.appendChild(slot);
    window.addEventListener('gxst', function (e) {
      if (e.detail.type === 'close' || e.detail.type === 'picker') L.on = false;
      else if (e.detail.type === 'start' || e.detail.type === 'retry') L.on = true;
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lessons-open]');
      if (b) { try { GX.close(); } catch (x) { } GXST.picker(); }
    });
    var low = ['#shore', '#map .site.l0'], mid = low.concat('#map .site.l1');   // the card lies where this lesson has nothing to touch
    var KEEP = { play: low, dig: low, travel: mid, plane: mid, discover: mid, overcome: mid, market: ['#row'], research: low, helper: low };
    var KC = ['.gx-bar', '#dock'];   // live list: the card keeps off the dock and only the board area the current lesson uses
    var setKC = function () { var id = (GXST.state() || {}).id, k = ['.gx-bar', '#dock'].concat(KEEP[id] || []); KC.length = 0; k.forEach(function (x) { KC.push(x); }); };
    window.addEventListener('gxst', function (e) { if (e.detail.type === 'start' || e.detail.type === 'retry') setKC(); });
    GXST.init({
      game: 'vinegrave', scenarios: lessons, qParent: '.gx-bar',
      keepClear: KC,
      phoneSlot: { after: '.gx-bar', before: '#dock', avoid: ['#dock', '#row', '#map'] },
      settled: settled
    });
    window.VGLessons = { open: function () { GXST.picker(); } };
    var q = /[?&]lesson=([^&]+)/.exec(location.search);
    if (q) GXST.start(decodeURIComponent(q[1]));
  };
  setTimeout(go, 300);
})();
