/* Crown City Smash game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g || !g.pl) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, step: g.step, active: g.active, human: !!(g.pl[g.active] && g.pl[g.active].human), seed: g.seed, over: !!g.over, rolls: g.rolls, dice: (g.dice || []).map(function (d) { return d.f + (d.t ? '*' : '') + (d.fz ? '#' : ''); }), market: g.market,
        players: g.pl.map(function (p) { return { seat: p.i, monster: p.m, hp: p.hp, vp: p.vp, en: p.en, alive: p.alive, human: !!p.human }; }),
        lastLog: (g.log || []).slice(0, 5).map(function (l) { return l.t; }) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  /* legal = what the human at the table can tap now: each entry is the data-* set uiAct/gameAct takes */
  function legal() {
    if (typeof UI !== 'undefined' && UI.wait) return [{ i: 0, move: { goOn: 1 }, label: 'tap to go on after a rival' }];
    var L = [], add = function (m, l) { L.push({ i: L.length, move: m, label: l }); };
    if (typeof G === 'undefined' || !G || !G.pl || G.winner) return L;
    var c = UI.choice;
    if (c) { if (c.who !== undefined && !isHuman(c.who)) return L; (c.options || []).forEach(function (o) { add({ opt: o.k, cid: c.cid }, o.l); }); if (c.cancel) add({ opt: 'x', cid: c.cid }, 'cancel'); return L; }
    if (!humanTurn() || UI.busy) return L;
    var p = cur();
    if (G.phase === 'roll') {
      G.dice.forEach(function (d, k) { if (!d.fz && !d.t) add({ die: k }, 'toggle keep die ' + (k + 1) + ' (' + d.f + ')'); });
      if (G.rolls > 0) add({ act: 'reroll' }, 'reroll the unkept dice');
      add({ act: 'resolve' }, 'resolve the dice');
    } else if (G.phase === 'buy') {
      G.market.forEach(function (id, k) { if (canBuy(p, k)) add({ card: k }, 'buy ' + id); });
      if (p.en >= 2 && G.market.length) add({ act: 'sweep' }, 'sweep the market (2 energy)');
      add({ act: 'end' }, 'end turn');
    }
    actionsFor(p).forEach(function (a) { if (!a.dis) add({ act: a.a }, a.l); });
    return L;
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'moves available to the human now: [{i, move}] (move = {die}|{card}|{act}|{opt, cid})', move: '{index} or {move}: apply through gameAct (the UI tap path)', newGame: '{players?, seed?}: start a solo game like the title screen' } };
    if (name === 'legal') return legal();
    if (name === 'move') { var L = legal(), m = args.move || (L[args.index] && L[args.index].move); if (!m) throw new Error('no such legal move'); if (m.goOn) aiGoOn(1); else gameAct(m, G.active); return { applied: m }; }
    if (name === 'newGame') {
      if (args.seed !== undefined) setSeed(args.seed);
      UI.n = args.players || UI.n || 4; UI.firstGame = false; UI.intro = false; UI.adv = false; UI.coach = -1; UI.freeze = false; UI.tour = false; UI.tipSeen = {}; UI.info = false;
      newGame('solo'); render(); return { ok: true };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();
// the one and only first draw of the title: every game script (tutor.js, campaign.js, paint.js ...) has run by now
TITLE_READY=true;tutMenus();render();
