/* Wildhaven windows (global WHW): Rules book (rules.js), Words glossary (#glossbtn -> glossd),
   Menu (#menubtn -> setd). Built on the shell drawers (GX.drawer / GX.settings); the data-gx buttons in body.html open them. */
var WHW = (function () {
  'use strict';
  var N = function () { return window.WH_NAMES || {}; };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function speedGet() { try { return localStorage.getItem('wh-speed') || 'tap'; } catch (e) { return 'tap'; } }
  function speedSet(v) { try { localStorage.setItem('wh-speed', v); } catch (e) { } }
  function closeAll() { try { GX.close(); } catch (e) { } }
  function actName(k) { return (N().actions && N().actions[k]) || k; }
  function bName(k, fb) { return (N().buildings && N().buildings[k]) || fb; }

  // ------------------------------------------------------------------ glossary (glossary + abilities + icons + tracks, with search)
  var ABIL = (N().abilityText) || {};   // generated definitions (names.js); X = the number on the card
  ABIL.Echo = 'Put a Double token on the action card named on this card: next time you may do that action twice.';   // four cards, four different action cards
  var TRACKS = {
    'Appeal': 'Your main score track, 0 to 113. Pays income at each break.',
    'Conservation': 'Your conservation track, 0 to 41. Each point is worth 2 appeal at the end (3 above 10).',
    'Reputation': 'Your reputation track, 1 to 9 (15 with Cards side II). Sets which display folders you may take from.',
    'Break': 'The break track. When the marker reaches the end, the break happens.',
    'X-token': 'A spare token: +1 strength per token spent, or take one as your whole turn.'
  };
  var ALL = null;
  function entries() {
    if (ALL) return ALL;
    var out = [], g = N().glossary || {}, a = N().abilities || {}, ic = N().icons || {}, seen = {};
    Object.keys(g).forEach(function (k) { out.push({ term: k, text: String(g[k] || ''), kind: 'Word' }); seen['w:' + k.toLowerCase()] = 1; });
    var doneAb = {};
    Object.keys(a).forEach(function (k) {
      var name = String(a[k]);
      if (doneAb[name]) return; doneAb[name] = 1;
      out.push({ term: name, text: (ABIL[name] || 'Animal ability.') + (/\bX\b(?!-)/.test(ABIL[name] || '') ? ' (X = the number on the card.)' : ''), kind: 'Ability' });
    });
    Object.keys(ic).forEach(function (k) {
      var name = String(ic[k]);
      out.push({ term: name, text: name.toLowerCase() + ' icon: counts for cards and projects that ask for ' + name.toLowerCase() + '.', kind: 'Icon' });
    });
    Object.keys(TRACKS).forEach(function (t) {
      if (!seen['w:' + t.toLowerCase()]) out.push({ term: t, text: TRACKS[t], kind: 'Track' });
    });
    out.sort(function (x, y) { return x.term.localeCompare(y.term); });
    ALL = out;
    return out;
  }
  function define(term) {
    var t = String(term == null ? '' : term).trim().toLowerCase();
    if (!t) return '';
    var list = entries();
    for (var i = 0; i < list.length; i++) if (list[i].term.toLowerCase() === t) return list[i].text;
    return '';
  }
  function glossBody() {
    var body = el('div', 'wh-gloss'), q = el('input', 'wh-gq'), list = el('dl', 'wh-gl'), none = el('p', 'wh-gn', 'No match.');
    q.type = 'search'; q.placeholder = 'Search words'; q.setAttribute('aria-label', 'Search words');
    none.hidden = true;
    var all = entries();
    function draw() {
      var s = q.value.trim().toLowerCase(), n = 0;
      list.innerHTML = '';
      all.forEach(function (e) {
        if (s && (e.term + ' ' + e.text).toLowerCase().indexOf(s) < 0) return;
        n++;
        var dt = el('dt', 'wh-gt', e.term); dt.appendChild(el('span', 'wh-gk', e.kind));
        list.appendChild(dt); list.appendChild(el('dd', 'wh-gd', e.text));
      });
      none.hidden = n > 0;
    }
    q.addEventListener('input', draw);
    body.appendChild(q); body.appendChild(list); body.appendChild(none);
    draw();
    return body;
  }

  // ------------------------------------------------------------------ menu (GX.settings)
  function tableRows(S) {   // tabletop: everything that is not on the table lives in a window from here
    var bx = el('button', 'gx-sb', 'Boxes and cards'); bx.type = 'button'; bx.setAttribute('data-a', 'boxes'); S.appendChild(GX.row('Box by box', [bx]));
    if (!(window.WHT && WHT.on())) return;
    var b = function (lab, fn) { var x = el('button', 'gx-sb', lab); x.type = 'button'; x.onclick = function () { closeAll(); setTimeout(function () { try { fn(); } catch (e) { } }, 60); }; return x; };
    S.appendChild(GX.row('Windows', [b('Scores', function () { WHP.sheetWin(); }), b('Scenario card', function () { WHT.scnWin(); }), b('Game log', function () { WHT.logWin(); }), b('Words', function () { var g = document.querySelector('#glossbtn'); if (g) g.click(); })]));
    if (window.WHJ && WHJ.open) S.appendChild(GX.row('Journey', [b('Journey map', function () { WHJ.open(); })]));
  }
  function menuOpts() {
    return {
      id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', function () { GXR.open(); }], ['Practise one rule', function () { closeAll(); try { WHL.listWin(); } catch (e) { } }],
        ['New game', function () { closeAll(); try { WHP.newGame(WHP.opts()); } catch (e) { } }, true], ['Leave', function () { closeAll(); try { WHP.title(); } catch (e) { } }]]; },
      game: function (S) {
        tableRows(S);
      },
      sound: function (S) {
        var on = !(window.WHSFX && WHSFX.muted && WHSFX.muted());
        S.appendChild(GX.row('Game sound', GX.onoff(on, function (v) { if (window.WHSFX) WHSFX.mute(!v); }, 'Game sound'), 'Card, build and turn sounds'));
      },
      help: function (S) { var w = el('button', 'gx-sb', 'Watch how to play'); w.type = 'button'; w.onclick = function () { WHV.open(); }; S.appendChild(GX.row('Two short films', [w])); },
      speed: function (S) {
        var cur = speedGet();
        if (window.WHT && WHT.on()) { S.appendChild(GX.row('Speed', GX.seg([['tap', 'Tap'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']], cur, function (v) { speedSet(v); }, 'Rival move speed'), 'Tap: the rival waits for you after each step')); return; }
        S.appendChild(GX.row('Opponent turns', GX.seg([['tap', 'Tap'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']], cur, function (v) { speedSet(v); }, 'Opponent turn speed'),
          'Tap to continue waits for you after each rival move'));
      },
      about: { name: 'Wildhaven', version: 'M2', text: 'The pictures are a picture book, drawn for this game.' }
    };
  }

  // open the Rules book (rules.js) at the subject whose name starts with `name` (the sentence line and refusals point here)
  function page(name) {
    if (!window.GXR) return;
    var n = String(name || '').toLowerCase(), B = WH_RULEBOOK(), p = B.filter(function (x) { return x.id === name; })[0] || B.filter(function (x) { return x.sec.toLowerCase().indexOf(n) === 0; })[0];
    GXR.open((p || B[0]).id);
  }
  // ------------------------------------------------------------------ boot
  var done = false;
  function init() {
    if (done || typeof GX === 'undefined') return;
    done = true;
    try { GX.drawer('glossd', 'Words', glossBody(), false); } catch (e) { }
    try { GX.settings(menuOpts()); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else setTimeout(init, 0);

  return { init: init, page: page, gloss: glossBody, entries: entries, define: define, speed: speedGet, setSpeed: speedSet };
})();
