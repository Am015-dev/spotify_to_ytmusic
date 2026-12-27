/* Wildhaven lessons (global WHL): real positions, one glowing target per step, a bubble next to that target that says what the tap
   teaches, then what was learned. Lessons 1-3 teach Build and Animals (M1). Each lesson ends on the shared stage-end card (GXSE)
   with 3 stars and ONE big Next button. Progress: localStorage 'wh-lessons' = {id: best stars}. Campaign data: campaign.json (GXC). */
var WHL = (function () {
  'use strict';
  var KEY = 'wh-lessons', t0 = 0, cheers = 0, cur = null, si = 0, learned = '', turns = 0, startBld = 0, startZoo = 0, startGot = 0, ended = false;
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
  function armed(a) { return ui().act === a && top(WHP.game()).k === 'turn'; }   // picked, not yet played
  function legalHex(pref) {
    var all = [].slice.call(document.querySelectorAll('#wh-map .wh-hex.wh-legal'));
    if (pref) { var b = all.filter(pref)[0]; if (b) return b; }
    return all[0] || null;
  }
  var vis = function (e) { return e && e.offsetParent !== null; };
  // a pointer target must be really on screen: laid out, not display:none (the old dashboard is hidden under the table view)
  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 && (e instanceof SVGElement || e.offsetParent !== null || getComputedStyle(e).position === 'fixed'); }
  function first(sel) { return [].filter.call(document.querySelectorAll(sel), shown)[0] || null; }
  function big(sel) { var b = null, ba = 0; [].forEach.call(document.querySelectorAll(sel), function (e) { if (!shown(e)) return; var q = e.getBoundingClientRect(); if (q.width * q.height > ba) { ba = q.width * q.height; b = e; } }); return b; }
  function choices(re) { return [].filter.call(document.querySelectorAll('.wh-choice, [data-alt], .wht-tok.wht-lit'), function (b) { return shown(b) && re.test(b.textContent + ' ' + (b.getAttribute('aria-label') || '')); }); }
  function choice(re) { return choices(re)[0] || null; }
  function litDisp() { return first('[data-disp].wh-ok, [data-disp].wht-lit'); }
  function tableHint() { try { var e = window.WHT && WHT.on && WHT.on() && WHT.hint && WHT.hint(); return shown(e) ? e : null; } catch (x) { return null; } }
  function strip(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); }
  function ameZoo(G) { WH.DATA.animals.filter(function (a) { return a.cont.indexOf('ame') >= 0; }).slice(0, 3).forEach(function (a) { strip(G, a.id); G.pl[0].zoo.push(a.id); G.pl[0].appeal += a.ap; }); }
  var startHand = 0, startSp = 0, startBrk = 0, startCons = 0, startRep = 0;
  var bonusCell = function (e) { var I = WH.MAP.info('A'); var c = I.cells[e.getAttribute('data-cell')]; return c && c.bonus; };
  var L = [
    { id: 'l1', title: 'Your First Zoo', short: 'Enclosure + first animal', goal: 'Pick a fence that fits the wombat, then move it in!', voice: 'Fresh grass, a fence and one happy wombat: that is a zoo!', finale: 'You built a zoo!',
      reward: { stem: 'a-450', name: 'Burrow Wombat', line: 'Your first resident' },
      setup: function () { var G = base(22); var p = G.pl[0]; p.bld[1].occ = false; G.pl[0].bld.splice(1, 1); setSlot(G, 0, 'build', 3); setSlot(G, 0, 'animals', 2); p.money = 16; give(G, 'a450'); return G; },
      stars: [{ text: 'Enclosure built', want: 'Build an enclosure', how: 'Build any enclosure' }, { text: 'Animal moved in', want: 'Welcome an animal', how: 'Place the wombat' }, { text: 'Size 2 pen', want: 'Build the right size', how: 'Pick the pen that just fits the wombat' }],
      got: function (G) { var p = G.pl[0]; return [p.bld.slice(startBld).some(function (x) { return /^enc/.test(x.type); }), p.zoo.length > startZoo, p.bld.slice(startBld).some(function (x) { return x.type === 'enc2'; })]; },
      done: function (G) { return G.pl[0].zoo.length > startZoo && si >= cur.steps.length; },
      steps: [   // the turn loop (play one card, strength = slot, it drops to slot 1) and the score (appeal + conservation) in 8 steps
        { t: '[data-act="build"]', say: 'Most appeal plus conservation wins, so tap Build to start.', ok: function (G) { return ui().act === 'build' || top(G).k === 'build' || G.pl[0].bld.length > startBld; }, learn: 'Slot number = strength.' },
        { t: '[data-bld="enc2"]', alt: function () { return [first('[data-bld="enc1"]'), first('[data-bld="enc3"]')]; }, say: function () { return ui().bld === 'enc1' ? 'Size 1 is too small: the wombat needs the size 2 pen.' : 'The wombat needs 2 spaces, so tap the size 2 pen.'; },
          ok: function (G) { return /^enc[2-9]/.test(ui().bld || '') || G.pl[0].bld.length > startBld; }, learn: 'Animals need a pen at least their size.' },
        { t: function () { return legalHex(); }, say: 'Tap a lit space touching your zoo to build the pen there.', ok: function (G) { return G.pl[0].bld.length > startBld; }, learn: 'New buildings touch your zoo.' },
        { t: '[data-act="build"]', read: true, say: 'Build dropped to slot 1 and the cards you skipped moved up: they are stronger now.', learn: 'Played cards reset to slot 1.' },
        { t: function () { return armed('animals') ? first('.wht-tok.wht-prim') : first('[data-act="animals"]'); }, say: function () { return armed('animals') ? 'Now tap Play Animals to start it.' : 'Animals moved up a slot: tap it to bring an animal in.'; }, ok: function (G) { return top(G).k === 'animals' || G.pl[0].zoo.length > startZoo; }, learn: 'Animals brings residents in.' },
        { t: '[data-hand="a450"]', say: 'Tap the wombat card (size 2, costs 9 money).', ok: function (G) { return !!ui().card || G.pl[0].zoo.length > startZoo; }, learn: 'Pay the cost, fit the size.' },
        { t: function () { return legalHex(); }, say: 'Tap your new pen to move the wombat in.', ok: function (G) { return G.pl[0].zoo.length > startZoo; }, learn: 'One animal fills one pen.' },
        { t: function () { return big('.wht-st-appeal') || first('#barstat'); }, read: true, say: 'The game ends when both track markers meet, and most points win.', learn: 'Appeal + conservation = your score.' }
      ] },
    { id: 'l2', title: 'Bonus Hunter', short: 'Cover a bonus badge', goal: 'Cover a bonus badge with a big enclosure!', voice: 'See the round badges? Build on one and it pays you once.', finale: 'Bonus grabbed!',
      reward: { stem: 'ui-big-enclosure', name: 'Big enclosures', line: 'Room for big animals' },
      setup: function () { var G = base(21); setSlot(G, 0, 'build', 3); G.pl[0].money = 25; return G; },
      stars: [{ text: 'Enclosure built', want: 'Build an enclosure', how: 'Build any enclosure' }, { text: 'Bonus space covered', want: 'Cover a bonus space', how: 'Build over a round bonus badge' }, { text: 'Size 3 enclosure', want: 'Build size 3', how: 'Pick the size 3 enclosure' }],
      got: function (G) { var b = G.pl[0].bld.slice(startBld); return [b.some(function (x) { return /^enc/.test(x.type); }), gotN(G) > startGot, b.some(function (x) { return x.type === 'enc3'; })]; },
      done: function (G) { return G.pl[0].bld.slice(startBld).some(function (x) { return /^enc/.test(x.type); }); },
      steps: [
        { t: '[data-act="build"]', say: 'Tap Build: slot 3 gives strength 3.', ok: function (G) { return ui().act === 'build' || top(G).k === 'build'; }, learn: 'Strength 3 builds up to size 3.' },
        { t: '[data-bld="enc3"]', alt: function () { return [].filter.call(document.querySelectorAll('[data-bld].wht-lit, [data-bld].wh-ok'), function (e) { return shown(e) && e.getAttribute('data-bld') !== 'enc3'; }); }, say: function () { var b = ui().bld; return b && !/^enc[2-5]/.test(b) ? 'That pen is too small, so tap the size 3 pen.' : 'Tap the size 3 pen: it costs 6 money.'; }, ok: function (G) { return /^enc[2-5]/.test(ui().bld || '') || G.pl[0].bld.length > startBld; }, learn: 'Each space costs 2 money.' },
        { t: function () { return legalHex(bonusCell); }, alt: function () { return [].filter.call(document.querySelectorAll('#wh-map .wh-hex.wh-legal'), function (e) { return shown(e) && bonusCell(e); }); }, say: 'The two round badges pay different bonuses, so build over the one you want.', ok: function (G) { return !!ui().mv || G.pl[0].bld.length > startBld; }, learn: 'Badges pay out once.' },
        { t: '#wh-go', auto: true, say: 'The green line shows what you get.', ok: function (G) { return G.pl[0].bld.length > startBld; }, learn: 'Previews show the gain first.' }
      ] },
    { id: 'l3', title: 'Opening Week', short: '2 animals in 8 turns', goal: 'Get 2 animals in within 8 turns!', voice: 'Opening week! Build big enough, then fill it.', finale: 'Opening week: a hit!', count: 2,
      reward: { stem: 'a-405', name: 'Sand Ear Fox', line: 'A new resident joins' },
      setup: function () { var G = base(23); var p = G.pl[0]; p.money = 30; give(G, 'a450'); give(G, 'a405'); give(G, 'a439'); return G; },
      stars: [{ text: '2 animals placed', want: '2 animals in 8 turns', how: 'Place 2 animals within 8 turns' }, { text: 'Within 6 turns', want: 'Within 6 turns', how: 'Be quicker: build big enough first' }, { text: '8 appeal', want: 'Reach 8 appeal', how: 'Pick animals with more appeal' }],
      got: function (G) { var p = G.pl[0]; return [p.zoo.length >= 2, p.zoo.length >= 2 && turns <= 6, p.appeal >= 8]; },
      prog: function (G) { return Math.min(2, G.pl[0].zoo.length - startZoo); },
      done: function (G) { return G.pl[0].zoo.length >= 2; },
      fail: function (G) { return turns >= 8 && G.pl[0].zoo.length < 2; },
      steps: [] },
    { id: 'l4', title: 'New Cards', short: 'Snap a card from the display', goal: 'Snap the card you want from the display!', voice: 'The display shows what is on offer. Pick, do not guess.', finale: 'New card in hand!',
      reward: { stem: 'ui-act-cards', name: 'Cards action', line: 'Unlocked: draw and snap cards' },
      setup: function () { var G = base(24); setSlot(G, 0, 'cards', 5); G.disp = G.disp.slice(0, 3).concat([null, null, null]); return G; },
      stars: [{ text: 'Card taken', want: 'Get a new card', how: 'Use Cards' }, { text: 'Snapped from the display', want: 'Snap a display card', how: 'Take a lit display card instead of drawing' }, { text: 'Kept 25 money', want: 'Spend nothing', how: 'Cards costs no money' }],
      got: function (G) { var p = G.pl[0]; return [p.hand.length > startHand, p.hand.some(function (c) { return lesDisp && lesDisp.indexOf(c) >= 0; }), p.money >= 25]; },
      done: function (G) { return G.pl[0].hand.some(function (c) { return lesDisp && lesDisp.indexOf(c) >= 0; }) && (top(G).seat !== 0 || top(G).k === 'turn'); },
      fail: function (G) { return G.pl[0].hand.length > startHand && !G.pl[0].hand.some(function (c) { return lesDisp && lesDisp.indexOf(c) >= 0; }) && (top(G).seat !== 0 || top(G).k === 'turn'); }, failHint: 'Drawing blind gives a random card. Snap one from the display instead.',
      steps: [
        { t: '[data-act="cards"]', say: 'Tap Cards: in slot 5 it can take a display card.', ok: function (G) { return ui().act === 'cards' || top(G).k === 'cards'; }, learn: 'Strength 5 Cards snaps from the display.' },
        { t: function () { return litDisp(); }, alt: function () { return [].filter.call(document.querySelectorAll('[data-disp].wh-ok, [data-disp].wht-lit'), shown); }, say: 'Pick one of the three cards on offer.', ok: function (G) { return (ui().mv && ui().mv.t === 'snap') || G.pl[0].hand.length > startHand; }, learn: 'You chose instead of drawing blind.' },
        { t: '#wh-go', auto: true, say: 'The card goes into your hand.', ok: function (G) { return G.pl[0].hand.length > startHand; }, learn: 'Reputation decides how far you can reach.' }
      ] },
    { id: 'l5', title: 'Friends Abroad', short: 'Sign a partner zoo', goal: 'Sign your first partner zoo!', voice: 'A friend overseas makes their animals cheaper for us.', finale: 'Partner zoo signed!',
      reward: { stem: 'z-PZ-Africa', name: 'Partner zoo', line: 'Matching animals cost 3 less' },
      setup: function () { var G = base(25); setSlot(G, 0, 'assoc', 5); give(G, 'a450'); give(G, 'a404'); return G; },
      stars: [{ text: 'Partner zoo signed', want: 'Get a partner zoo', how: 'Pick the partner zoo task' }, { text: 'Helper used', want: 'Send a helper', how: 'Every task uses one helper' }, { text: 'Matched an animal', want: 'Match an animal you hold', how: 'Oceania (wombat) or Africa (desert cat): 3 cheaper' }],
      got: function (G) { var p = G.pl[0]; return [p.partners.length > 0, p.wFree < p.wTotal, p.partners.some(function (z) { return z === 'aus' || z === 'afr'; })]; },
      done: function (G) { return G.pl[0].partners.length > 0; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Tap Association: strength 5 sends a helper to any task.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Strength pays for the task.' },
        { t: function () { return choice(/partner zoo/i); }, alt: function () { return choices(/partner zoo/i); }, say: 'Pick a partner zoo: it makes matching animals cheaper.', ok: function (G) { return G.pl[0].partners.length > 0; }, learn: 'Partner zoos make matching animals cheaper.' }
      ] },
    { id: 'l6', title: 'Patrons', goal: 'Play a sponsor',
      setup: function () { var G = base(26); setSlot(G, 0, 'sponsors', 4); G.pl[0].money = 20; give(G, 's223'); give(G, 's205'); return G; },
      stars: [{ text: 'Sponsor played', want: 'Play a sponsor', how: 'Play the lit sponsor card' }, { text: 'Research icons gained', want: 'Gain 2 research icons', how: 'Play the Study Center' }, { text: 'Kept 20 money', want: 'Sponsors cost no money', how: 'Play a sponsor instead of taking money' }],
      got: function (G) { var p = G.pl[0]; return [p.spons.length > startSp, p.spons.indexOf('s223') >= 0, p.money >= 20]; },
      done: function (G) { return G.pl[0].spons.length > startSp; },
      steps: [
        { t: '[data-act="sponsors"]', say: 'Tap Sponsors: a sponsor needs strength at least its level.', ok: function (G) { return ui().act === 'sponsors' || top(G).k === 'sponsors'; }, learn: 'Sponsor level must fit the strength.' },
        { t: '[data-hand="s223"]', say: 'Pick the level 3 sponsor: it fits strength 4.', ok: function (G) { return !!ui().mv || !!ui().card || G.pl[0].spons.length > startSp; }, learn: 'Lit cards are the ones you can play.' },
        { t: '#wh-go', say: 'Tap Play: sponsors stay and keep working.', ok: function (G) { return G.pl[0].spons.length > startSp; }, learn: 'Sponsor icons count like animal icons.' }
      ] },
    { id: 'l7', title: 'Closing Time', goal: 'Trigger the break',
      setup: function () { var G = base(27); setSlot(G, 0, 'cards', 1); G.brk = G.brkMax - 1; ['a450', 'a405', 'a439', 's223', 's205'].forEach(function (c) { give(G, c); }); return G; },
      stars: [{ text: 'Break reached', want: 'Reach the break', how: 'Use Cards: it pushes the marker' }, { text: 'Hand limit kept', want: 'Keep 3 cards', how: 'Discard down to the hand limit' }, { text: 'Income paid', want: 'Collect income', how: 'Income comes at every break' }],
      got: function (G) { var p = G.pl[0]; return [G.breaks > startBrk, G.breaks > startBrk && p.hand.length <= 3, G.breaks > startBrk]; },
      done: function (G) { return G.breaks > startBrk && top(G).k === 'turn'; },
      steps: [
        { t: '[data-act="cards"]', say: 'Tap Cards: it pushes the break marker to the end.', ok: function (G) { return ui().act === 'cards' || top(G).k !== 'turn'; }, learn: 'Many actions push the break marker.' },
        { t: '#wh-go', say: 'Draw now, then the break pays your income.', ok: function (G) { return top(G).k !== 'cards'; }, learn: 'The break resets the board.' }
      ] },
    { id: 'l8', title: 'Saving Species', goal: 'Support a project',
      setup: function () { var G = base(32); setSlot(G, 0, 'assoc', 5); G.pl[0].cons = 7; ameZoo(G); return G; },
      stars: [{ text: 'Project supported', want: 'Support a project', how: 'Pick the Support task' }, { text: 'Bonus tile taken', want: 'Pass conservation 8', how: 'Reach 8 conservation' }, { text: '9 conservation', want: 'Reach 9 conservation', how: 'Support the project' }],
      got: function (G) { var p = G.pl[0]; return [p.cons > startCons, p.cons >= 8, p.cons >= 9]; },
      done: function (G) { return G.pl[0].cons > startCons && top(G).k !== 'leftTok' && top(G).k !== 'tile'; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Tap Association: projects need strength 5 and matching animal icons.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Projects ask for icons you already have.' },
        { t: '#wh-go', say: 'Conservation climbs towards appeal; meeting ends the game.', ok: function (G) { return top(G).k === 'assoc'; }, learn: 'Appeal and conservation meeting ends the game.' },
        { t: function () { return choice(/Support/); }, say: 'Tap Support: more matching icons reach a higher project level.', ok: function (G) { return top(G).k !== 'assoc' || G.pl[0].cons > startCons; }, learn: 'Projects turn icons into conservation.' }
      ] },
    { id: 'l9', title: 'Better Tools', goal: 'Upgrade an action card',
      setup: function () { var G = base(29); setSlot(G, 0, 'assoc', 1); G.pl[0].x = 1; G.pl[0].rep = 4; return G; },
      stars: [{ text: 'Card upgraded', want: 'Upgrade a card', how: 'Reach reputation 5' }, { text: 'X-token spent', want: 'Use an X-token', how: 'Tap + to add strength' }, { text: 'Reputation 6', want: 'Reach reputation 6', how: 'Do the reputation task' }],
      got: function (G) { var p = G.pl[0]; return [Object.keys(p.up || {}).length > 0, p.x < 1, p.rep >= 6]; },
      done: function (G) { return Object.keys(G.pl[0].up || {}).length > 0; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Association sits in slot 1, but reputation needs strength 2: tapping it spends your X-token for +1.', ok: function (G) { return top(G).k !== 'turn'; }, learn: 'Each X-token adds 1 strength (hold up to 5).' },
        { t: function () { return choice(/reputation/i); }, say: 'Reputation 4 to 6 passes the upgrade space at 5.', ok: function (G) { return G.pl[0].rep > startRep; }, learn: 'Reputation spaces give bonuses.' },
        { t: function () { return choice(/Animals/); }, say: 'Upgrade Animals: its stronger side places more animals.', ok: function (G) { return Object.keys(G.pl[0].up || {}).length > 0; }, learn: 'Upgrades make an action card stronger for the rest of the game.' }
      ] },
    { id: 'l10', title: 'The Final Count', goal: 'Reach 10 conservation',
      setup: function () { var G = base(32); setSlot(G, 0, 'assoc', 5); G.pl[0].cons = 8; ameZoo(G); return G; },
      stars: [{ text: '10 conservation', want: 'Reach 10 conservation', how: 'Support the project' }, { text: 'Final card chosen', want: 'Keep one final card', how: 'Drop the weaker final scoring card' }, { text: 'Rival must drop too', want: 'Be first to 10', how: 'Reaching 10 first makes everyone drop one' }],
      got: function (G) { var p = G.pl[0]; return [p.cons >= 10, p.finals.length === 1, p.cons >= 10]; },
      done: function (G) { return G.pl[0].cons >= 10 && G.pl[0].finals.length === 1; },
      steps: [
        { t: '[data-act="assoc"]', say: 'Tap Association: at 10 conservation everyone keeps one secret goal card.', ok: function (G) { return ui().act === 'assoc' || top(G).k === 'assoc'; }, learn: 'Final scoring cards are secret end goals.' },
        { t: '#wh-go', say: 'Conservation above 10 scores 3 points each, not 2.', ok: function (G) { return top(G).k === 'assoc'; }, learn: 'Conservation past 10 scores more.' },
        { t: function () { return choice(/Support/); }, say: 'Tap Support: it takes you to 10 conservation.', ok: function (G) { return G.pl[0].cons >= 10 || top(G).k !== 'assoc'; }, learn: 'The first player to 10 makes everyone drop a final card.' }
      ] }
  ];
  function best() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveBest(id, n) { var b = best(); if (!(b[id] >= n)) b[id] = n; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } }
  function idx(id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return -1; }
  var lesDisp = null, doneT = 0, curO = null;
  // feature reveal: lessons 1-3 use only Animals and Build; Cards opens in lesson 4, Association in 5, Sponsors in 6
  // taps the lesson answers itself: the glowing card of a 'read this' step means Next; in lesson 1 Build rests once the pen stands
  function tapAct(k) {
    var s = cur && !ended && cur.steps[si]; if (!s) return false;
    if (s.read) { next(); return true; }
    if (cur.id === 'l1' && k === 'build' && WHP.game().pl[0].bld.length > startBld) { WHT.say('Your pen stands: tap Animals to fill it'); return true; }
    return false;
  }
  function tapPen(b) { if (!cur || ended || cur.id !== 'l1' || b !== 'enc1') return false; WHT.say('The wombat needs 2 spaces: take the size 2 pen'); return true; }
  function locked() { if (!cur) return []; var i = idx(cur.id); return i < 3 ? ['cards', 'assoc', 'sponsors'] : i === 3 ? ['assoc', 'sponsors'] : i === 4 ? ['sponsors'] : []; }
  function list() { return L.map(function (l) { return { id: l.id, title: l.title }; }); }
  function open(i) { var b = best(); return i === 0 || !!b[L[i - 1].id]; }
  function listWin() {
    var b = best(), w = document.createElement('div'); w.className = 'wh-lessons';
    var fg = document.createElement('button'); fg.type = 'button'; fg.className = 'wh-primary'; fg.id = 'wh-fgagain'; fg.textContent = 'First game: learn in 4 stages'; fg.onclick = function () { try { GX.close(); } catch (e) { } WHP.firstGame(); }; w.appendChild(fg);
    L.forEach(function (l, i) {
      var r = document.createElement('div'); r.className = 'wh-lrow2'; var im = window.WHART && WHART.img(['a-450', 's-257', 'a-416', 'ui-act-cards', 's-215', 'ui-act-sponsors', 's-256', 'f-005', 's-217', 'f-009'][i] || 'a-433', 'wh-lpic', ''); if (im) r.appendChild(im);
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
    WHP.openWin('Practise one rule', w);
  }
  function start() { var b = best(); for (var i = 0; i < 3; i++) if (!b[L[i].id]) return play(L[i].id); WHP.newGame({}); }
  function play(id, o) {
    var l = L[idx(id)] || L[0]; clearTimeout(doneT); doneT = 0; curO = o; cur = l; si = 0; learned = ''; turns = 0; ended = false; progN = 0;
    if (!(o && o.journey)) WHL.onDone = null;
    var G = l.setup(); startBld = G.pl[0].bld.length; startZoo = G.pl[0].zoo.length; startGot = gotN(G);
    startHand = G.pl[0].hand.length; startSp = G.pl[0].spons.length; startBrk = G.breaks; startCons = G.pl[0].cons; startRep = G.pl[0].rep; lesDisp = G.disp.slice();
    WHP.onEnd = function () { finish(false); };
    WHP.hold = function () { var g = WHP.game(); return !!(cur && g && (ended || cur.done(g))); };
    WHP.load(G, { noSave: true, lesson: l.id });
    t0 = Date.now(); cheers = 0; voiceOn = !!l.voice;
    if (l.voice) setTimeout(function () { voiceOn = false; banner(); }, window.WH_TURBO ? 0 : 4200);
    if (!(o && o.journey) && window.GXSE && GXSE.start && !window.WH_TURBO && !(window.GXS && GXS.on) && !l.voice) {
      hide();
      GXSE.start({ kicker: 'Lesson ' + (idx(l.id) + 1) + ' of ' + L.length, title: l.title, goal: l.goal, notes: [], stars: GXSE.rows(l.stars, []), progress: prog(idx(l.id)), theme: { acc: '#e0a93b' }, art: WHART.url('ui-map'), onPlay: function () { WHP.render(); }, onBack: function () { WHL.quit(); WHP.title(); } });
    }
  }
  function prog(i) { var b = best(); return { label: 'Lesson ' + (i + 1) + ' of ' + L.length, window: L.length, i: i, nodes: L.map(function (x, k) { return { label: String(k + 1), stars: b[x.id] || 0, state: k === i ? 'cur' : b[x.id] ? 'done' : 'open' }; }) }; }
  function finish(timeUp) {
    if (!cur || ended) return; ended = true;
    var G = WHP.game(), l = cur, i = idx(l.id), got = l.got(G), won = got[0] && !timeUp, n = got.filter(Boolean).length;
    if (won) saveBest(l.id, n);
    hide(); document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); });
    WHP.onEnd = null; WHP.hold = null; cur = null;
    if (typeof WHL.onDone === 'function') { var cb = WHL.onDone; WHL.onDone = null; cb({ id: l.id, won: won, got: won ? got : [false, false, false], stars: won ? n : 0 }); return; }
    if (!window.GXSE) { WHP.toast(won ? 'Lesson complete' : 'Try again'); return; }
    if (won && l.id === 'l3') { var za = WHP.game().pl[0].zoo, an = WH.DATA.animals.filter(function (x) { return x.id === za[za.length - 1]; })[0]; if (an) l.reward = { stem: 'a-' + an.id.slice(1), name: an.name, line: 'A new resident joins' }; }
    if (won && l.finale && !(window.WHT && WHT.on && WHT.on())) return finale(l, n, function () { result(l, i, won, got); });
    result(l, i, won, got);
  }
  function result(l, i, won, got) {
    var ids = L.map(function (x) { return x.id; });
    GXSE.result({ won: won, noun: 'Lesson', kicker: 'Lesson ' + (i + 1), title: won ? l.title + ': done' : 'Not yet', stars: GXSE.rows(l.stars, won ? got : [false, false, false]), progress: prog(i),
      next: GXSE.next(ids, i, function () { return true; }), hint: won ? '' : (l.failHint || 'Build big enough first, then fill it with Animals.'),
      onNext: function () { if (i + 1 < L.length) play(L[i + 1].id); else WHP.newGame({}); }, onReplay: function () { play(l.id); }, onRetry: function () { play(l.id); }, onMap: function () { if (window.WHJ && WHJ.open) { WHJ.sync(); WHJ.open(); } else WHP.title(); } });
  }
  // ---------------------------------------------------------------- coach bubble next to its target
  function target() {
    var s = cur && cur.steps[si], st = WHP.state();
    if (st.ai || st.aiPre) return null;   // the rival's own card says who, what and 'Tap to go on': no second text over it
    var lg = first('.gx-drawer.on .wht-liftgo');   // a tapped card is lifted: its play button is the one next touch
    if (lg && cur && !(s && s.read)) return { el: lg, say: 'Tap ' + lg.textContent + ' to confirm it.' };
    if (s) {
      var t = typeof s.t === 'function' ? s.t() : first(s.t);
      if (!shown(t) && !s.read) t = (s.t === '#wh-go' && first('.wht-tok.wht-prim')) || tableHint();   // the old dashboard target is hidden under the table: point at the table's one next touch
      return { el: shown(t) ? t : null, say: typeof s.say === 'function' ? s.say(WHP.game()) : s.say, alt: s.alt, read: !!s.read };
    }
    if (!cur || (cur.steps.length && si >= cur.steps.length && cur.done(WHP.game()))) return null;   // taught: the finale comes next, never a stray hint (owner: an X-token tip before slots made sense)
    var P = WHP.plan(), e = null;
    if (cur.id === 'l3') e = l3Pick(WHP.game(), P);
    if (!e && P.primary && shown($('#wh-go')) && !$('#wh-go').disabled) e = $('#wh-go');
    if (!e) e = tableHint() || first('#wh-map .wh-hex.wh-legal') || first('.wh-act.wh-ok') || first('.wh-card.wh-ok') || first('.wh-chip.wh-ok') || first('.wh-choice');
    var G = WHP.game(), say = P.prompt || '', alt = null;
    if (cur.id === 'l3') {
      var left = Math.max(0, 8 - turns), stake = ' (' + left + (left === 1 ? ' turn' : ' turns') + ' left).';   // one sentence per bubble
      if (top(G).k === 'pouch') say = 'Pouch: tuck a card from your hand under the wombat for +2 appeal' + stake;
      else if (top(G).k === 'turn' && !ui().act) {
        alt = function () { return [].filter.call(document.querySelectorAll('.wh-act.wh-ok, [data-act].wht-lit'), function (x) { return x !== e && shown(x); }); };
        say = (e && e.getAttribute('data-act') === 'animals' ? 'A pen is ready, so Animals can fill it' : WH.strength(G, 0, 'animals') < 2 ? 'Build first: Animals is only strength 1, and it moves up when you play Build' : 'Nothing to house yet, so Build a pen first') + stake;
      } else if (e && /^enc(\d)/.test(e.getAttribute('data-bld') || '')) { say = 'Pick the size ' + e.getAttribute('data-bld').slice(3) + ' pen: bigger pens house bigger animals' + stake;
      } else say = say.replace(/[.!]\s*$/, '') + stake;
    }
    if (e && /wht-tok/.test(e.getAttribute('class') || '') && cur.id !== 'l3') { var tt = ((e.firstChild && e.firstChild.textContent) || e.textContent || '').trim(); if (tt && say.indexOf(tt) < 0) say = (say ? say.replace(/[.!:]\s*$/, '') + '; ' : '') + 'tap ' + tt + '.'; }   // a vague prompt ('Make a choice') names the glowing choice
    return { el: e, say: say, alt: alt };
  }
  // free-play lesson: point at Animals when an animal can be placed now, else Build; when building, the biggest enclosure
  function l3Pick(G, P) {
    var t = top(G), u = ui();
    if (t.k === 'turn' && !u.act) {
      var can = false; try { var g = WH.clone(G); WH.apply(g, { t: 'act', a: 'animals', x: 0 }); can = WH.legal(g).some(function (m) { return m.t === 'animal'; }); } catch (e) { }
      var k = can ? 'animals' : 'build'; return first('.wh-act.wh-ok[data-act="' + k + '"], [data-act="' + k + '"].wht-lit');
    }
    if (t.k === 'build' && !u.bld && !u.mv) { var ch = ['enc5', 'enc4', 'enc3', 'enc2'].map(function (b) { return first('.wh-ok[data-bld="' + b + '"], .wht-lit[data-bld="' + b + '"]'); }).filter(Boolean)[0]; if (ch) return ch; }
    return null;
  }
  function hide() { var c = $('#wh-coach'); if (c) c.hidden = true; document.body.classList.remove('wh-coached'); }
  // ---------------------------------------------------------------- fun layer: goal banner, step bar, cheers, finale
  var voiceOn = false, progN = 0, cheerT = null, lastRect = null, finales = 0;
  function portrait(cls) { var im = window.WHART && WHART.img('pt-guide', cls, ''); if (im) return im; var d = document.createElement('span'); d.className = cls + ' wh-ptx'; d.textContent = 'G'; return d; }
  function banner() {
    var b = $('#wh-lgoal');
    if (!cur || ended) { if (b) b.remove(); document.body.classList.remove('wh-lgon'); return; }
    var nar = innerWidth < 720 || (innerWidth < 1000 && innerHeight > innerWidth), host = nar ? $('.gx-bar') : $('#wh-map'); if (!host) return;   // phone: the goal lives in the top bar, so the map keeps its room
    if (!b || b.parentNode !== host) { if (b) b.remove(); b = document.createElement('div'); b.id = 'wh-lgoal'; if (nar) host.insertBefore(b, host.querySelector('.gx-sp')); else host.appendChild(b); }
    document.body.classList.add('wh-lgon');
    b.innerHTML = '';
    // one slim line: 'Lesson 1 · <short goal>' + 3 progress pips (thirds of the lesson); never covers the playable map (the map starts below it)
    var tx = document.createElement('div'); tx.className = 'wh-lgtx';
    var k = document.createElement('small'); k.textContent = 'Lesson ' + (idx(cur.id) + 1); tx.appendChild(k);
    var g = document.createElement('b'); g.textContent = cur.short || cur.goal; tx.appendChild(g);
    var n = cur.steps.length || cur.count || 1, d = cur.steps.length ? si : progN, lit = Math.floor(3 * Math.min(d, n) / n), bar = document.createElement('div'); bar.className = 'wh-lgbar'; bar.setAttribute('aria-label', 'Step ' + Math.min(d + 1, n) + ' of ' + n);
    for (var i = 0; i < 3; i++) { var seg = document.createElement('i'); if (i < lit) seg.className = 'on'; else if (i === lit) seg.className = 'cur'; bar.appendChild(seg); }
    b.appendChild(tx); b.appendChild(bar);
  }
  function cheer(text, at) {
    cheers++;
    var c = $('#wh-cheer'); if (!c) { c = document.createElement('div'); c.id = 'wh-cheer'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); }
    var W = ['Nice!', 'Great!', 'Yes!', 'Lovely!', 'Brilliant!'];
    c.className = 'wh-cheer'; c.setAttribute('data-n', cheers); c.innerHTML = '';
    var h = document.createElement('b'); h.textContent = W[cheers % W.length]; c.appendChild(h);
    var sp = document.createElement('span'); sp.textContent = text || ''; c.appendChild(sp);
    var lb = $('#wh-lgoal'), br = lb && lb.getBoundingClientRect();   // the cheer flashes over the goal banner: a beat, never a second bubble over the map
    if (br && br.width) { c.style.left = br.left + 'px'; c.style.top = br.top + 'px'; c.style.width = br.width + 'px'; c.style.minHeight = br.height + 'px'; c.classList.add('wh-cheer-in'); }
    c.hidden = false; void c.offsetWidth; c.classList.add('wh-cheer-on');
    try { WHSFX.play('step'); } catch (e) { }
    var r = at;
    if (window.WHZ && r && r.width) WHZ.burst(r.left + r.width / 2, r.top + r.height / 2, 'sparkle', 14);
    clearTimeout(cheerT); cheerT = setTimeout(function () { c.classList.remove('wh-cheer-on'); }, window.WH_TURBO ? 50 : 1300);
  }
  function finale(l, stars, then) {
    finales++; var f = document.createElement('div'); f.id = 'wh-finale'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', l.finale);
    var h = document.createElement('h2'); h.textContent = l.finale; f.appendChild(h);
    var st = document.createElement('div'); st.className = 'wh-fstars'; for (var i = 0; i < 3; i++) { var s1 = document.createElement('i'); s1.className = i < stars ? 'on' : ''; s1.style.animationDelay = (0.25 + i * 0.22) + 's'; st.appendChild(s1); } f.appendChild(st);
    if (l.reward) {
      var rw = document.createElement('div'); rw.className = 'wh-freward';
      var im = window.WHART && WHART.img(l.reward.stem, 'wh-frimg', l.reward.name); if (im) rw.appendChild(im);
      var t = document.createElement('div'); var k = document.createElement('small'); k.textContent = 'New!'; t.appendChild(k);
      var b = document.createElement('b'); b.textContent = l.reward.name; t.appendChild(b); var ln = document.createElement('span'); ln.textContent = l.reward.line; t.appendChild(ln);
      rw.appendChild(t); f.appendChild(rw);
    }
    var go = document.createElement('button'); go.type = 'button'; go.className = 'wh-primary wh-pulse'; go.id = 'wh-fgo'; go.textContent = 'See my stars'; go.setAttribute('data-gx-primary', ''); f.appendChild(go);
    document.body.appendChild(f);
    try { WHSFX.play('win'); } catch (e) { }
    if (window.WHZ) { WHZ.confetti(h); setTimeout(function () { WHZ.confetti(h); }, 500); }
    var done = false, end = function () { if (done) return; done = true; f.remove(); setTimeout(then, 300); };   // the same tap must not land on the result card's Next
    go.onclick = end;
    if (window.WH_TURBO || (window.GXS && GXS.on)) end(); else setTimeout(end, 6000);
  }
  function place() {
    banner();
    var c = $('#wh-coach'); if (!c) return;
    var G = WHP.game(); if (!cur || !G || ended || document.body.classList.contains('gxse-open')) return hide();
    var tg = target(); if (!tg || !tg.el) return hide();
    var cheering = !!$('#wh-cheer.wh-cheer-on') && !window.WH_TURBO; if (cheering) { clearTimeout(place.t); place.t = setTimeout(place, 400); }   // the cheer sits on the goal banner; the bubble stays on the next target (owner 19 Dec: the pointer vanished)
    c.innerHTML = '';
    var p = document.createElement('div'); p.className = 'wh-say'; p.textContent = tg.say; c.appendChild(p);
    if (tg.read) { var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'wh-cnext'; nb.textContent = 'Next'; nb.onclick = next; c.appendChild(nb); }   // read-only step: Next is its one action
    c.hidden = false; document.body.classList.add('wh-coached');
    var alts = (typeof tg.alt === 'function' ? tg.alt() : []).filter(Boolean);
    document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); });
    tg.el.classList.add('wh-coach-t');
    // one glowing target at a time: every other lit thing goes quiet (still tappable, just not lit)
    [].forEach.call(document.querySelectorAll('#wh [data-legal], #wh-dock .wh-choice, #wh-alt button, #wh-dock .wh-chip'), function (e) {
      if (e === tg.el || e.contains(tg.el) || tg.el.contains(e) || alts.indexOf(e) >= 0) return;
      e.classList.remove('wh-ok', 'wh-legal'); e.removeAttribute('data-legal'); e.classList.add('wh-lmute');
    });
    var r0 = tg.el.getBoundingClientRect();
    if (clipped(tg.el, r0)) try { tg.el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { }
    var r = tg.el.getBoundingClientRect(), W = innerWidth, H = innerHeight, bw = Math.min(250, W - 24); lastRect = r;
    c.style.width = bw + 'px';
    var bh = c.offsetHeight, x, y, side;
    var tray = tg.el.closest('.wht-tray'), topE = tray && W < 720 ? tray.getBoundingClientRect().top : r.top;   // phone: above the whole tray, so no other choice is covered
    if (topE - bh - 14 > 50) { side = 'up'; y = topE - bh - 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.bottom + bh + 14 < H) { side = 'down'; y = r.bottom + 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.left - bw - 14 > 0) { side = 'left'; x = r.left - bw - 12; y = r.top + r.height / 2 - bh / 2; }
    else { side = 'right'; x = r.right + 12; y = r.top + r.height / 2 - bh / 2; }
    var hitAlt = function () { return alts.some(function (e) { var q = e.getBoundingClientRect(); return q.width && x < q.right && x + bw > q.left && y < q.bottom && y + bh > q.top; }); };
    if (hitAlt() && r.left - bw - 14 > 0) { side = 'left'; x = r.left - bw - 12; y = r.top + r.height / 2 - bh / 2; }   // never cover the other choices (UI-BAR 10)
    var obst = alts.concat([].filter.call(document.querySelectorAll('#wht .wht-acts .wht-card, #wht .wht-acts .wht-slot'), function (e) { var q = e.getBoundingClientRect(); return q.width > 8 && !e.contains(tg.el) && !tg.el.contains(e) && alts.indexOf(e) < 0; }));
    var hits = function (xx, yy) { return obst.some(function (e) { var q = e.getBoundingClientRect(); return q.width && xx < q.right && xx + bw > q.left && yy < q.bottom && yy + bh > q.top; }); };
    if (hits(x, y)) {   // never cover any other card or slot either: try every side, keep the first clear one
      var cs = [['up', r.left + r.width / 2 - bw / 2, r.top - bh - 12], ['down', r.left + r.width / 2 - bw / 2, r.bottom + 12], ['left', r.left - bw - 12, r.top + r.height / 2 - bh / 2], ['right', r.right + 12, r.top + r.height / 2 - bh / 2]];
      for (var ci = 0; ci < cs.length; ci++) { var cx = Math.max(8, Math.min(W - bw - 8, cs[ci][1])), cy = Math.max(50, Math.min(H - bh - 8, cs[ci][2])); if (!hits(cx, cy) && !(cx < r.right && cx + bw > r.left && cy < r.bottom && cy + bh > r.top)) { side = cs[ci][0]; x = cx; y = cy; break; } }
    }
    if (tg.el.closest('.wh-hex')) {   // a map space: of the spots right beside it, take the one that covers the fewest lit spaces (they are the choice)
      var lits = [].map.call(document.querySelectorAll('#wht .wht-boardwrap .wh-hex.wh-legal .wh-hit'), function (e) { return e.getBoundingClientRect(); }), best = 1e9, mid = r.left + r.width / 2;
      [['down', mid - bw / 2, r.bottom + 12], ['up', mid - bw / 2, r.top - bh - 12], ['down', mid - 20, r.bottom + 12], ['up', mid - 20, r.top - bh - 12], ['down', mid - bw + 20, r.bottom + 12], ['up', mid - bw + 20, r.top - bh - 12], ['right', r.right + 12, r.top + r.height / 2 - bh / 2], ['left', r.left - bw - 12, r.top + r.height / 2 - bh / 2]].forEach(function (s) {
        var sx = Math.max(8, Math.min(W - bw - 8, s[1])), sy = Math.max(50, Math.min(H - bh - 8, s[2]));
        var n = sx < r.right && sx + bw > r.left && sy < r.bottom && sy + bh > r.top ? 1000 : lits.filter(function (q) { return sx < q.right - 4 && sx + bw > q.left + 4 && sy < q.bottom - 4 && sy + bh > q.top + 4; }).length;
        if (n < best) { best = n; side = s[0]; x = sx; y = sy; }
      });
    }
    x = Math.max(8, Math.min(W - bw - 8, x)); y = Math.max(50, Math.min(H - bh - 8, y));
    c.className = 'wh-coach-' + side;
    c.style.left = x + 'px'; c.style.top = y + 'px';
    var ax = Math.max(14, Math.min(bw - 14, r.left + r.width / 2 - x)), ay = Math.max(14, Math.min(bh - 14, r.top + r.height / 2 - y));
    c.style.setProperty('--ax', ax + 'px'); c.style.setProperty('--ay', ay + 'px');
  }
  function check() {
    if (!cur || ended) return;
    var G = WHP.game(), s = cur.steps[si];
    var adv = false;
    while (!WHP.state().ai && s && s.ok && s.ok(G)) { learned = s.learn; si++; s = cur.steps[si]; adv = true; }   // the rival's own Build/Animals must not tick your step
    if (s && s.auto) { var s0 = s; setTimeout(function () { var g = $('#wh-go'); if (cur && cur.steps[si] === s0 && g && !g.disabled && vis(g)) g.click(); }, window.WH_TURBO || (window.GXS && GXS.on) ? 60 : 900); }
    if (cur.prog) { var pn = cur.prog(G); if (pn > progN) { progN = pn; learned = pn >= (cur.count || 1) ? 'Goal reached!' : pn + ' of ' + cur.count + ' animals in!'; adv = true; } }
    if (adv) cheer(learned, lastRect);
    if (cur.done(G)) { if (!doneT) doneT = setTimeout(function () { doneT = 0; finish(false); }, window.WH_TURBO || (window.GXS && GXS.on) ? 350 : 700); return; }
    if (cur.fail && cur.fail(G)) { setTimeout(function () { finish(true); }, 350); return; }
  }
  // cut by the window or by a scrolling box around it (a long tile column, the hand fan)
  function clipped(e, r) {
    if (r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth) return true;
    for (var a = e.parentElement; a && a !== document.body; a = a.parentElement) { var o = getComputedStyle(a); if (/auto|scroll|hidden/.test(o.overflowX + o.overflowY)) { var q = a.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1) return true; } }
    return false;
  }
  function next() { var s = cur && cur.steps[si]; if (!s || !s.read) return; learned = s.learn; si++; cheer(learned, lastRect); check(); setTimeout(place, 30); }
  function boot() {
    WHP.hooks.render.push(function () { if (!cur) { hide(); document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); }); return; } check(); setTimeout(place, 30); });
    WHP.hooks.act.push(function (G, mv, s) { if (cur && s === 0 && (mv.t === 'act' || mv.t === 'xtok')) turns++; });
    addEventListener('resize', function () { setTimeout(place, 160); });
    document.addEventListener('click', function () { if (cur) { setTimeout(place, 80); setTimeout(place, 450); } }, true);   // again once a sliding sheet has settled   // a tap that opens no render (a lifted card's sheet) still moves the pointer
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  function quit() { clearTimeout(doneT); doneT = 0; cur = null; ended = true; WHP.onEnd = null; WHP.hold = null; hide(); banner(); }
  return { say: function () { var t = cur && target(); return t && t.say || ''; }, el: function () { var t = cur && !ended && target(); return t && t.el || null; }, next: next, tapAct: tapAct, tapPen: tapPen, quit: quit, start: start, play: play, onDone: null, locked: locked, list: list, listWin: listWin, lessons: L, cur: function () { return cur; }, step: function () { return si; }, finish: finish, best: best, turns: function () { return turns; }, cheers: function () { return cheers; }, finales: function () { return finales; } };
})();
