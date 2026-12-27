/* The first game's three stages on the screen: the line in the goal sign, a card before and after each, "I know this".
   The state is G.tut (saved with the game), so "Go on" comes back at the same stage and card. Which stage ends when: first.js */
var HBSTG = (function () { 'use strict';
  var N = ['', 'Walk and strike', 'Beyond the edge', 'The mountain is awake'];
  var NEW = ['', 'New: walk and strike. Goal: beat the viper. To win, find the bell and beat Chief Skrit.',
    'New: tiles beyond the edge. The bell lies on a hidden tile. Goal: open two tiles.',
    'New: encounters and cards used once. Goal: find the bell and beat Chief Skrit.'];
  function name(s) { return 'Stage ' + s + ' of 3: ' + N[s]; }
  function line(G) { return G.tut ? '<span class="stgl">' + name(G.tut.stage) + '</span>' : ''; }
  function card(title, text, btns) {
    var w = document.createElement('div'); w.className = 'hbstg';
    w.innerHTML = '<div class="bigc plain" role="dialog" aria-label="' + title + '"><b class="nm">' + title + '</b><p>' + text + '</p><div class="btns">' + btns.map(function (b) { return '<button type="button" class="btn' + (b[3] || '') + '" id="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div></div>';
    btns.forEach(function (b) { w.querySelector('#' + b[0]).onclick = function (e) { e.stopPropagation(); w.remove(); b[2](); }; });
    w.onclick = function (e) { e.stopPropagation(); }; document.getElementById('hb').appendChild(w);
  }
  // show whatever card is due (t.card: 'open', or the summary of the stage just ended); resolves when the player plays on
  function show(G, keep, redraw) {
    var t = G.tut; if (!t || !t.card || G.over) return Promise.resolve();
    return new Promise(function (go) {
      function step() {
        var s = t.stage; if (!t.card) { keep(); redraw(); return go(); }
        if (t.card === 'open') card(name(s), NEW[s], [['stgGo', 'Start', function () { t.card = ''; step(); }]].concat(s < 3 ? [['stgSkip', 'I know this', function () { t.stage = s + 1; keep(); redraw(); step(); }, ' quiet']] : []));
        else card('Stage ' + (s - 1) + ' done', t.card + ' Next: ' + name(s) + '.', [['stgNext', 'Go on', function () { t.card = 'open'; keep(); step(); }]]);
        keep();
      }
      step();
    });
  }
  return { line: line, show: show };
})();
