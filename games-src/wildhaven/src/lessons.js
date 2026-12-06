/* Wildhaven lessons (global WHL): real positions, one glowing target per step, a bubble next to that target that says what the tap
   teaches, then what was learned. Lessons 1-3 teach Build and Animals (M1). Each lesson ends on the shared stage-end card (GXSE)
   with 3 stars and ONE big Next button. Progress: localStorage 'wh-lessons' = {id: best stars}. Campaign data: campaign.json (GXC). */
var WHL = (function () {
  'use strict';
  var KEY = 'wh-lessons', cur = null, si = 0, learned = '', turns = 0, startBld = 0, startZoo = 0, startGot = 0, ended = false;
  var $ = function (s) { return document.querySelector(s); };
  function top(G) { return G.pend[G.pend.length - 1]; }
  function setSlot(G, s, kind, n) { var p = G.pl[s]; p.slots.splice(p.slots.indexOf(kind), 1); p.slots.splice(n - 1, 0, kind); }
  function base(seed) {
    var G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: seed, map: 'A' });
    while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
    var p = G.pl[0]; p.hand.forEach(function (c) { G.disc.push(c); }); p.hand = [];
    return G;
  }
  function give(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); G.pl[1].hand = G.pl[1].hand.filter(function (c) { return c !== id; }); G.pl[0].hand.push(id); }
  function gotN(G) { return Object.keys(G.pl[0].got || {}).length; }
  function ui() { return WHP.ui() || {}; }
  function legalHex(pref) {
    var all = [].slice.call(document.querySelectorAll('#wh-map .wh-hex.wh-legal'));
    if (pref) { var b = all.filter(pref)[0]; if (b) return b; }
    return all[0] || null;
  }
  var vis = function (e) { return e && e.offsetParent !== null; };
  function choice(re) { return [].filter.call(document.querySelectorAll('.wh-choice, [data-alt]'), function (b) { return vis(b) && re.test(b.textContent); })[0] || null; }
  function litDisp() { return [].filter.call(document.querySelectorAll('[data-disp].wh-ok'), vis)[0] || null; }
  function strip(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); }
  function ameZoo(G) { WH.DATA.animals.filter(function (a) { return a.cont.indexOf('ame') >= 0; }).slice(0, 3).forEach(function (a) { strip(G, a.id); G.pl[0].zoo.push(a.id); G.pl[0].appeal += a.ap; }); }
  var startHand = 0, startSp = 0, startBrk = 0, startCons = 0, startRep = 0;
  var bonusCell = function (e) { var I = WH.MAP.info('A'); var c = I.cells[e.getAttribute('data-cell')]; return c && c.bonus; };
  var L = [
    { id: 'l1', title: 'A Place to Live', goal: 'Build an enclosure',
      setup: function () { var G = base(21); setSlot(G, 0, 'build', 3); G.pl[0].money = 25; return G; },
      stars: [{ text: 'Enclosure built', want: 'Build an enclosure', how: 'Build any enclosure' }, { text: 'Bonus space covered', want: 'Cover a bonus space', how: 'Build over a round bonus badge' }, { text: 'Size 3 enclosure', want: 'Build size 3', how: 'Pick the size 3 enclosure' }],
      got: function (G) { var b = G.pl[0].bld.slice(startBld); return [b.some(function (x) { return /^enc/.test(x.type); }), gotN(G) > startGot, b.some(function (x) { return x.type === 'enc3'; })]; },
      done: function (G) { return G.pl[0].bld.slice(startBld).some(function (x) { return /^enc/.test(x.type); }); },
      steps: [
        { t: '[data-act="build"]', say: 'Build sits in slot 3, so its strength is 3. Tap it.', ok: function (G) { return ui().act === 'build' || top(G).k === 'build'; }, learn: 'A card does as much as its slot number.' },
        { t: '#wh-go', say: 'Used cards go back to slot 1 and the others slide up, getting stronger. Use Build.', ok: function (G) { return top(G).k === 'build'; }, learn: 'Using a card makes the others stronger next turn.' },
        { t: '[data-bld="enc3"]', say: 'A size 3 enclosure fits animals up to size 3. It costs 2 money per space.', ok: function (G) { return ui().bld === 'enc3' || G.pl[0].bld.length > startBld; }, learn: 'Bigger enclosures hold bigger animals.' },
        { t: function () { return legalHex(bonusCell); }, say: 'New buildings must touch your zoo. Cover a round badge to win its bonus.', ok: function (G) { return !!ui().mv || G.pl[0].bld.length > startBld; }, learn: 'Badges under a building pay out once.' },
        { t: '#wh-go', say: 'The green line shows the result before you commit. Build it.', ok: function (G) { return G.pl[0].bld.length > startBld; }, learn: 'Previews show the cost first.' }
      ] },
    { id: 'l2', title: 'First Arrival', goal: 'Place an animal',
      setup: function () { var G = base(22); var p = G.pl[0]; p.bld[1].occ = false; setSlot(G, 0, 'animals', 2); p.money = 25; give(G, 'a450'); return G; },
      stars: [{ text: 'Animal placed', want: 'Place an animal', how: 'Place any animal' }, { text: '4 appeal gained', want: 'Gain 4 appeal', how: 'Place an animal worth 4 appeal' }, { text: '10 money kept', want: 'Keep 10 money', how: 'Spend less on animals' }],
      got: function (G) { var p = G.pl[0]; return [p.zoo.length > startZoo, p.appeal >= 4, p.money >= 10]; },
      done: function (G) { return G.pl[0].zoo.length > startZoo; },
      steps: [
        { t: '[data-act="animals"]', say: 'Animals at strength 2 lets you play one animal from your hand. Tap it.', ok: function (G) { return ui().act === 'animals' || top(G).k === 'animals'; }, learn: 'Low strength: one animal from your hand.' },
        { t: '#wh-go', say: 'Send the card to work. It goes back to slot 1 afterwards.', ok: function (G) { return top(G).k === 'animals'; }, learn: 'Every action card cycles back to slot 1.' },
        { t: '[data-hand="a450"]', say: 'Lit cards fit an empty enclosure and you can pay their cost (top right coin).', ok: function (G) { return !!ui().card || G.pl[0].zoo.length > startZoo; }, learn: 'Cost is paid in money; size must fit.' },
        { t: function () { return legalHex(); }, say: 'The wombat is size 2, so it fits your size 3 enclosure.', ok: function (G) { return !!ui().mv || G.pl[0].zoo.length > startZoo; }, learn: 'One animal fills one enclosure.' },
        { t: '#wh-go', say: 'Appeal draws visitors: they pay money at every break. Place it.', ok: function (G) { return G.pl[0].zoo.length > startZoo; }, learn: 'Appeal = income and score.' }
      ] },
    { id: 'l3', title: 'Opening Week', goal: 'Place 2 animals within 8 turns',
      setup: function () { var G = base(23); var p = G.pl[0]; p.money = 30; give(G, 'a450'); give(G, 'a405'); give(G, 'a439'); return G; },
      stars: [{ text: '2 animals placed', want: '2 animals in 8 turns', how: 'Place 2 animals within 8 turns' }, { text: 'Within 6 turns', want: 'Within 6 turns', how: 'Be quicker: build big enough first' }, { text: '8 appeal', want: 'Reach 8 appeal', how: 'Pick animals with more appeal' }],
      got: function (G) { var p = G.pl[0]; return [p.zoo.length >= 2, p.zoo.length >= 2 && turns <= 6, p.appeal >= 8]; },
      done: function (G) { return G.pl[0].zoo.length >= 2; },
      fail: function (G) { return turns >= 8 && G.pl[0].zoo.length < 2; },
      steps: [] },
    { id: 'l4', title: 'New Cards', goal: 'Take a card with Cards',
      setup: function () { var G = base(24); setSlot(G, 0, 'cards', 5); return G; },
      stars: [{ text: 'Card taken', want: 'Get a new card', how: 'Use Cards' }, { text: 'Snapped from the display', want: 'Snap a display card', how: 'Take a lit display card instead of drawing' }, { text: 'Kept 25 money', want: 'Spend nothing', how: 'Cards costs no money' }],
      got: function (G) { var p = G.pl[0]; return [p.hand.length > startHand, p.hand.some(function (c) { return lesDisp && lesDisp.indexOf(c) >= 0; }), p.money >= 25]; },
      done: function (G) { return G.pl[0].hand.length > startHand && (top(G).seat !== 0 || top(G).k === 'turn'); },
      steps: [
        { t: '[data-act="cards"]', say: 'Cards sits in slot 5: at full strength you may snap one display card instead of drawing.', ok: function (G) { return ui().act === 'cards' || top(G).k === 'cards'; }, learn: 'Strength 5 Cards lets you snap a display card.' },
        { t: '#wh-go', say: 'Using Cards also pushes the break marker 2 spaces. Use it.', ok: function (G) { return top(G).k === 'cards' || G.pl[0].hand.length > startHand; }, learn: 'Cards moves the break marker.' },
        { t: function () { return litDisp(); }, say: 'Drawing is blind; the display shows what you get. Pick this lit card.', ok: function (G) { return (ui().mv && ui().mv.t === 'snap') || G.pl[0].hand.length > startHand; }, learn: 'The display lets you choose a card you need.' },
        { t: '#wh-go', say: 'Reputation sets your reach: other actions take display cards only from folders up to your reputation. Take it.', ok: function (G) { return G.pl[0].hand.length > startHand; }, learn: 'Higher reputation reaches further along the display.' }
      ] },
    { id: 'l5', title: 'Friends Abroad', goal: 'Sign a partner zoo',
      setup: function () { var G = base(25); setSlot(G, 0, 'assoc', 5); return G; },
      stars: [{ text: 'Partner zoo signed', want: 'Get a partner zoo', how: 'Pick the partner zoo task' }, { text: 'Helper used', want: 'Send a helper', how: 'Every task uses one helper' }, { text: 'Kept 25 money', want: 'Spend nothing', how: 'Tasks cost helpers, not money' }],
      got: function (G) { var p = G.pl[0]; return [p.partners.length > 0, p.wFree < p.wTotal, p.money >= 25]; },
      done: function (G) { return G.pl[0].partners.length > 0; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Association sends a helper on one task. Its strength pays the task: reputation 2, partner zoo 3, university 4, project 5.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Each task has a strength price.' },
        { t: '#wh-go', say: 'Strength 5 can afford any task. Send the helper out.', ok: function (G) { return top(G).k === 'assoc'; }, learn: 'Helpers return at each break.' },
        { t: function () { return choice(/partner zoo/i); }, say: 'A partner zoo makes animals from its continent 3 money cheaper. Universities add research and hand size; projects give conservation; donations buy conservation with money.', ok: function (G) { return G.pl[0].partners.length > 0; }, learn: 'Partner zoos make matching animals cheaper.' }
      ] },
    { id: 'l6', title: 'Patrons', goal: 'Play a sponsor',
      setup: function () { var G = base(26); setSlot(G, 0, 'sponsors', 4); G.pl[0].money = 20; give(G, 's223'); give(G, 's205'); return G; },
      stars: [{ text: 'Sponsor played', want: 'Play a sponsor', how: 'Play the lit sponsor card' }, { text: 'Research icons gained', want: 'Gain 2 research icons', how: 'Play the Study Center' }, { text: 'Kept 20 money', want: 'Sponsors cost no money', how: 'Play a sponsor instead of taking money' }],
      got: function (G) { var p = G.pl[0]; return [p.spons.length > startSp, p.spons.indexOf('s223') >= 0, p.money >= 20]; },
      done: function (G) { return G.pl[0].spons.length > startSp; },
      steps: [
        { t: '[data-act="sponsors"]', say: 'A sponsor needs strength at least its level. This card is in slot 4.', ok: function (G) { return ui().act === 'sponsors' || top(G).k === 'sponsors'; }, learn: 'Sponsor level must fit the strength.' },
        { t: '#wh-go', say: 'If no sponsor fits, this action can take money and push the break instead. Today one fits. Use it.', ok: function (G) { return top(G).k === 'sponsors'; }, learn: 'Sponsors always has a money option.' },
        { t: '[data-hand="s223"]', say: 'Level 3 fits strength 4. The other card is level 5: too strong for now.', ok: function (G) { return !!ui().mv || !!ui().card || G.pl[0].spons.length > startSp; }, learn: 'Lit cards are the ones you can play.' },
        { t: '#wh-go', say: 'Sponsors stay in your zoo and keep their icons and effects. Play it.', ok: function (G) { return G.pl[0].spons.length > startSp; }, learn: 'Sponsor icons count like animal icons.' }
      ] },
    { id: 'l7', title: 'Closing Time', goal: 'Trigger the break',
      setup: function () { var G = base(27); setSlot(G, 0, 'cards', 1); G.brk = G.brkMax - 1; ['a450', 'a405', 'a439', 's223', 's205'].forEach(function (c) { give(G, c); }); return G; },
      stars: [{ text: 'Break reached', want: 'Reach the break', how: 'Use Cards: it pushes the marker' }, { text: 'Hand limit kept', want: 'Keep 3 cards', how: 'Discard down to the hand limit' }, { text: 'Income paid', want: 'Collect income', how: 'Income comes at every break' }],
      got: function (G) { var p = G.pl[0]; return [G.breaks > startBrk, G.breaks > startBrk && p.hand.length <= 3, G.breaks > startBrk]; },
      done: function (G) { return G.breaks > startBrk && top(G).k === 'turn'; },
      steps: [
        { t: '[data-act="cards"]', say: 'The break marker is 1 space from the end. Cards pushes it 2 spaces.', ok: function (G) { return ui().act === 'cards' || top(G).k !== 'turn'; }, learn: 'Many actions push the break marker.' },
        { t: '#wh-go', say: 'Whoever triggers the break takes an X-token. Use Cards.', ok: function (G) { return top(G).k !== 'turn'; }, learn: 'Triggering the break gives an X-token.' },
        { t: '#wh-go', say: 'Draw first. Then the break: hand limit, helpers home, display refills, income paid.', ok: function (G) { return top(G).k !== 'cards'; }, learn: 'The break resets the board.' }
      ] },
    { id: 'l8', title: 'Saving Species', goal: 'Support a project',
      setup: function () { var G = base(32); setSlot(G, 0, 'assoc', 5); G.pl[0].cons = 7; ameZoo(G); return G; },
      stars: [{ text: 'Project supported', want: 'Support a project', how: 'Pick the Support task' }, { text: 'Bonus tile taken', want: 'Pass conservation 8', how: 'Reach 8 conservation' }, { text: '9 conservation', want: 'Reach 9 conservation', how: 'Support the project' }],
      got: function (G) { var p = G.pl[0]; return [p.cons > startCons, p.cons >= 8, p.cons >= 9]; },
      done: function (G) { return G.pl[0].cons > startCons && top(G).k !== 'leftTok' && top(G).k !== 'tile'; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Projects need strength 5 and animals with the right icons. You have three animals from the Americas.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Projects ask for icons you already have.' },
        { t: '#wh-go', say: 'Conservation is the second track. It climbs towards appeal: when they meet, the game ends.', ok: function (G) { return top(G).k === 'assoc'; }, learn: 'Appeal and conservation meeting ends the game.' },
        { t: function () { return choice(/Support/); }, say: 'More matching icons reach a higher level of the project and more conservation.', ok: function (G) { return top(G).k !== 'assoc' || G.pl[0].cons > startCons; }, learn: 'Projects turn icons into conservation.' }
      ] },
    { id: 'l9', title: 'Better Tools', goal: 'Upgrade an action card',
      setup: function () { var G = base(29); setSlot(G, 0, 'assoc', 1); G.pl[0].x = 1; G.pl[0].rep = 4; return G; },
      stars: [{ text: 'Card upgraded', want: 'Upgrade a card', how: 'Reach reputation 5' }, { text: 'X-token spent', want: 'Use an X-token', how: 'Tap + to add strength' }, { text: 'Reputation 6', want: 'Reach reputation 6', how: 'Do the reputation task' }],
      got: function (G) { var p = G.pl[0]; return [Object.keys(p.up || {}).length > 0, p.x < 1, p.rep >= 6]; },
      done: function (G) { return Object.keys(G.pl[0].up || {}).length > 0; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Association is only strength 1, but the reputation task needs 2.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Low slots are weak.' },
        { t: '.wh-xb[aria-label="One X-token more"]', say: 'Spend an X-token: +1 strength for this action.', ok: function (G) { return (ui().x || 0) >= 1 || top(G).k !== 'turn'; }, learn: 'Each X-token adds 1 strength (hold up to 5).' },
        { t: '#wh-go', say: 'Strength 2 now. Use Association.', ok: function (G) { return top(G).k !== 'turn'; }, learn: 'X-tokens make a weak slot useful.' },
        { t: function () { return choice(/reputation/i); }, say: 'Reputation 4 to 6 passes the upgrade space at 5.', ok: function (G) { return G.pl[0].rep > startRep; }, learn: 'Reputation spaces give bonuses.' },
        { t: function () { return choice(/Animals/); }, say: 'An upgraded card flips to its stronger side. Upgraded Animals places more animals and may take display cards.', ok: function (G) { return Object.keys(G.pl[0].up || {}).length > 0; }, learn: 'Upgrades make an action card stronger for the rest of the game.' }
      ] },
    { id: 'l10', title: 'The Final Count', goal: 'Reach 10 conservation',
      setup: function () { var G = base(32); setSlot(G, 0, 'assoc', 5); G.pl[0].cons = 8; ameZoo(G); return G; },
      stars: [{ text: '10 conservation', want: 'Reach 10 conservation', how: 'Support the project' }, { text: 'Final card chosen', want: 'Keep one final card', how: 'Drop the weaker final scoring card' }, { text: 'Rival must drop too', want: 'Be first to 10', how: 'Reaching 10 first makes everyone drop one' }],
      got: function (G) { var p = G.pl[0]; return [p.cons >= 10, p.finals.length === 1, p.cons >= 10]; },
      done: function (G) { return G.pl[0].cons >= 10 && G.pl[0].finals.length === 1; },
      steps: [
        { t: '[data-act="assoc"]', say: 'You hold 2 final scoring cards: secret goals worth up to 4 conservation at the end.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Final scoring cards are secret end goals.' },
        { t: '#wh-go', say: 'Conservation above 10 is worth 3 points each instead of 2.', ok: function (G) { return top(G).k === 'assoc'; }, learn: 'Conservation past 10 scores more.' },
        { t: function () { return choice(/Support/); }, say: 'This support takes you to 10 conservation.', ok: function (G) { return G.pl[0].cons >= 10 || top(G).k !== 'assoc'; }, learn: 'The first player to 10 makes everyone drop a final card.' }
      ] }
  ];
  function best() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveBest(id, n) { var b = best(); if (!(b[id] >= n)) b[id] = n; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } }
  function idx(id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return -1; }
  var lesDisp = null;
  // feature reveal: lessons 1-3 use only Animals and Build; Cards opens in lesson 4, Association in 5, Sponsors in 6
  function locked() { if (!cur) return []; var i = idx(cur.id); return i < 3 ? ['cards', 'assoc', 'sponsors'] : i === 3 ? ['assoc', 'sponsors'] : i === 4 ? ['sponsors'] : []; }
  function list() { return L.map(function (l) { return { id: l.id, title: l.title }; }); }
  function open(i) { var b = best(); return i === 0 || !!b[L[i - 1].id]; }
  function listWin() {
    var b = best(), w = document.createElement('div'); w.className = 'wh-lessons';
    L.forEach(function (l, i) {
      var r = document.createElement('div'); r.className = 'wh-lrow2';
      var t = document.createElement('div'); t.className = 'wh-ltt'; t.innerHTML = '';
      var h = document.createElement('b'); h.textContent = (i + 1) + '. ' + l.title; t.appendChild(h);
      var g = document.createElement('span'); g.textContent = l.goal + ' - ' + (b[l.id] || 0) + ' of 3 stars'; t.appendChild(g); r.appendChild(t);
      var p = document.createElement('button'); p.type = 'button'; p.className = open(i) ? 'wh-sec' : 'wh-sec wh-dim'; p.setAttribute('data-lesson', l.id);
      p.textContent = open(i) ? (b[l.id] ? 'Replay' : 'Play') : 'Locked'; p.disabled = !open(i);
      if (!open(i)) p.setAttribute('aria-label', 'Locked: finish lesson ' + i + ' first');
      p.onclick = function () { try { GX.close(); } catch (e) { } var T = $('#wh-title'); if (T) T.hidden = true; play(l.id); };
      r.appendChild(p); w.appendChild(r);
    });
    var T = $('#wh-title'); if (T && !T.hidden) T.style.zIndex = '40';   // the drawer (z 41) must sit above the title screen
    WHP.openWin('Lessons', w);
  }
  function start() { var b = best(); for (var i = 0; i < 3; i++) if (!b[L[i].id]) return play(L[i].id); WHP.newGame({}); }
  function play(id, o) {
    var l = L[idx(id)] || L[0]; cur = l; si = 0; learned = ''; turns = 0; ended = false;
    if (!(o && o.journey)) WHL.onDone = null;
    var G = l.setup(); startBld = G.pl[0].bld.length; startZoo = G.pl[0].zoo.length; startGot = gotN(G);
    startHand = G.pl[0].hand.length; startSp = G.pl[0].spons.length; startBrk = G.breaks; startCons = G.pl[0].cons; startRep = G.pl[0].rep; lesDisp = G.disp.slice();
    WHP.onEnd = function () { finish(false); };
    WHP.hold = function () { var g = WHP.game(); return !!(cur && g && (ended || cur.done(g))); };
    WHP.load(G, { noSave: true, lesson: l.id });
    if (!(o && o.journey) && window.GXSE && GXSE.start && !window.WH_TURBO && !(window.GXS && GXS.on)) {
      hide();
      GXSE.start({ kicker: 'Lesson ' + (idx(l.id) + 1) + ' of ' + L.length, title: l.title, goal: l.goal, notes: [], stars: GXSE.rows(l.stars, []), progress: prog(idx(l.id)), theme: { acc: '#e0a93b' }, art: WHART.url('ui-map'), onPlay: function () { WHP.render(); }, onBack: function () { WHL.quit(); WHP.title(); } });
    }
  }
  function prog(i) { var b = best(); return { label: 'Lessons', i: i, nodes: L.map(function (x, k) { return { label: String(k + 1), stars: b[x.id] || 0, state: k === i ? 'cur' : b[x.id] ? 'done' : 'open' }; }) }; }
  function finish(timeUp) {
    if (!cur || ended) return; ended = true;
    var G = WHP.game(), l = cur, i = idx(l.id), got = l.got(G), won = got[0] && !timeUp, n = got.filter(Boolean).length;
    if (won) saveBest(l.id, n);
    hide();
    WHP.onEnd = null; WHP.hold = null; cur = null;
    if (typeof WHL.onDone === 'function') { var cb = WHL.onDone; WHL.onDone = null; cb({ id: l.id, won: won, got: won ? got : [false, false, false], stars: won ? n : 0 }); return; }
    if (!window.GXSE) { WHP.toast(won ? 'Lesson complete' : 'Try again'); return; }
    var ids = L.map(function (x) { return x.id; });
    GXSE.result({ won: won, noun: 'Lesson', kicker: 'Lesson ' + (i + 1), title: won ? l.title + ': done' : 'Not yet', stars: GXSE.rows(l.stars, won ? got : [false, false, false]), progress: prog(i),
      next: GXSE.next(ids, i, function () { return true; }), hint: won ? '' : 'Build big enough first, then fill it with Animals.',
      onNext: function () { if (i + 1 < L.length) play(L[i + 1].id); else WHP.newGame({}); }, onReplay: function () { play(l.id); }, onRetry: function () { play(l.id); }, onMap: function () { WHP.title(); } });
  }
  // ---------------------------------------------------------------- coach bubble next to its target
  function target() {
    var s = cur && cur.steps[si];
    if (s) { var t = typeof s.t === 'function' ? s.t() : $(s.t); return { el: t, say: s.say }; }
    if (!cur) return null;
    var P = WHP.plan(), e = null;
    if (cur.id === 'l3') e = l3Pick(WHP.game(), P);
    if (!e && P.primary && !$('#wh-go').disabled) e = $('#wh-go');
    if (!e) e = $('#wh-map .wh-hex.wh-legal') || $('.wh-act.wh-ok') || $('.wh-card.wh-ok') || $('.wh-chip.wh-ok') || $('.wh-choice');
    return { el: e, say: (P.prompt || '') + (cur.id === 'l3' ? ' (turn ' + Math.min(turns + 1, 8) + ' of 8)' : '') };
  }
  // free-play lesson: point at Animals when an animal can be placed now, else Build; when building, the biggest enclosure
  function l3Pick(G, P) {
    var t = top(G), u = ui();
    if (t.k === 'turn' && !u.act) {
      var can = false; try { var g = WH.clone(G); WH.apply(g, { t: 'act', a: 'animals', x: 0 }); can = WH.legal(g).some(function (m) { return m.t === 'animal'; }); } catch (e) { }
      return $('.wh-act.wh-ok[data-act="' + (can ? 'animals' : 'build') + '"]');
    }
    if (t.k === 'build' && !u.bld && !u.mv) { var ch = ['enc5', 'enc4', 'enc3', 'enc2'].map(function (b) { return $('.wh-ok[data-bld="' + b + '"]'); }).filter(Boolean)[0]; if (ch) return ch; }
    return null;
  }
  function hide() { var c = $('#wh-coach'); if (c) c.hidden = true; }
  function place() {
    var c = $('#wh-coach'); if (!c) return;
    var G = WHP.game(); if (!cur || !G || ended || (WHP.state().ai) || document.body.classList.contains('gxse-open')) return hide();
    var tg = target(); if (!tg || !tg.el) return hide();
    c.innerHTML = '';
    if (learned) { var lb = document.createElement('div'); lb.className = 'wh-learn'; lb.textContent = 'Learned: ' + learned; c.appendChild(lb); }
    var p = document.createElement('div'); p.className = 'wh-say'; p.textContent = tg.say; c.appendChild(p);
    c.hidden = false;
    document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); });
    tg.el.classList.add('wh-coach-t');
    if (tg.el.closest && tg.el.closest('.wh-chips,#wh-hand,.wh-choices,#wh-alt')) try { tg.el.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { }
    var r = tg.el.getBoundingClientRect(), W = innerWidth, H = innerHeight, bw = Math.min(300, W - 24);
    c.style.width = bw + 'px';
    var bh = c.offsetHeight, x, y, side;
    if (r.top - bh - 14 > 50) { side = 'up'; y = r.top - bh - 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.bottom + bh + 14 < H) { side = 'down'; y = r.bottom + 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.left - bw - 14 > 0) { side = 'left'; x = r.left - bw - 12; y = r.top + r.height / 2 - bh / 2; }
    else { side = 'right'; x = r.right + 12; y = r.top + r.height / 2 - bh / 2; }
    x = Math.max(8, Math.min(W - bw - 8, x)); y = Math.max(50, Math.min(H - bh - 8, y));
    c.className = 'wh-coach-' + side;
    c.style.left = x + 'px'; c.style.top = y + 'px';
    var ax = Math.max(14, Math.min(bw - 14, r.left + r.width / 2 - x)), ay = Math.max(14, Math.min(bh - 14, r.top + r.height / 2 - y));
    c.style.setProperty('--ax', ax + 'px'); c.style.setProperty('--ay', ay + 'px');
  }
  function check() {
    if (!cur || ended) return;
    var G = WHP.game(), s = cur.steps[si];
    while (s && s.ok(G)) { learned = s.learn; si++; s = cur.steps[si]; }
    if (cur.done(G)) { setTimeout(function () { finish(false); }, 350); return; }
    if (cur.fail && cur.fail(G)) { setTimeout(function () { finish(true); }, 350); return; }
  }
  function boot() {
    WHP.hooks.render.push(function () { if (!cur) { hide(); document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); }); return; } check(); setTimeout(place, 30); });
    WHP.hooks.act.push(function (G, mv, s) { if (cur && s === 0 && (mv.t === 'act' || mv.t === 'xtok')) turns++; });
    addEventListener('resize', function () { setTimeout(place, 160); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  function quit() { cur = null; ended = true; WHP.onEnd = null; WHP.hold = null; hide(); }
  return { quit: quit, start: start, play: play, onDone: null, locked: locked, list: list, listWin: listWin, lessons: L, cur: function () { return cur; }, step: function () { return si; }, finish: finish, best: best, turns: function () { return turns; } };
})();
