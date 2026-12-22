/* Perch & Plume: the powers of the add-on boxes. The engine (engine.js) owns the state and the turn; this file only says what each new kind of power does.
   A kind = { col, v (worth per use, for the computer), txt(args), can(C) (is there anything to do?), steps: [f(C), ..] }.
   Steps run one after the other. A step may ask one question (C.ask): the answer lies in C.v.a when the next step runs. A step may hand work to the engine
   (C.eggs, C.draw, C.die ..): it is done before the next step. 'stop' ends the power, 'again' runs the same step once more after the answer or the work.
   Everything kept between steps is in C.v (plain data, saved with the game). */
(function (root) {
  'use strict';
  var FW = { grub: 'grub', seed: 'seed', fish: 'fish', berry: 'berry', rodent: 'rodent', nectar: 'nectar', '*': 'food' }, HW = { F: 'forest', G: 'grassland', W: 'wetland' }, NW = { bowl: 'bowl', cavity: 'hole', ground: 'ground', platform: 'platform', star: 'any-type' };
  var or = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1] : l[0]; }, fw = function (l) { return or(l.map(function (f) { return FW[f]; })); }, cardsW = function (n) { return +n === 1 ? '1 card' : n + ' cards'; }, eggsW = function (n) { return +n === 1 ? '1 egg' : n + ' eggs'; };
  var NO = { no: 1, w: 'No, thanks' }, ENOUGH = { no: 1, w: 'That is all' };
  var K = {};
  function kind(name, col, v, txt, steps, more) { K[name] = Object.assign({ col: col, v: v, txt: typeof txt === 'function' ? txt : function () { return txt; }, steps: steps }, more || {}); }
  // ---------------- step pieces used by many kinds
  // take food out of the feeder: list = foods wanted ('*' = any die). o.all = every one of them, o.store = 'must' | 'may' (on this bird)
  function feed(list, o) {
    o = o || {}; var L = function (C) { return list || C.x; };
    return [function (C) {
      var opts = C.inFeeder(L(C)); if (!opts.length) { C.say('nothing fitting in the feeder'); return 'stop'; }
      if (C.hunter()) C.hunted();   // a hunting power that finds its food has succeeded
      if (o.all) { C.v.got = C.takeAll(L(C)); return; }
      if (opts.length === 1) { C.v.a = opts[0]; return; }
      C.ask('take which food?', opts, 'get');
    }, function (C) { if (o.all) return; C.v.got = [C.v.a.f]; C.takeDie(C.v.a); C.v.a = null; if (o.store) return; C.food(C.v.got[0], 1); C.say('+1 ' + C.v.got[0]); return 'stop'; },
    function (C) {
      var g = C.v.got; if (!g.length) return 'stop';
      if (o.store === 'must') { g.forEach(function (f) { C.cache(f, 1); }); C.say('stored ' + g.length); return 'stop'; }
      if (o.store === 'may') { if (!C.v.a) { C.ask('store the ' + g[0] + ' here for 1 point, or keep it?', [{ w: 'Store it', y: 1 }, { w: 'Keep it', y: 0 }], 'store'); return 'again'; } if (C.v.a.y) C.cache(g[0], 1); else C.food(g[0], 1); g.shift(); C.v.a = null; return g.length ? 'again' : 'stop'; }
      g.forEach(function (f) { C.food(f, 1); }); C.say('+' + g.length + ' ' + g[0]);
    }];
  }
  function reset(C) { C.reset(); }
  // pick another player (only one: no question); C.v.o = seat, or -1 when there is only the solo rival
  function rival(test) { return [function (C) { var o = C.others().filter(function (s) { return !test || test(C, s); }); if (!o.length) { C.v.o = -1; return; } if (o.length === 1) { C.v.a = { s: o[0] }; return; } C.ask('which player?', o.map(function (s) { return { s: s }; }), 'mate'); }, function (C) { if (C.v.a) C.v.o = C.v.a.s; C.v.a = null; }]; }
  // pay n of a food ('*' = any); skipping stops the power. o.upTo = again and again, the number lies in C.v.n
  function pay(o) {
    o = o || {};
    return [function (C) {
      var fs = C.mine(o.f || C.x[0]), max = o.max || 99; C.v.n = C.v.n || 0;
      if (C.v.a) { if (C.v.a.no) { C.v.a = null; return C.v.n ? undefined : 'stop'; } C.spend(C.v.a.f); C.v.n++; C.v.a = null; if (!o.upTo) return; fs = C.mine(o.f || C.x[0]); }
      if (!fs.length || C.v.n >= max) return C.v.n ? undefined : 'stop';
      C.ask(o.ask ? (typeof o.ask === 'function' ? o.ask(C) : o.ask) : 'pay which food?', fs.map(function (f) { return { f: f }; }).concat([C.v.n ? ENOUGH : NO]), 'give'); return 'again';
    }];
  }
  // tuck hand cards here: up to max; the number lies in C.v.n
  function tuckHand(max, o) {
    o = o || {};
    return [function (C) {
      var m = typeof max === 'function' ? max(C) : max; C.v.n = C.v.n || 0;
      if (C.v.a) { if (C.v.a.no) { C.v.a = null; return C.v.n ? undefined : 'stop'; } C.tuckCard(C.v.a.id); C.v.n++; C.v.a = null; }
      if (!C.p.hand.length || C.v.n >= m) return C.v.n ? undefined : 'stop';
      C.ask(o.ask || 'touch a hand card to tuck it for 1 point.', C.hand().concat([C.v.n ? ENOUGH : NO]), 'give'); return 'again';
    }];
  }
  // tuck one hand card behind each of up to max birds of a list
  function tuckEach(list, max) {
    return [function (C) {
      var l = list(C), done = C.v.done = C.v.done || []; C.v.n = done.length;
      if (C.v.a && C.v.a.no) { C.v.a = null; return done.length ? undefined : 'stop'; }
      if (C.v.a && C.v.a.h != null) { C.v.at = [C.v.a.h, C.v.a.c]; C.v.a = null; C.ask('which card goes there?', C.hand(), 'give'); return 'again'; }
      if (C.v.a && C.v.at) { C.tuckCard(C.v.a.id, C.v.at); done.push(C.v.at.join()); C.v.at = null; C.v.a = null; }
      l = l.filter(function (y) { return done.indexOf(y.h + ',' + y.c) < 0; }); C.v.n = done.length;
      if (!l.length || !C.p.hand.length || done.length >= (max ? max(C) : 5)) return done.length ? undefined : 'stop';
      C.ask('tuck a card behind which bird?', l.map(cellO).concat([done.length ? ENOUGH : NO]), 'tuckat'); return 'again';
    }];
  }
  function cellO(y) { return { h: y.h, c: y.c }; }
  var inRow = function (h) { return function (C) { return C.birds().filter(function (y) { return y.h === (h == null ? C.h : h); }); }; };
  var row0 = function (C, k) { return 'FGW'.indexOf(C.x[k || 0]); };
  // look at cards and share them out: jobs = [['keep' | 'tuck' | 'give' | 'either', n], ..]; the rest is discarded
  function deal(get, jobs, test) {
    return [function (C) { C.v.ids = get(C).filter(Boolean); C.v.j = 0; C.v.jn = 0; if (!C.v.ids.length) return 'stop'; }].concat([function (C) {
      var ids = C.v.ids, fits = ids.filter(function (id) { return !test || test(C, id); });
      if (C.v.a) {
        if (!C.v.a.no) { ids.splice(ids.indexOf(C.v.a.id), 1); var job = jobs[C.v.j][0]; if (job === 'tuck' || C.v.a.tk) C.tuckCard(C.v.a.id, null, 1); else if (job === 'give') C.take(C.v.a.id, C.v.o); else C.take(C.v.a.id); }
        else C.v.jn = 99;
        C.v.a = null; C.v.jn++;
      }
      while (C.v.j < jobs.length && C.v.jn >= jobs[C.v.j][1]) { C.v.j++; C.v.jn = 0; }
      fits = ids.filter(function (id) { return !test || test(C, id); });
      if (C.v.j >= jobs.length || !fits.length || (jobs[C.v.j][0] === 'give' && C.v.o === -1)) { ids.forEach(function (id) { C.toss(id); }); C.v.ids = []; return; }
      var jb = jobs[C.v.j][0], op = fits.map(function (id) { return { id: id, z: 1 }; });
      if (jb === 'either') op = op.concat(fits.map(function (id) { return { id: id, z: 1, tk: 1 }; }));
      if (fits.length === 1 && jb !== 'either') { C.v.a = op[0]; return 'again'; }
      C.ask({ keep: 'keep one card.', tuck: 'tuck one card for 1 point.', give: 'give one card away.', either: 'take one: into your hand, or tucked for 1 point.' }[jb], op, jb === 'keep' || jb === 'either' ? 'get' : 'give'); return 'again';
    }]);
  }
  var fromDeck = function (n) { return function (C) { var o = []; for (var i = 0; i < n; i++) o.push(C.top()); return o; }; };
  // bonus cards: draw n (a number or f(C)), keep k; old = cards I held before may go instead
  function bonus(n, k, old) {
    return [function (C) { C.v.ids = C.bonusTop(typeof n === 'function' ? n(C) : n); C.v.k = 0; if (!C.v.ids.length) return 'stop'; },
      function (C) {
        if (old) {   // all in one hand, then put cards away
          if (!C.v.in) { C.v.in = 1; C.v.out = Math.max(0, C.v.ids.length - k); C.v.ids.forEach(function (id) { C.p.bonus.push(id); }); }
          if (C.v.a) { C.dropBonus(C.v.a.b); C.v.out--; C.v.a = null; }
          if (C.v.out <= 0) { C.say('keeps a bonus card'); return; } C.ask('put a bonus card away.', C.p.bonus.map(function (id) { return { b: id }; }), 'give'); return 'again';
        }
        if (C.v.a) { C.v.ids.splice(C.v.ids.indexOf(C.v.a.b), 1); C.keepBonus(C.v.a.b); C.v.k++; C.v.a = null; }
        if (C.v.k >= k || !C.v.ids.length) { C.say('keeps ' + (C.v.k === 1 ? 'a bonus card' : C.v.k + ' bonus cards')); C.v.ids.forEach(function (id) { C.G.bdisc.push(id); }); C.v.ids = []; return; }
        if (C.v.ids.length === 1) { C.v.a = { b: C.v.ids[0] }; return 'again'; }
        C.ask('keep one bonus card.', C.v.ids.map(function (id) { return { b: id }; }), 'get'); return 'again';
      }];
  }
  // reset or refill the tray first, if I like
  var trayFirst = [function (C) { var gap = C.G.tray.some(function (x) { return !x; }); C.ask('new birds first?', [{ no: 1, w: 'Leave them' }, { w: 'Lay out 3 new', y: 2 }].concat(gap ? [{ w: 'Fill the gaps', y: 1 }] : []), 'tray'); }, function (C) { if (C.v.a.y === 2) C.newTray(); if (C.v.a.y) C.fillTray(); C.v.a = null; }];
  function fromTray(test, o) { return [function (C) { var l = C.tray().filter(function (y) { return test(C, y.id); }); if (!l.length) { C.say('no fitting bird on the tray'); return 'stop'; } C.ask(o && o.tuck ? 'tuck which bird?' : 'take which bird?', l.concat([NO]), o && o.tuck ? 'give' : 'get'); }, function (C) { if (C.v.a.no) return 'stop'; if (o && o.tuck) { C.tuckCard(C.v.a.id, null, 1); C.say('tucked 1'); } else { C.take(C.v.a.id); C.say('takes ' + C.name(C.v.a.id)); } }]; }
  function layEach(list) { return function (C) { var n = 0; list(C).forEach(function (y) { n += C.lay(y, 1); }); C.say('+' + n + (n === 1 ? ' egg' : ' eggs')); }; }
  var room = function (C) { return C.room(C.s); };

  // ==================== pieces the engine calls, never printed on a card ====================
  kind('nextBird', 'none', 0, '', [function (C) { var l = C.birds().filter(function (y) { return C.v.l.indexOf(y.s.id) >= 0; }); if (l.length === 1) { C.v.a = cellO(l[0]); return; } C.ask(C.x[0] === 'teal' ? 'The round ends: which bird comes next?' : 'The game ends: which bird comes next?', l.map(cellO), 'next'); }, function (C) { C.did(C.p.board[C.v.a.h][C.v.a.c].id); C.use(C.v.a.h, C.v.a.c); }]);
  kind('tuckDue', 'white', 0, '', [function (C) { if (C.v.a) { C.tuckCard(C.v.a.id); C.v.m--; C.v.a = null; } if (!C.v.m || !C.p.hand.length) { C.say('paid with cards'); return; } C.ask('which hand card pays?', C.hand(), 'give'); return 'again'; }]);
  kind('wish', 'none', 0, '', [function (C) { if (C.v.a) { C.food(C.v.a.f, 1); C.v.n--; C.v.a = null; } if (!C.v.n) return; C.ask('take which food?', C.FOODS.map(function (f) { return { f: f }; }), 'get'); return 'again'; }]);
  // ==================== the learner birds of the base box ====================
  kind('wTray', 'white', 1.8, 'take the 3 birds for sale.', [function (C) { var l = C.tray(); l.forEach(function (y) { C.take(y.id); }); C.say('takes ' + l.length + ' birds'); }]);
  kind('tuckLay', 'brown', 1.1, 'tuck 1 hand card here. If you do, lay 1 egg on any bird.', tuckHand(1).concat([function (C) { C.eggs(1); C.say('tucked 1, lays 1 egg'); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });

  // ==================== x1 ====================
  kind('drawTuck', 'brown', 1.6, 'draw 2 cards from the deck, tuck 1 here and keep the other.', deal(fromDeck(2), [['tuck', 1], ['keep', 1]]), { flock: 1 });
  kind('allOf', 'brown', 1, function (x) { return 'take every ' + FW[x[0]] + ' in the feeder.'; }, feed(null, { all: 1 }));
  kind('steal', 'brown', 1.1, function (x) { return 'take 1 ' + FW[x[0]] + ' from a rival' + (x[1] ? ' and store it here' : '') + '. They then take 1 die.'; }, [
    function (C) { var o = C.G.pl.map(function (p, s) { return s; }).filter(function (s) { return s !== C.seat && C.has(s, C.x[0]); }); if (!o.length) { C.say('nothing to take'); return 'stop'; } if (o.length === 1) C.v.a = { s: o[0] }; else C.ask('take it from whom?', o.map(function (s) { return { s: s }; }), 'foe'); },
    function (C) { C.v.o = C.v.a.s; C.v.a = null; var q = C.G.pl[C.v.o], fs = q.auto ? (C.x[0] === '*' ? C.FOODS : [C.x[0]]) : C.FOODS.filter(function (f) { return q.food[f] > 0 && (C.x[0] === '*' || C.x[0] === f); }); if (fs.length === 1) C.v.a = { f: fs[0] }; else C.ask('take which food?', fs.map(function (f) { return { f: f }; }), 'get'); },
    function (C) { var q = C.G.pl[C.v.o], f = C.v.a.f; if (!q.auto) q.food[f]--; if (C.x[1]) C.cache(f, 1); else C.food(f, 1); C.say('takes 1 ' + f + ' from ' + q.name); if (!q.auto) C.die(C.v.o); }], { can: function (C) { return C.G.pl.some(function (p, s) { return s !== C.seat && C.has(s, C.x[0]); }); } });
  kind('newTray', 'brown', .8, 'clear the birds for sale, lay out 3 new ones and take 1 of them.', [function (C) { C.newTray(); C.fillTray(); }].concat(fromTray(function () { return true; })));
  kind('allPick', 'brown', .8, 'choose a food. Every player gains 1 of it.', [function (C) { C.ask('which food for everyone?', C.FOODS.map(function (f) { return { f: f }; }), 'get'); }, function (C) { C.all().forEach(function (s) { C.food(C.v.a.f, 1, s); }); C.say('everyone +1 ' + C.v.a.f); }]);
  kind('resetGain', 'brown', .8, function (x) { return 'throw all dice, then take 1 ' + (x[0] === '*' ? 'die.' : fw(x) + '.'); }, [reset].concat(feed()));
  kind('purse', 'brown', 1, function (x) { return 'store 1 ' + FW[x[0]] + ' here. You may spend it later to play a bird.'; }, [function (C) { C.cache(C.x[0], 1); C.say('stored 1 ' + C.x[0]); }], { purse: 1 });
  kind('flockRow', 'brown', 1.6, function (x) { return 'tuck 1 hand card behind each of 1 to ' + x[0] + ' birds in this row' + (x[1] ? ', then draw 1 card.' : '.'); }, tuckEach(inRow(null), function (C) { return +C.x[0]; }).concat([function (C) { if (C.x[1]) C.draw(1); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('trayHab', 'brown', .6, function (x) { return 'take a bird for sale that can live in the ' + HW[x[0]] + '.'; }, fromTray(function (C, id) { return C.B[id].h.indexOf(C.x[0]) >= 0; }));
  kind('payPlay', 'brown', .9, function (x) { return 'put away 1 ' + { food: 'food', card: 'hand card', egg: 'egg' }[x[0]] + ' to also play a bird in your ' + HW[x[1]] + '.'; }, [
    function (C) { var o = C.x[0] === 'food' ? C.mine('*').map(function (f) { return { f: f }; }) : C.x[0] === 'card' ? C.hand() : C.birds().filter(function (y) { return y.s.eggs > 0; }).map(cellO); if (!o.length) return 'stop'; C.ask('pay for one more bird in your ' + HW[C.x[1]] + '?', o.concat([NO]), 'give'); },
    function (C) { var a = C.v.a; if (a.no) return 'stop'; if (a.f) C.spend(a.f); else if (a.i != null) C.discard(a.id); else C.takeEgg(a); C.play2(row0(C, 1)); }], { can: function (C) { return C.canPlay(row0(C, 1)); } });
  kind('dieEgg', 'brown', .4, function (x) { return 'throw the dice outside the feeder. Any ' + FW[x[0]] + '? Lay 1 egg here.'; }, [function (C) { var r = C.throwOut(); if (C.hits(r, C.x[0])) { C.hunted(); C.lay(C.me(), 1); C.say('caught it: 1 egg'); } else C.say('no luck'); }], { can: function (C) { return C.G.feeder.length < 5 && room(C); }, hunt: 1 });
  kind('spread', 'brown', .9, function (x) { return 'store 1 ' + FW[x[0]] + ' of yours on each of 1 to 5 birds in your ' + HW[x[1]] + '.'; }, [function (C) {
    var d = C.v.done = C.v.done || []; if (C.v.a) { if (C.v.a.no) return 'stop'; C.spend(C.x[0]); C.cache(C.x[0], 1, [C.v.a.h, C.v.a.c]); d.push(C.v.a.h + ',' + C.v.a.c); C.v.a = null; }
    var l = inRow(row0(C, 1))(C).filter(function (y) { return d.indexOf(y.h + ',' + y.c) < 0; }); if (!l.length || !(C.p.food[C.x[0]] > 0)) return 'stop'; C.ask('store a ' + C.x[0] + ' on which bird?', l.map(cellO).concat([d.length ? ENOUGH : NO]), 'tuckat'); return 'again'; }], { can: function (C) { return C.p.food[C.x[0]] > 0; } });
  kind('sameFood', 'brown', .9, 'gain 1 food of a kind you already gained this turn.', [function (C) { var l = C.gained(); if (!l.length) { C.say('no food gained this turn'); return 'stop'; } if (l.length === 1) C.v.a = { f: l[0] }; else C.ask('one more of which food?', l.map(function (f) { return { f: f }; }), 'get'); }, function (C) { C.food(C.v.a.f, 1); C.say('+1 ' + C.v.a.f); }], { can: function (C) { return C.gained().length > 0; } });
  kind('gapDraw', 'brown', .9, 'draw 1 card for each free space in this row. When your turn ends, keep 1.', [function (C) { var n = 5 - C.p.board[C.h].length, l = []; for (var i = 0; i < n; i++) l.push(C.top()); l = l.filter(Boolean); if (!l.length) return 'stop'; C.later('keepOne', { ids: l }); C.say('looks at ' + l.length + ', keeps 1 later'); }], { can: function (C) { return C.p.board[C.h].length < 5; } });
  kind('keepOne', 'brown', 0, 'keep 1 of these cards.', deal(function (C) { return C.v.ids; }, [['keep', 1]]));   // the end of gapDraw, never printed on a card
  kind('anyDie', 'brown', .9, 'take 1 die from the feeder.', [function (C) { C.die(C.seat); C.say('takes 1 die'); }]);
  var cubeTuck = [].concat(rival(), [function (C) { C.v.m = C.v.o < 0 ? C.marks() : C.G.pl[C.v.o].spent[row0(C)]; if (!C.v.m) { C.say('no cube there'); return 'stop'; } }], tuckHand(function (C) { return C.v.m; }), [function (C) { C.draw(C.v.n); C.say('tucked ' + C.v.n + ', draws ' + C.v.n); }]);
  kind('cubeTuck', 'brown', 1.2, function (x) { return 'for each cube a rival has at the ' + HW[x[0]] + ', tuck 1 and draw 1.'; }, cubeTuck, { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('tCubeTuck', 'teal', 1.6, function (x) { return 'for each cube a rival has at the ' + HW[x[0]] + ', tuck 1 and draw 1.'; }, cubeTuck, { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('dieAll', 'brown', .7, function (x) { return 'throw the dice outside the feeder. Store 1 ' + FW[x[0]] + ' here for each that shows one.'; }, [function (C) { var n = C.throwOut().filter(function (d) { return C.hits([d], C.x[0]); }).length; if (n) { C.cache(C.x[0], n); C.hunted(); } C.say(n ? 'stored ' + n : 'no luck'); }], { can: function (C) { return C.G.feeder.length < 5; }, hunt: 1 });
  kind('swapDie', 'brown', .9, function (x) { return 'take any die out of the feeder, then gain 1 ' + FW[x[0]] + ' from the supply.'; }, [function (C) { C.ask('take which die out?', C.dice(), 'take'); }, function (C) { C.takeDie(C.v.a); C.food(C.x[0], 1); C.say('+1 ' + C.x[0]); }]);
  kind('layCol', 'brown', 1.6, 'lay 1 egg on each bird in this column.', [layEach(function (C) { return C.birds().filter(function (y) { return C.inCol(y, C.c); }); })], { can: function (C) { return C.birds().some(function (y) { return C.inCol(y, C.c) && C.room(y.s); }); } });
  kind('drawTwo', 'brown', 1.1, 'draw 2 cards. All other players draw 1 from the deck.', [function (C) { C.others().forEach(function (s) { C.deck(1, s); }); C.draw(2); C.say('draws 2, the others 1'); }]);
  kind('payEggs', 'brown', .8, function (x) { return 'pay 1 ' + FW[x[0]] + ' to lay ' + eggsW(x[1]) + ' here.'; }, [function (C) { C.spend(C.x[0]); C.say('pays 1 ' + C.x[0] + ', +' + C.lay(C.me(), +C.x[1]) + ' eggs'); }], { can: function (C) { return C.p.food[C.x[0]] > 0 && room(C); }, cost: 1 });

  kind('tBare', 'teal', 1.4, 'choose a row without eggs. Lay 1 egg on each bird there.', [function (C) { var r = C.bareRows(); if (r.length === 1) C.v.a = { r: r[0] }; else C.ask('which row?', r.map(function (h) { return { r: h }; }), 'row'); }, function (C) { layEach(inRow(C.v.a.r))(C); }], { can: function (C) { return C.bareRows().length > 0; } });
  kind('tHunters', 'teal', 1.2, 'store 1 rodent here for each hunter of any one player.', [function (C) { var l = C.G.pl.map(function (p, s) { return { s: s, n: p.auto ? C.marks() : C.hunters(s) }; }).filter(function (y) { return y.n; }).sort(function (a, b) { return b.n - a.n; }); C.cache('rodent', l[0].n); C.say('stored ' + l[0].n); }], { can: function (C) { return C.G.pl.some(function (p, s) { return p.auto ? C.marks() : C.hunters(s); }); } });
  kind('tDouble', 'teal', 1, 'counts as 2 birds for the round goal.', [], { twice: 1, can: function () { return false; } });
  kind('tNestEggs', 'teal', 1.4, function (x) { return 'lay 1 egg here for each other ' + NW[x[0]] + ' nest.'; }, [function (C) { var n = C.birds().filter(function (y) { return !C.isMe(y) && C.nestIs(y.b, C.x[0]); }).length; C.say('+' + C.lay(C.me(), n) + ' eggs'); }], { can: room });
  kind('tPayTuck', 'teal', 1.5, function (x) { return 'pay up to 5 ' + FW[x[0]] + '. For each, tuck 1 card from the deck here.'; }, pay({ upTo: 1, max: 5, ask: function (C) { return 'pay ' + (C.x[0] === '*' ? 'a food' : 'a ' + C.x[0]) + ' for 1 tucked card?'; } }).concat([function (C) { C.tuckTop(C.v.n); C.say('tucked ' + C.v.n); }]), { can: function (C) { return C.mine(C.x[0]).length > 0; }, flock: 1 });
  kind('tCubeEggs', 'teal', 1.4, function (x) { return 'choose another player. Lay 1 egg here for each of their cubes at the ' + HW[x[0]] + '.'; }, rival().concat([function (C) { C.say('+' + C.lay(C.me(), C.v.o < 0 ? C.marks() : C.G.pl[C.v.o].spent[row0(C)]) + ' eggs'); }]), { can: room });
  kind('tCubeStore', 'teal', 1.5, function (x) { return 'for each cube of one rival at the ' + HW[x[0]] + ', store 1 food on any of your birds.'; }, rival().concat([function (C) { var n = C.v.o < 0 ? C.marks() : C.G.pl[C.v.o].spent[row0(C)]; if (n) C.cache('any', n); C.say('stored ' + n); }]));
  kind('tResetAll', 'teal', 1.2, function (x) { return 'throw all 5 dice again, then take every ' + FW[x[0]] + '.'; }, [reset].concat(feed(null, { all: 1 })));
  kind('tFour', 'teal', 1.6, 'used all 4 actions this round? Play another bird at its cost.', [function (C) { C.play2(null); C.say('may play another bird'); }], { can: function (C) { return C.fourWays() && C.canPlay(null); } });
  kind('tTuckDraw', 'teal', 1.8, function (x) { return 'tuck up to ' + x[0] + ' hand cards here. Draw as many.'; }, tuckHand(function (C) { return +C.x[0]; }).concat([function (C) { C.draw(C.v.n); C.say('tucked ' + C.v.n + ', draws ' + C.v.n); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });

  var THEN = { die: 'take 1 die', egg: 'lay 1 egg on any bird', card: 'draw 1 card', best: 'draw 3 cards and keep 1' };
  kind('wBonusThen', 'white', 2, function (x) { return 'draw 1 bonus card. Then ' + or(x.map(function (k) { return THEN[k]; })) + '.'; }, bonus(1, 1).concat([function (C) { if (C.x.length === 1) C.v.a = { y: C.x[0] }; else C.ask('and now?', C.x.map(function (k) { return { w: THEN[k].charAt(0).toUpperCase() + THEN[k].slice(1), y: k }; }), 'then'); },
    function (C) { var k = C.v.a.y; C.v.a = null; C.v.ids = []; if (k === 'die') C.die(C.seat); if (k === 'egg') C.eggs(1); if (k === 'card') C.draw(1); if (k !== 'best') return 'stop'; }]).concat(deal(fromDeck(3), [['keep', 1]])), { bonus: 1 });
  kind('wPayCard', 'white', .5, function (x) { return 'hand cards may pay for its ' + FW[x[0]] + 's. They are tucked here.'; }, [], { payCard: 1, hunt: 1, can: function () { return false; } });
  kind('wOver', 'white', .8, 'may go free on a bird of yours: tuck it, lose its eggs and food.', [], { over: 1, hunt: 1, can: function () { return false; } });
  kind('wWide', 'white', 1.2, function (x) { return 'lay it sideways: it fills 2 spaces of your ' + HW[x[0]] + ' for one price.'; }, [function (C) { C.widen(); C.say('lies over 2 spaces'); }], { can: function (C) { return C.p.board[C.h].length < 5 && C.c === C.p.board[C.h].length - 1; } });

  kind('pNests', 'pink', .8, function (x) { return 'when a rival lays eggs, lay 1 on another bird with a ' + or(x.map(function (n) { return NW[n]; })) + ' nest.'; }, [function (C) { C.eggs(1, C.birds().filter(function (y) { return !C.isMe(y) && C.x.some(function (n) { return C.nestIs(y.b, n); }); })); }], { on: 'eggs', can: function (C) { return C.birds().some(function (y) { return !C.isMe(y) && C.room(y.s) && C.x.some(function (n) { return C.nestIs(y.b, n); }); }); } });
  kind('pFeed', 'pink', .7, function (x) { return 'after a rival gathers food, take 1 ' + fw(x) + '.'; }, feed(), { on: 'food', late: 1 });
  kind('pTuckTop', 'pink', .8, 'when a rival tucks a card, tuck the top card of the deck here.', [function (C) { C.tuckTop(1); C.say('tucked 1'); }], { on: 'tuck', flock: 1 });
  kind('pTuckHand', 'pink', .8, 'when a rival tucks, tuck 1 hand card here. Draw 1 after that turn.', tuckHand(1).concat([function (C) { C.later('lateDraw', {}); C.say('tucked 1'); }]), { on: 'tuck', flock: 1, can: function (C) { return C.p.hand.length > 0; } });
  kind('lateDraw', 'pink', 0, 'draw 1 card.', [function (C) { C.draw(1); }]);

  // ==================== x2 ====================
  var both = function (word, v, f) { return ['brown', v, function (x) { return 'choose another player. You both ' + word(x) + '.'; }, rival().concat([f])]; };
  kind.apply(null, ['bothDraw'].concat(both(function () { return 'draw 1 card from the deck'; }, .6, function (C) { C.deck(1); if (C.v.o >= 0) C.deck(1, C.v.o); C.say('both draw 1'); })));
  kind.apply(null, ['bothGain'].concat(both(function (x) { return 'gain 1 ' + FW[x[0]]; }, .8, function (C) { C.food(C.x[0], 1); if (C.v.o >= 0) C.food(C.x[0], 1, C.v.o); C.say('both +1 ' + C.x[0]); })));
  kind.apply(null, ['bothEgg'].concat(both(function () { return 'lay 1 egg'; }, .8, function (C) { C.eggs(1); if (C.v.o >= 0) C.eggs(1, null, C.v.o); C.say('both lay 1 egg'); })));
  kind('giftEgg', 'brown', 1, 'choose another player, who lays 1 egg. You draw 2 cards.', rival().concat([function (C) { C.draw(2); if (C.v.o >= 0) C.eggs(1, null, C.v.o); C.say('draws 2'); }]));
  kind('allGain', 'brown', .8, function (x) { return 'every player gains 1 ' + FW[x[0]] + '.' + (x[1] ? ' You also gain 1 ' + FW[x[1]] + '.' : ''); }, [function (C) { C.all().forEach(function (s) { C.food(C.x[0], 1, s); }); if (C.x[1]) C.food(C.x[1], 1); C.say('everyone +1 ' + C.x[0]); }], { shared: 1 });
  kind('pileTwo', 'brown', 1.1, 'shuffle the discarded birds and draw 2 of them. Keep or tuck 1.', deal(function (C) { return [C.fromPile(), C.fromPile()]; }, [['either', 1]]), { can: function (C) { return C.G.disc.length > 0; }, flock: 1 });
  kind('trayNest', 'brown', .7, function (x) { return 'take a ' + NW[x[0]] + '-nest bird for sale. You may renew them first.'; }, trayFirst.concat(fromTray(function (C, id) { return C.nestIs(C.B[id], C.x[0]); })));
  var SIDE = { L: 'your left neighbour', R: 'your right neighbour', LR: 'a neighbour' };
  function peek(name, word, f, more) { kind(name, 'brown', .5, function (x) { return 'if ' + SIDE[x[0]] + ' has a ' + FW[x[1]] + ', ' + word(x); }, [f], Object.assign({ can: function (C) { return C.sides(C.x[0]).some(function (s) { return C.has(s, C.x[1]); }); } }, more)); }
  peek('peekTuck', function () { return 'tuck the top card of the deck here.'; }, function (C) { C.tuckTop(1); C.say('tucked 1'); }, { flock: 1 });
  peek('peekGain', function (x) { return 'gain 1 ' + FW[x[1]] + ' from the supply.'; }, function (C) { C.food(C.x[1], 1); C.say('+1 ' + C.x[1]); });
  peek('peekStore', function (x) { return 'store 1 ' + FW[x[1]] + ' here.'; }, function (C) { C.cache(C.x[1], 1); C.say('stored 1 ' + C.x[1]); });
  kind('resetTuck', 'brown', 1, function (x) { return 'throw all dice, take every ' + FW[x[0]] + '. Swap any of them for deck cards tucked here.'; }, [reset].concat(feed(null, { all: 1 }).slice(0, 2), [function (C) {
    var g = C.v.got; if (C.v.a) { if (C.v.a.y) C.tuckTop(1); else C.food(g[0], 1); g.shift(); C.v.a = null; } if (!g.length) return; C.ask('keep the ' + g[0] + ', or tuck a card for 1 point?', [{ w: 'Tuck a card', y: 1 }, { w: 'Keep it', y: 0 }], 'store'); return 'again'; }]), { flock: 1 });
  kind('resetGift', 'brown', .9, function (x) { return 'throw all dice, take 1 ' + FW[x[0]] + '. Give it away to lay 3 eggs here.'; }, [reset, function (C) { if (!C.inFeeder([C.x[0]]).length) { C.say('no ' + C.x[0]); return 'stop'; } C.takeDie(C.inFeeder([C.x[0]])[0]); C.hunted(); if (!room(C)) { C.food(C.x[0], 1); return 'stop'; } C.ask('give the ' + C.x[0] + ' away for up to 3 eggs?', [{ w: 'Give it away', y: 1 }, { w: 'Keep it', y: 0 }], 'gift'); }, function (C) { if (!C.v.a.y) { C.food(C.x[0], 1); return 'stop'; } C.v.a = null; }].concat(rival(), [function (C) { if (C.v.o >= 0) C.food(C.x[0], 1, C.v.o); C.say('+' + C.lay(C.me(), 3) + ' eggs'); }]), { hunt: 1 });
  kind('huntFood', 'brown', .7, function (x) { return 'turn up the top card. Does it eat ' + fw(x) + '? Tuck it here.'; }, [hunt(function (C, b) { return C.x.some(function (f) { return C.needs(b, f); }); })], { hunt: 1 });
  kind('huntHab', 'brown', .6, function (x) { return 'turn up the top card. Can it live in the ' + HW[x[0]] + '? Tuck it here.'; }, [hunt(function (C, b) { return b.h.indexOf(C.x[0]) >= 0; })], { hunt: 1 });
  kind('huntWings', 'brown', 1, function (x) { return 'turn up a card. Wings ' + (x[0] === 'lt' ? 'under ' : 'over ') + x[1] + ' cm? Tuck it, store 1 ' + FW[x[2]] + '.'; }, [hunt(function (C, b) { return C.wings(b, C.x[0], +C.x[1]); }, function (C) { C.cache(C.x[2], 1); })], { hunt: 1 });
  function hunt(test, more) { return function (C) { var id = C.top(); if (!id) return; if (test(C, C.B[id])) { C.tuckCard(id, null, 1); C.hunted(); if (more) more(C); C.say('caught ' + C.name(id)); } else { C.toss(id); C.say(C.name(id) + ' gets away'); } C.seen(id); }; }
  kind('traySmall', 'brown', .9, 'tuck the smallest bird for sale here.', [function (C) { var l = C.tray(), w = Math.min.apply(null, l.map(function (y) { return C.B[y.id].fl ? 0 : C.B[y.id].ws; })); l = l.filter(function (y) { return (C.B[y.id].fl ? 0 : C.B[y.id].ws) === w; }); if (l.length === 1) C.v.a = l[0]; else C.ask('tuck which bird?', l, 'give'); }, function (C) { C.tuckCard(C.v.a.id, null, 1); C.say('tucked ' + C.name(C.v.a.id)); }], { can: function (C) { return C.tray().length > 0; }, flock: 1 });
  kind('payTray', 'brown', .7, function (x) { return 'pay 1 ' + FW[x[0]] + ' to tuck a bird for sale here.'; }, fromTray(function () { return true; }, { tuck: 1 }).concat([function (C) { C.spend(C.x[0]); }]), { can: function (C) { return C.p.food[C.x[0]] > 0 && C.tray().length > 0; }, flock: 1, cost: 1 });
  kind('payTop', 'brown', .7, 'pay 1 food to tuck the top card of the deck here.', pay({ f: '*' }).concat([function (C) { C.tuckTop(1); C.say('tucked 1'); }]), { can: function (C) { return C.mine('*').length > 0; }, flock: 1 });
  kind('halfSeed', 'brown', 1, 'take every seed in the feeder. Keep half, rounded up, and share the rest among the others.', feed(['seed'], { all: 1 }).slice(0, 2).concat([function (C) {
    if (C.v.left == null) { C.v.left = C.others().length ? Math.floor(C.v.got.length / 2) : 0; C.food('seed', C.v.got.length - C.v.left); C.say('+' + (C.v.got.length - C.v.left) + ' seed'); } if (C.v.a) { C.food('seed', 1, C.v.a.s); C.v.left--; C.v.a = null; }
    if (!C.v.left) return; var o = C.others(); if (o.length === 1) { C.food('seed', C.v.left, o[0]); return; } C.ask('who gets a seed?', o.map(function (s) { return { s: s }; }), 'mate'); return 'again'; }]));
  kind('friendReset', 'brown', 1.7, function (x) { return 'a rival throws all dice, takes 1 ' + FW[x[0]] + '. You tuck 2 deck cards.'; }, rival().concat([function (C) { C.reset(); if (C.v.o >= 0 && C.inFeeder([C.x[0]]).length) { C.takeDie(C.inFeeder([C.x[0]])[0]); C.food(C.x[0], 1, C.v.o); } C.tuckTop(2); C.say('tucked 2'); }]), { flock: 1 });
  kind('drawGive', 'brown', .9, 'draw 2 deck cards. Keep 1, give 1 to a rival.', rival().concat(deal(fromDeck(2), [['keep', 1], ['give', 1]])));
  kind('resetStore', 'brown', .9, function (x) { return 'throw all dice, take every ' + FW[x[0]] + ' to store here or keep.'; }, [reset].concat(feed(null, { all: 1, store: 'may' })), { hunt: 1 });
  kind('resetStoreOne', 'brown', .8, function (x) { return 'throw all dice. Store 1 ' + fw(x) + ' from them here.'; }, [reset].concat(feed(null, { store: 'must' })), { hunt: 1 });
  kind('peekThree', 'brown', .9, function (x) { return 'look at 3 cards from the deck. Keep or tuck 1 that can live in the ' + HW[x[0]] + '.'; }, deal(fromDeck(3), [['either', 1]], function (C, id) { return C.B[id].h.indexOf(C.x[0]) >= 0; }), { flock: 1 });
  kind('payDraw', 'brown', .8, 'pay any number of food. Draw as many cards.', pay({ f: '*', upTo: 1, ask: 'pay a food for 1 card?' }).concat([function (C) { C.draw(C.v.n); C.say('draws ' + C.v.n); }]), { can: function (C) { return C.mine('*').length > 0; } });
  kind('payFor', 'brown', .6, function (x) { return 'pay ' + (x[2] ? 'any number of ' : '1 ') + FW[x[0]] + ' to gain ' + (x[2] ? 'as many ' : '1 ') + FW[x[1]] + '.'; }, [function (C) { if (C.x[2]) return; C.spend(C.x[0]); C.food(C.x[1], 1); C.say('+1 ' + C.x[1]); return 'stop'; }].concat(pay({ upTo: 1 }), [function (C) { C.food(C.x[1], C.v.n); C.say('+' + C.v.n + ' ' + C.x[1]); }]), { can: function (C) { return C.p.food[C.x[0]] > 0; }, cost: 1 });
  kind('berryNectar', 'brown', .9, 'gain 1 berry, or swap 1 berry for nectar.', [function (C) { if (!C.p.food.berry) { C.v.a = { y: 0 }; return; } C.ask('which one?', [{ w: 'Gain 1 berry', y: 0 }, { w: 'Berry for nectar', y: 1 }], 'then'); }, function (C) { if (C.v.a.y) { C.spend('berry'); C.food('nectar', 1); C.say('+1 nectar'); } else { C.food('berry', 1); C.say('+1 berry'); } }]);
  kind('allEggFood', 'brown', .5, function (x) { return 'everyone may swap 1 egg from their ' + HW[x[0]] + ' for any 1 food.'; }, everyone(function (C, s) { return C.birds(s).filter(function (y) { return y.h === row0(C) && y.s.eggs > 0; }).map(cellO); }, 'give an egg for 1 food?', function (C, s, a) { C.takeEgg(a, s); C.wish(s, 1); }));
  // every player in turn order may pick one thing (opts) and something happens (f)
  function everyone(opts, text, f, notMe) {
    return [function (C) {
      if (!C.v.who) C.v.who = notMe ? C.others() : C.all();
      if (C.v.a) { var s0 = C.v.now; if (!C.v.a.no) f(C, s0, C.v.a); C.v.a = null; }
      while (C.v.who.length) { var s = C.v.now = C.v.who.shift(), o = opts(C, s); if (o.length) { C.ask(text, o.concat([NO]), 'give', s); return 'again'; } }
    }];
  }
  kind('fiveFish', 'brown', 1.5, 'turn up 5 cards from the deck. Store 1 fish here for each fish they eat.', [function (C) { var n = 0; fromDeck(5)(C).filter(Boolean).forEach(function (id) { n += C.countFood(C.B[id], ['fish']); C.toss(id); }); if (n) { C.cache('fish', n); C.hunted(); } C.say('stored ' + n + ' fish'); }], { hunt: 1 });
  kind('tuckAll', 'brown', 1.3, function (x) { return 'tuck 1 hand card here. If you do, every player gains 1 ' + FW[x[0]] + '.'; }, tuckHand(1).concat([function (C) { C.all().forEach(function (s) { C.food(C.x[0], 1, s); }); C.say('tucked 1, everyone +1 ' + C.x[0]); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('tuckMany', 'brown', 1.9, function (x) { return 'tuck up to ' + x[0] + ' hand cards here.' + (x[1] ? ' If you do, ' + (x[1] === 'egg' ? 'lay 1 egg here.' : 'gain 1 ' + FW[x[1]] + '.') : ''); }, tuckHand(function (C) { return +C.x[0]; }).concat([function (C) { if (C.x[1] === 'egg') C.lay(C.me(), 1); else if (C.x[1]) C.food(C.x[1], 1); C.say('tucked ' + C.v.n); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('tuckEggs', 'brown', 1.8, 'tuck 1 hand card here. If you do, lay up to 2 eggs here. All other players lay 1 egg.', tuckHand(1).concat([function (C) { C.say('tucked 1, +' + C.lay(C.me(), 2) + ' eggs'); C.others().forEach(function (s) { C.eggs(1, null, s); }); }]), { can: function (C) { return C.p.hand.length > 0; }, flock: 1 });
  kind('feedIf', 'brown', .8, function (x) { return 'take 1 ' + fw(x) + ' from the feeder, if there is one.'; }, feed());
  kind('payAllEggs', 'brown', .9, function (x) { return 'pay any number of ' + FW[x[0]] + '. Lay 1 egg here for each.'; }, pay({ upTo: 1, ask: function (C) { return 'pay a ' + C.x[0] + ' for 1 egg here?'; } }).concat([function (C) { C.say('+' + C.lay(C.me(), C.v.n) + ' eggs'); }]), { can: function (C) { return C.p.food[C.x[0]] > 0 && room(C); } });
  kind('layNear', 'brown', .9, 'lay 1 egg on a bird right beside, above or below this one.', [function (C) { C.eggs(1, C.near()); C.say('lays 1 egg next door'); }], { can: function (C) { return C.near().some(function (y) { return C.room(y.s); }); } });
  kind('nectarDice', 'brown', 1, 'pay 1 nectar to take 2 dice from the feeder.', [function (C) { C.spend('nectar', 1); C.die(C.seat, 2); C.say('pays 1 nectar, takes 2 dice'); }], { can: function (C) { return C.p.food.nectar > 0; }, cost: 1 });
  kind('giveNectar', 'brown', 1, 'give 1 nectar to another player to lay 2 eggs here or take 2 dice.', rival().concat([function (C) { C.p.food.nectar--; if (C.v.o >= 0) C.food('nectar', 1, C.v.o); if (!room(C)) { C.v.a = { y: 1 }; return; } C.ask('and now?', [{ w: 'Lay 2 eggs here', y: 0 }, { w: 'Take 2 dice', y: 1 }], 'then'); }, function (C) { if (C.v.a.y) C.die(C.seat, 2); else C.lay(C.me(), 2); C.say('gives 1 nectar'); }]), { can: function (C) { return C.p.food.nectar > 0; }, cost: 1 });
  kind('trayHunt', 'brown', .9, function (x) { return 'tuck a bird for sale with wings under ' + x[0] + ' cm here.'; }, fromTray(function (C, id) { return C.wings(C.B[id], 'lt', +C.x[0]); }, { tuck: 1 }).concat([function (C) { C.hunted(); }]), { can: function (C) { return C.tray().some(function (y) { return C.wings(C.B[y.id], 'lt', +C.x[0]); }); }, hunt: 1 });
  kind('copy', 'brown', .8, function (x) { return 'use a brown power from the ' + HW[x[1]] + ' of ' + SIDE[x[0]] + '.'; }, [function (C) { var l = C.copyFrom(C.x[0], row0(C, 1)); if (!l.length) { C.say('nothing to copy'); return 'stop'; } C.ask('copy which bird?', l.map(function (id) { return { id: id, z: 1 }; }).concat([NO]), 'copy'); }, function (C) { if (C.v.a.no) return 'stop'; C.say('copies ' + C.name(C.v.a.id)); C.useAs(C.v.a.id); }], { can: function (C) { return C.copyFrom(C.x[0], row0(C, 1)).length > 0; } });

  kind('yTuckRow', 'yellow', 3, function (x) { return 'tuck 1 card from the deck behind each bird in your ' + HW[x[0]] + '.'; }, [function (C) { inRow(row0(C))(C).forEach(function (y) { C.tuckTop(1, [y.h, y.c]); }); C.say('a card behind each bird'); }], { flock: 1 });
  kind('yCross', 'yellow', 3, 'take 1 egg from each other bird in this row and column. For each, store 2 seed here.', [function (C) { var n = 0; C.birds().forEach(function (y) { if (!C.isMe(y) && (y.h === C.h || C.inCol(y, C.c)) && y.s.eggs) { y.s.eggs--; n++; } }); C.cache('seed', 2 * n); C.say('stored ' + 2 * n); }]);
  kind('yStore', 'yellow', 2.5, function (x) { return 'store up to ' + x[0] + ' ' + FW[x[1]] + ' of yours here.'; }, [function (C) { var n = 0, fs = C.mine(C.x[1]); fs.forEach(function (f) { while (n < +C.x[0] && C.p.food[f] > 0) { C.p.food[f]--; C.cache(f, 1); n++; } }); C.say('stored ' + n); }], { can: function (C) { return C.mine(C.x[1]).length > 0; } });
  kind('yLayWings', 'yellow', 3, function (x) { return 'lay 1 egg on each of your birds with wings ' + (x[0] === 'lt' ? 'under ' : 'over ') + x[1] + ' cm.'; }, [layEach(function (C) { return C.birds().filter(function (y) { return C.wings(y.b, C.x[0], +C.x[1]); }); })]);
  kind('yLayNest', 'yellow', 3, function (x) { return 'lay 1 egg in each ' + NW[x[0]] + ' nest.'; }, [layEach(function (C) { return C.birds().filter(function (y) { return C.x[0] === 'star' ? y.b.nest === 'star' : C.nestIs(y.b, C.x[0]); }); })]);
  kind('yLayRow', 'yellow', 3, function (x) { return 'lay 1 egg on all in your ' + HW[x[0]] + '.'; }, [function (C) { layEach(inRow(row0(C)))(C); }]);
  kind('yHalf', 'yellow', 2.5, function (x) { return 'lay 1 egg here for every 2 eggs in your ' + HW[x[0]] + '.'; }, [function (C) { var n = 0; inRow(row0(C))(C).forEach(function (y) { n += y.s.eggs; }); C.say('+' + C.lay(C.me(), Math.floor(n / 2)) + ' eggs'); }]);
  kind('yPlay', 'yellow', 3, function (x) { return 'play a bird. Pay its cost' + (x[0] ? ', but 1 egg less.' : ' as usual.'); }, [function (C) { C.play2(null, { off: +C.x[0] || 0 }); C.say('may play a bird'); }], { can: function (C) { return C.canPlay(null, +C.x[0] || 0); } });
  kind('yTwoEggs', 'yellow', 3, 'pay 2 eggs from your forest to play a bird in your grassland. It costs no other eggs.', [function (C) { var n = 2; inRow(0)(C).sort(function (a, b) { return b.s.eggs - a.s.eggs; }).forEach(function (y) { while (n && y.s.eggs) { y.s.eggs--; n--; } }); C.play2(1, { off: 9 }); C.say('2 eggs for a new bird'); }], { can: function (C) { var n = 0; inRow(0)(C).forEach(function (y) { n += y.s.eggs; }); return n >= 2 && C.canPlay(1, 9); } });
  kind('yBonus', 'yellow', 3, function (x) { return 'draw ' + x[0] + ' bonus cards and keep 1.'; }, bonus(function (C) { return +C.x[0]; }, 1), { bonus: 1 });

  kind('wPlayCheap', 'white', 1.6, function (x) { return 'play another bird in your ' + HW[x[0]] + ' for 1 egg less.'; }, [function (C) { C.play2(row0(C), { off: 1 }); C.say('may play another bird'); }], { can: function (C) { return C.canPlay(row0(C), 1); } });
  kind('wNestTuck', 'white', 1.5, function (x) { return 'take all eggs of one ' + NW[x[0]] + ' nest. Tuck 2 deck cards here for each.'; }, [function (C) { C.ask('take the eggs of which bird?', C.birds().filter(function (y) { return y.s.eggs && C.nestIs(y.b, C.x[0]); }).map(cellO).concat([NO]), 'eggy'); }, function (C) { if (C.v.a.no) return 'stop'; var y = C.p.board[C.v.a.h][C.v.a.c], n = y.eggs; y.eggs = 0; C.tuckTop(2 * n); C.say('tucked ' + 2 * n); }], { can: function (C) { return C.birds().some(function (y) { return y.s.eggs && C.nestIs(y.b, C.x[0]); }); }, flock: 1 });
  kind('wBonusPay', 'white', 2, 'draw 1 bonus card. Pay any food first to draw as many more. Keep 1.', [function (C) { if (!C.mine('*').length) C.v.n = 0; }].concat([function (C) { C.v.n = C.v.n || 0; if (C.v.a) { if (C.v.a.no) { C.v.a = null; return; } C.spend(C.v.a.f); C.v.n++; C.v.a = null; } var m = C.mine('*'); if (!m.length) return; C.ask('pay a food for 1 more bonus card to choose from?', m.map(function (f) { return { f: f }; }).concat([ENOUGH]), 'give'); return 'again'; }], bonus(function (C) { return 1 + C.v.n; }, 1)), { bonus: 1 });
  kind('wBonusSwap', 'white', 1.5, 'swap a bonus card for 2 of 4 new ones.', [function (C) { C.ask('put away which bonus card?', C.p.bonus.map(function (id) { return { b: id }; }).concat([NO]), 'give'); }, function (C) { if (C.v.a.no) return 'stop'; C.dropBonus(C.v.a.b); C.v.a = null; }].concat(bonus(4, 2)), { can: function (C) { return C.p.bonus.length > 0; }, bonus: 1 });
  kind('wBonusRow', 'white', 2, function (x) { return 'draw 1 bonus card for each bird in your ' + HW[x[0]] + ' and keep 1.'; }, bonus(function (C) { return inRow(row0(C))(C).length; }, 1), { bonus: 1 });
  kind('wBonusOld', 'white', 2, 'draw 3 bonus cards, then put 2 away. They may be older ones.', bonus(3, 1, 1), { bonus: 1 });
  kind('wBonusPile', 'white', 2.5, 'look through all discarded bonus cards and keep 1.', [function (C) { var l = C.G.bdisc; if (!l.length) return 'stop'; C.ask('keep one bonus card.', l.map(function (id) { return { b: id }; }), 'get'); }, function (C) { C.G.bdisc.splice(C.G.bdisc.indexOf(C.v.a.b), 1); C.keepBonus(C.v.a.b); C.say('keeps a bonus card'); }], { bonus: 1, can: function (C) { return C.G.bdisc.length > 0; } });
  kind('wOneEach', 'white', 2, 'throw all 5 dice again. Gain 1 of each food they show.', [reset, function (C) { var got = {}; C.G.feeder.slice().forEach(function (d) { var f = C.faceFoods(d).filter(function (y) { return !got[y]; }); if (f.length) { f.forEach(function (y) { got[y] = 1; }); C.takeDie({ d: C.G.feeder.indexOf(d) }, 1); } }); var l = Object.keys(got); l.forEach(function (f) { C.food(f, 1); }); C.say('+' + l.length + ' food'); C.fillFeeder(); }]);
  kind('wNectarPer', 'white', 1.5, function (x) { return 'gain 1 nectar for each bird in your ' + HW[x[0]] + ' with wings under ' + x[1] + ' cm.'; }, [function (C) { var n = inRow(row0(C))(C).filter(function (y) { return C.wings(y.b, 'lt', +C.x[1]); }).length; if (n) C.food('nectar', n); C.say('+' + n + ' nectar'); }]);
  kind('wReplace', 'white', 1.5, 'may replace a forest bird for no eggs. Lay 4 here, gain 2 berries.', [], { swapIn: 1, can: function () { return false; } });
  kind('wPayEggs', 'white', 1.5, function (x) { return 'pay up to ' + x[0] + ' food. Lay 1 egg here for each.'; }, pay({ f: '*', upTo: 1, max: 6, ask: 'pay a food for 1 egg here?' }).concat([function (C) { C.say('+' + C.lay(C.me(), C.v.n) + ' eggs'); }]), { can: function (C) { return C.mine('*').length > 0; } });
  kind('wTuckRow', 'white', 2.5, 'tuck 1 card from the deck behind each bird in this row.', [function (C) { inRow(null)(C).forEach(function (y) { C.tuckTop(1, [y.h, y.c]); }); C.say('a card behind each bird'); }], { flock: 1 });
  kind('wLayRow', 'white', 2.5, function (x) { return 'lay 1 egg on all in your ' + HW[x[0]] + '.'; }, [function (C) { layEach(inRow(row0(C)))(C); }]);

  kind('pLayWings', 'pink', .7, function (x) { return 'when a rival lays eggs, lay 1 on a bird with wings under ' + x[0] + ' cm.'; }, [function (C) { C.eggs(1, C.birds().filter(function (y) { return C.wings(y.b, 'lt', +C.x[0]); })); }], { on: 'eggs', can: function (C) { return C.birds().some(function (y) { return C.room(y.s) && C.wings(y.b, 'lt', +C.x[0]); }); } });
  kind('pSelf', 'pink', .8, 'when a rival lays eggs, lay 1 here.', [function (C) { C.say('+' + C.lay(C.me(), 1) + ' egg'); }], { on: 'eggs', can: room });
  kind('pNectar', 'pink', .6, 'when a rival gains nectar, gain 1 nectar.', [function (C) { C.food('nectar', 1); C.say('+1 nectar'); }], { on: 'nectar' });

  var PPX = { K: K, FW: FW, HW: HW, NW: NW };
  root.PPX = PPX;
  if (typeof module !== 'undefined') module.exports = PPX;
})(typeof window !== 'undefined' ? window : globalThis);
