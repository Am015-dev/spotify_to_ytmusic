// Emberclimb shell wiring: help kit rules cards (the old rules overlay text), the Menu (gx-kit settings), drawers. Same pattern as the other shelf games.
(function () {
  var D = EC.D, E = EC.E;
  function g() { return E.G(); }
  // ---- rules cards (shared help kit): the old "How to climb" text, split into short cards; phase = where the player is
  var IC = { climb: '\u26F0', turn: '\u2694', intent: '\uD83D\uDC41', status: '\u2620', reward: '\uD83C\uDCCF', rest: '\uD83D\uDD25', duo: '\uD83D\uDC65', map: '\uD83D\uDDFA', boss: '\uD83D\uDC51', shop: '\uD83D\uDED2', event: '\u2753' };
  function svg(k) { return function () { return '<svg viewBox="0 0 100 60" width="100%" height="100%" aria-hidden="true"><text x="50" y="46" font-size="44" text-anchor="middle">' + IC[k] + '</text></svg>'; }; }
  var TURN = { title: 'How a turn works', text: '1. The enemy card shows its next move.\n2. Tap a glowing card, then tap again to play.\n3. Cards cost energy (gold coin): 3 a turn.\n4. Tap End turn: the enemy acts step by step.\n5. Enemy at 0 HP: you win and pick a card.', pic: svg('turn') };
  var R = [
    TURN, Object.assign({}, TURN, { phase: ['map', 'battle', 'reward', 'rest', 'shop', 'event', 'over'] }),
    { title: 'The climb', text: 'Walk up the map room by room. Glowing rooms are your next step. Beat the boss at the top to win.', pic: svg('climb') },
    { title: 'Your turn', text: 'You draw 5 cards and have 3 energy each turn. Tap a card once to lift it, again to play it. Pick a target if asked.', pic: svg('turn') },
    { title: 'Read the intent', text: 'Enemies show what they will do next. Block cancels attacks. Out of energy? End your turn.', pic: svg('intent') },
    { title: 'Status effects', text: 'Vulnerable (max 3): takes double damage from the next attack. Weak (max 3): each of its hits deals 1 less damage. One is used up per attack; Weak against Vulnerable cancels both. Poison: its number is the HP lost at end of turn; it stays. Dice: 1-2 low, 3-4 middle, 5-6 high.', pic: svg('status') },
    { title: 'After a fight', text: 'Pick 1 of 3 new cards, or skip to keep your deck lean.', pic: svg('reward') },
    { title: 'Rest and shop', text: 'Campfires heal or upgrade a card. Shops sell cards, relics and potions for gold.', pic: svg('rest') },
    { title: 'Two to four heroes', text: 'Everyone shares map, gold and potions.\nEach hero has a row. Foes in your row hit you.\nYour attacks may hit any row, unless a card says "row".\nPlay in any order: tap a hero to switch.\nOne hero at 0 HP ends the climb.', pic: svg('duo') },
    { title: 'The die', text: 'One die for everybody, rolled at the start of each round.\nIt picks the move of foes with a die on their card.\nIt also wakes die relics: "Die 4" works when a 4 shows.\nAlone you hold a Weighted Die: 4 or 5 gives 1 Block, 6 triggers one of your die relics.', pic: svg('status') },
    { title: 'Orbs, Shivs, Miracles', text: 'Lightning: 1 damage each turn, 2 when Evoked.\nFrost: 1 Block each turn, 1 when Evoked.\nDark: nothing each turn, 3 damage when Evoked.\nA Shiv is a free knife for 1 damage.\nA Miracle is 1 energy when you need it.', pic: svg('turn') },
    { title: 'Stances', text: 'Wrath: your hits deal 1 more, and you take 1 damage at the end of your turn.\nCalm: when you leave it you gain 2 energy.\nNeutral: nothing.', pic: svg('turn') },
    { title: 'Words on cards', text: 'Exhaust: out of your deck until the fight ends.\nEthereal: Exhausts if it is still in your hand.\nRetain: stays in your hand.\nScry: look at your top cards, discard any.\nLift a card and its words are explained above.', pic: svg('reward') },
    { title: 'Reward decks', text: 'Each hero has an own deck of cards to win: 381 cards in all.\nCards you do not take go under the deck.\nA Gilded Token in that deck turns into a rare card.\nBosses show 3 rare cards.', pic: svg('reward') },
    { title: 'Blessing', text: 'Each climb starts with a gift and a choice of three.\nEvery hero gets an own blessing card.', pic: svg('event') },
    { title: 'Three keys', text: 'Only for the finale. Collect all three before the end of act 3.\nRed: do nothing at a campfire.\nBlue: take no relic from an elite or a treasure.\nGreen: beat the burning elite.', pic: svg('boss') },
    { title: 'Ascension', text: '13 levels, each makes the climb harder in one more way.\nFind them under Quick game, Ascension.\nThe unlock sheet is there too. Nothing is locked unless you want it.', pic: svg('climb') },
    { phase: 'map', title: 'Pick a room', text: 'Glowing rooms are your next step. Fights give cards, campfires heal, shops sell, ? rooms are events.', pic: svg('map') },
    { phase: 'map', title: 'The boss', text: 'The crown room at the top is the boss. Beat it to win the climb.', pic: svg('boss') },
    { phase: 'battle', title: 'Play cards', text: 'Tap a card once to lift it, again to play it. Pick a target if asked. You have 3 energy a turn. The number on your health track is your HP.', pic: svg('turn') },
    { phase: 'battle', title: 'Intent and block', text: 'The line on an enemy card is its next move. Block cancels attacks this turn.', pic: svg('intent') },
    { phase: 'battle', title: 'Status effects', text: 'Vulnerable: takes double damage. Weak: each hit deals 1 less. One used per attack. Poison: its number is HP lost each turn; it stays.', pic: svg('status') },
    { phase: 'reward', title: 'Pick a card', text: 'Add one of three cards to your deck, or skip to keep it lean. A sharper deck climbs higher.', pic: svg('reward') },
    { phase: 'rest', title: 'Campfire', text: 'Heal some HP, or smith to upgrade one card. Pick one.', pic: svg('rest') },
    { phase: 'shop', title: 'Shop', text: 'Tap an item to see it, then Buy. Cards, relics and potions cost gold.', pic: svg('shop') },
    { phase: 'event', title: 'Event', text: 'A choice with a price or a prize. Read each option, then pick one.', pic: svg('event') },
    { title: 'Real rules or Easy', text: 'A climb uses the real rules unless you choose Easy.\nEasy is our own mode, not the table game: double HP, 3 Healing Draughts, Rest heals 6 (not 3).\nFoes are exactly the same on both.', pic: svg('climb') },
    { title: 'What is still ours', text: 'The rules, health, energy, prices and number of cards are those of the table game.\nNot public, so made by us in the same strength: 74 of the 285 different cards in whole or part, 35 relics, 18 blessings, 37 events and some foe moves in acts 2 to 4.\nThe rooms of acts 2 and 3 are our own layout.\nOrbs aim by themselves at the weakest foe.\nPotions and gold are one shared purse.\nAll names, pictures and sentences are our own.', pic: svg('climb') }
  ];
  function phase() { var gg = g(); if (!gg || (window.UI && UI.mode === 'title')) return null; return gg.scr === 'over' ? null : gg.scr; }
  UI.phase = phase;
  function boot() {
    GX.init({ key: 'ec' });
    UI.rulesOpen = function () { try { GX.close(); } catch (e) { } GXH.rules(phase()); };
    document.getElementById('rulesB').addEventListener('click', UI.rulesOpen);
    GXH.init({ game: 'emberclimb', defaultOn: false, steps: {}, rules: R });
    GXH.bulb({ el: '#bulbbtn', rulesFor: phase, suggest: function () { return null; } });
    GX.onResize(function () { try { UI.fit && UI.fit(); } catch (e) { } });
    UI.kitMenu();
  }
  // ---- Menu: gx-kit settings (Rules, Tutorial, Restart, Sound, Music, Title + the shared sections)
  UI.kitMenu = function () {
    var cbtn = function (label, fn, id) { var b = btn(label, function () { if (b.getAttribute('data-sure')) { fn(); return; } b.setAttribute('data-sure', '1'); b.textContent = 'Sure? Tap again'; setTimeout(function () { try { b.removeAttribute('data-sure'); b.textContent = label; } catch (e) { } }, 4000); }, id); return b; };
    var btn = function (label, fn, id) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gx-sb'; b.textContent = label; if (id) b.id = id; b.addEventListener('click', fn); return b; };
    GX.settings({
      id: 'setd', title: 'Menu',
      game: function (S) {
        var gg = g(), inRun = !!gg && UI.mode !== 'title';
        var row = [];
        if (inRun && gg.scr !== 'over') {
          row.push(btn('Relics (' + gg.relics.length + ')', function () { GX.close(); UI.ov = 'relics'; UI.render(); }, 'm-relics'));
          row.push(btn('Deck (' + gg.hs.reduce(function (a, x) { return a + x.deck.length; }, 0) + ')', function () { GX.close(); UI.ov = 'deck'; UI.render(); }, 'm-deck'));
        }
        if (row.length) S.appendChild(GX.row('This run', row));
        var r2 = [];
        if (inRun) {
          r2.push(cbtn('Restart', function () { GX.close(); if (UI.camp && UI.camp.setup) { var d = UI.camp; UI.camp = null; UI.fin = 0; UI.campStart(d); } else { UI.restart(); } }, 'm-restart'));
          r2.push(cbtn(UI.camp ? 'Leave chapter' : 'Leave run', function () { GX.close(); UI.ov = null; UI.leave(); }, 'm-leave'));
        }
        if (UI.mode !== 'title') r2.push((inRun && gg.scr !== 'over' ? cbtn : btn)('Title screen', function () { GX.close(); UI.ov = null; if (UI.camp) { UI.campExit(); } else { UI.mode = 'title'; UI.sub = ''; UI.render(); } }, 'm-title'));
        if (r2.length) S.appendChild(GX.row('Leave', r2));
      },
      sound: function (S) {
        S.appendChild(GX.row('Sound', GX.onoff(SND.on, function (v) { if (v !== SND.on) SND.toggle(); if (window.GXMUS) GXMUS.sync(); })));
        S.appendChild(GX.row('Music', btn('Pick the songs…', function () { if (window.GXMUS) GXMUS.open(); }, 'm-music')));
      },
      help: function (S) {
        var row = [btn('How to play', function () { GX.close(); GXH.rules(phase()); }, 'm-rules')];
        S.appendChild(GX.row('Read', row));
        var gt = null; try { var w = document.createElement('div'); w.innerHTML = GXT.menuHTML({ game: 'emberclimb', first: false, cls: 'gx-sb', launch: function () { GX.close(); UI.ov = null; setTimeout(function () { UI.tutStart(); }, 350); } }); gt = w.firstChild; } catch (e) { }
        if (gt) { var sp = gt.querySelector('span'); if (sp) sp.remove(); S.appendChild(GX.row('Tutorial', gt)); }
        try { S.appendChild(GXH.settingsRow({ rowClass: 'gx-row', btnClass: 'gx-sb' })); } catch (e) { }
      },
      about: { name: 'Emberclimb', version: '1.0', text: 'An original card-climbing roguelike. Names and text are our own.' }
    });
  };
  boot();
})();
