/* State and moves for the dev tools. Only with ?dev=1. */
(function () {
  if (new URLSearchParams(location.search).get('dev') !== '1') return;
  window.GXDEV_GAME = function () { var g = CC.g; if (!g) return { summary: { screen: 'title' } }; return { summary: { mission: g.G.m, level: g.opt.level, round: g.G.round, phase: g.G.phase, ask: g.q && g.q.k, seed: g.opt.seed, over: g.G.over }, save: CC_ENGINE.save(g) }; };
  window.GXDEV_ACT = async function (name, a) { a = a || {}; if (name === 'list') return { actions: { legal: 'options of the open question', move: '{index}', newGame: '{seed, mission, level}' } }; if (name === 'newGame') { CCTable.begin(a); return { ok: true }; } if (!CC.g || !CC.g.q) throw new Error('no game running'); if (name === 'legal') return CC.g.q.opts; if (name === 'move') { CCTable.act(a.index); return { applied: a.index }; } throw new Error('unknown action ' + name); };
})();
