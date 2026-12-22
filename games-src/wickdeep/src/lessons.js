// Wickdeep scenario lessons on the shared gx-scenario-tutor (shell/GXST.md, orch/TUTORIAL-SPEC.md).
// Each lesson stacks a small real position on the game's own engine, gives ONE goal, and judges the real state.
// ES5 only. Lessons 4-7 are added in a later step (see the marker in the array).
(function () {
  if (!window.GXST) return;
  var halfOrCard = function () { var q = function (x) { return [].slice.call(document.querySelectorAll(x)).filter(function (e) { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; })[0] || null; }; return q('#tray .half.can') || q('#tray .cd'); };
  var calm = function () { return new Promise(function (r) { setTimeout(r, 500); }); };
  var until = function (f, ms) {
    var t0 = Date.now();
    return new Promise(function (r) {
      (function w() {
        var ok = false;
        try { ok = f(); } catch (e) { }
        if (ok || Date.now() - t0 > ms) r(ok); else setTimeout(w, 50);
      })();
    });
  };
  var why = function (msg) { return msg; };

  // ---- helpers ----
  function hero() { return G.figs.filter(function (f) { return f.kind === 'hero'; })[0]; }
  function mon(id) { return WD.fig(G, id); }
  function alive(id) { var m = mon(id); return !!(m && m.hp > 0); }
  function turnOver() { return G.phase === 'select' && G.round > 1; }
  function cardInit(c) { return D.CARD[c].i; }

  // hexes reachable from `from` over floor, by distance (BFS, at most 8 steps)
  function dists(from) {
    var d = {}, q = [from], i, k;
    d[from] = 0;
    for (i = 0; i < q.length; i++) {
      k = q[i];
      if (d[k] >= 8) continue;
      WD.nb(k).forEach(function (n) {
        if (!(n in d) && G.hex[n] && G.hex[n].t === 'f') { d[n] = d[k] + 1; q.push(n); }
      });
    }
    return d;
  }
  // a free floor hex as close as possible to `n` steps from `from`
  function hexAt(from, n, ok) {
    var d = dists(from), best = null, bestGap = 99;
    Object.keys(d).forEach(function (k) {
      if (d[k] === 0 || WD.figAt(G, k) || (ok && !ok(k))) return;
      var gap = Math.abs(d[k] - n);
      if (gap < bestGap) { best = k; bestGap = gap; }
    });
    return best;
  }

  // Facts the lessons read back after stack(): door hex, next room beyond it, coin hex.
  var ctx = {};
  function hitBack() { var h = hero(), k = function (x) { return x && /^block/.test(x.h) && x.id === h.id; }; return k(G.pend) || k(G.ask) || h.lost.length > 0; }
  // Stack the position: a fresh one-warden game, then the hand, monsters and modifier deck set by hand.
  // sp = { hand: [card ids], hp: hero hp or null, mons: [{ id, type, idx, hp, dist, shield, elite }],
  //        doorAt: n (hero n steps from a door, same room), coin: n (coin n steps from hero), realDeck: keep modifier deck }
  function stack(sp) {
    UI.fast = true; document.body.classList.add('wdl-on');   // the hand makes room for the lesson card before it is drawn
    var sb = document.getElementById('story'); if (sb && !sb.hidden) { sb.hidden = true; sb.innerHTML = ''; }
    localStorage.removeItem('wickdeep-game-v1');
    if (!window.__wdlSaveWrapped) {
      window.__wdlSaveWrapped = true;
      var realSave = save;
      save = function () { if (GXST.active()) return; return realSave.apply(this, arguments); };
    }
    CAMP = WDC.newCamp(['warden'], 0);
    UI.tut = false;
    WDUI.startScenario(1, { seed: 7, party: [{ cls: 'warden', lvl: 1 }], tut: false, noStart: 1 });   // lessons stage their own position: heroes are placed at once
    UI.tut = true;

    G.plain = 1;   // lessons count plain numbers: no candlelight bonus
    var h = hero();
    h.hand = sp.hand.slice();
    h.disc = [];
    if (sp.hp) h.hp = sp.hp;
    if (!sp.realDeck) {
      h.amd.draw = [];
      for (var i = 0; i < 20; i++) h.amd.draw.push({ v: 0 });
      h.amd.disc = [];
    }

    // place the hero in its start room, then reveal that room (placed monsters are dropped)
    var room0 = G.hex[h.pos].room;
    var inRoom = function (k) { return G.hex[k] && G.hex[k].room === room0; };
    ctx.door = ctx.next = ctx.coin = null;
    if (sp.doorAt) {
      ctx.door = Object.keys(G.hex).filter(function (k) {
        return G.hex[k].t === 'door' && WD.nb(k).some(inRoom);
      })[0];
      ctx.next = WD.nb(ctx.door).filter(function (n) { return G.hex[n] && !inRoom(n); }).map(function (n) { return G.hex[n].room; })[0];
      h.pos = hexAt(ctx.door, sp.doorAt, inRoom) || h.pos;
    }
    var room = G.hex[h.pos].room;
    if (!G.rev[room] && typeof E !== 'undefined' && E.reveal) E.reveal(G, room);
    G.rev[room] = true;
    G.place = [];
    G.figs = G.figs.filter(function (f) { return f.kind !== 'mon' && f.kind !== 'boss'; });

    if (sp.coin) {
      // the lowest such hex on screen: the lesson card sits at the top on phones, so the coin stays in view
      var dc = dists(h.pos), low = Object.keys(dc).filter(function (k) { return dc[k] === sp.coin && inRoom(k) && !WD.figAt(G, k); })
        .sort(function (a, b) { return WD.P(b)[1] - WD.P(a)[1]; });
      ctx.coin = low[0] || hexAt(h.pos, sp.coin, inRoom);
      if (ctx.coin) G.hex[ctx.coin].coin = 1;
    }

    var seen = {};
    (sp.mons || []).forEach(function (m) {
      var pos = m.dist === 1 ? WD.nb(h.pos).filter(function (k) { return G.hex[k] && G.hex[k].t === 'f' && !WD.figAt(G, k); })[0] : hexAt(h.pos, m.dist);
      var fig = { id: m.id, kind: 'mon', team: 'm', type: m.type, elite: !!m.elite, pos: pos, hp: m.hp, max: Math.max(m.hp, D.monStats(m.type, G.L, !!m.elite).hp), cond: {}, rnd: {}, num: 1 };
      if (m.shield) fig.shield = m.shield;
      G.figs.push(fig);
      if (!seen[m.type]) { seen[m.type] = true; G.md[m.type] = { fam: D.MON[m.type].deck, draw: [], disc: [], cur: null, resh: false }; }
      G.md[m.type].draw.push(m.idx);
    });
    WDUI.refresh();
    return calm();
  }

  // play: the two cards (and halves) the guide points at when the helper's own choice would miss the goal; hex: where it sends the hero
  var lessons = [
    {
      id: 'pick', title: 'Pick two cards',
      rule: 'The card you pick first leads: its initiative is when you act. Lowest first: a monster acts when its card comes up in that order.',
      goal: 'Win every dungeon to relight the town. Pick a low-number card first.',
      setup: function () {
        return stack({ hand: ['wa4', 'wa3', 'wa1', 'wa5'], mons: [{ id: 'mx', type: 'rat', idx: 1, hp: 2, dist: 3 }] });
      },
      play: [['wa4', 'bot'], ['wa3', 'top']],
      success: function () {
        return G.phase === 'turns' && G.order.length > 0 && G.order[0].id === hero().id;
      },
      fail: function () {
        if (G.phase !== 'turns' || !G.order.length || !G.order[0].mt) return false;
        var h = hero(), lead = cardInit(h.sel[0]);
        return why('Your first card has initiative ' + lead + ' and the rat\'s card is ' + G.order[0].init + ', so the rat acts first. Pick a low card first.');
      },
      par: 1,
      hints: [
        'Initiative is the big number on each card. The card you pick first sets when you act; lower acts first.',
        { say: 'Pick two cards with low initiative, then tap Go.', target: '#tray .cd' }
      ],
      debrief: 'You act at your first card\'s initiative. Lead with a low card to get in before the rat.'
    },
    {
      id: 'halves', title: 'Top and bottom',
      rule: 'Each card has a top and a bottom half. You play one half of each card, so you can use the top of one card and the bottom of the other.',
      goal: 'Play one card\'s Move half, then the other card\'s Attack half.',
      setup: function () {
        return stack({ hand: ['wa4', 'wa2', 'wa6', 'wa3'], mons: [{ id: 'mx', type: 'rat', idx: 5, hp: 2, dist: 4 }] });
      },
      success: function () { return !alive('mx'); },
      fail: function () {
        if (!turnOver() || !alive('mx')) return false;
        return why('Your turn ended with the rat alive: use Move 4 from the bottom of Chain Haul, then Attack 3 from the top of Tallow Bash.');
      },
      par: 1,
      hints: [
        'Each card has two halves. Play the bottom half of one card and the top half of the other.',
        { say: 'Play the bottom half of Chain Haul to move, then the top half of Tallow Bash to attack.', target: halfOrCard }
      ],
      debrief: 'Two halves of two cards gave you a move and an attack in one turn.'
    },
    {
      id: 'shield', title: 'Shield',
      rule: 'A shield soaks that much damage from every hit before the monster loses hit points.',
      goal: 'Play an attack big enough to beat the monk\'s Shield 1.',
      setup: function () {
        return stack({ hand: ['wa3', 'wa4', 'wa2', 'wa5'], mons: [{ id: 'cr', type: 'monk', idx: 5, hp: 2, dist: 1 }] });
      },
      play: [['wa4', 'top'], ['wa2', 'bot']],
      success: function () { return !alive('cr'); },
      fail: function () {
        if (!turnOver() || !alive('cr')) return false;
        return why('The monk\'s shield soaked 1 of the damage: Attack 3 beats it, but Attack 2 leaves it at 1 hp.');
      },
      par: 1,
      hints: [
        'Look at the shield number on the monk. It is taken off each hit first.',
        { say: 'Play the top of Tallow Bash for its Attack 3.', target: '#tray .cd' }
      ],
      debrief: 'A shield of 1 means a 3 attack deals only 2 damage, and a 2 attack deals 1.'
    },
    {
      id: 'burst', title: 'It bursts',
      rule: 'Some foes burst when they fall: everybody next to them is hurt, you and your friends too.',
      goal: 'Beat the ghoul from 2 hexes away, so its burst does not reach you.',
      setup: function () {
        return stack({ hp: 1, hand: ['wa1', 'wa4', 'wa2', 'wa3'], mons: [{ id: 'gh', type: 'ghoul', idx: 7, hp: 3, dist: 2 }] });
      },
      play: [['wa1', 'top'], ['wa4', 'bot']],
      success: function () { return !alive('gh') && hero().hp > 0 && !hitBack(); },
      fail: function () {
        if (hero().hp <= 0 || hitBack()) return why('The ghoul burst beside you for 1: at 1 hp you must lose a card or fall. Hooked Lantern reaches it from 2 hexes away.');
        if (!turnOver() || !alive('gh')) return false;
        return why('Your turn ended with the ghoul alive: the top of Hooked Lantern, Attack 3 with range 2, beats it from where you stand.');
      },
      par: 1,
      hints: [
        'A burst hurts everybody next to the foe that falls. Two hexes away is safe.',
        { say: 'Play the top of Hooked Lantern: it has range 2.', target: '#tray .cd' }
      ],
      debrief: 'Look for foes that burst, and beat them from a distance, or beside their friends.'
    },
    {
      id: 'door', title: 'Open the door',
      rule: 'Doors stay shut until a hero moves into them. Moving through a door reveals the room beyond.',
      goal: 'Move into the door to open it.',
      setup: function () {
        return stack({ hand: ['wa2', 'wa4', 'wa3', 'wa6'], doorAt: 4 });
      },
      success: function () { return !!ctx.next && !!G.rev[ctx.next]; },
      fail: function () {
        if (!turnOver() || (ctx.next && G.rev[ctx.next])) return false;
        return why('Your turn ended with the door still shut: Move 4 from the bottom of Chain Haul walks you into it.');
      },
      par: 1,
      hints: [
        'The door is 4 hexes from you. Look for a move that reaches it.',
        { say: 'Play the bottom half of Chain Haul to move 4.', target: halfOrCard }
      ],
      debrief: 'Stepping into a door opens it and reveals the room beyond.'
    },
    {
      id: 'coin', title: 'Coins',
      rule: 'Coins lie on the floor. You pick one up by ending your turn on its hex.',
      goal: 'Move onto the coin and end your turn there.',
      setup: function () {
        return stack({ hand: ['wa4', 'wa3', 'wa1', 'wa6'], coin: 3 });
      },
      play: [['wa4', 'bot'], ['wa3', 'top']], hex: function () { return ctx.coin; },
      success: function () { return hero().coins > 0; },
      fail: function () {
        if (!turnOver() || hero().coins > 0) return false;
        return why('Your turn ended off the coin, so no coin was picked up: Move 3 from the bottom of Tallow Bash lands you on it.');
      },
      par: 1,
      hints: [
        'The coin is 3 hexes away. Finish your move on it.',
        { say: 'Play the bottom half of Tallow Bash to move 3.', target: halfOrCard }
      ],
      debrief: 'Coins are picked up when your turn ends on their hex.'
    },
    {
      id: 'finish', title: 'Win the fight',
      rule: 'A fight is won when every monster is defeated. Plan your cards so you can reach and defeat each one.',
      goal: 'Move close to each rat and attack until both fall.',
      setup: function () {
        return stack({ realDeck: true, hand: ['wa1', 'wa2', 'wa3', 'wa4', 'wa5', 'wa6'], mons: [
          { id: 'r1', type: 'rat', idx: 1, hp: 2, dist: 2 },
          { id: 'r2', type: 'rat', idx: 5, hp: 2, dist: 3 }
        ] });
      },
      play: [['wa2', 'bot'], ['wa4', 'top']],
      success: function () { return !!G.done && !!G.done.won; },
      fail: function () {
        if (hero().hp <= 0) return why('You were knocked out before both rats fell, so the fight is lost: keep your hit points above zero.');
        if (G.done && !G.done.won) return why('The fight ended with a rat alive, so it is lost: attack the nearer rat first.');
        return false;
      },
      par: 2,
      hints: [
        'Both rats have 2 hit points. Any attack that reaches them will do.',
        { say: 'Pick cards that reach both rats this round.', target: '#tray .cd' }
      ],
      debrief: 'Defeat every monster to win. Clear the nearer one first, then the other.'
    }
  ];

  // Open the lessons from the title menu, and never show the old dock lesson panel.
  startTutorial = function () { GXST.start(0); };
  nextLesson = function () { return null; };
  // a lesson's win or loss is shown by the lesson card, not the game's results screen (which would also pay out rewards)
  var realResult = showResult;
  showResult = function () { if (GXST.active()) return; return realResult.apply(this, arguments); };
  window.addEventListener('gxst', function (e) {
    if (e && e.detail && e.detail.type === 'close') { UI.tut = false; document.body.classList.remove('wdl-on'); }
  });

  // An invisible box over the lesson's pieces (figures, door, coin): the card keeps off it, so it never hides the action.
  // The main game's coach bubble and goal chip speak about scenario 1: hidden while a lesson runs (the card gives the goal).
  var css = document.createElement('style');
  css.textContent = 'body.wdl-on #coach, body.wdl-on #goalchip { display: none !important; }';
  document.head.appendChild(css);
  var zone = null;
  function markZone() {
    if (!zone) { zone = document.createElement('div'); zone.id = 'wdl-zone'; zone.style.cssText = 'position:fixed;pointer-events:none;opacity:0;z-index:-1'; document.body.appendChild(zone); }
    var cv = document.getElementById('cv'), keys = [];
    document.body.classList.toggle('wdl-on', !!GXST.active());
    if (!GXST.active() || !cv || !window.G || !G.figs || typeof toScreen !== 'function') { zone.style.width = '0'; return; }
    G.figs.forEach(function (f) { if (f.pos) keys.push(f.pos); });
    if (ctx.door) keys.push(ctx.door);
    if (ctx.coin) keys.push(ctx.coin);
    var o = cv.getBoundingClientRect(), z = CAM.z * 1.3, b = null;
    keys.forEach(function (k) {
      var q = toScreen(k), x = o.left + q.x, y = o.top + q.y;
      b = b ? [Math.min(b[0], x - z), Math.min(b[1], y - z), Math.max(b[2], x + z), Math.max(b[3], y + z)] : [x - z, y - z, x + z, y + z];
    });
    if (!b) { zone.style.width = '0'; return; }
    zone.style.left = b[0] + 'px'; zone.style.top = b[1] + 'px'; zone.style.width = (b[2] - b[0]) + 'px'; zone.style.height = (b[3] - b[1]) + 'px';
  }

  // the lesson card has one fixed place, so the board keeps its size: phone = over the table edge above the map (ui11 keeps that strip free),
  // won or lost over the used-up hand; PC = the head of the hand panel
  var phone = function () { return window.innerWidth < 600; }, over = function () { var s = window.GXST.state(); return s.open && (s.phase === 'win' || s.phase === 'fail'); };
  GXST.init({
    game: 'wickdeep',
    phoneSlot: function () {
      var d = document.getElementById('dock').getBoundingClientRect(), b = document.getElementById('board').getBoundingClientRect();
      if (document.documentElement.classList.contains('desk')) return { left: d.left, top: d.top, width: d.width, height: 168 };
      return !phone() ? null : { left: 6, top: b.top + 4, width: b.width - 12, height: 148 };
    },
    scenarios: lessons,
    settled: function () { markZone(); return !UI.busy && (!G.ask || G.ask.h !== 'anim'); },
    keepClear: ['.gx-bar', '#tray .cd', '#pbtns', '#wdl-zone', '#lcol .hsheet', '#rcol > *', '.sc', '#readybtn'],   // #lcol: the PC party panel
    qParent: document.querySelector('.gx-bar header') || document.querySelector('.gx-bar')
  });
  window.WDL = { lessons: lessons };

  // ?lesson=<id> starts that lesson once the game has booted
  var m = /[?&]lesson=([^&#]+)/.exec(window.location.search);
  if (m) {
    var want = decodeURIComponent(m[1]);
    until(function () { return typeof WDUI !== 'undefined' && typeof WD !== 'undefined' && typeof UI !== 'undefined'; }, 15000)
      .then(function (ok) { if (ok) GXST.start(want); });
  }
})();
