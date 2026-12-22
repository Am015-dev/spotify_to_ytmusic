/* Gloamwar game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, turn: g.turn, seed: g.rs, win: g.win || null, over: g.phase === 'over',
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  setInterval(function () {   // phone: the dev Bug tabs sit side by side on the mat strip's left end, off the coach card
    var bs = document.querySelectorAll('.gxdev-btn'), mat = document.getElementById('t2mat'), ph = innerWidth < 900 || innerWidth < innerHeight || window.PH && PH.on, rim = window.PH && PH.on && document.getElementById('t2rim'), r = rim ? { top: rim.getBoundingClientRect().bottom + 6, height: 40 } : mat && mat.getBoundingClientRect();   // phone turn screen: under the meters, clear of the sheet
    [].forEach.call(bs, function (b, k) { if (ph && r && r.height) { b.style.top = Math.round(r.top) + 'px'; b.style.height = Math.round(r.height) + 'px'; b.style.left = (k * 42 + (window.PH && PH.on && !PH.wide() ? 82 : 0)) + 'px'; } else { b.style.top = b.style.height = b.style.left = ''; } });
  }, 500);
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (apply)', newGame: '{side?, level?}: startGame' } };
    if (name === 'newGame') { startGame({ side: args.side, level: args.level }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var di = window.DIR && DIR.inAct, r0 = render, p0 = playEvents; if (window.DIR) DIR.inAct = true; render = function () { }; playEvents = function () { return 0; }; try { apply(m); } finally { render = r0; playEvents = p0; if (window.DIR) DIR.inAct = di; } return { applied: m }; }   // dev bots skip the director's staged animation; the board redraws on the driver's next step (apply schedules it), so a bot's lookahead costs no DOM work
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();
