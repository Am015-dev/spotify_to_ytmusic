/* The staged first game "The Stolen Bell": the real rules from the first touch; only the start of the stacks is set, and what comes later is not on the table yet.
   Stage 1 walk and strike, 2 the dark beyond the edge, 3 the mountain wakes (to the end). Texts: two rules a stage, told when they first matter. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./data.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, F = {};
F.HIDE = ['grit', 'again', 'lunch', 'rush'];
function top(a, L) { L.slice().reverse().forEach(function (k) { a.splice(a.indexOf(k), 1); a.push(k); }); }   // the first of L is drawn first
F.newGame = function (seed) { var G = E.newGame({ seed: seed || 1 + Date.now() % 1e9, lvl: 'easy', first: 1, heroes: [{ id: 'fighter', ctl: 'me' }, { id: 'cleric', ctl: 'ai' }], tut: { stage: 1, quiet: 1, shut: 1, alone: 1, noloot: 1, said: {} }, set: function (G, put) {
    put.mon('viper', 6, 1, 0); G.heroes[0].x = 1; G.heroes[0].y = 2; G.heroes[1].x = 3; G.heroes[1].y = 3;
    top(G.mon, ['cultist', 'archer', 'newt', 'brute', 'viper', 'digger']); top(G.encD, ['bolt', 'hurry', 'dream', 'heat', 'arrow']); top(G.tr, ['salve', 'sword1', 'amulet', 'charm']);
    var rest = G.stack.filter(function (t) { return ['bell', 't11', 't14', 't03', 't01', 't13', 't09'].indexOf(t) < 0; }); G.stack = ['t11', 't14', 't03', 't01', 't13', 't09', 'bell'].concat(rest); } }); G.hide = F.HIDE.slice(); return G; };
// called when a hero's turn begins or a monster falls; answers with the line that ends the stage, or null
F.check = function (G) { var t = G.tut; if (!t || G.over) return null;
  if (t.stage === 1 && !G.mons.length) { t.stage = 2; delete t.shut; delete t.alone; delete t.noloot; G.hide = ['grit', 'again', 'lunch']; G.act = { mv: 0, atk: 0, walk: 0, free: 0, loot: 0, adj: [] };   // a fresh turn: walking and striking had used it up, and nothing was left to touch
    return { nm: 'Beyond the edge', did: 'The viper is beaten. You lost ' + (E.maxhp(G.heroes[0]) - G.heroes[0].hp) + ' hit points.', now: 'Anselm comes along. New: the dark.' }; }
  if (t.stage === 2 && G.stat.tiles >= 2 && G.cur === 0 && G.phase === 'hero' && !G.act.mv && !G.act.atk) { t.stage = 3; delete t.quiet; G.hide = []; var b = Object.keys(G.stat.beat).reduce(function (a, k) { return a + G.stat.beat[k]; }, 0); return { nm: 'The mountain wakes', did: 'Two tiles found, ' + b + ' monster' + (b === 1 ? '' : 's') + ' beaten.', now: 'New: encounters, and your once-only cards.' }; }
  return null; };
// rules, each once, when it first matters: at = what is pointed at
F.RULES = [
  { id: 'walk', s: 1, if: function (G) { return G.phase === 'hero' && !G.act.walk; }, t: 'The Coal Viper blocks the way. Touch a lit space next to it.', at: '.cell' },
  { id: 'hit', s: 1, if: function (G, u) { return u.tgt; }, t: 'The die plus 11 must reach its armour, 13. Throw!', at: '#die' },
  { id: 'edge', s: 2, if: function (G) { return G.phase === 'hero' && G.cur === 0 && !G.mons.length; }, t: 'Green spaces lie at an open edge. End there: new tile.', at: '#pTiles' },
  { id: 'mine', s: 2, if: function (G) { return G.phase === 'hero' && G.cur === 0 && G.heroes[0].cards.length > 0; }, t: 'Its card lies with you: it acts after each of your moves.', at: '#foes' },
  { id: 'enc', s: 3, if: function (G) { return G.phase === 'hero' && G.cur === 0; }, t: 'No new tile this turn, or a black arrow: an encounter comes.', at: '#pEnc' },
  { id: 'surge', s: 3, if: function (G) { return G.phase === 'hero' && G.cur === 0 && G.heroes.some(function (h) { return h.hp <= 3; }); }, t: 'At 0 a hero needs a surge. None left: all is lost.', at: '#pSurge' }
];
F.rule = function (G, u) { var t = G.tut; if (!t) return null; var r = F.RULES.filter(function (q) { return q.s === t.stage && !(t.said[q.id] && t.said[q.id] < G.turn) && q.if(G, u); }).sort(function (a, b) { return (t.said[a.id] ? 1 : 0) - (t.said[b.id] ? 1 : 0); })[0]; if (r) t.said[r.id] = t.said[r.id] || G.turn; return r; };
if (N) module.exports = F; else root.HBF = F;
})(typeof window !== 'undefined' ? window : globalThis);
