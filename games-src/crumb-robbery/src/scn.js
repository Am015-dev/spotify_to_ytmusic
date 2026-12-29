// The Great Crumb Robbery for the test tools (shell/gx-scenario.js): how to open the table without playing, and moments that must work.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Bree');
  // a real modal window (showModal) makes the page behind it inert: the text and cover checks look at the window only
  var W = function () { var d = document.querySelector('#win'), f = function () { ['#game', '#title'].forEach(function (s) { document.querySelector(s).toggleAttribute('data-gx-skip', d.open); }); }; new MutationObserver(f).observe(d, { attributes: true, attributeFilter: ['open'] }); };
  document.addEventListener('DOMContentLoaded', W);
  var up = function () { return typeof GAME !== 'undefined' && !!GAME.S.view && !!document.querySelector('[data-go]'); };
  GXS.boardOpen = function () { GAME.start({ seats: 4, seed: 5, level: 'easy' }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  GXS.add({ id: 'cr-title', name: 'Title', ask: 'Do you know how to start?', seed: 5, when: up, setup: function () { }, checks: [{ kind: 'visible', sel: '[data-go=first]', name: 'First game' }] });
  GXS.add({ id: 'cr-plan', name: 'My first plan', ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: GXS.boardOpen, checks: [{ kind: 'visible', sel: '#line', name: 'the line' }, { kind: 'visible', sel: '#hand [data-g]', name: 'a card' }] });
})();
