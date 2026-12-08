// Wickdeep unlockable heroes (retirement rewards): the Gravedigger (12 cards, earth, traps the floor with rubble and pins foes)
// and the Veil (8 cards, hides and strikes hard). Original designs; same card language as data.js. Loads after content.js.
(function (g) {
  'use strict';
  var D = g.WDD;
  var LOW = [6, 7, 8, 9, 10, 11, 12, 13, 14], MID = [8, 9, 11, 12, 14, 15, 17, 18, 20];
  D.HERO.digger = { n: 'Gravedigger', role: 'Earth and pins: many cards, frail', tile: 'dk:stubby', hand: 12, hp: LOW, col: '#a7834f', unlock: 1,
    blurb: 'Buries the abbey dead with a spade that rings like a bell.',
    cards: [
      ['gd01', 'Spade Swing', '1', 34, 'a3', 'm3'],
      ['gd02', 'Grave Dirt', '1', 21, 'a2 r3 imm', 'm2, I:earth'],
      ['gd03', 'Clod Volley', '1', 47, 'a2 r3 aoe:tri C:earth:+1', 'm3'],
      ['gd04', 'Shallow Grave', '1', 15, 'a3 imm, lost, xp2', 'm3'],
      ['gd05', 'Tamp Down', '1', 62, 's1, h2 self', 'm4'],
      ['gd06', 'Rockfall', '1', 29, 'a3 r2 C:earth:stn, xp1', 'm2, L1'],
      ['gd07', 'Wheelbarrow', '1', 70, 'a2 push2', 'm3, I:earth'],
      ['gd08', 'Mound', '1', 52, 'p:shd:1:3, lost, xp1', 'm3'],
      ['gd09', 'Bury the Fallen', '1', 41, 'a2 aoe:line2', 'h2 r2'],
      ['gd10', 'Lantern Dig', '1', 77, 'L2, xp1', 'm4'],
      ['gd11', 'Rattle the Bones', '1', 18, 'a2 r2 dis', 'm3'],
      ['gd12', 'Coffin Lid', '1', 9, 's2', 'm2, a1'],
      ['gd13', 'Sinkhole', 'X', 26, 'a3 r3 aoe:blob4, lost, xp2', 'm3'],
      ['gd14', 'Root Snare', 'X', 38, 'a2 r3 imm C:earth:+1t', 'm3, I:earth'],
      ['gd15', 'Gravel Path', 'X', 57, 'a3', 'j3'],
      ['gd16', 'Pickaxe', 2, 31, 'a4 P1, xp1', 'm3'],
      ['gd17', 'Earth Wall', 2, 12, 's2 r1, lost, xp1', 'm3, I:earth'],
      ['gd18', 'Landslide', 3, 44, 'a3 aoe:cone C:earth:+1, xp1', 'm4'],
      ['gd19', 'Dust Devil', 3, 22, 'a2 r3 mud, I:air', 'm4'],
      ['gd20', 'Cave-In', 4, 49, 'a3 r3 aoe:blob4 imm, lost, xp2', 'm4'],
      ['gd21', 'Gravekeeper', 4, 16, 'p:shd:2:4, lost, xp2', 'm3, h2 self'],
      ['gd22', 'Stone Fist', 5, 27, 'a5, xp1', 'm4, I:earth'],
      ['gd23', 'Quake', 5, 58, 'a3 all C:earth:stn, lost, xp2', 'm4'],
      ['gd24', 'Deep Grave', 6, 36, 'a4 r3 imm wnd, xp2', 'm4'],
      ['gd25', 'Tomb Guard', 6, 11, 's3, R1, lost, xp2', 'm3'],
      ['gd26', 'Bedrock', 7, 24, 'a4 r3 aoe:tri C:earth:+2, xp2', 'm5'],
      ['gd27', 'Avalanche', 7, 63, 'a3 aoe:line3 push1, lost, xp2', 'j4'],
      ['gd28', 'Earth Remembers', 8, 19, 'a5 r3 stn, lost, xp3', 'm5, I:earth'],
      ['gd29', 'Ossuary', 8, 45, 'p:atk:1:5, lost, xp2', 'm5'],
      ['gd30', 'Mountain Falls', 9, 33, 'a5 r4 aoe:burst C:earth:+1, lost, xp3', 'm5'],
      ['gd31', 'Last Shovel', 9, 14, 'a6 imm, lost, xp3', 'm5, h3 self']
    ] };
  D.HERO.veil = { n: 'Veil', role: 'Hides, then strikes hard: few cards', tile: 'dk:cloak', hand: 8, hp: MID, col: '#8f7fbf', unlock: 1,
    blurb: 'A nun of the unlit choir who learned to step between candle flames.',
    cards: [
      ['vl01', 'Knife in the Dark', '1', 8, 'a4 C:dark:+2', 'm4'],
      ['vl02', 'Fade', '1', 13, 'a3, xp1', 'm3, self:inv'],
      ['vl03', 'Cut the Wick', '1', 27, 'a3 wnd', 'm5'],
      ['vl04', 'Shadow Step', '1', 19, 'a2 adv', 'j4, I:dark'],
      ['vl05', 'Twin Needles', '1', 35, 'a2 t2 poi', 'm4'],
      ['vl06', 'Mercy Blade', '1', 6, 'a6 adv, lost, xp2', 'm3, L1'],
      ['vl07', 'Hush Now', '1', 50, 'a2 r3 mud', 'm4'],
      ['vl08', 'Hidden Purse', '1', 64, 'L2, xp1', 'm4, self:inv'],
      ['vl09', 'Smoke and Wax', 'X', 23, 'a3 C:dark:+1t', 'm4'],
      ['vl10', 'Throat Cut', 'X', 11, 'a5 wnd, lost, xp2', 'm3'],
      ['vl11', 'Pickpocket', 'X', 40, 'a2, L1', 'm5'],
      ['vl12', 'Back Alley', 2, 9, 'a4 adv, xp1', 'm4'],
      ['vl13', 'Dark Veil', 2, 31, 'self:inv, xp1', 'm4, I:dark'],
      ['vl14', 'Bleeding Cuts', 3, 16, 'a3 t2 wnd, xp1', 'm4'],
      ['vl15', 'Gloom Dance', 3, 44, 'a3 aoe:pair', 'j5'],
      ['vl16', 'Snuff', 4, 7, 'a5 C:dark:+2, xp1', 'm4'],
      ['vl17', 'Night Market', 4, 55, 'L3, lost, xp2', 'm5, self:inv'],
      ['vl18', 'Poisoned Kiss', 5, 14, 'a4 poi wnd, xp1', 'm5'],
      ['vl19', 'Unseen Hand', 5, 25, 'p:atk:2:3, lost, xp2', 'm4'],
      ['vl20', 'Severance', 6, 5, 'a7 adv, lost, xp3', 'm4'],
      ['vl21', 'Shade Walk', 6, 37, 'a3 r2 mud, xp1', 'j5, self:inv'],
      ['vl22', 'Bloodwick', 7, 12, 'a4 t3 wnd, lost, xp2', 'm5'],
      ['vl23', 'Last Breath', 7, 29, 'a5 C:dark:stn, xp2', 'm5'],
      ['vl24', 'Choir of Knives', 8, 18, 'a3 aoe:arc3 wnd, xp2', 'm6'],
      ['vl25', 'Eclipse', 8, 46, 'a4 r3 C:dark:+3, lost, xp3', 'm5, I:dark'],
      ['vl26', 'The Unlit Hymn', 9, 4, 'a8 adv, lost, xp3', 'm5'],
      ['vl27', 'Vanish', 9, 22, 'a4 t2 poi, xp2', 'j6, self:inv']
    ] };
  function pk(text, fx, n) { return { text: text, fx: fx, n: n || 1 }; }
  var rm = function (v, n) { return { v: v, n: n }; }, ad = function (v, n, o) { var x = { v: v, n: n }; if (o) for (var k in o) x[k] = o[k]; return x; };
  D.HERO.digger.perks = [pk('Remove two -1 cards', { rm: [rm(-1, 2)] }, 2), pk('Add a +1 that pins foes', { add: [ad(1, 1, { c: 'imm' })] }, 2), pk('Add a +1 that calls earth', { add: [ad(1, 1, { e: 'earth' })] }, 2),
    pk('Swap a +0 for a +2', { rm: [rm(0, 1)], add: [ad(2, 1)] }), pk('Add two rolling +1', { add: [ad(1, 2, { roll: 1 })] }), pk('Remove the -2', { rm: [rm(-2, 1)] })];
  D.HERO.veil.perks = [pk('Remove two -1 cards', { rm: [rm(-1, 2)] }, 2), pk('Swap a +0 for a +2', { rm: [rm(0, 1)], add: [ad(2, 1)] }, 2), pk('Add two rolling +1', { add: [ad(1, 2, { roll: 1 })] }),
    pk('Add a rolling wound', { add: [ad(0, 1, { roll: 1, c: 'wnd' })] }, 2), pk('Add a +1 that calls dark', { add: [ad(1, 1, { e: 'dark' })] }), pk('Remove the -2', { rm: [rm(-2, 1)] })];
  ['digger', 'veil'].forEach(function (h) {
    var out = []; D.HERO[h].perks.forEach(function (p) { for (var i = 0; i < p.n; i++) out.push({ text: p.text, fx: p.fx }); }); D.HERO[h].perks = out;
    D.HERO[h].cards.forEach(function (c) { D.CARD[c[0]] = { id: c[0], hero: h, n: c[1], lvl: c[2], i: c[3], top: c[4], bot: c[5] }; });
  });
  D.HERO_UNLOCK = ['digger', 'veil'];
})(typeof window !== 'undefined' ? window : globalThis);
