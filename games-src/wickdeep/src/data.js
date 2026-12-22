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
  // the 32 published secret goals, 1 check each; names ours. team: 1 = needs a second hero, door: 1 = needs a closed door. Counted in engine.js tally().
  D.GOAL = [
    { id: 'b01', n: 'Paid in Cards', text: 'Lose a card to ignore 5 or more damage', c: 1, test: function (r) { return r.bigblock >= 1; } },
    { id: 'b02', n: 'Back to the Wall', text: 'End each turn next to a wall or obstacle', c: 1, test: function (r) { return r.turns > 0 && r.wall === r.turns; } },
    { id: 'b03', n: 'Light Purse', text: 'Pick up fewer coins than every other hero', c: 1, team: 1, test: function (r) { return r.least === 1; } },
    { id: 'b04', n: 'Helping Hand', text: 'Defeat a foe a friend attacked this round', c: 1, team: 1, test: function (r) { return r.assist >= 1; } },
    { id: 'b05', n: 'Never Give Ground', text: 'Never leave a hex next to a foe', c: 1, test: function (r) { return r.left === 0; } },
    { id: 'b06', n: 'Last Word', text: 'Defeat the last foe to fall', c: 1, test: function (r) { return !!r.last; } },
    { id: 'b07', n: 'Thrifty', text: 'Never lose a card to ignore damage', c: 1, test: function (r) { return r.blocks === 0; } },
    { id: 'b08', n: 'Untouched', text: 'Never drop below half your HP', c: 1, test: function (r) { return r.minhp >= Math.ceil(r.max / 2); } },
    { id: 'b09', n: 'Heavy Purse', text: 'Pick up more coins than every other hero', c: 1, team: 1, test: function (r) { return r.most === 1; } },
    { id: 'b10', n: 'Spotless', text: 'End at full HP', c: 1, test: function (r) { return r.hp === r.max; } },
    { id: 'b11', n: 'Against the Odds', text: 'Defeat a foe with an attack at disadvantage', c: 1, test: function (r) { return r.odds >= 1; } },
    { id: 'b12', n: 'Burning Bright', text: 'Use 2 lost actions before your first rest', c: 1, test: function (r) { return r.lostpre >= 2; } },
    { id: 'b13', n: 'Rude Awakening', text: 'Be hurt by an attack while you long rest', c: 1, test: function (r) { return r.woken >= 1; } },
    { id: 'b14', n: 'By a Thread', text: 'End with 3 HP or fewer', c: 1, test: function (r) { return r.hp <= 3; } },
    { id: 'b15', n: 'Quick Fingers', text: 'Defeat a foe and take its coin, same turn', c: 1, test: function (r) { return r.snatch >= 1; } },
    { id: 'b16', n: 'First Blood', text: 'Defeat the first foe to fall', c: 1, test: function (r) { return !!r.first; } },
    { id: 'b17', n: 'Merciful', text: 'Defeat 3 foes or fewer', c: 1, test: function (r) { return r.kills <= 3; } },
    { id: 'b18', n: 'In the Thick of It', text: 'Loot a coin while next to 2 foes', c: 1, test: function (r) { return r.pick >= 1; } },
    { id: 'b19', n: 'Everybody Hates Me', text: 'Be attacked by 3 foes in one round', c: 1, test: function (r) { return r.pin >= 1; } },
    { id: 'b20', n: 'Small Game', text: 'Never defeat an elite or a boss', c: 1, test: function (r) { return r.elites === 0 && r.bosses === 0; } },
    { id: 'b21', n: 'Sober', text: 'Never use a potion', c: 1, test: function (r) { return r.potions === 0; } },
    { id: 'b22', n: 'All at Once', text: 'Use 2 lost actions in one turn', c: 1, test: function (r) { return r.lost2 >= 1; } },
    { id: 'b23', n: 'Lone Wolf', text: 'Never end your turn next to a friend', c: 1, team: 1, test: function (r) { return r.beside === 0; } },
    { id: 'b24', n: 'Reaper', text: 'Defeat 5 or more foes', c: 1, test: function (r) { return r.kills >= 5; } },
    { id: 'b25', n: 'Restless', text: 'Never take a long rest', c: 1, test: function (r) { return r.lrests === 0; } },
    { id: 'b26', n: 'Side by Side', text: 'End each turn next to a friend', c: 1, team: 1, test: function (r) { return r.turns > 0 && r.beside === r.turns; } },
    { id: 'b27', n: 'Over Their Heads', text: 'Next to one foe, defeat another farther off', c: 1, test: function (r) { return r.over >= 1; } },
    { id: 'b28', n: 'By the Book', text: 'Never use a basic action', c: 1, test: function (r) { return r.basics === 0; } },
    { id: 'b29', n: 'Sleepless', text: 'Never take a short rest', c: 1, test: function (r) { return r.srests === 0; } },
    { id: 'b30', n: 'First Through', text: 'Open a door and end that turn inside', c: 1, door: 1, test: function (r) { return r.inside >= 1; } },
    { id: 'b31', n: 'Share the Pain', text: 'Give a foe a bad condition while you have one', c: 1, test: function (r) { return r.spite >= 1; } },
    { id: 'b32', n: 'First to Fall', text: 'Drop out before every other hero', c: 1, team: 1, test: function (r) { return r.fellfirst >= 1; } }
  ];
  D.GOAL_BY = {}; D.GOAL.forEach(function (x) { D.GOAL_BY[x.id] = x; });

  g.WDD = D;
})(typeof window !== 'undefined' ? window : globalThis);
