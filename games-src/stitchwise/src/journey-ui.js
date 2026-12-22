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
        opponent: { name: cast.nick || cast.name, cast: P.rival, portrait: 'portrait-' + P.rival + '.webp', aiLevel: aiSkill(P.k, P.style) }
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

// ---------- step 41: marks on the quilt, told events, rule points (wraps the page's functions; ES5)
(function () {
  'use strict';
  // a note over the quilt for 2.2 s (#jynote, role status, at most 9 words)
  var noteT = 0;
  function note(txt) {
    var words = String(txt).split(/\s+/); if (words.length > 9) txt = words.slice(0, 9).join(' ');
    var n = document.getElementById('jynote');
    if (!n) { n = document.createElement('div'); n.id = 'jynote'; n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); document.body.appendChild(n); }
    n.textContent = txt; n.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(function () { n.classList.remove('on'); }, 2200);
  }
  // rain, pattern, rows, finish, mend and tool events of the last move become one label each
  var NOTE = {
    rain: function (e) { return 'Rain! ' + nameOf(e.s) + ' loses ' + (e.cells || []).length + ' squares.'; },
    pat: function (e) { return nameOf(e.s) + ' completes the pattern: +' + e.pts + '.'; },
    rows: function (e) { return nameOf(e.s) + ' fills ' + e.n + ' row' + (e.n === 1 ? '' : 's') + ': +' + e.pay + ' buttons.'; },
    finish: function (e) { return nameOf(e.s) + ' reaches the end first.'; },
    mend: function (e) { return nameOf(e.s) + ' mends a torn square.'; },
    tool: function (e) { return nameOf(e.s) + ' uses a tool.'; }
  };
  function notesFor(evs) {
    var out = [];
    (evs || []).forEach(function (e) { if (NOTE[e.k]) out.push(NOTE[e.k](e)); });
    return out;
  }

  // rain squares stay wet until that player's rain has passed (rx.rain set when the token passed R.rain.at)
  function wetCells(s) {
    var R = G && G.rule; if (!R || !R.rain || !G.rx) return {};
    var set = {}; if (G.rx.rain[s]) return set;
    swMap(R.rain.cells).forEach(function (i) { set[i] = 1; });
    return set;
  }
  function patCells(s) {
    var R = G && G.rule; if (!R || !R.pat || !G.rx) return {};
    if (G.rx.pat[s] != null) return {};
    var set = {}; swMap(R.pat.cells).forEach(function (i) { set[i] = 1; }); return set;
  }
  // pcol survives negative numbers (no cloth for them: a plain cloth 0)
  var pcol0 = pcol;
  pcol = function (pid) { if (typeof pid !== 'number' || pid < 0) return pcol0(0); return pcol0(pid); };

  // the quilt: -2 squares get class off, pattern squares not covered yet class pat, rain squares class wet
  var quiltEl0 = quiltEl;
  quiltEl = function (seat, cls) {
    var q = quiltEl0(seat, cls);
    if (!G || !G.board || !G.board[seat]) return q;
    var qs = q.querySelectorAll('.qc'), pat = patCells(seat), wet = wetCells(seat);
    for (var i = 0; i < 81 && i < qs.length; i++) {
      var c = qs[i], v = G.board[seat][i];
      if (v === -2) c.classList.add('off');
      if (pat[i] && (v === -1 || v === 99)) c.classList.add('pat');
      if (wet[i] && v === -1) c.classList.add('wet');   // still empty: the rain has not passed yet
    }
    return q;
  };

  // after each move: one label over the quilt for the newest event
  var afterMove0 = afterMove;
  afterMove = function () {
    try {
      var n = (G && G.ev) ? notesFor(G.ev) : [];
      if (n.length) note(n[n.length - 1]);
    } catch (e) { }
    afterMove0();
  };
  window.JYNOTE = note;
})();
