/* Hoardbreakers state and moves for the dev tools (shell/gx-devreport.js, gate-wide.js). Dev builds only (?dev=1). */
(function () {
  if (new URLSearchParams(location.search).get('dev') !== '1') return;
  window.GXDEV_GAME = function () { var G = HB.state(); if (!G) return { summary: { screen: 'no game (title or menu)' } }; return { summary: { phase: G.phase, turn: G.turn, hero: G.cur, surges: G.surges, over: G.over, stage: G.tut && G.tut.stage, seed: G.seed }, G: JSON.parse(JSON.stringify(G)) }; };
  window.GXDEV_ACT = async function (name, a) { a = a || {}; if (name === 'list') return { actions: { legal: 'my legal moves [{i, move}]', move: '{index} or {move}', newGame: '{seed?, first?}' } };
    if (name === 'newGame') { if (a.first) HB.first(a.seed); else HB.start({ seed: a.seed }); return { ok: true }; } if (!HB.state()) throw new Error('no game running');
    if (name === 'legal') return HB.legal().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = HB.legal(), m = a.move || L[a.index]; if (!m) throw new Error('no such legal move'); HB.act(m); return { applied: m }; } throw new Error('unknown action ' + name); };
})();
