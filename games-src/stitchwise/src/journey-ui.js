// ---------- Stitchwise journey at the table (window.JY): one stop of the 30, played with the normal game and its stop rule ----------
// Loaded last. Uses window.JOURNEY (journey.json), window.JYC (journey-core.js), and the page's newGame, finish, showStart (ES5, like its neighbours).
var JY = (function () {
  'use strict';
  var KEY = 'sw_journey';
  function progress() { var s = null; try { s = localStorage.getItem(KEY); } catch (e) { } return JYC.load(s); }
  function stopOf(i) { return JOURNEY.stops[i] || null; }
  var JYX = {
    progress: progress,
    stop: stopOf,
    // i is the 0-based stop index; opt: {seed, easier}
    play: function (i, opt) {
      opt = opt || {};
      var stop = stopOf(i), P = stop ? JYC.setup(progress(), i, opt) : null;
      if (!P) return null;
      var cast = P.cast || { name: stop.rival || 'Computer', style: null };
      var camp = {
        id: 'j' + i, jy: i, boss: P.boss,
        goal: { type: 'rule', text: P.rule ? P.text : '' },   // no rule, no goal line
        twist: null,
        opponent: { name: cast.name, cast: P.rival, portrait: 'portrait-' + P.rival + '.webp', aiLevel: aiSkill(P.k, P.style) }
      };
      var keepLvl = UI.lvl;   // the normal game keeps its string level; the rival's skill lives in camp only
      newGame('story', { camp: camp, rule: P.rule, tool: P.tool, first: P.first, seed: opt.seed });
      UI.lvl = keepLvl;
      return G;
    },
    // the stop's game is over: the normal result for now; Continue goes to the title
    end: function (g) {
      showResult({ after: function () { $('#rs').hidden = true; UI.camp = null; G = null; UI.started = false; showStart(); } });
    }
  };
  return JYX;
})();
window.JY = JY;
