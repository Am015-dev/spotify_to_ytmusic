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
  kind('pFeed', 'pink', .7, function (x) { return 'after a rival’s food turn, take 1 ' + fw(x) + '.'; }, feed(), { on: 'food', late: 1 });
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

  // ==================== x3 ====================
  // what one player of the table may do in answer to a power: asked with their own mat and hand (t.h is empty, C.p is the guest)
  function guests(K, x) { return function (C) { C.all().forEach(function (s) { C.guest(K, s, typeof x === 'function' ? x(C) : x); }); }; }
  var eggy = function (C) { return C.birds().filter(function (y) { return y.s.eggs > 0; }); };
  kind('guestTuck', 'none', 0, '', [function (C) { var l = inRow(row0(C))(C); if (!l.length || !C.p.hand.length) return 'stop'; C.ask('tuck a hand card behind a bird of your ' + HW[C.x[0]] + '?', C.hand().concat([NO]), 'give'); },
    function (C) { if (C.v.a.no) return 'stop'; C.v.id = C.v.a.id; C.v.a = null; var l = inRow(row0(C))(C); if (l.length === 1) { C.v.a = cellO(l[0]); return; } C.ask('behind which bird?', l.map(cellO), 'tuckat'); }, function (C) { C.tuckCard(C.v.id, [C.v.a.h, C.v.a.c]); }]);
  kind('guestStore', 'none', 0, '', [function (C) { var l = inRow(row0(C, 1))(C); if (!l.length || !C.mine(C.x[0]).length) return 'stop'; C.ask('store 1 ' + FW[C.x[0]] + ' of yours on which bird of your ' + HW[C.x[1]] + '?', l.map(cellO).concat([NO]), 'tuckat'); }, function (C) { if (C.v.a.no) return 'stop'; C.spend(C.x[0]); C.cache(C.x[0], 1, [C.v.a.h, C.v.a.c]); }]);
  kind('guestSwap', 'none', 0, '', [function (C) {   // give one thing for another: x = [card | egg | food, what]
    var g = C.x[0], o = g === 'card' ? C.hand() : g === 'egg' ? eggy(C).map(cellO) : C.mine(g).map(function (f) { return { f: f }; }); if (!o.length || (C.x[1] === 'egg' && !C.birds().some(function (y) { return C.room(y.s); }))) return 'stop';
    C.ask('give 1 ' + (g === 'card' ? 'hand card' : g === 'egg' ? 'egg' : FW[g]) + (C.x[1] === 'egg' ? ' to lay 1 egg?' : C.x[1] === 'card' ? ' to draw 1 card?' : ' for 1 ' + FW[C.x[1]] + '?'), o.concat([NO]), 'give'); },
    function (C) { var a = C.v.a, w = C.x[1]; if (a.no) return 'stop'; if (a.f) C.spend(a.f); else if (a.h != null) C.takeEgg(a); else C.discard(a.id); if (w === 'egg') C.eggs(1); else if (w === 'card') C.deck(1); else C.food(w, 1); }]);
  kind('guestRoll', 'none', 0, '', [function (C) { C.ask('throw a die and gain what it shows?', [{ w: 'Throw it', y: 1 }, NO], 'get'); }, function (C) { if (C.v.a.no) return 'stop'; C.v.a = null; var f = C.faceFoods(C.throwDice(1)[0]); if (f.length === 1) { C.food(f[0], 1); return 'stop'; } C.ask('gain which one?', f.map(function (k) { return { f: k }; }), 'get'); }, function (C) { C.food(C.v.a.f, 1); }]);
  kind('guestBonus', 'none', 0, '', [function (C) {   // pay any 2 of food, eggs and cards for a new bonus card
    if (C.v.a) { var a = C.v.a; if (a.no) return 'stop'; if (a.f) C.spend(a.f); else if (a.h != null) C.takeEgg(a); else C.discard(a.id); C.v.n = (C.v.n || 0) + 1; C.v.a = null; }
    if (C.v.n >= 2) return; var o = C.mine('*').map(function (f) { return { f: f }; }).concat(eggy(C).map(cellO), C.hand()); if (!C.v.n && C.mine('*').reduce(function (n, f) { return n + C.p.food[f]; }, 0) + eggy(C).reduce(function (n, y) { return n + y.s.eggs; }, 0) + C.p.hand.length < 2) return 'stop';
    C.ask(C.v.n ? 'give one more thing.' : 'give 2 things (food, eggs, cards) for a new bonus card?', C.v.n ? o : o.concat([NO]), 'give'); return 'again'; }].concat(bonus(2, 1)));
  // rolls that may be pushed: throw n dice up to 3 times, store 1 for each lucky throw; one bad throw loses all of it
  kind('push', 'brown', 1.1, function (x) { return 'throw ' + (+x[0] === 1 ? '1 die' : x[0] + ' dice') + ' up to 3 times: store each ' + fw(x.slice(1)) + '. A miss loses all.'; }, [function (C) {
    var v = C.v, a = v.a; v.k = v.k || 0; v.got = v.got || []; v.a = null; if (a && a.no) { v.got.forEach(function (f) { C.cache(f, 1); }); C.hunted(); C.say('stored ' + v.got.length); return 'stop'; }
    var l = C.throwDice(+C.x[0]), f = C.x.slice(1).filter(function (k) { return C.hits(l, k); })[0]; v.k++;
    if (!f) { C.say(v.got.length ? 'missed: ' + v.got.length + ' lost' : 'no luck'); return 'stop'; } v.got.push(f);
    if (v.k >= 3) { v.a = { no: 1 }; return 'again'; } C.ask('lucky: ' + v.got.length + ' so far. Throw again? A miss loses all.', [{ w: 'Throw again', y: 1 }, { no: 1, w: 'Stop: store ' + v.got.length }], 'push'); return 'again'; }], { hunt: 1 });
  kind('pushDraw', 'brown', 1.1, function (x) { return 'turn up 1 to 3 cards. Wings under ' + x[0] + ' cm in all? Tuck them.'; }, [function (C) {
    var v = C.v, a = v.a; v.ids = v.ids || []; v.a = null; if (!(a && a.no)) { var id = C.top(); if (id) { v.ids.push(id); C.seen(id); } else a = { no: 1 }; }
    var w = v.ids.reduce(function (n, id) { return n + (C.B[id].fl ? 0 : C.B[id].ws); }, 0);
    if (w < +C.x[0] && v.ids.length < 3 && !(a && a.no)) { C.ask(C.name(v.ids[v.ids.length - 1]) + ', ' + w + ' cm so far. Another card?', [{ w: 'One more', y: 1 }, { no: 1, w: 'Stop: tuck ' + v.ids.length }], 'pushw'); C.G.q.d.sum = w; return 'again'; }
    if (w < +C.x[0] && v.ids.length) { v.ids.forEach(function (id) { C.tuckCard(id, null, 1); }); C.hunted(); C.say('tucked ' + v.ids.length); } else { v.ids.forEach(function (id) { C.toss(id); }); C.say('too wide: ' + w + ' cm'); } v.ids = []; return 'stop'; }], { hunt: 1 });
  kind('rollStore', 'brown', .7, function (x) { return 'throw ' + x[0] + ' dice. Any ' + FW[x[1]] + '? Store 1 here.'; }, [function (C) { if (C.hits(C.throwDice(+C.x[0]), C.x[1])) { C.cache(C.x[1], 1); C.hunted(); C.say('stored 1 ' + C.x[1]); } else C.say('no luck'); }], { hunt: 1 });
  kind('rollBank', 'brown', .9, function (x) { return 'may take 1 ' + FW[x[1]] + ' off this card. Then throw ' + x[0] + ' dice: a ' + FW[x[1]] + '? Store 1.'; }, [function (C) { if (C.s.cf && C.s.cf[C.x[1]] > 0) C.ask('take 1 ' + C.x[1] + ' off this bird into your supply?', [{ w: 'Take it', y: 1 }, { w: 'Leave it', y: 0 }], 'bank'); else C.v.a = { y: 0 }; },
    function (C) { if (C.v.a.y) { C.s.cf[C.x[1]]--; C.s.cache--; C.food(C.x[1], 1); } if (C.hits(C.throwDice(+C.x[0]), C.x[1])) { C.cache(C.x[1], 1); C.hunted(); C.say('stored 1 ' + C.x[1]); } else C.say('no luck'); }], { hunt: 1 });
  kind('rollGift', 'brown', .9, function (x) { return 'throw ' + (+x[0] === 1 ? '1 die' : x[0] + ' dice') + ': store a ' + FW[x[1]] + '. Then all may swap a card for one.'; }, [function (C) { if (C.hits(C.throwDice(+C.x[0]), C.x[1])) { C.cache(C.x[1], 1); C.hunted(); C.say('stored 1 ' + C.x[1]); } else C.say('no luck'); guests('guestSwap', function (D) { return ['card', D.x[1]]; })(C); }], { hunt: 1, shared: 1, aut: 1 });
  kind('rollRow', 'brown', .9, function (x) { return 'a die for each bird in your ' + HW[x[0]] + '. A ' + FW[x[1]] + '? Gain or store it.'; }, [function (C) { if (!C.hits(C.throwDice(inRow(row0(C))(C).length), C.x[1])) { C.say('no luck'); return 'stop'; } C.hunted(); C.ask('store the ' + C.x[1] + ' here for 1 point, or keep it?', [{ w: 'Store it', y: 1 }, { w: 'Keep it', y: 0 }], 'store'); }, function (C) { if (C.v.a.y) C.cache(C.x[1], 1); else C.food(C.x[1], 1); C.say('+1 ' + C.x[1]); }], { hunt: 1 });
  kind('rollEggs', 'brown', 1, function (x) { return 'throw a die per bird with an egg in your ' + HW[x[0]] + ', gain 1 of them.'; }, [function (C) { var l = C.throwDice(inRow(row0(C))(C).filter(function (y) { return y.s.eggs; }).length), o = {}; l.forEach(function (d) { C.faceFoods(d).forEach(function (f) { o[f] = 1; }); }); C.ask('gain which food?', Object.keys(o).map(function (f) { return { f: f }; }), 'get'); }, function (C) { C.food(C.v.a.f, 1); C.say('+1 ' + C.v.a.f); }], { can: function (C) { return inRow(row0(C))(C).some(function (y) { return y.s.eggs; }); } });
  kind('eachRoll', 'brown', .8, 'every player may throw a die and gain the food it shows.', [function (C) { guests('guestRoll', [])(C); C.say('everyone may throw a die'); }], { shared: 1, aut: 2 });
  kind('tRodentRush', 'teal', 1.2, 'throw all 5 dice, up to 3 times. 3 rodents? Draw 2 bonus cards, keep 1. Then new dice.', [function (C) {
    var v = C.v, a = v.a; v.a = null; v.k = v.k || 0; v.r = v.r || 0; if (!(a && a.no)) { var l = C.throwDice(5 - v.r); v.r += l.filter(function (d) { return C.faceFoods(d).indexOf('rodent') >= 0; }).length; v.k++; }
    if (v.r < 5 && v.r < 3 && v.k < 3) { C.ask(v.r + ' rodents. Throw the other dice again?', [{ w: 'Throw again', y: 1 }, { no: 1, w: 'Stop' }], 'get'); return 'again'; } C.reset(); if (v.r < 3) { C.say(v.r + ' rodents: not enough'); return 'stop'; } C.hunted(); }].concat(bonus(2, 1)), { hunt: 1, bonus: 1 });
  // food
  kind('gainOne', 'brown', 1.1, function (x) { return 'gain 1 ' + fw(x) + '.'; }, [function (C) { C.ask('gain which food?', C.x.map(function (f) { return { f: f }; }), 'get'); }, function (C) { C.food(C.v.a.f, 1); C.say('+1 ' + C.v.a.f); }]);
  kind('feedStore', 'brown', 1, function (x) { return 'take 1 ' + fw(x) + ' from the feeder to store here or keep.'; }, feed(null, { store: 'may' }));
  kind('feedKeep', 'brown', .9, function (x) { return 'store 1 ' + fw(x) + ' from the feeder here.'; }, feed(null, { store: 'must' }));
  kind('ifFed', 'brown', .7, function (x) { return 'a ' + FW[x[0]] + ' from the feeder this turn? Gain 1 ' + FW[x[1]] + '.'; }, [function (C) { if (C.fed(C.x[0])) { C.food(C.x[1], 1); C.say('+1 ' + C.x[1]); } else { C.later('lateFed', {}, C.x); C.say('waits for a ' + C.x[0]); } }]);
  kind('lateFed', 'none', 0, '', [function (C) { if (C.fed(C.x[0])) { C.food(C.x[1], 1); C.say('+1 ' + C.x[1]); } }]);
  kind('tuckFeed', 'brown', 1.2, function (x) { return 'tuck 1 hand card to take 1 ' + fw(x) + '.'; }, tuckHand(1).concat(feed()), { flock: 1, can: function (C) { return C.p.hand.length > 0; } });
  kind('wStealBoth', 'white', 1, function (x) { return 'take 1 ' + FW[x[0]] + ' from each neighbour. Each of them then gains any 1 food.'; }, [function (C) { var n = 0; C.sides('LR').forEach(function (s) { if (!C.has(s, C.x[0])) return; n++; C.food(C.x[0], 1); if (C.G.pl[s].auto) return; C.G.pl[s].food[C.x[0]]--; C.wish(s, 1); }); C.say('+' + n + ' ' + C.x[0]); }], { aut: 1 });
  kind('tEggFood', 'teal', 1.1, function (x) { return '1 grub or seed for every 3 eggs in your ' + HW[x[0]] + '. Store up to 2.'; }, [function (C) {
    var v = C.v; if (v.n == null) { v.n = Math.floor(inRow(row0(C))(C).reduce(function (a, y) { return a + y.s.eggs; }, 0) / 3); v.st = 0; v.all = v.n; if (!v.n) { C.say('fewer than 3 eggs there'); return 'stop'; } }
    if (v.a) { if (v.f) { if (v.a.y) { C.cache(v.f, 1); v.st++; } else C.food(v.f, 1); v.f = null; v.n--; } else { v.f = v.a.f; if (v.st >= 2) { C.food(v.f, 1); v.f = null; v.n--; } } v.a = null; }
    if (v.f) { C.ask('store the ' + v.f + ' here for 1 point, or keep it?', [{ w: 'Store it', y: 1 }, { w: 'Keep it', y: 0 }], 'store'); return 'again'; }
    if (!v.n) { C.say('+' + v.all + ' food'); return 'stop'; } C.ask('gain which food?', [{ f: 'grub' }, { f: 'seed' }], 'get'); return 'again'; }]);
  // eggs
  kind('wLayColOther', 'white', 1.3, function (x) { return 'lay ' + eggsW(x[0]) + ' on each other bird in this column.'; }, [function (C) { var n = 0; C.birds().forEach(function (y) { if (!C.isMe(y) && C.inCol(y, C.c)) n += C.lay(y, +C.x[0]); }); C.say('+' + n + ' eggs'); }]);
  kind('layColOther', 'brown', .8, 'lay 1 egg on another bird in this column.', [function (C) { C.eggs(1, C.birds().filter(function (y) { return !C.isMe(y) && C.inCol(y, C.c); })); C.say('lays 1 egg above or below'); }], { can: function (C) { return C.birds().some(function (y) { return !C.isMe(y) && C.inCol(y, C.c) && C.room(y.s); }); } });
  kind('pNestOver', 'pink', 1, function (x) { return 'when a rival lays eggs, lay 1 on a ' + NW[x[0]] + ' nest, up to ' + x[1] + ' too many.'; }, [function (C) { C.eggs(1, C.birds().filter(function (y) { return !C.isMe(y) && C.nestIs(y.b, C.x[0]); }), null, +C.x[1]); C.say('lays 1 egg'); }], { on: 'eggs', can: function (C) { return C.birds().some(function (y) { return !C.isMe(y) && C.nestIs(y.b, C.x[0]); }); } });
  kind('pWingOver', 'pink', 1, function (x) { return 'when a rival lays eggs, lay 1 on wings under ' + x[0] + ' cm, up to ' + x[1] + ' too many.'; }, [function (C) { C.eggs(1, C.birds().filter(function (y) { return !C.isMe(y) && C.wings(y.b, 'lt', +C.x[0]); }), null, +C.x[1]); C.say('lays 1 egg'); }], { on: 'eggs', can: function (C) { return C.birds().some(function (y) { return !C.isMe(y) && C.wings(y.b, 'lt', +C.x[0]); }); } });
  kind('tColEggs', 'teal', 1.1, 'lay 1 egg here for each other bird with an egg in this column.', [function (C) { var n = C.birds().filter(function (y) { return !C.isMe(y) && C.inCol(y, C.c) && y.s.eggs; }).length; C.say('+' + C.lay(C.me(), n) + ' eggs'); }], { can: room });
  kind('tLaySides', 'teal', 1.4, 'lay 1 egg on the birds left and right of this one.', [layEach(function (C) { return C.near().filter(function (y) { return y.h === C.h; }); })]);
  kind('tLeftEggs', 'teal', 1.4, 'lay 1 egg here for each bird to its left.', [function (C) { var n = inRow(null)(C).filter(function (y) { return y.c < C.c; }).length; C.say('+' + C.lay(C.me(), n) + ' eggs'); }], { can: room });
  kind('wRowEggs', 'white', 1.3, function (x) { return 'lay 1 egg here for each other bird in your ' + HW[x[0]] + '.'; }, [function (C) { var n = inRow(row0(C))(C).filter(function (y) { return !C.isMe(y); }).length; C.say('+' + C.lay(C.me(), n) + ' eggs'); }]);
  kind('wAllEggs', 'white', 1.8, 'every player lays 2 eggs. You lay 2 more.', [function (C) { C.eggs(4); C.others().forEach(function (s) { C.eggs(2, null, s); }); C.say('everyone lays 2, you 4'); }], { aut: 4 });
  kind('allEggs', 'brown', .9, function (x) { return 'every player lays 1 egg.' + (x[0] ? ' You lay 1 more.' : ''); }, [function (C) { C.eggs(C.x[0] ? 2 : 1); C.others().forEach(function (s) { C.eggs(1, null, s); }); C.say('everyone lays 1 egg'); }], { shared: 1, aut: 2 });
  kind('allSeedEgg', 'brown', 1.2, function (x) { return 'every player gains 1 ' + FW[x[0]] + '. You also lay 1 egg.'; }, [function (C) { C.all().forEach(function (s) { C.food(C.x[0], 1, s); }); C.eggs(1); C.say('everyone +1 ' + C.x[0]); }], { shared: 1, aut: 2 });
  kind('allSwap', 'brown', .8, function (x) { return 'everyone may give 1 ' + (x[0] === 'egg' ? 'egg' : FW[x[0]]) + (x[1] === 'egg' ? ' to lay 1 egg.' : ' to draw 1 deck card.'); }, [function (C) { guests('guestSwap', C.x)(C); C.say('everyone may swap'); }], { shared: 1, aut: 1 });
  kind('fewEggs', 'brown', .8, function (x) { return 'fewer than ' + x[0] + ' eggs on all your birds? Lay 1 egg here.'; }, [function (C) { if (eggy(C).reduce(function (a, y) { return a + y.s.eggs; }, 0) < +C.x[0]) C.say('+' + C.lay(C.me(), 1) + ' egg'); else C.say('too many eggs already'); }], { can: room });
  kind('ifHave', 'brown', .8, function (x) { return 'a ' + FW[x[0]] + ' in your supply? Lay 1 egg here.'; }, [function (C) { if (C.mine(C.x[0]).length) C.say('+' + C.lay(C.me(), 1) + ' egg'); else C.say('no ' + C.x[0]); }], { can: room });
  kind('cardEgg', 'brown', .7, 'put away 1 hand card to lay 1 egg here.', [function (C) { C.ask('put away which card?', C.hand().concat([NO]), 'give'); }, function (C) { if (C.v.a.no) return 'stop'; C.discard(C.v.a.id); C.say('+' + C.lay(C.me(), 1) + ' egg'); }], { cost: 1, can: function (C) { return C.p.hand.length > 0 && room(C); } });
  kind('eggFor', 'brown', .6, function (x) { return 'give 1 egg to gain 1 ' + FW[x[0]] + '.'; }, [function (C) { C.ask('give an egg of which bird?', eggy(C).map(cellO).concat([NO]), 'give'); }, function (C) { if (C.v.a.no) return 'stop'; C.takeEgg(C.v.a); C.food(C.x[0], 1); C.say('+1 ' + C.x[0]); }], { cost: 1, can: function (C) { return eggy(C).length > 0; } });
  kind('yNestChain', 'yellow', 2.5, 'lay 1 egg on each of a group of neighbours with the same nest.', [function (C) {
    var bs = C.birds(), top = []; ['bowl', 'cavity', 'ground', 'platform'].forEach(function (n) { var left = bs.filter(function (y) { return C.nestIs(y.b, n); }); while (left.length) { var g = [left.shift()]; for (var i = 0; i < g.length; i++) left = left.filter(function (y) { if (!C.touch(g[i], y)) return true; g.push(y); return false; }); if (g.filter(function (y) { return C.room(y.s); }).length > top.filter(function (y) { return C.room(y.s); }).length) top = g; } });
    layEach(function () { return top; })(C); }]);   // the group that takes the most eggs
  // cards
  function draws(C) { return C.p.hand.filter(function (id) { return C.v.had.indexOf(id) < 0; }); }
  function drawKeep(count) { return [function (C) { var n = count(C); if (!n) { C.say('no eggs there'); return 'stop'; } C.v.had = C.p.hand.slice(); C.draw(n); }, function (C) { var l = draws(C); if (C.v.a) { l.forEach(function (id) { if (id !== C.v.a.id) C.discard(id); }); C.say('keeps 1 card'); return 'stop'; } if (l.length < 2) { C.say('draws ' + l.length); return 'stop'; } C.ask('keep one of the new cards.', C.hand().filter(function (o) { return l.indexOf(o.id) >= 0; }), 'keep1'); return 'again'; }]; }
  kind('drawRowEggs', 'brown', 1.2, function (x) { return 'draw 1 for each bird with an egg in your ' + HW[x[0]] + ', keep 1.'; }, drawKeep(function (C) { return inRow(row0(C))(C).filter(function (y) { return y.s.eggs; }).length; }));
  kind('drawColEggs', 'brown', 1, 'draw 1 card for each bird with an egg in this column. Keep 1.', drawKeep(function (C) { return C.birds().filter(function (y) { return C.inCol(y, C.c) && y.s.eggs; }).length; }));
  kind('drawIf', 'brown', .9, function (x) { return 'everyone draws 1. The others keep it only if it ' + (x[0] === 'hab' ? 'lives in the ' + HW[x[1]] : 'eats ' + fw(x.slice(1))) + '.'; }, [function (C) { var x = C.x; C.deck(1); C.others().forEach(function (s) { var id = C.topOf(s); if (!id) return; if (x[0] === 'hab' ? C.B[id].h.indexOf(x[1]) >= 0 : x.slice(1).some(function (f) { return C.needs(C.B[id], f); })) C.G.pl[s].hand.push(id); else C.toss(id, s); }); C.say('draws 1'); }], { aut: 2 });
  kind('wAllCards', 'white', 1.6, function (x) { return x[0] === '2' ? 'every player draws 2 deck cards. You draw 1 more.' : 'every player draws 1 deck card and gains 1 grub. You draw 1 more.'; }, [function (C) { C.all().forEach(function (s) { C.deck(+C.x[0], s); if (C.x[1]) C.food(C.x[1], 1, s); }); if (C.x[1]) C.deck(1); else C.draw(1); C.say('everyone draws ' + C.x[0]); }], { aut: 4 });
  kind('cardGift', 'brown', 1, function (x) { return 'give 1 hand card to a rival to ' + (x[0] === 'draw' ? 'draw 2 cards.' : 'lay 2 eggs here.'); }, [function (C) { C.ask('give away which card?', C.hand().concat([NO]), 'give'); }, function (C) { if (C.v.a.no) return 'stop'; C.v.id = C.v.a.id; C.v.a = null; }].concat(rival(), [function (C) { if (C.v.o >= 0) C.take(C.v.id, C.v.o); else C.discard(C.v.id); if (C.x[0] === 'draw') { C.draw(2); C.say('draws 2'); } else C.say('+' + C.lay(C.me(), 2) + ' eggs'); }]), { cost: 1, aut: 2, can: function (C) { return C.p.hand.length > 0 && (C.x[0] === 'draw' || room(C)); } });
  kind('trayDrop', 'brown', .7, function (x) { return 'put away birds for sale. ' + (x[0] === 'hunt' ? 'A hunter' : 'One for the ' + HW[x[0]]) + '? Lay 1 egg here.'; }, [function (C) {
    var v = C.v; if (v.a && !v.a.no) { var id = v.a.id; v.hit = v.hit || (C.x[0] === 'hunt' ? C.isHunter(C.B[id]) : C.B[id].h.indexOf(C.x[0]) >= 0); v.n = (v.n || 0) + 1; C.discard(id); } var stop = v.a && v.a.no; v.a = null; var l = C.tray();
    if (!stop && l.length) { C.ask('put away which bird for sale?', l.concat([v.n ? ENOUGH : NO]), 'drop'); return 'again'; } if (!v.n) return 'stop'; C.fillTray(); C.say(v.hit ? '+' + C.lay(C.me(), 1) + ' egg' : 'new birds for sale'); }]);
  kind('trayMid', 'brown', .9, 'take the middle bird for sale.', [function (C) { var id = C.G.tray[1]; C.take(id); C.say('takes ' + C.name(id)); }], { can: function (C) { return !!C.G.tray[1]; } });
  kind('trayTuck', 'brown', .8, function (x) { return 'tuck a bird for sale that eats ' + fw(x) + ' here.'; }, fromTray(function (C, id) { return C.x.some(function (f) { return C.needs(C.B[id], f); }); }, { tuck: 1 }), { flock: 1 });
  kind('moveOut', 'brown', .6, function (x) { return 'last in its row? Give the card to ' + SIDE[x[0]] + ' to draw 3.'; }, [function (C) {
    var to = C.sides(C.x[0]).filter(function (s) { return !C.G.pl[s].auto; })[0], auto = to == null, p2 = C.G.pl[to]; if (!C.last()) { C.say('not last in its row'); return 'stop'; } C.v.to = auto ? -1 : to;
    var l = C.B[C.id].h.split('').map(function (k) { return 'FGW'.indexOf(k); }).filter(function (h) { return auto || p2.board[h].length < 5; }); if (!l.length) { C.say('no room there'); return 'stop'; } C.ask('move it away and draw 3 cards?', l.map(function (h) { return { m: h, w: 'To their ' + HW['FGW'[h]] }; }).concat([NO]), 'leave'); }, function (C) { if (C.v.a.no) return 'stop'; C.leave(C.v.to, C.v.a.m); C.draw(3); }]);
  // tucks and stores
  kind('eggTuck', 'brown', .7, 'an egg laid here this turn? Tuck 1 deck card here.', [function (C) { if (C.s.e0 != null && C.s.eggs > C.s.e0) { C.tuckTop(1); C.say('tucked 1'); } else C.say('no new egg'); }], { flock: 1 });
  kind('seedOrTuck', 'brown', 1.1, function (x) { return 'gain 1 ' + FW[x[0]] + ', or tuck 1 deck card here.'; }, [function (C) { C.ask('which one?', [{ f: C.x[0] }, { w: 'Tuck 1 card', y: 1 }], 'gift'); }, function (C) { if (C.v.a.f) { C.food(C.v.a.f, 1); C.say('+1 ' + C.v.a.f); } else { C.tuckTop(1); C.say('tucked 1'); } }], { flock: 1 });
  kind('storeTuck', 'brown', 1.3, 'store 1 food of yours on any bird. If you do, you may tuck 1 hand card here.', pay({ f: '*', ask: 'store which food?' }).concat([function (C) { C.v.f = C.v.f || C.lastPaid(); C.ask('store it on which bird?', C.birds().map(cellO), 'tuckat'); }, function (C) { C.cache(C.v.f, 1, [C.v.a.h, C.v.a.c]); C.v.a = null; C.v.n = 0; C.say('stored 1'); }], tuckHand(1), [function (C) { C.say('stored 1, tucked 1'); }]), { cost: 1, flock: 1, can: function (C) { return C.mine('*').length > 0; } });
  kind('storeOrTuck', 'brown', 1.5, 'store 1 food of yours or tuck 1 hand card here. If you do, tuck 1 deck card.', [function (C) { C.ask('store a food or tuck a card?', C.mine('*').map(function (f) { return { f: f }; }).concat(C.hand(), [NO]), 'give'); }, function (C) { var a = C.v.a; if (a.no) return 'stop'; if (a.f) { C.spend(a.f); C.cache(a.f, 1); } else C.tuckCard(a.id); C.tuckTop(1); C.say('2 points here'); }], { cost: 1, flock: 1, can: function (C) { return C.mine('*').length + C.p.hand.length > 0; } });
  function storeOn(list) { return [function (C) {
    var v = C.v, l = list(C); v.k = v.k || 0; if (v.a) { if (v.a.no) { C.say('stored ' + v.k); return 'stop'; } var y = l[v.k]; C.spend(v.a.f); C.cache(v.a.f, 1, [y.h, y.c]); v.k++; v.a = null; }
    if (v.k >= l.length || !C.mine('*').length) { C.say('stored ' + v.k); return 'stop'; } C.ask('store which food on ' + C.name(l[v.k].s.id) + '?', C.mine('*').map(function (f) { return { f: f }; }).concat([v.k ? ENOUGH : NO]), 'bankit'); return 'again'; }]; }
  kind('tStoreRow', 'teal', 1.5, 'store 1 food of yours on each bird in this row.', storeOn(inRow(null)), { can: function (C) { return C.mine('*').length > 0; } });
  kind('tStoreAll', 'teal', 2, 'store 1 food of yours on each of your other birds.', storeOn(function (C) { return C.birds().filter(function (y) { return !C.isMe(y); }); }), { can: function (C) { return C.mine('*').length > 0; } });
  kind('allStore', 'brown', .7, function (x) { return 'everyone may store 1 ' + FW[x[0]] + ' of theirs in their ' + HW[x[1]] + '.'; }, [function (C) { guests('guestStore', C.x)(C); C.say('everyone may store 1'); }], { shared: 1, aut: 1 });
  kind('allTuckStore', 'brown', 1.3, 'in their forest, everyone may tuck 1 hand card and may store 1 berry of theirs.', [function (C) { C.all().forEach(function (s) { C.guest('guestTuck', s, ['F']); C.guest('guestStore', s, ['berry', 'F']); }); C.say('everyone may tuck and store'); }], { shared: 1, flock: 1, aut: 2 });
  // the end of a round
  kind('tFourAll', 'teal', 1.6, 'used all 4 actions? Gain any food, lay 1 egg, draw 1 deck card.', [function (C) { C.wish(C.seat, 1); C.eggs(1); C.deck(1); C.say('food, egg and card'); }], { can: function (C) { return C.fourWays(); } });
  kind('tFourFood', 'teal', 1.2, 'used all 4 actions? Gain any 2 food.', [function (C) { C.wish(C.seat, 2); C.say('+2 food'); }], { can: function (C) { return C.fourWays(); } });
  kind('tEggDraw', 'teal', 1.5, function (x) { return 'draw 1 deck card for every 3 eggs in your ' + HW[x[0]] + '. Then tuck up to 2 hand cards here.'; }, [function (C) { var n = Math.floor(inRow(row0(C))(C).reduce(function (a, y) { return a + y.s.eggs; }, 0) / 3); C.deck(n); C.v.d = n; C.say('draws ' + n); }].concat(tuckHand(2), [function (C) { C.say('draws ' + C.v.d + ', tucked ' + C.v.n); }]), { flock: 1 });
  kind('tDrawTuck', 'teal', 1.6, function (x) { return 'draw 2 deck cards. Then tuck ' + (x[0] === 'may' ? 'up to ' : '') + '2 hand cards here.'; }, [function (C) { C.deck(2); C.v.m = 2; C.say('draws 2'); }, function (C) { var v = C.v; if (v.a) { if (v.a.no) return 'stop'; C.tuckCard(v.a.id); v.m--; v.a = null; C.say('draws 2, tucked ' + (2 - v.m)); } if (!v.m || !C.p.hand.length) return 'stop'; C.ask('touch a hand card to tuck it for 1 point.', C.hand().concat(C.x[0] === 'may' ? [ENOUGH] : []), 'give'); return 'again'; }], { flock: 1 });
  kind('tFive', 'teal', 1.7, function (x) { return 'turn up 5 deck cards. Keep 1, tuck 1' + (x[0] ? ', give 1 to a rival' : '') + '.'; }, [function (C) { C.v.o = -1; }].concat(rival().map(function (f) { return function (C) { return C.x[0] ? f(C) : undefined; }; }), [function (C) { C.v.ids = fromDeck(5)(C).filter(Boolean); C.v.j = 0; }, function (C) {
    var v = C.v, jobs = ['keep', 'tuck'].concat(C.x[0] && v.o >= 0 ? ['give'] : []); if (v.a) { var id = v.a.id, j = jobs[v.j]; v.ids.splice(v.ids.indexOf(id), 1); if (j === 'keep') C.take(id); else if (j === 'tuck') C.tuckCard(id, null, 1); else C.take(id, v.o); v.a = null; v.j++; }
    if (v.j >= jobs.length || !v.ids.length) { v.ids.forEach(function (id) { C.toss(id); }); v.ids = []; C.say('kept 1, tucked 1'); return 'stop'; } C.ask({ keep: 'keep one card.', tuck: 'tuck one card for 1 point.', give: 'give one card away.' }[jobs[v.j]], v.ids.map(function (id) { return { id: id, z: 1 }; }), jobs[v.j] === 'keep' ? 'get' : 'give'); return 'again'; }]), { flock: 1, aut: 0 });
  kind('tHuntAll', 'teal', 2, 'use the brown powers of all your other hunters.', [function (C) { var l = C.birds().filter(function (y) { return !C.isMe(y) && C.isHunter(y.b) && C.power(y.s.id).col === 'brown'; }); l.forEach(function (y) { C.useAt(y.h, y.c); }); C.say(l.length + ' hunters go out'); }], { hunt: 1, can: function (C) { return C.birds().some(function (y) { return !C.isMe(y) && C.isHunter(y.b) && C.power(y.s.id).col === 'brown'; }); } });
  // bonus cards
  kind('wBonusMany', 'white', 2.4, function (x) { return 'draw ' + x[0] + ' bonus cards and keep 1.'; }, bonus(function (C) { return +C.x[0]; }, 1), { bonus: 1 });
  kind('wBonusAll', 'white', 2, 'draw 2 bonus cards, keep 1. The others may pay any 2 things for it.', bonus(2, 1).concat([function (C) { C.others().forEach(function (s) { C.guest('guestBonus', s, []); }); }]), { bonus: 1, aut: 1 });
  kind('wScoreNow', 'white', 2.6, function (x) { return 'store the points of a bonus card here as ' + FW[x[0]] + (x[1] ? ', then swap that card.' : '. It counts again at the end.'); }, [function (C) { C.ask('score which bonus card now?', C.p.bonus.map(function (id) { return { b: id }; }).concat([NO]), 'get'); }, function (C) { if (C.v.a.no) return 'stop'; var b = C.v.a.b, n = C.bonusPts(b); if (n) C.cache(C.x[0] === '*' ? (C.p.bonus.indexOf('pellets') >= 0 ? 'fish' : 'seed') : C.x[0], n); if (C.x[1]) { C.dropBonus(b); C.bonusTop(1).forEach(function (id) { C.keepBonus(id); }); } C.say('stored ' + n); }], { bonus: 1, can: function (C) { return C.p.bonus.length > 0; } });
  kind('yBorrow', 'yellow', 3, function (x) { return 'score one bonus card of ' + SIDE[x[0]] + ' as if it were yours.'; }, [function (C) { var s = C.sides(C.x[0])[0], q = C.G.pl[s], l = q.auto ? C.v.ids = C.v.ids || C.bonusTop(2) : q.bonus; if (!l.length) { C.say('no card to borrow'); return 'stop'; } C.ask('score which card as yours?', l.map(function (id) { return { b: id }; }), 'get'); }, function (C) { C.p.extra = (C.p.extra || []).concat([C.v.a.b]); (C.v.ids || []).forEach(function (id) { C.G.bdisc.push(id); }); C.say('+' + C.bonusPts(C.v.a.b) + ' points'); }], { bonus: 1 });
  // powers of others, more birds
  kind('wCopyWhite', 'white', 1.5, 'use a “when played” power of a neighbour.', [function (C) { var l = C.whites(); if (!l.length) { C.say('nothing to copy'); return 'stop'; } C.ask('copy which bird?', l.map(function (id) { return { id: id, z: 1 }; }).concat([NO]), 'copy'); }, function (C) { if (C.v.a.no) return 'stop'; C.useWhite(C.v.a.id); C.say('copies ' + C.name(C.v.a.id)); }]);
  kind('wPlayLess', 'white', 1.6, function (x) { return 'play another bird in your ' + HW[x[0]] + ' for 1 ' + FW[x[1]] + ' or 1 egg less.'; }, [function (C) { C.play2(row0(C), { less: C.x[1] }); C.say('may play another bird'); }], { can: function (C) { return C.canPlay(row0(C), 0, C.x[1]); } });
  kind('wDrawTuck', 'white', 1.7, function (x) { return 'draw ' + x[0] + ' cards, tuck ' + x[1] + ' of them here.'; }, [function (C) { C.v.had = C.p.hand.slice(); C.v.m = +C.x[1]; C.draw(+C.x[0]); }, function (C) { var v = C.v; if (v.a) { C.tuckCard(v.a.id); v.m--; v.a = null; } var l = draws(C); if (!v.m || !l.length) { C.say('tucked ' + (+C.x[1] - v.m)); return 'stop'; } C.ask('tuck which of the new cards?', C.hand().filter(function (o) { return l.indexOf(o.id) >= 0; }), 'give'); return 'again'; }], { flock: 1 });

  // how many tokens the solo rival gets when a power of mine gives it something (box x3): 2 for each thing, 1 if it would have to pay
  var AUT = { share: 2, allFood: 2, allDraw: 2, layAll: 2, wFan: 2, steal: 2, drawTwo: 2, allPick: 2, bothDraw: 2, bothGain: 2, bothEgg: 2, allGain: 2, giftEgg: 2, resetGift: 2, friendReset: 2, drawGive: 2, tuckAll: 2, tuckEggs: 2, allEggFood: 1, halfSeed: 2, giveNectar: 2 };
  Object.keys(AUT).forEach(function (k) { if (K[k]) K[k].aut = AUT[k]; });

  var PPX = { K: K, FW: FW, HW: HW, NW: NW, AUT: AUT };
  root.PPX = PPX;
  if (typeof module !== 'undefined') module.exports = PPX;
})(typeof window !== 'undefined' ? window : globalThis);
