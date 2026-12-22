// Wickdeep data: heroes, conditions, areas, events and helpers. Function and numbers of heroes follow the published game (cards.js, foes.js, gear.js); names, words and maps are our own.
// Card text is a tiny language (see engine.js parse): m3 move, a3 attack, r3 range, h2 heal, s1 shield, R1 retaliate, I:fire infuse, C:fire:+2 consume...
(function (g) {
  'use strict';
  var D = {};
  D.EL_NAME = { fire: 'Fire', ice: 'Frost', air: 'Wind', earth: 'Earth', light: 'Light', dark: 'Dark' };
  D.COND_NAME = { poi: 'Poison', wnd: 'Wound', imm: 'Stuck', dis: 'Disarm', stn: 'Stun', mud: 'Muddle', inv: 'Hidden', str: 'Strong', crs: 'Curse', bls: 'Bless' };
  D.COND_TIP = { poi: 'Hits on it deal +1. Healing only cures it.', wnd: 'Loses 1 HP at the start of its turn.', imm: 'Cannot move on its next turn.', dis: 'Cannot attack on its next turn.',
    stn: 'Skips its next turn.', mud: 'Its attacks draw two cards, worse one counts.', inv: 'Enemies cannot target it.', str: 'Its attacks draw two cards, better one counts.', crs: 'A miss card goes into its deck once.', bls: 'A x2 card goes into its deck once.' };

  // ---------------- heroes ----------------
  // hand = cards you carry; hp = HP at levels 1..9 (both published). The cards and perks are in cards.js.
  var HI = [10, 12, 14, 16, 18, 20, 22, 24, 26], MID = [8, 9, 11, 12, 14, 15, 17, 18, 20], LOW = [6, 7, 8, 9, 10, 11, 12, 13, 14];
  D.HERO = {
    warden: { n: 'Wickwarden', role: 'Front line: pulls foes in, pins them, holds the line', tile: 'dk:warrior', hand: 10, hp: HI, col: '#e8a33c',
      blurb: 'A knight of the last candles. Drags the dark onto a barbed shield.', },
    ringer: { n: 'Bellringer', role: 'Ranged: throws the Clapper, then hunts its carrier', tile: 'dk:elf', hand: 10, hp: MID, col: '#7fb6d9',
      blurb: 'Rings a cracked bronze bell. Its Clapper flies, sticks and comes home.', },
    ratter: { n: 'Ratcatcher', role: 'Up close: breaks obstacles, stuns, blows things up', tile: 'dk:thief', hand: 9, hp: MID, col: '#9bc46a',
      blurb: 'Knows every loose brick in town, and what is packed behind it.', },
    lamp: { n: 'Lamplighter', role: 'Commander: sends friends, turns foes, heals', tile: 'dk:cleric', hand: 11, hp: LOW, col: '#f2d36b',
      blurb: 'Keeps the lamps of the deep lit. Friends and foes alike follow the light.', }
  };
  D.HERO_ORDER = ['warden', 'ringer', 'ratter', 'lamp'];
  D.CARD = {};
  D.defaultHand = function (cls) { return D.HERO[cls].cards.filter(function (c) { return c[2] === '1'; }).map(function (c) { return c[0]; }); };
  D.cardPool = function (cls, lvl, picked) {   // cards a hero may bring: level 1 + X + one picked card per level reached
    return D.HERO[cls].cards.filter(function (c) { return c[2] === '1' || c[2] === 'X' || (picked || []).indexOf(c[0]) >= 0; }).map(function (c) { return c[0]; });
  };
  D.XP_LEVEL = [0, 45, 95, 150, 210, 275, 345, 420, 500];
  D.levelFor = function (xp) { var l = 1; while (l < 9 && xp >= D.XP_LEVEL[l]) l++; return l; };

  // summons (stay until killed; act just before their owner)
  D.SUMMON = {
    // story allies (escort / protect scenarios): never act, monsters hunt them
    wren: { n: 'Sister Wren', tile: 'dk:amazon', hp: 8, hpL: 1, mv: 2, ally: 1 },
    hobb: { n: 'Old Hobb', tile: 'dk:stubby', hp: 10, hpL: 1, mv: 2, ally: 1 },
    ansel: { n: 'Brother Ansel', tile: 'dk:wizard', hp: 7, hpL: 1, mv: 2, ally: 1 }
  };

  // printed area shapes as hex data (axial offsets). melee: drawn from the attacker's hex (grey), first red hex next to it, any of 6 turns.
  // ranged: placed anywhere one red hex is within range, any of 6 turns. Card text uses them as "a3 aoe:arc3" or "a2 r3 aoe:tri".
  D.AOE = {
    pair:  { n: 'Two-hex sweep', melee: 1, h: [[1, 0], [1, -1]] },
    arc3:  { n: 'Three-hex arc', melee: 1, h: [[0, 1], [1, 0], [1, -1]] },
    line2: { n: 'Line of two', melee: 1, h: [[1, 0], [2, 0]] },
    line3: { n: 'Line of three', melee: 1, h: [[1, 0], [2, 0], [3, 0]] },
    cone:  { n: 'Cone', melee: 1, h: [[1, 0], [2, 0], [2, -1]] },
    tri:   { n: 'Triangle', h: [[0, 0], [1, 0], [1, -1]] },
    blob4: { n: 'Four-hex blob', h: [[0, 0], [1, 0], [1, -1], [2, -1]] },
    fan:   { n: 'Fan of five', melee: 1, h: [[1, -1], [1, 0], [2, -2], [2, -1], [2, 0]] },
    big:   { n: 'Blast of twelve', h: [[0, 1], [-1, 2], [-1, 3], [1, 0], [1, 1], [0, 2], [0, 3], [2, 0], [2, 1], [1, 2], [1, 3], [2, 2]] },
    burst: { n: 'Burst of seven', h: [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]] }
  };
  D.trapDmg = function (L) { return 2 + L; };
  D.goldPerCoin = function (L) { return [2, 2, 3, 3, 4, 4, 5, 6][L]; };
  D.bonusXp = function (L) { return 4 + 2 * L; };

  // hero goals (one secret goal per hero per scenario; finishing it gives a check, 3 checks = a perk)
  D.GOAL = [
    { id: 'g1', n: 'Butcher', text: 'Defeat 3 or more foes', test: function (r) { return r.kills >= 3; } },
    { id: 'g2', n: 'Untouched', text: 'Never drop below half HP', test: function (r) { return r.minhp * 2 >= r.max; } },
    { id: 'g3', n: 'Hoarder', text: 'Pick up 3 or more coins', test: function (r) { return r.coins >= 3; } },
    { id: 'g4', n: 'Ascetic', text: 'Pick up no coins at all', test: function (r) { return r.coins === 0; } },
    { id: 'g5', n: 'Steady', text: 'Lose no more than 3 cards', test: function (r) { return r.lostCount <= 3; } },
    { id: 'g6', n: 'Tireless', text: 'Never take a long rest', test: function (r) { return r.lrests === 0; } },
    { id: 'g7', n: 'Bruiser', text: 'Deal 12 or more damage', test: function (r) { return r.dealt >= 12; } },
    { id: 'g8', n: 'Survivor', text: 'Do not get knocked out', test: function (r) { return !r.exh; } },
    { id: 'g9', n: 'Scholar', text: 'Gain 8 or more card XP', test: function (r) { return r.sxp >= 8; } },
    { id: 'g10', n: 'Bodyguard', text: 'Take 8 or more damage', test: function (r) { return r.taken >= 8; } },
    // pub: 1 = the kind is found on public pages, pub: 0 = our own design. c = perk checks it pays (default 1).
    { id: 'g11', n: 'Giant-Feller', text: 'Defeat at least 1 elite foe', c: 1, pub: 1, test: function (r) { return r.elites >= 1; } },
    { id: 'g12', n: 'Merciful', text: 'Defeat 3 foes or fewer', c: 1, pub: 1, test: function (r) { return r.kills <= 3; } },
    { id: 'g13', n: 'Quiet Hands', text: 'Gain 7 card XP or less', c: 1, pub: 1, test: function (r) { return r.sxp <= 7; } },
    { id: 'g14', n: 'Master of the Craft', text: 'Gain 13 or more card XP', c: 2, pub: 1, test: function (r) { return r.sxp >= 13; } },
    { id: 'g15', n: 'Sleepless', text: 'Never take a short rest', c: 1, pub: 1, test: function (r) { return r.srests === 0; } },
    { id: 'g16', n: 'First Blood', text: 'Defeat the first foe of the scenario', c: 1, pub: 0, test: function (r) { return !!r.first; } },
    { id: 'g17', n: 'Last Word', text: 'Defeat the last foe to fall', c: 1, pub: 0, test: function (r) { return !!r.last; } },
    { id: 'g18', n: 'Door-Warden', text: 'Open a door', c: 1, pub: 0, test: function (r) { return r.doors >= 1; } },
    { id: 'g19', n: 'Heavy Hand', text: 'Deal 5 or more damage with one hit', c: 1, pub: 0, test: function (r) { return r.big >= 5; } },
    { id: 'g20', n: 'Bare Hands', text: 'Use no items', c: 1, pub: 0, test: function (r) { return r.used === 0; } },
    { id: 'g21', n: 'Iron Nerve', text: 'Never lose a card to stop a hit', c: 1, pub: 0, test: function (r) { return r.blocks === 0; } },
    { id: 'g22', n: 'Lamplit', text: 'Make 3 elements', c: 1, pub: 0, test: function (r) { return r.infus >= 3; } },
    { id: 'g23', n: 'Long Road', text: 'Walk 20 or more hexes', c: 1, pub: 0, test: function (r) { return r.steps >= 20; } },
    { id: 'g24', n: 'Rooted', text: 'Walk 10 hexes or fewer', c: 2, pub: 0, test: function (r) { return r.steps <= 10; } },
    { id: 'g25', n: 'Deep Pockets', text: 'End with 5 or more cards in hand', c: 1, pub: 0, test: function (r) { return r.hand >= 5; } },
    { id: 'g26', n: 'Burnt Out', text: 'End with 2 cards in hand or fewer', c: 1, pub: 0, test: function (r) { return r.hand <= 2; } },
    { id: 'g27', n: 'Spotless', text: 'End at full HP', c: 1, pub: 0, test: function (r) { return r.hp > 0 && r.hp === r.max; } },
    { id: 'g28', n: 'By a Thread', text: 'End with 3 HP or less, still standing', c: 2, pub: 0, test: function (r) { return r.hp > 0 && r.hp <= 3 && !r.exh; } },
    { id: 'g29', n: 'Kind Heart', text: 'Heal 5 or more in total', c: 1, pub: 0, test: function (r) { return r.healed >= 5; } },
    { id: 'g30', n: 'Plague-Bringer', text: 'Put 3 or more conditions on foes', c: 1, pub: 0, test: function (r) { return r.conds >= 3; } },
    { id: 'g31', n: 'Quick March', text: 'Finish in 7 rounds or fewer', c: 1, pub: 0, test: function (r) { return r.rounds <= 7; } },
    { id: 'g32', n: 'Deep Sleeper', text: 'Take exactly 1 long rest', c: 1, pub: 0, test: function (r) { return r.lrests === 1; } }
  ];
  D.GOAL_BY = {}; D.GOAL.forEach(function (x) { D.GOAL_BY[x.id] = x; });

  g.WDD = D;
})(typeof window !== 'undefined' ? window : globalThis);
