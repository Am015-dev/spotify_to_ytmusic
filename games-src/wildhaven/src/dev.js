/* Wildhaven game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var G = window.WHP && WHP.game(); if (!G) return { summary: { screen: 'no game (title or menu)' } };
    var t = G.pend[G.pend.length - 1] || {}, st = {}; try { st = WHP.state(); } catch (e) { }
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: t.k || null, toMove: WH.toMove(G), active: G.cur, turn: G.turn, seed: G.seed, over: !!G.over, scn: G.scn ? G.scn.id : null,
        step: window.WHT ? WHT.step() : null, view: window.WHT ? WHT.view() : null, caption: window.WHT ? WHT.caption() : null,
        selected: st.U || null, prompt: st.step || st.prompt || null, aiThinking: !!st.ai,
        players: G.pl.map(function (p, i) { return { seat: i, name: G.seats[i] && G.seats[i].name, money: p.money, appeal: p.appeal, cons: p.cons, rep: p.rep, hand: p.hand }; }),
        lastLog: G.log.slice(-5) }, G: full };
  };
})();
