/* Wildhaven windows (global WHW): Rules book (#rulesbtn -> rulesd), Words glossary (#glossbtn -> glossd),
   Menu (#menubtn -> setd). Built on the shell drawers (GX.drawer / GX.settings); the data-gx buttons in body.html open them. */
var WHW = (function () {
  'use strict';
  var N = function () { return window.WH_NAMES || {}; };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function speedGet() { try { return localStorage.getItem('wh-speed') || 'tap'; } catch (e) { return 'tap'; } }
  function speedSet(v) { try { localStorage.setItem('wh-speed', v); } catch (e) { } }
  function closeAll() { try { GX.close(); } catch (e) { } }
  function actName(k) { return (N().actions && N().actions[k]) || k; }

  // ------------------------------------------------------------------ rules book (our own plain words)
  var RULES = [
    ['Goal', [
      'Grow the best zoo. Your score is appeal plus conservation points, shown on the result screen.',
      'Appeal and conservation are two meters on the tracks panel. The game ends when they meet.'
    ]],
    ['Your turn', [
      'Each turn, pick one of your five action cards. Its slot number is its strength.',
      'X-tokens add +1 strength each when you spend them. Skip with an X-token to take one instead of acting.'
    ], 'actions'],
    ['Animals', [
      'Pay an animal\'s cost in money and place it in an empty enclosure it fits.',
      'Animals bring appeal and some have abilities. Read the ability words in Words.'
    ]],
    ['Build', [
      'Build pieces on empty map hexes. The total size you build is limited by strength.',
      'Kiosks earn money at each break from neighbouring occupied enclosures; keep kiosks 3 apart.',
      'Pavilions give a little appeal. Some hexes give a one-off bonus when you build on them.'
    ]],
    ['Cards', [
      'Draw from the deck, or take a card from the display.',
      'Reputation sets which display folders you may take from: your folder and all lower ones.'
    ]],
    ['Association', [
      'Spend a helper on one task: reputation, a partner zoo, a university, a conservation project, or a donation.',
      'Helpers return at each break.'
    ]],
    ['Sponsors', [
      'Play a sponsor card whose level fits your strength, or take money instead.',
      'Sponsors give appeal, money or other effects. Read the card text.'
    ]],
    ['Break', [
      'The break marker moves along its track. When it reaches the end: hand limit applies, helpers return, the display shifts and income is paid.'
    ]],
    ['Game end and scoring', [
      'The game ends when appeal and conservation meet.',
      'Your score comes from appeal and conservation. The result screen shows each player\'s totals.'
    ]]
  ];

  function rulesBody() {
    var body = el('div', 'wh-rules');
    RULES.forEach(function (s) {
      var h = el('h3', 'wh-rh', s[0]); body.appendChild(h);
      if (s[2] === 'actions') {
        var ul = el('ul', 'wh-rl');
        [['animals', 'Place animals into enclosures.'], ['build', 'Build pieces on the map, total size up to strength.'],
          ['cards', 'Draw or take cards from the display.'], ['assoc', 'One association task worth up to strength.'],
          ['sponsors', 'Play a sponsor up to its level, or take money.']].forEach(function (a) {
          var li = el('li'); li.appendChild(el('b', '', actName(a[0]) + ': ')); li.appendChild(document.createTextNode(a[1])); ul.appendChild(li);
        });
        body.appendChild(ul);
      }
      s[1].forEach(function (t) { body.appendChild(el('p', 'wh-rp', t)); });
    });
    return body;
  }

  // ------------------------------------------------------------------ glossary (glossary + abilities, with search)
  function entries() {
    var out = [], g = N().glossary || {}, a = N().abilities || {};
    Object.keys(g).forEach(function (k) { out.push({ term: k, text: String(g[k] || ''), kind: 'Word' }); });
    Object.keys(a).forEach(function (k) {
      var v = a[k]; var text = typeof v === 'string' ? v : String((v && (v.text || v.desc || v.description)) || '');
      out.push({ term: k, text: text, kind: 'Ability' });
    });
    out.sort(function (x, y) { return x.term.localeCompare(y.term); });
    return out;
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
  function menuOpts() {
    return {
      id: 'setd', title: 'Menu',
      game: function (S) {
        var nw = el('button', 'gx-sb', 'New game'); nw.type = 'button';
        nw.onclick = function () { closeAll(); try { WHP.newGame(WHP.opts()); } catch (e) { } };
        var tt = el('button', 'gx-sb', 'Title'); tt.type = 'button';
        tt.onclick = function () { closeAll(); try { WHP.title(); } catch (e) { } };
        S.appendChild(GX.row('Game', [nw, tt]));
      },
      sound: function (S) {
        var on = !(window.WHSFX && WHSFX.muted && WHSFX.muted());
        S.appendChild(GX.row('Game sound', GX.onoff(on, function (v) { if (window.WHSFX) WHSFX.mute(!v); }, 'Game sound'), 'Card, build and turn sounds'));
      },
      speed: function (S) {
        var cur = speedGet();
        S.appendChild(GX.row('Opponent turns', GX.seg([['tap', 'Tap to continue'], ['normal', 'Normal'], ['fast', 'Fast']], cur, function (v) { speedSet(v); }, 'Opponent turn speed'),
          'Tap to continue waits for you after each rival move'));
      },
      about: { name: 'Wildhaven', version: 'M1', text: 'Art reused from the shelf; see credits.' }
    };
  }

  // ------------------------------------------------------------------ boot
  var done = false;
  function init() {
    if (done || typeof GX === 'undefined') return;
    done = true;
    try { GX.drawer('rulesd', 'Rules', rulesBody(), true); } catch (e) { }
    try { GX.drawer('glossd', 'Words', glossBody(), false); } catch (e) { }
    try { GX.settings(menuOpts()); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else setTimeout(init, 0);

  return { init: init, rules: rulesBody, gloss: glossBody, entries: entries, speed: speedGet, setSpeed: speedSet };
})();
