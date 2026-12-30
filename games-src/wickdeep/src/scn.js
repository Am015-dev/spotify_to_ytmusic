// Wickdeep scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof WDUI !== 'undefined' && typeof WD !== 'undefined'; };
  var calm = function () { return new Promise(function (r) { setTimeout(r, 500); }); };
  var idle = function () { return !UI.busy; };
  function fresh(id, party, seed) { UI.fast = true; localStorage.removeItem('wickdeep-game-v1'); CAMP = WDC.newCamp((party || ['warden', 'ringer']), 0); WDUI.startScenario(id, { seed: seed || 5 }); }
  // play the selection phase for every hero with the helper, so a hero turn is waiting
  function toTurn() { var n = 0; while (G.ask && G.ask.h === 'sel' && n++ < 8) { WD.apply(G, WDAI.choose(G)); } G.ev = []; UI.view = null; WDUI.refresh(); }
  GXS.boardOpen = function () { if (!booted()) return; fresh(1); };
  GXS.add({ id: 'wd-board', name: 'Board: pick two cards', ask: 'Can you pick 2 cards and go?', seed: 5, when: booted,
    setup: function () { fresh(1); return calm(); },
    checks: [{ kind: 'visible', sel: '#cv', name: 'the hex map' }, { kind: 'visible', sel: '#tray .cd', name: 'a card in hand' }, { kind: 'fn', name: 'goal chip on screen', fn: function () { return onScr('#dkscen, #goalchip') || 'no goal chip on screen'; } },
      { kind: 'fn', name: 'ten cards in hand', fn: function () { return G.figs[0].hand.length === 10 || 'hand ' + G.figs[0].hand.length; } },
      { kind: 'play', name: 'pick 2 cards and Ready', snap: function () { return { r: G.phase }; },
        steps: [{ sel: '#tray .cd:not(.sel)' }, { sel: '#tray .cd:not(.sel)' }, { sel: '#readybtn' }, { sel: '#tray .cd:not(.sel)' }, { sel: '#tray .cd:not(.sel)' }, { sel: '#readybtn' }], idle: idle,
        verify: function () { return G.phase === 'turns' || G.phase === 'over' || 'still ' + G.phase; } }],
    mut: [{ name: 'Ready does nothing', js: 'document.getElementById("readybtn") && (doMove = function(){})' }] });
  GXS.add({ id: 'wd-boxes', name: 'Boxes and cards', ask: 'Can you see every box and its cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { showTitle(); BXP.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'only the known gap: 12 reference and warning cards', fn: function () { var m = BXP.missing().join(', '); return m === 'Base box 887 of 899 cards and pieces' || m || 'no gap reported'; } },
      { kind: 'tap', sel: '[data-bpbox="base"]', name: 'see the base box', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b >= 500 || b + ' cards shown'; } },
      { kind: 'fn', name: 'no card text is broken', fn: function () { var bad = [].filter.call(document.querySelectorAll('.bpcards [data-bpcard]'), function (e) { return /undefined|NaN|\[object|(^|[ ,:])\?([ ,.]|$)/.test(e.textContent); }).map(function (e) { return e.dataset.bpcard; }); return !bad.length || bad.slice(0, 8).join(' '); } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
  GXS.add({ id: 'wd-zoom', name: 'Zoom the map', ask: 'Do + and − zoom the map?', seed: 6, when: booted,
    setup: function () { fresh(1); return calm(); },
    checks: [{ kind: 'tap', sel: '#zin', name: 'zoom in', state: function () { return CAM.z; }, expect: function (b, a) { return a > b || 'zoom ' + b + ' -> ' + a; } }] });
  GXS.add({ id: 'wd-move', name: 'Your turn: move', ask: 'Can you play a half and move?', seed: 7, when: booted,
    setup: function () { fresh(1, null, 7); toTurn(); return calm(); },
    checks: [{ kind: 'play', name: 'play a move half, then walk', snap: function () { var f = WD.fig(G, G.ask.id); return { id: f.id, pos: f.pos }; },
      steps: [{ sel: function () { var hs = [].slice.call(document.querySelectorAll('#tray .half.can')); return hs.filter(function (h) { return /Move|Jump/.test(h.textContent); })[0] || hs[0]; } }, { sel: '#playbtn', skip: function () { return !document.getElementById('playbtn'); } },
        { sel: '#hot .glow', skip: function () { return !G.ask || G.ask.h !== 'move'; } }], idle: idle,
      verify: function (b) { var f = WD.fig(G, b.id); return !f || f.pos !== b.pos || G.ask.h !== 'move' || 'did not move'; } }],
    mut: [{ name: 'moves ignored', js: 'WD.apply = function(G){ return G; }' }] });
  GXS.add({ id: 'wd-attack', name: 'Attack a monster', ask: 'Does the hit show a card flip?', seed: 8, when: booted,
    setup: function () {
      fresh(1, null, 8); toTurn(); var f = WD.fig(G, G.ask.id);
      var adj = WD.nb(f.pos).filter(function (k) { return G.hex[k] && G.hex[k].t === 'f' && !WD.figAt(G, k); })[0];
      G.figs.push({ id: 'mx', kind: 'mon', team: 'm', type: 'rat', elite: false, pos: adj, hp: 9, max: 9, cond: {}, rnd: {}, num: 1 });
      G.md.rat = G.md.rat || { fam: 'swarm', draw: [0, 1, 2, 3, 4, 5, 6, 7], disc: [], cur: null, resh: false };
      WDUI.refresh(); return calm();
    },
    checks: [{ kind: 'play', name: 'Hit 2 a monster', snap: function () { return { hp: (WD.fig(G, 'mx') || { hp: 0 }).hp, n: G.mamd.draw.length + G.mamd.disc.length }; },
      steps: [{ sel: function () { return document.querySelector('#tray .basic button.can[data-b="top"]'); } }, { sel: '#playbtn', skip: function () { return !document.getElementById('playbtn'); } }, { sel: '#hot .glow.atk', skip: function () { return !G.ask || G.ask.h !== 'target'; } }], idle: idle,
      verify: function (b) { var m = WD.fig(G, 'mx'), d = (G.figs[0].amd.disc.length + G.figs[1].amd.disc.length); return d > 0 || (m ? m.hp < b.hp : true) || 'no attack card drawn'; } }],
    mut: [{ name: 'attack skipped', js: 'var _a=WD.apply; WD.apply=function(G,m){ if(m.t==="tgt") m={t:"skip"}; return _a(G,m); }' }] });
  // every choice made and every fireside scene heard: the map itself opens
  function atMap() { Object.keys(WDS.CHOICE).forEach(function (id) { if (CAMP.done[id] && WDS.choice(CAMP, +id)) WDS.choose(CAMP, +id, 0); }); Object.keys(CAMP.done).forEach(function (id) { WDS.campSeen(CAMP, id); }); }
  GXS.add({ id: 'wd-camp', name: 'Campaign map', ask: 'Can you see the scenario map?', seed: 9, when: booted,
    setup: function () { CAMP = WDC.newCamp(['warden', 'ringer'], 0); CAMP.done[1] = true; CAMP.unlocked = [1, 2]; atMap(); WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'visible', sel: '.node.open', name: 'an open scenario' }, { kind: 'visible', sel: '.pm', name: 'a hero' },
      { kind: 'tap', sel: '.node.open', name: 'a pin tells what waits there, with Go', state: function () { return !!document.getElementById('gobtn'); }, expect: function (b, a) { return a || 'no card with Go'; } }] });
  GXS.add({ id: 'wd-town', name: 'Town: event and quests', ask: 'Can you read the town event and pick a choice?', seed: 9, when: booted,
    setup: function () { CAMP = WDC.newCamp(['warden', 'ringer'], 0); CAMP.done[1] = true; CAMP.unlocked = [1, 2]; CAMP.town.pros = 3; CAMP.town.pending = 'e07'; WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'visible', sel: '.tevc', name: 'town event card' },
      { kind: 'tap', sel: '.tevc .btn.go', name: 'pick the first choice', state: function () { return CAMP.town.pros; }, expect: function (b, a) { return a > b || 'prosperity ' + b + ' -> ' + a; } },
      { kind: 'visible', sel: '.townp', name: 'town panel' }, { kind: 'visible', sel: '.tq', name: 'a personal quest' }] });
  GXS.add({ id: 'wd-result', name: 'Result screen', ask: 'Can you read the rewards?', seed: 3, when: booted,
    setup: function () { fresh(1, null, 3); var n = 0; while (!G.done && n++ < 4000) { WD.apply(G, WDAI.choose(G)); G.ev = []; } UI.view = null; showResult(); return calm(); },
    checks: [{ kind: 'visible', sel: '#rs .rsrow, #gxse .gxse-card', name: 'hero rewards or the star card (a loss)' }, { kind: 'visible', sel: '#rsnext, #gxse .gxse-go', name: 'Continue / Try again' }] });
  // fixall states: two cards picked, first keyword tip, title, rules glossary
  GXS.add({ id: 'wd-picked', name: 'Two cards picked', ask: 'After picking 2 cards, do art and board stay big?', seed: 5, when: booted,
    setup: function () { fresh(1); var f = G.figs[0]; UI.sel[f.id] = f.hand.slice(0, 2); WDUI.refresh(); return calm(); },
    checks: [{ kind: 'visible', sel: '#readybtn.ready', name: 'Go lit' }, { kind: 'fn', name: 'board >= 40% of screen', fn: function () { return $('board').getBoundingClientRect().height >= innerHeight * 0.4 || 'board ' + Math.round($('board').getBoundingClientRect().height); } }] });
  GXS.add({ id: 'wd-tip', name: 'Keyword tip', ask: 'Does a new word explain itself?', seed: 5, when: booted,
    setup: function () { fresh(1); return new Promise(function (r) { setTimeout(r, 1600); }); },
    checks: [{ kind: 'fn', name: 'no tip opens by itself', fn: function () { return !document.querySelector('.kwtip') || 'a tip opened by itself'; } },
      { kind: 'tap', sel: '#tray .plan .slot', name: 'tap the 1st slot: what the number means', state: function () { return !!document.querySelector('.kwtip'); }, expect: function (b, a) { return (!b && a) || 'no tip'; } }] });
  GXS.add({ id: 'wd-title', name: 'Title', ask: 'Is there one lit Start button, with the first game beside it?', seed: 1, when: booted,
    setup: function () { localStorage.setItem('wickdeep-intro-v1', '1'); WDUI.showTitle(); return calm(); },
    checks: [{ kind: 'visible', sel: '#playbtn0', name: 'Start' }, { kind: 'visible', sel: '#learnbtn', name: 'First game' }, { kind: 'fn', name: 'one lit button of two', fn: function () { var b = document.querySelectorAll('#start .menu button:not(#boxesbtn)'); /* the quiet link to the cards is no way to start */ return (b.length === 2 && document.querySelectorAll('#start .menu .go').length === 1) || b.length + ' buttons'; } }] });
  GXS.add({ id: 'wd-gloss', name: 'Rules glossary', ask: 'Can you look up a word?', seed: 1, when: booted,
    setup: function () { fresh(1); GXR.open('words'); return calm(); },
    checks: [{ kind: 'visible', sel: '#gxr h2', name: 'glossary' }] });
  // story proof states: mid-campaign map with a locked branch, briefing that remembers a choice, the choice, a story outro
  function storyCamp() { CAMP = WDC.newCamp(['warden', 'ringer'], 0); [1, 2, 3, 4, 5, 6, 7, 9, 10, 11].forEach(function (i) { CAMP.done[i] = true; }); CAMP.flags = { hobb: 1, free: 1 }; CAMP.unlocked = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12]; CAMP.party.forEach(function (h) { h.xp = 160; while (WDC.cardPending(h)) WDC.pickCard(h, WDC.levelChoices(h)[0]); }); return CAMP; }
  // the parchment map (ui13) opens on the current act: some match of sel must be fully on screen and on top (not only the first match in the page)
  var onScr = function (sel) { return [].some.call(document.querySelectorAll(sel), function (e) { var r = e.getBoundingClientRect(); if (!GXS.vis(e) || r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth) return false; var t = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !!t && (e === t || e.contains(t)); }); };
  GXS.add({ id: 'wd-story-map', name: 'Story map', ask: 'Can you read towns, side quests and locked paths?', seed: 21, when: booted,
    setup: function () { storyCamp(); atMap(); WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'fn', name: 'an act sign on screen', fn: function () { return [].some.call(document.querySelectorAll('.jact'), function (e) { var r = e.getBoundingClientRect(); return GXS.vis(e) && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }) || 'no act sign on screen'; } }, { kind: 'fn', name: 'a locked path on screen', fn: function () { return onScr('.node.locked') || 'no locked path on screen'; } }, { kind: 'visible', sel: '.node.open', name: 'the next scenario' }] });
  GXS.add({ id: 'wd-story-brief', name: 'Story briefing', ask: 'Does the briefing read as a story?', seed: 22, when: booted,
    setup: function () { storyCamp(); CAMP.done[12] = CAMP.done[13] = true; CAMP.unlocked.push(13, 16); showBrief(16); return calm(); },
    checks: [{ kind: 'visible', sel: '#camp .sdlg', name: 'a speaker line' }, { kind: 'visible', sel: '#enterbtn', name: 'Enter' }] });
  GXS.add({ id: 'wd-story-choice', name: 'Story choice', ask: 'Is the choice clear?', seed: 23, when: booted,
    setup: function () { storyCamp(); delete CAMP.flags.free; WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'visible', sel: '#choice0', name: 'first option' }, { kind: 'visible', sel: '#choice1', name: 'second option' }] });
  GXS.add({ id: 'wd-story-outro', name: 'Story outro', ask: 'Can you read the outro?', seed: 24, when: booted,
    setup: function () { fresh(6, null, 4); CAMP.flags = { hobb: 1 }; var n = 0; while (!G.done && n++ < 6000) { WD.apply(G, WDAI.choose(G)); G.ev = []; } G.done.won = true; UI.view = null; showResult(); return calm(); },
    checks: [{ kind: 'visible', sel: '#rs .sdlg', name: 'the outro line' }] });
  // story + table presentation states (ui9, ui10)
  GXS.add({ id: 'wd-intro', name: 'Story intro', ask: 'Does the intro tell the story?', seed: 1, when: booted,
    setup: function () { WDUI.showTitle(); WD_STORYUI.intro(); return calm(); },
    checks: [{ kind: 'visible', sel: '#storynext', name: 'Next' }, { kind: 'fn', name: 'panel art', fn: function () { var b = document.getElementById('story'), a = b && b.querySelector('.sart'); if (a && GXS.vis(a)) return true; var bg = b && b.classList.contains('sfull') && getComputedStyle(b).backgroundImage; return (bg && bg !== 'none') || 'no art: no .sart and no full-bleed backdrop'; } }] });
  GXS.add({ id: 'wd-brief', name: 'Briefing', ask: 'Who speaks before the mission?', seed: 2, when: booted,
    setup: function () { CAMP = WDC.newCamp(['warden', 'ringer'], 0); CAMP.done[1] = true; CAMP.unlocked = [1, 2]; showBrief(2); return calm(); },
    checks: [{ kind: 'visible', sel: '#camp .sdlg', name: 'dialogue' }, { kind: 'visible', sel: '#enterbtn', name: 'Enter' }] });
  GXS.add({ id: 'wd-table', name: 'Table window', ask: 'Can you read the hero mats?', seed: 7, when: booted,
    setup: function () { fresh(1, null, 7); toTurn(); WD_TABLE.open('heroes'); return calm(); },
    checks: [{ kind: 'visible', sel: '#tabled .tmat', name: 'hero mat' }] });
  GXS.add({ id: 'wd-card', name: 'Card detail', ask: 'Can you read a whole card?', seed: 5, when: booted,
    setup: function () { fresh(1); return calm().then(function () { document.querySelector('#tray .cd').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); return calm(); }); },
    checks: [{ kind: 'visible', sel: '.cdbig .cd.wc', name: 'big card' }] });
  GXS.add({ id: 'wd-outro', name: 'Outro and choice', ask: 'Can you make the story choice?', seed: 3, when: booted,   // the story choices are on scenarios 3 and 11 since the story rewrite
    setup: function () { fresh(3, null, 3); var n = 0; while (!G.done && n++ < 6000) { WD.apply(G, WDAI.choose(G)); G.ev = []; } UI.view = null; G.done.won = true; showResult(); return calm(); },
    checks: [{ kind: 'visible', sel: '#rs .sout .sdlg', name: 'outro' }, { kind: 'visible', sel: '#rs .schoice .btn', name: 'choice' }] });

  // ---- scenario end on the shared stage card (shell/gx-stage-end.js): stars, XP/gold, campaign strip, Next scenario
  var jWait = function (sel) { return new Promise(function (r) { var t0 = Date.now(), k = setInterval(function () { var e = document.querySelector(sel); if ((e && GXS.vis(e)) || Date.now() - t0 > 9000) { clearInterval(k); r(); } }, 100); }); };
  // play scenario id with the helper AI until the end, then force the outcome and the heroes' state (exhausted / secret goal), then the game's own result flow
  var jEnd = function (id, won, exh, goals, prep) { return function () { fresh(id, null, 3); if (prep) prep(); var n = 0; while (!G.done && n++ < 6000) { WD.apply(G, WDAI.choose(G)); G.ev = []; }
    G.done.won = won; G.done.res.forEach(function (r, i) { r.exh = !!exh; r.goal = UI.goals && UI.goals[i]; if (goals) r.goal = Object.keys(WDD.GOAL_BY).filter(function (k) { return WDD.GOAL_BY[k].test(r); })[0] || r.goal; else r.goal = null; });
    UI.view = null; showResult(); if (won) { var b = document.getElementById('rsnext'); if (b) b.click(); } return jWait('#gxse .gxse-acts'); }; };
  var jChk = function (stars, go, more) { return [{ kind: 'visible', sel: '#gxse .gxse-card', name: 'star card' },
    { kind: 'eq', name: 'lit stars = stars saved', a: function () { return document.querySelectorAll('#gxse .gxse-stars li.on').length; }, b: function () { return stars; } },
    { kind: 'text', sel: '#gxse .gxse-go', re: go, name: 'primary button' },
    { kind: 'fn', name: 'one primary button', fn: function () { var n = document.querySelectorAll('#gxse .gxse-go').length; return n === 1 || n + ' primary'; } },
    { kind: 'fn', name: 'strip marks this scenario', fn: function () { return !!document.querySelector('#gxse .gxse-strip li.cur') || 'no current node'; } },
    { kind: 'fn', name: 'card fits the screen', fn: function () { var r = document.querySelector('#gxse .gxse-card').getBoundingClientRect(); return (r.top >= -2 && r.bottom <= innerHeight + 2) || 'card cut off'; } }].concat(more || []); };
  GXS.add({ id: 'wd-jend-win1', name: 'Scenario won, 1 star (a hero exhausted)', ask: 'One star, how to earn the rest, big Next scenario?', seed: 3, when: booted, group: 'Journey', setup: jEnd(1, true, true, false),
    checks: jChk(1, /next scenario/i, [{ kind: 'tap', sel: '#gxse .gxse-go', name: 'Next scenario opens its briefing', state: function () { return !!document.querySelector('#camp:not([hidden]) #enterbtn'); }, expect: function (a, b) { return (!a && b) || 'no briefing'; } }]) });
  GXS.add({ id: 'wd-jend-win3', name: 'Scenario won, 3 stars', ask: 'All 3 stars lit with XP and gold?', seed: 3, when: booted, group: 'Journey', setup: jEnd(1, true, false, true), checks: jChk(3, /next scenario/i) });
  GXS.add({ id: 'wd-jend-lose', name: 'Scenario lost', ask: 'Try again big, with a tip?', seed: 3, when: booted, group: 'Journey', setup: jEnd(1, false, true, false),
    checks: jChk(0, /try again/i, [{ kind: 'text', sel: '#gxse .gxse-hint', re: /\w{4}/, name: 'tip' }]) });
  GXS.add({ id: 'wd-jend-last', name: 'Last scenario won: campaign complete', ask: 'Does it say the campaign is complete?', seed: 3, when: booted, group: 'Journey',
    setup: jEnd(21, true, false, false, function () { for (var i = 1; i <= 22; i++) if (i !== 21) CAMP.done[i] = true; CAMP.unlocked = Object.keys(WDD.SCEN).map(Number); }),
    checks: jChk(2, /replay for more stars/i, [{ kind: 'text', sel: '#gxse .gxse-lock', re: /wick is lit/i, name: 'campaign complete line' }]) });
  GXS.add({ id: 'wd-jbrief', name: 'Briefing lists the 3 stars', ask: 'Do you know the stars before you enter?', seed: 2, when: booted, group: 'Journey',
    setup: function () { CAMP = WDC.newCamp(['warden', 'ringer'], 0); CAMP.done[1] = true; CAMP.unlocked = [1, 2]; CAMP.stars = { 2: 1 }; showBrief(2); return calm(); },
    checks: [{ kind: 'eq', name: '3 stars listed', a: function () { return document.querySelectorAll('#camp .wd-stars li').length; }, b: function () { return 3; } }, { kind: 'eq', name: 'best star lit', a: function () { return document.querySelectorAll('#camp .wd-stars li.on').length; }, b: function () { return 1; } }] });
  // the road (the published 25): map, an event with a question, a board with things to break, the lever and the flood
  function road(n) { UI.fast = true; localStorage.removeItem('wickdeep-game-v1'); CAMP = WDC.newRoad(WDD.HERO_ORDER.slice(), 0); for (var i = 1; i < n; i++) { CAMP.done[300 + i] = true; WDD.SCEN[300 + i].unlock.forEach(function (u) { if (CAMP.unlocked.indexOf(u) < 0) CAMP.unlocked.push(u); }); } if (n > 2) CAMP.shop = WDD.SHOP_START.slice(); }
  GXS.add({ id: 'wd-road-map', name: 'The road: the map of the 25', ask: 'Can you see where you go next, and our older adventures behind the button?', seed: 9, when: booted, group: 'Road',
    setup: function () { road(6); WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'eq', name: '25 stops', a: function () { return document.querySelectorAll('.jm .pin').length; }, b: function () { return 25; } }, { kind: 'visible', sel: '.pin.open', name: 'an open adventure' },
      { kind: 'tap', sel: '#bookbtn', name: 'Extra adventures shows our own map', state: function () { return CAMP.book || 'road'; }, expect: function (b, a) { return a === 'extra' || 'still ' + a; } }] });
  GXS.add({ id: 'wd-road-event', name: 'The road: an event with a question', ask: 'Guess the beads: does it tell you what you won or lost?', seed: 9, when: booted, group: 'Road',
    setup: function () { road(4); CAMP.party.forEach(function (h) { h.gold = 10; }); CAMP.town.pending = 'r07'; WDUI.showCamp(); return calm(); },
    checks: [{ kind: 'visible', sel: '.tevc', name: 'the event card' }, { kind: 'play', name: 'guess three', snap: function () { return CAMP.party[0].gold; }, steps: [{ sel: '#eva' }, { sel: function () { return document.querySelectorAll('.tevc .btn')[2]; } }], idle: idle, verify: function (b) { return CAMP.party[0].gold > b || 'gold ' + b + ' -> ' + CAMP.party[0].gold; } }] });
  GXS.add({ id: 'wd-road-stones', name: 'The road: four stones', ask: 'Do you see what to break, and how many are left?', seed: 5, when: booted, group: 'Road',
    setup: function () { road(4); WDUI.startScenario(304, { seed: 5 }); return calm(); },
    checks: [{ kind: 'eq', name: 'four stones with C + 1 hit points', a: function () { return G.figs.filter(function (f) { return f.tag === 'stone' && f.hp === 5; }).length; }, b: function () { return 4; } }, { kind: 'fn', name: 'the goal counts stones', fn: function () { return /Stones 0\/4/.test(document.body.innerText) || 'no count on screen'; } }] });
  GXS.add({ id: 'wd-road-lever', name: 'The road: the lever', ask: 'End a turn on the lever: does the water push everybody in the middle room one hex each round?', seed: 5, when: booted, group: 'Road',
    setup: function () { road(11); WDUI.startScenario(311, { seed: 5 }); var ks = Object.keys(G.hex), l; ks.forEach(function (k) { var h = G.hex[k]; if (h.t === 'door' && !h.lock) { h.open = true; G.dopen = null; h.rooms.forEach(function (r) { WD._t.reveal(G, r); }); } if (h.ob && h.ob.t === 'lever') l = k; });
      G.figs = G.figs.filter(function (f) { return f.kind === 'hero'; }); var near = WD.nb(l).filter(function (k) { return G.hex[k] && G.hex[k].t === 'f'; }); WD.heroes(G).forEach(function (h, i) { h.pos = near[i]; }); toTurn(); WD.fig(G, G.cur).pos = l; G.ask = { h: 'end', id: G.cur }; WDUI.refresh(); return calm(); },
    checks: [{ kind: 'fn', name: 'end a turn on it', fn: function () { if (G.pr.f[0] == null) WD.apply(G, { t: 'endturn' }); return G.pr.f[0] != null && G.figs.filter(function (f) { return f.type === 'spider'; }).length === 4 || 'the gate is still shut'; } }] });
  GXS.add({ id: 'wd-road-brief', name: 'The road: the briefing reads the intro once', ask: 'Does the story intro print once on an adventure with a New box?', seed: 2, when: booted, group: 'Road',
    setup: function () { road(1); showBrief(301); return calm(); },
    checks: [{ kind: 'fn', name: 'intro sentence occurs once', fn: function () { var t = $('camp').textContent, n = t.split('Seven people have gone missing').length - 1; return n === 1 || 'intro printed ' + n + ' times'; } },
      { kind: 'visible', sel: '#enterbtn', name: 'Enter' }] });
  GXS.add({ id: 'wd-road-lines', name: 'The road: the room speaks with the party you have', ask: 'With the warden and the ringer, does the room still say its opening line?', seed: 5, when: booted, group: 'Road',
    setup: function () { CAMP = WDC.newRoad(['warden', 'ringer'], 0); UI.fast = true; WDUI.startScenario(302, { seed: 5 }); return calm(); },
    checks: [{ kind: 'fn', name: 'no turn label cut at the screen edge', fn: function () { var cut = [].filter.call(document.querySelectorAll('#order .ord b'), function (e) { var r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth); }).map(function (e) { return e.textContent + ' at ' + Math.round(e.getBoundingClientRect().left); }); return !cut.length || cut.join(', '); } }, { kind: 'fn', name: "the room's line is shown", fn: function () { var b = $('wdsay'); return (b && !b.hidden && /Wires on the floor/.test(b.textContent)) || 'no line in the room'; } }] });
})();
