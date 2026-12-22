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
  function bName(k, fb) { return (N().buildings && N().buildings[k]) || fb; }

  // ------------------------------------------------------------------ rules book (plain player wording)
  var RULES = [
    { h: 'How to win', p: [
      'Build a zoo that draws crowds. Animals, buildings and sponsors raise your appeal; conservation projects raise your conservation.',
      'Appeal and conservation both count towards one score. Reach the finish line first and the game ends soon after.',
      'When the game ends, the highest score wins.'
    ] },
    { h: 'Your turn', p: [
      'Stronger card = bigger slot. Pick one of your five action cards: its slot number (the big badge) is its strength, so slot 3 means strength 3. The card then moves to slot 1, and the others slide up and get stronger.',
      'The turn mat beside your board shows where you are in the turn: Pick an action card, Do it, the rival\'s turn, and the Break. Its caption says what to do next or what just happened. A gold ring marks everything that just changed; hold Undo to replay the last move slowly.',
      'Each X-token you spend adds +1 strength to the card you play. Hold at most 5 X-tokens.',
      'After you use a card it moves to slot 1. An upgraded card works on its side II from your next use.',
      'Instead of an action you may take 1 X-token (only while you hold fewer than 5): the card you picked moves to slot 1 and your turn ends. You may not pass.', 'X-tokens never raise Animals or Cards above strength 5.'
    ], table: {
      head: ['Strength', 'Cards side I draw / drop', 'Cards side II draw / drop', 'Animals side I', 'Animals side II'],
      rows: [
        ['1', '1 / 1', '1 / 0', '0', '1'],
        ['2', '1 / 0', '2 / 1', '1', '1'],
        ['3', '2 / 1', '2 / 0', '1', '2'],
        ['4', '2 / 0', '3 / 1', '1', '2'],
        ['5', '3 / 1', '4 / 1', '2', '2']
      ]
    } },
    { h: 'The 5 actions', p: [
      'Animals: pay for an animal and place it in an empty enclosure that is big enough.',
      'Build: put enclosures, kiosks and pavilions on your map. Each space costs 2 money.',
      'Cards: draw cards, or snap one from the display, and push the break marker.',
      'Association: send a helper to sign a partner zoo or university, raise reputation or support a conservation project.',
      'Sponsors: play a sponsor card for lasting icons and effects.'
    ] },
    { h: 'Animals card', p: [
      'Side I: pay the animal\'s cost. Each matching continent icon of a partner zoo you have makes it 3 money cheaper. Meet its conditions, then place it in an empty standard enclosure at least its size. The enclosure must touch enough rock or water.',
      'Special enclosures take animals with the matching icon: the ' + bName('petting', 'petting yard') + ' (3 tokens), the ' + bName('reptile', 'reptile enclosure') + ' (5) and the ' + bName('aviary', 'aviary') + ' (5).',
      'Side II (upgraded): you may also take display cards in reach for money, and at strength 5 you may first gain 1 reputation. Some extra conditions open up.'
    ] },
    { h: 'Build card', p: [
      'Building costs 2 money per space covered.',
      'Side I: build one building no bigger than your strength. Side II: build several different buildings with total size up to your strength, and also the special enclosures and their extra spaces.',
      'A new building must touch one of your buildings (the first one may sit on a border space). No building on rock or water. Kiosks must be 3 spaces apart.',
      'Pavilions give +1 appeal. Covering a bonus space pays its reward. Filling the whole map gives +7 appeal. Each special enclosure can be built once.'
    ] },
    { h: 'Cards card', p: [
      'Break marker moves +2 first. Then snap 1 display card: on side I at strength 5, on side II from strength 3.',
      'Side I draws the number of cards in the table above, then drops the number shown. Side II draws from the deck or the display within your reputation range.'
    ] },
    { h: 'Association card', p: [
      'Tasks cost strength: reputation 2 (gain 2 reputation), partner zoo 3, university 4, conservation project 5.',
      'Side I: one task. Side II: several different tasks within your strength, and one donation after a task. Donation cost goes up: 2, 2, 5, 5, 7, 7, 10, 10, then 12 (2 players: 2, 5, 7, 10, 12).',
      'A second worker on the same task costs 2 workers. The 3rd and 4th partner zoos need side II.',
      'The 2nd partner zoo and the 2nd university upgrade an action card, the 3rd partner zoo wakes a helper. The 4th partner zoo, the 3rd university and the last helper pay conservation on some maps.',
      'Project support: once per project, you may take a free level if you meet its condition. Move a left-edge token to gain its bonus: some pay once, others now and again at every break. Played projects above the board are capped at the player count (at least 2); the oldest is discarded.',
      'Return projects need an enclosure of size 4+, 3 or 2- for their level. Lose the animal\'s appeal first, then gain conservation. The enclosure flips to empty.'
    ] },
    { h: 'Sponsors card', p: [
      'Side I: play one sponsor whose level is at most your strength.',
      'Side II: play several sponsors with total level at most your strength + 1. Sponsors taken from the display in reach give money.',
      'Break option: take money instead. Move the break marker +X and gain X money (2X money on side II).'
    ] },
    { h: 'X-tokens', p: [
      'Spend an X-token to add +1 strength to an action. You can also take one as your whole turn, as described in Your turn.'
    ] },
    { h: 'Sting and Squeeze tokens', p: [
      'They hit zoos with 5 appeal or more. A card never holds two of the same kind, using the card removes them, and so does the break.',
      'Sting lies on the cards in the lowest slots. If your turn removes none while one still lies there, you pay 2 money.',
      'Squeeze lies on the cards in the highest slots. That card has 2 strength less the next time.'
    ] },
    { h: 'Appeal track', p: [
      'Appeal runs from 0 to 113. Your appeal is your main score and pays income at each break.',
      'Appeal income per break: 0 = 5 money, 1 = 6, 2 = 7, 3 = 8, 4 = 9, 5 = 10, 6-7 = 11, 8-9 = 12, 10-11 = 13, 12-14 = 14, 15-17 = 15, 18-20 = 16, 21-23 = 17, 24-26 = 18, 27-29 = 19, 30-33 = 20, 34-37 = 21, 38-41 = 22, 42-45 = 23, 46-49 = 24, 50-54 = 25, 55-59 = 26, 60-64 = 27, 65-69 = 28, 70-74 = 29, 75-79 = 30, 80-84 = 31, 85-89 = 32, 90-94 = 33, 95-99 = 34, 100-104 = 35, 105-109 = 36, 110-113 = 37.'
    ] },
    { h: 'Conservation track', p: [
      'Conservation runs from 0 to 41. Each point is worth 2 appeal at the end (3 each above 10).',
      'Bonuses: at 2 you gain an upgrade or a helper. At 5 and 8 you gain a bonus tile or 5 money. The first player to reach 10 makes everyone discard one final scoring card.'
    ] },
    { h: 'Reputation track', p: [
      'Reputation runs from 1 to 9, or to 15 with Cards side II. Above 15, each step gives 1 appeal.',
      'Bonuses: 5 = upgrade, 8 = helper, 11 = +1 conservation, 12 = X-token, 13 = card, 14 = +1 conservation, 15 = X-token.',
      'Reputation range (which display folders you may take from, folder 1 is cheapest): reputation 1 = folder 1; 2-3 = folders 1-2; 4-6 = folders 1-3; 7-9 = folders 1-4; 10-12 = folders 1-5; 13-15 = folders 1-6.'
    ] },
    { h: 'Break', p: [
      'The break marker moves on the break track: 9, 12 or 15 spaces for 2, 3 or 4 players. The player who moves it gains 1 X-token.',
      'When it reaches the end, in order: hand limit is 3 cards (5 with the university); Double, Sting and Squeeze tokens are removed; helpers return and the board refills; display folders 1 and 2 are discarded; income is paid (appeal, kiosks, sponsors, and uncovered left-edge income spaces); the marker resets.',
      'A kiosk earns 1 money for each neighbouring building: occupied enclosures, special houses (even empty), pavilions and unique buildings; not empty standard enclosures or other kiosks.'
    ] },
    { h: 'Game end and score', p: [
      'Your score = appeal + 2 per conservation up to 10 + 3 per conservation above 10, minus the finish line (114; on the printed tracks it is the lowest appeal space beside your conservation marker).',
      'Think of appeal and conservation as two tracks meeting. Appeal counts up, conservation points count up, and the finish line is the meeting point (114 in a full game). When the total reaches the finish line your score is 0 or more.',
      'The first player whose score reaches 0 at the end of their turn ends the game: every other player takes one more turn. If it happens in a break, everyone takes one more turn.',
      'Ties are broken by the most project supports; if still tied, the win is shared.',
      'Short game (our own house rule, not the printed rules): the game stops after 18 rounds and the most points (appeal + conservation points) wins.'
    ] },
    { h: 'Final scoring cards', p: [
      'You start with 2 final scoring cards. The first time any player reaches 10 conservation, everyone discards one of theirs. If nobody reached 10, at the end everyone keeps the better one.',
      'You score the final card you kept (up to 4 conservation), then sponsors with end-of-game effects score.'
    ] },
    { h: 'Solo mode', p: [
      'You play alone against the clock. The game has six rounds of 7, 6, 5, 4, 3 and 2 turns (27 turns in all).',
      'A break happens after each of the first five rounds.',
      'Start appeal depends on difficulty: easy and normal 20, hard 10, expert 0.',
      'You win if your final score is 0 or more.'
    ] },
    { h: 'Components', p: [
      '128 animal cards, 64 sponsor cards, 32 conservation project cards, 11 final scoring cards, 3 university kinds, 5 partner zoos, 9 bonus tiles and 10 zoo maps.',
      'The zoo deck is the animal, sponsor and non-starting project cards together (212 cards).'
    ] },
    { h: 'Setup', p: [
      'Everyone starts with 25 money, 0 conservation and reputation 1. Appeal starts at 0, 1, 2 or 3 by seat.',
      'Everyone has 1 active helper (4 at most). One Animals card goes in slot 1 of your action row; the other cards are shuffled into the rest.',
      'Draw 8 cards and keep 4. Take 2 final scoring cards. The display has 6 cards. Put 3 base projects out (4 with 4 players).',
      'With 2 players, three base project levels and the left donation column are not used. Zoo map: you are dealt two of the eight special maps and keep one, before you see your cards. The first-game map starts with a kiosk and an empty size-3 enclosure.',
      'Nine of the ten zoo maps have the published spaces: where rock, water, locked and bonus spaces lie, what each map can do, and every bonus on its edges. River Bend is our own drawing on the same grid, because we found no public picture of that one.'
    ] },
    { h: 'Map bonus spaces', bonus: true }
  ];

  // a picture of the book for every chapter of the rules
  var RPIC = { 'How to win': 'f-007', 'Your turn': 's-262', 'The 5 actions': 's-254', 'Animals card': 'ui-act-animals', 'Build card': 'ui-act-build', 'Cards card': 'ui-act-cards', 'Association card': 'ui-act-association', 'Sponsors card': 'ui-act-sponsors', 'X-tokens': 's-209', 'Sting and Squeeze tokens': 'a-475', 'Appeal track': 's-261', 'Conservation track': 'f-005', 'Reputation track': 's-215', 'Break': 's-256', 'Game end and score': 'f-009', 'Final scoring cards': 'f-001', 'Solo mode': 'a-410', 'Components': 's-208', 'Setup': 's-219' };
  function rulesBody() {
    var book = el('div', 'wh-rules'), body;
    RULES.forEach(function (s) {
      body = el('section', 'wh-rsec'); book.appendChild(body); var im = window.WHART && WHART.img(RPIC[s.h] || 's-222', 'wh-rpic', ''); if (im) { im.loading = 'lazy'; body.appendChild(im); }
      body.appendChild(el('h3', 'wh-rh', s.h));
      (s.p || []).forEach(function (t) { body.appendChild(el('p', 'wh-rp', t)); });
      if (s.table) {
        var tb = el('table', 'wh-rtable'), hr = el('tr');
        s.table.head.forEach(function (c) { hr.appendChild(el('th', '', c)); });
        tb.appendChild(el('thead')); tb.firstChild.appendChild(hr);
        var bd = el('tbody');
        s.table.rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (c) { tr.appendChild(el('td', '', c)); }); bd.appendChild(tr); });
        tb.appendChild(bd);
        body.appendChild(tb);
      }
      if (s.bonus) {
        var lg = (typeof WHR !== 'undefined' && WHR && typeof WHR.bonusLegend === 'function')
          ? WHR.bonusLegend()
          : el('p', 'wh-rp', 'Bonus spaces give a reward once, when you build over them.');
        body.appendChild(lg);
      }
    });
    return book;
  }

  // ------------------------------------------------------------------ glossary (glossary + abilities + icons + tracks, with search)
  var ABIL = (N().abilityText) || {};   // generated definitions (names.js); X = the number on the card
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
    if (!(window.WHT && WHT.on())) return;
    var b = function (lab, fn) { var x = el('button', 'gx-sb', lab); x.type = 'button'; x.onclick = function () { closeAll(); setTimeout(function () { try { fn(); } catch (e) { } }, 60); }; return x; };
    S.appendChild(GX.row('Windows', [b('Scores', function () { WHP.sheetWin(); }), b('Scenario card', function () { WHT.scnWin(); }), b('Game log', function () { WHT.logWin(); }), b('Words', function () { var g = document.querySelector('#glossbtn'); if (g) g.click(); })]));
    if (window.WHJ && WHJ.open) S.appendChild(GX.row('Journey', [b('Journey map', function () { WHJ.open(); })]));
  }
  function menuOpts() {
    return {
      id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', function () { GX.show('rulesd'); }], ['Lessons', function () { closeAll(); try { WHL.listWin(); } catch (e) { } }],
        ['New game', function () { closeAll(); try { WHP.newGame(WHP.opts()); } catch (e) { } }, true], ['Leave', function () { closeAll(); try { WHP.title(); } catch (e) { } }]]; },
      game: function (S) {
        tableRows(S);
      },
      sound: function (S) {
        var on = !(window.WHSFX && WHSFX.muted && WHSFX.muted());
        S.appendChild(GX.row('Game sound', GX.onoff(on, function (v) { if (window.WHSFX) WHSFX.mute(!v); }, 'Game sound'), 'Card, build and turn sounds'));
      },
      speed: function (S) {
        var cur = speedGet();
        if (window.WHT && WHT.on()) { S.appendChild(GX.row('Speed', GX.seg([['tap', 'Tap'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']], cur, function (v) { speedSet(v); }, 'Rival move speed'), 'Tap: the rival waits for you after each step')); return; }
        S.appendChild(GX.row('Opponent turns', GX.seg([['tap', 'Tap'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']], cur, function (v) { speedSet(v); }, 'Opponent turn speed'),
          'Tap to continue waits for you after each rival move'));
      },
      about: { name: 'Wildhaven', version: 'M2', text: 'Card pictures: engraved plates from two public domain works, The Royal Natural History (1890s) and The Illustrated Natural History (1860s).' }
    };
  }

  // open the Rules book at the section whose heading starts with name (the sentence line and refusals point here)
  function page(name) {
    try { GX.show('rulesd'); } catch (e) { return; }
    var hs = [].slice.call(document.querySelectorAll('.wh-rules .wh-rh')), n = String(name || '').toLowerCase();
    var h = hs.filter(function (x) { return x.textContent.toLowerCase().indexOf(n) === 0; })[0] || hs[0];
    hs.forEach(function (x) { x.classList.toggle('wh-rhon', x === h); });
    if (h) try { h.scrollIntoView({ block: 'start' }); } catch (e) { }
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

  return { init: init, page: page, RULES: RULES, rules: rulesBody, gloss: glossBody, entries: entries, define: define, speed: speedGet, setSpeed: speedSet };
})();
