/* The first game "The Stolen Bell": the real game with the whole table from the first second; nothing is hidden or locked. Only the top of the stacks is set.
   A stage says what is explained now: 1 the aim, walk and strike, 2 the dark beyond the edge, 3 encounters and cards for once. A rule is told when it first matters, two a turn at most. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./data.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, F = {};
function top(a, L) { L.slice().reverse().forEach(function (k) { a.splice(a.indexOf(k), 1); a.push(k); }); }   // the first of L is drawn first
F.newGame = function (seed) { var G = E.newGame({ seed: seed || 1 + Date.now() % 1e9, lvl: 'easy', first: 1, heroes: [{ id: 'fighter', ctl: 'me' }, { id: 'cleric', ctl: 'ai' }], tut: { stage: 1, said: {} }, set: function (G, put) {
    put.mon('viper', 6, 1, 0); G.heroes[0].x = 1; G.heroes[0].y = 2; G.heroes[1].x = 3; G.heroes[1].y = 2;
    top(G.mon, ['cultist', 'archer', 'newt', 'brute', 'viper', 'digger']); top(G.encD, ['bolt', 'hurry', 'dream', 'heat', 'arrow']); top(G.tr, ['salve', 'sword1', 'amulet', 'charm']);
    var rest = G.stack.filter(function (t) { return ['bell', 't11', 't14', 't03', 't01', 't13', 't09'].indexOf(t) < 0; }); G.stack = ['t11', 't14', 't03', 't01', 't13', 't09', 'bell'].concat(rest); } }); return G; };
// called when a hero's turn begins or a monster falls; answers with the line that ends the stage, or null
F.check = function (G) { var t = G.tut; if (!t || G.over) return null;
  var b = Object.keys(G.stat.beat).reduce(function (a, k) { return a + G.stat.beat[k]; }, 0), h = G.heroes[0], lost = E.maxhp(h) - h.hp;
  if (t.stage === 1 && b) { t.stage = 2; return { nm: 'Beyond the edge', did: 'The viper is beaten.' + (lost ? ' You lost ' + lost + ' heart' + (lost === 1 ? '' : 's') + '.' : ''), now: 'The bell lies in the dark: open tiles until you find it.' }; }
  if (t.stage === 2 && G.stat.tiles >= 2 && G.cur === 0 && G.phase === 'hero' && !G.act.mv && !G.act.atk) { t.stage = 3; return { nm: 'The mountain is awake', did: 'You and Anselm found ' + G.stat.tiles + ' tiles and beat ' + b + ' monster' + (b === 1 ? '' : 's') + '.', now: 'Skrit will be stronger than all of them. Keep a card for him.' }; }
  return null; };
// rules, each once, when it first matters: at = what is pointed at
function my(G) { return G.phase === 'hero' && G.cur === 0; }
F.RULES = [
  { id: 'aim', if: function (G) { return my(G) && !G.act.mv && !G.act.atk; }, t: 'Find the bell, beat Chief Skrit. First the viper: touch it.', at: '#goal,.fig[data-f^=m]' },
  { id: 'hit', if: function (G, u) { return u.tgt; }, t: function (G, u) { return u.q ? 'Card +' + u.q.b + ', its armour ' + u.ac(u.q.m) + ': a throw of ' + u.q.need + ' hits.' : 'Throw the die.'; }, at: '#die' },
  { id: 'two', if: function (G, u) { return !u.tgt && my(G) && G.act.mv === 1 && !G.act.atk && E.legal(G).some(function (m) { return m.tg; }); }, t: 'Walk and strike, in any order. Touch the red ring.', at: '.fig.tgt' },
  { id: 'surge', if: function (G) { return my(G) && G.heroes.some(function (h) { return h.hp < E.maxhp(h); }); }, t: 'At 0 hearts a hero uses one bottle. None left: lost.', at: '#pSurge' },
  { id: 'xp', if: function (G) { return my(G) && E.xp(G) >= 5; }, t: '5 experience from beaten monsters buy off one encounter card.', at: '#pXp' },
  { id: 'edge', if: function (G) { return my(G) && (G.tut.stage > 1 || E.canTile(G).length > 0); }, t: 'Green marks an open edge. Stand there and end: new tile.', at: '#pTiles' },
  { id: 'enc', if: function (G) { return my(G) && G.act.mv + G.act.atk > 0 && !E.canTile(G).length; }, t: 'No new tile this turn? Then an encounter card comes.', at: '#pEnc' },
  { id: 'mine', if: function (G) { return my(G) && !G.act.mv && !G.act.atk && G.heroes[0].cards.some(function (c) { return D.MON[c.k]; }); }, t: function (G) { var m = D.MON[G.heroes[0].cards.filter(function (c) { return D.MON[c.k]; })[0].k]; return (E.legal(G).some(function (q) { return q.tg; }) ? 'Strike a red ring or walk' : 'Walk') + '. Then ' + (m.villain ? '' : 'the ') + m.nm + ' acts.'; }, at: '#foes' },
  { id: 'once', if: function (G) { return my(G) && G.tut.stage > 1; }, t: 'A card marked "once" works once in the whole adventure.', at: '.card .once' },
  { id: 'waits', if: function (G) { return my(G) && E.deck(G.heroes[0]).some(function (k) { var p = D.POW[k]; return !p.atk && !p.sure && p.when && p.when !== 'hero'; }); }, t: 'A card that says waits is played when its moment comes.', at: '.card .wt' }
];
F.rule = function (G, u) { var t = G.tut; if (!t) return null; var now = F.RULES.filter(function (q) { return t.said[q.id] === G.turn; }), L = F.RULES.filter(function (q) { return (!t.said[q.id] && now.length < 2 || t.said[q.id] === G.turn) && q.if(G, u); }), r = L.filter(function (q) { return !t.said[q.id]; })[0] || L[L.length - 1]; if (r) t.said[r.id] = G.turn; return r && Object.assign({}, r, { t: typeof r.t === 'function' ? r.t(G, u) : r.t }); };
if (N) module.exports = F; else root.HBF = F;
})(typeof window !== 'undefined' ? window : globalThis);
