/* Rumpus Cup: from the happenings of a match in engine.js (M.ev) to the events of the stage. Pure, no page: fromEngine(ev, {me, round, id, card, fig}).
   me: my side 0 or 1; round: G.round (one card is as strong as the round); id(c): a card's id (G.k[c]); card(id): {name, set, p, fx}; fig(id): which clay figure stands in for it (default below). */
(function (root) { 'use strict';
  // five sets have their own figures; orchestra, toy box and driftwood borrow until theirs are modelled
  var CREW = { kitchen: ['toaster', 'teapot'], attic: ['auntie', 'bucket'], shore: ['cod', 'crab'], weather: ['major', 'intern'], garden: ['pig', 'sheep'] }, ALL = ['toaster', 'teapot', 'auntie', 'bucket', 'crab', 'cod', 'major', 'intern', 'sheep', 'pig'];
  function figure(id, card) { var h = 0, n = card.name; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; var c = CREW[card.set]; return c ? c[card.p >= 4 ? 0 : 1] : ALL[h % 10]; }
  function fromEngine(ev, o) {
    var L = [], val = {}, holder = null, foe = o.foe || 'The rival', side = function (s) { return s === o.me ? -1 : 1; }, C = function (c) { return o.card(o.id(c)); }, N = function (c) { return C(c).name; }, F = function (c) { return (o.fig || function (i) { return figure(i, o.card(i)); })(o.id(c)); }, who = function (s) { return s === o.me ? 'You' : foe; };
    var cut = function (s) { return s.length > 45 ? s.slice(0, 44).replace(/[ ,.]+\S*$/, '') + '.' : s; }, put = function (e) { if (e.text) e.text = cut(e.text); L.push(e); };
    var value = function (c, n) { if (val[c] !== n) { val[c] = n; put({ e: 'add', id: c, n: n }); } };
    ev.forEach(function (e) {
      var s = side(e.side), t;
      switch (e.e) {
        case 'play': val[e.c] = C(e.c).fx === 'round' ? o.round : C(e.c).p; if (e.how === 'open') holder = e.c; put({ e: 'enter', id: e.c, side: s, fig: F(e.c), n: val[e.c], how: e.how === 'open' ? 'raft' : 'attack', text: N(e.c) + (e.how === 'open' ? ' opens on the raft.' : s < 0 ? ' joins your attack.' : ' attacks.') }); break;
        case 'turn': if (holder != null) value(holder, e.need); break;
        case 'bonus': put({ e: 'add', id: e.c, n: (val[e.c] += e.n), text: N(e.c) + ': ' + (e.n > 0 ? '+' : '') + e.n + '.' }); break;
        case 'sum': e.cards.forEach(function (x) { value(x.c, x.sum); }); value(e.raft.c, e.raft.sum); put({ e: 'sum', side: s, got: e.got, need: e.need, ok: e.won, text: e.got + ' against ' + e.need + (e.won ? '. Enough!' : '. Not enough.') }); break;
        case 'knock': put({ e: 'knock', id: e.c, by: e.by[e.by.length - 1] }); break;
        case 'bench': put({ e: 'bench', id: e.c, side: s, fig: F(e.c), place: N(e.c) }); break;
        case 'pushed': put({ e: 'effect', id: e.by, text: N(e.by) + ' pushes ' + N(e.c) + ' away.' }); break;
        case 'raft': holder = e.c; val[e.c] = e.holds; put({ e: 'raft', id: e.c, side: s, n: e.holds, text: N(e.c) + ' holds the raft. Beat ' + e.holds + '.' }); break;
        case 'home': put({ e: 'leave', id: e.c, side: s, text: N(e.c) + ' goes home.' }); break;
        case 'gone': put({ e: 'leave', id: e.c, side: s, text: N(e.c) + ' leaves the cup.' }); break;
        case 'lift': put({ e: 'leave', id: e.c, side: s, text: N(e.c) + ' will come again.' }); break;
        case 'nobench': put({ e: 'effect', id: e.c, text: 'No place left on the bench!' }); break;
        case 'end': t = side(e.winner); put({ e: 'won', side: t, text: (t < 0 ? 'You win. ' : foe + ' wins. ') + (e.why === 'cards' ? 'No cards left.' : 'The bench is full.') }); break;
        case 'fans': put({ e: 'effect', id: e.c, text: who(e.side) + (s < 0 ? ' win ' : ' wins ') + e.n + (e.n === 1 ? ' fan.' : ' fans.') }); break;
        case 'gift': put({ e: 'effect', id: e.by, text: 'A new card for ' + (s < 0 ? 'you.' : 'the rival.') }); break;
        case 'next': put({ e: 'effect', id: e.c, text: N(e.c) + ': next card +' + e.n + '.' }); break;
        case 'peek': put({ e: 'effect', id: e.by, text: N(e.by) + ' sorts the next cards.' }); break;
        case 'start': case 'skip': case 'pass': break;   // nothing to see
        default: throw new Error('adapter: the engine says ' + e.e);
      }
    });
    return L;
  }
  var A = { fromEngine: fromEngine, figure: figure }; if (typeof module !== 'undefined') module.exports = A; else root.RC.adapter = A;
})(this);
