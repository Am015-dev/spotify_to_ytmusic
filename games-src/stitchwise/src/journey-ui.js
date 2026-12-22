// ---------- Stitchwise journey at the table (window.JY): one stop of the 30, played with the normal game and its stop rule ----------
// Loaded last. Uses window.JOURNEY (journey.json), window.JYC (journey-core.js), and the page's newGame, finish, showStart (ES5, like its neighbours).
var JY = (function () {
  'use strict';
  var KEY = 'sw_journey';
  function progress() { var s = null; try { s = localStorage.getItem(KEY); } catch (e) { } return JYC.load(s); }
  function save(st) { try { localStorage.setItem(KEY, JYC.save(st)); } catch (e) { } if (window.JYLOOK) JYLOOK(); }
  function stopOf(i) { return JOURNEY.stops[i] || null; }
  var JG = 'sw_jgame';   // the one journey game in progress; never sw_save
  function campOf(i, P, opt) {
    var stop = stopOf(i), cast = P.cast || { name: stop.rival || 'Computer', style: null };
    return {
      id: 'j' + i, jy: i, boss: P.boss,
      goal: { type: 'rule', text: P.rule ? stop.short || P.text : '' },   // no rule, no goal line
      twist: null,
      opponent: { name: cast.nick || cast.name, cast: P.rival, portrait: 'portrait-' + P.rival + '.webp', aiLevel: aiSkill(P.k, P.style) },
      jyopt: { easier: !!(opt && opt.easier), lvl: opt && opt.lvl }   // kept with the saved game, so a resumed rival plays at the same skill
    };
  }
  // the saved game, or null when there is none (or it is not a valid unfinished journey game)
  function readJG() {
    var s = null; try { s = JSON.parse(localStorage.getItem(JG)); } catch (e) { return null; }
    if (!s || s.v !== 1 || !Number.isInteger(s.i) || !stopOf(s.i) || !s.G || s.G.over || !s.G.board || !Array.isArray(s.names)) return null;
    s.opt = s.opt && typeof s.opt === 'object' ? s.opt : {};
    return s;
  }
  // after every move (the page's saveGame calls this for journey games)
  function saveNow() {
    try {
      if (!UI.camp || typeof UI.camp.jy !== 'number' || !G) return;
      if (G.over) { localStorage.removeItem(JG); return; }
      localStorage.setItem(JG, JSON.stringify({ v: 1, i: UI.camp.jy, G: G, names: UI.names, opt: UI.camp.jyopt || {} }));
    } catch (e) { }
  }
  var JYX = {
    progress: progress,
    save: save,
    stop: stopOf,
    saveNow: saveNow,
    // i is the 0-based stop index; opt: {seed, easier}
    play: function (i, opt) {
      opt = opt || {}; if (opt.lvl == null) opt.lvl = progress().lvl;
      var stop = stopOf(i), P = stop ? JYC.setup(Object.assign(progress(), { lvl: opt.lvl }), i, opt) : null;
      if (!P) return null;
      var camp = campOf(i, P, opt);
      var keepLvl = UI.lvl;   // the normal game keeps its string level; the rival's skill lives in camp only
      newGame('story', { camp: camp, rule: P.rule, tool: P.tool, first: P.first, seed: opt.seed });
      UI.lvl = keepLvl;
      saveNow();
      return G;
    },
    // the stop number (0-based) of the saved journey game, or -1
    saved: function () { var s = readJG(); return s ? s.i : -1; },
    // restores the saved journey game exactly as it was after its last move
    resume: function () {
      var s = readJG(); if (!s) return null;
      if (s.opt.lvl == null) s.opt.lvl = progress().lvl;
      var P = JYC.setup(Object.assign(progress(), { lvl: s.opt.lvl }), s.i, s.opt); if (!P) return null;
      var keepLvl = UI.lvl;
      UI.seq++; clearTimeout(UI.tm.ai); endRest();
      UI.camp = campOf(s.i, P, s.opt); UI.mode = 'vs'; UI.tutorial = false; UI.started = true;
      UI.sel = -1; UI.busy = 0; UI.peek = -1; UI.cap = ''; UI.again = ''; UI.flavor = ''; UI.coach = null; UI.lastWho = -1; UI.fast = false; UI.rate = '';
      G = s.G; swUse(G.rule || null); UI.names = s.names; UI.lvl = keepLvl;
      rngUI = swRng((G.seed || 1) + G.turns);
      $('#start').hidden = true; $('#rs').hidden = true;
      AIDELAY = GX.aiDelay(700);
      render(); schedule();
      return G;
    },
    // the name of a tool as its card names it (journey.json)
    toolName: function (id) { var t = (JOURNEY.tools || []).filter(function (x) { return x.id === id; })[0]; return t ? t.name : 'tool'; },
    toolText: function (id) { var t = (JOURNEY.tools || []).filter(function (x) { return x.id === id; })[0]; return t ? t.text : ''; },
    // the stop's game is over: it is written down at once, then the judging, the scene, the end card
    end: function (g) {
      var i = UI.camp.jy, o = UI.camp.jyopt, st = progress(), sc = swStats(g, 0), nick = UI.names[1];
      var r = JYC.finish(st, i, o.easier ? 0 : o.lvl, sc); save(st);
      try { localStorage.removeItem(JG); } catch (e) { }
      showResult({ after: function () {
        STORY.play(JYS.sid(i), sc.won ? 'won' : 'lost', function () {
          $('#rs').hidden = true; UI.camp = null; G = null; UI.started = false; showStart(); JYS.end(i, r, sc, nick);
        }, !sc.won ? undefined : sc.margin <= 5 ? 'close' : sc.margin >= 20 ? 'big' : undefined);
      } });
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
    rain: function (e) { return 'Rain! ' + nameOf(e.s) + (e.s ? ' loses ' : ' lose ') + (e.cells || []).length + ' squares.'; },
    pat: function (e) { return nameOf(e.s) + (e.s ? ' completes' : ' complete') + ' the pattern: +' + e.pts + '.'; },
    rows: function (e) { return nameOf(e.s) + (e.s ? ' fills ' : ' fill ') + e.n + ' row' + (e.n === 1 ? '' : 's') + ': +' + e.pay + ' buttons.'; },
    finish: function (e) { return nameOf(e.s) + (e.s ? ' reaches' : ' reach') + ' the end first.'; },
    mend: function (e) { return nameOf(e.s) + (e.s ? ' mends' : ' mend') + ' a torn square.'; },
    tool: function (e) { return nameOf(e.s) + (e.s ? ' uses' : ' use') + ' the ' + JY.toolName(e.id).toLowerCase() + '.'; }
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

// ---------- step 5: the tool in my bag, and the saved journey game (wraps the page's functions; ES5)
(function () {
  'use strict';
  // after every move a journey game is saved under sw_jgame; the page's own save (sw_save) never runs for a stop
  var saveGame0 = saveGame;
  saveGame = function () { if (UI.camp && typeof UI.camp.jy === 'number') return JY.saveNow(); return saveGame0(); };

  // the tool in my bag lies beside the quilt (on the laptop beside Advance's row): shown on my turn, dim when it cannot be used now
  var render0 = render;
  render = function (fit) {
    render0(fit); var old = $('#jytool'); if (old) old.remove();
    if (!G || G.over || !UI.camp || !G.tool || !G.tool[0] || UI.sel >= 0 || G.pend || !isHuman(swWho(G)) || UI.peek >= 0) return;
    var id = G.tool[0], it = JOURNEY.tools.filter(function (x) { return x.id === id; })[0];
    $('#bd').appendChild(h('button#jytool' + (swToolOk(G, 0) ? '' : '.dim'), { type: 'button', 'data-a': 'jytool', 'data-tool': id, 'aria-label': it.name, 'aria-disabled': swToolOk(G, 0) ? null : 'true' }, h('img', { src: CLOTH.url(it.art, 40), alt: '' }), h('span', it.name.split(' ').pop())));
  };

  // the tool card: name, its one sentence, Use it, Not now
  function toolCard(id) {
    closeToolCard();
    var card = h('div#jytoolcard', { role: 'dialog', 'aria-label': JY.toolName(id) }, h('div.jtc', h('img', { src: CLOTH.url(JOURNEY.tools.filter(function (x) { return x.id === id; })[0].art, 90), alt: '' }), h('h3', JY.toolName(id)), h('p', JY.toolText(id)), h('div.jtcb', h('button.btn.go', { type: 'button', 'data-a': 'jyuse', 'data-tool': id }, 'Use it'), h('button.btn.alt', { type: 'button', 'data-a': 'jynot' }, 'Not now'))));
    document.body.appendChild(card);
  }
  function closeToolCard() { var c = $('#jytoolcard'); if (c) c.remove(); }

  // why a tool cannot be used now (the dim button says it on tap)
  function whyNot(id) {
    if (!G || G.over || G.pend || G.arm) return 'Not now: wait for your turn.';
    if (id === 'square') return G.btn[0] < 3 ? 'Too few buttons: the spare square costs 3.' : 'No empty square to sew on.';
    if (id === 'basket') return G.btn[0] < 1 ? 'Too few buttons: the basket costs 1.' : 'Nothing to move: the basket needs a full ring.';
    if (id === 'thimble' || id === 'needle') return 'Nothing to buy: no patch you could pay or fit.';
    return 'Not now.';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-a=jytool],[data-a=jyuse],[data-a=jynot]'); if (!t) return;
    var a = t.dataset.a;
    if (a === 'jynot') { closeToolCard(); return; }
    if (a === 'jytool') {
      if (t.getAttribute('aria-disabled') === 'true') { window.JYNOTE(whyNot(t.dataset.tool)); return; }
      toolCard(t.dataset.tool); return;
    }
    if (a === 'jyuse') {
      closeToolCard();
      if (!isHuman(swWho(G)) || UI.busy) return;
      if (!swToolOk(G, 0)) { window.JYNOTE(whyNot(t.dataset.tool)); return; }
      act({ t: 'tool' });
    }
  }, true);
})();
