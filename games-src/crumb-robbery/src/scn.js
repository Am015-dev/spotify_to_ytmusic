// The Great Crumb Robbery for the test tools (shell/gx-scenario.js): how to open the table without playing, and moments that must work.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Bree');
  // a real modal window (showModal) makes the page behind it inert: the text and cover checks look at the window only
  var W = function () { var d = document.querySelector('#win'), f = function () { ['#game', '#title'].forEach(function (s) { document.querySelector(s).toggleAttribute('data-gx-skip', d.open); }); }; new MutationObserver(f).observe(d, { attributes: true, attributeFilter: ['open'] }); };
  document.addEventListener('DOMContentLoaded', W);
  var up = function () { return typeof GAME !== 'undefined' && !!GAME.S.view && !!document.querySelector('[data-go]'); };
  GXS.boardOpen = function () { GAME.start({ seats: 4, seed: 5, level: 'easy' }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  GXS.add({ id: 'cr-title', name: 'Title', ask: 'Do you know how to start?', seed: 5, when: up, setup: function () { }, checks: [{ kind: 'visible', sel: '[data-go=first]', name: 'First game' }] });
  GXS.add({ id: 'cr-plan', name: 'My first plan', ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: GXS.boardOpen, checks: [{ kind: 'visible', sel: '#line', name: 'the line' }, { kind: 'visible', sel: '#hand [data-g]', name: 'a card' }] });
  var two = function () { GAME.start({ seats: 2, seed: 7, level: 'easy', who: ['upshot', 'hush', 'ledger', 'kickback'], fix: { back: [0, 0], rounds: ['s-brake', 's-tunnels', 's-bridge', 's-tin', 'e-tip'] } }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  var mine = function () { var G = GAME.S.G; return { phase: G.phase, hand: G.p[0].hand.length, pile: G.stack.length, cover: G.cover }; }, my = function () { return !!GAME.S.turn; };
  GXS.add({ id: 'cr-two-pick', name: 'Two raccoons: choose a card', ask: 'Do you know what to tap?', group: 'Board', seed: 7, when: up, setup: two,
    checks: [{ kind: 'play', name: 'choose a card', snap: mine, steps: [{ sel: '#hand [data-pick]' }], idle: my, verify: function (a, b) { return a.phase === 'pick' && b.phase === 'plan' && b.hand === 7 || JSON.stringify([a, b]); } }] });
  var coverState = function () {   // built by hand, then taken up like a saved game: my first turn, open, both my pops in hand
    var E = CREngine, G = E.newGame({ seats: 2, seed: 7, who: ['upshot', 'hush', 'ledger', 'kickback'], back: [0, 0], rounds: ['s-brake', 's-tunnels', 's-bridge', 's-tin', 'e-tip'] });
    while (G.phase === 'pick') E.act(G, E.toMove(G), E.legal(G, E.toMove(G))[0]);
    var p = G.p[0]; p.hand = p.hand.concat(p.deck.splice(0)); G.seq[0].s = 0; G.ev = [];
    localStorage.setItem('crumb-robbery-save', JSON.stringify({ G: G, first: null, level: 'easy' })); GAME.resume(); return GXS.wait(function () { return GAME.S.turn; }, 25000);
  };
  GXS.add({ id: 'cr-two-cover', name: 'Two raccoons: cover after a pop', ask: 'Do you know you may lay one more, or skip?', group: 'Board', seed: 7, when: up, setup: coverState,
    checks: [{ kind: 'play', name: 'pop, then skip the second card', snap: mine, steps: [{ sel: '#hand [data-g^=pop]' }, { sel: '[data-lay]' }, { sel: '[data-pass]' }], idle: my, verify: function (a, b) { return b.pile >= 1 && b.cover == null || JSON.stringify([a, b]); } }] });
})();
