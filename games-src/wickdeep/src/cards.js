// Wickdeep hero cards: what each card DOES follows the published game (level, initiative, both halves, loss, elements, XP); every name is ours.
// Checked against the public card data by test/published.js. Card language: engine.js parse + craft.js.
// Levels: 'A' (first room), 'B' (swapped in for the second), '1' the full starting hand, 'X' the spares, 2..9 by level.
// The second level 5 card of each hero is not in any public source: left out, listed in rules-notes.md.
(function (g) {
  'use strict';
  var D = g.WDD;
  D.HERO.warden.cards = [
    ['wa1', 'Hooked Lantern', 'A', 63, 'a3 r2', 'a2'],
    ['wa2', 'Chain Haul', 'A', 87, 'a2 r2 imm', 'm4'],
    ['wa3', 'Lantern Swing', 'A', 38, 'a2 all', 'a2'],
    ['wa4', 'Tallow Bash', 'A', 14, 'a3 imm', 'm3'],
    ['wa5', 'Lights Out', 'A', 90, 'a3 mud', 'm4'],
    ['wa6', 'Thorn Oath', 'A', 41, 'd2 t2', 'h2 r2'],
    ['wb1', 'Lights Out', 'B', 90, 'a2 reach2 dis', 'm6, lost'],
    ['wb2', 'Hooked Lantern', 'B', 63, 'a3 r2 pull1', 'L1'],
    ['ww01', 'Two Lanterns', '1', 16, 'a2 r2 t2 pull1', 'j2, s1'],
    ['ww02', 'Warm Tallow', '1', 32, 'h4 self, xp1', 'm3, rnd:dis:1'],
    ['ww03', 'Thorn Oath', '1', 41, 'p:spk:1:99, lost, xp2', 'h2 r2, I:fire'],
    ['ww04', 'Hooked Lantern', '1', 63, 'a3 r2 pull1, I:fire', 'd1 all, L1, I:fire'],
    ['ww05', 'Chain Haul', '1', 87, 'a3 r2 imm, I:light', 'd1 all, L1, I:light'],
    ['ww06', 'Lantern Swing', '1', 38, 'a2 all C:light:+1, xp1', 'a2 C:fire:wnd;xp1'],
    ['ww07', 'Ring of Candles', '1', 6, 'p:en2:2:5:01001, I:fire, lost', 'm4, s1 N:fire:xp1'],
    ['ww08', 'Tallow Bash', '1', 14, 'a3 imm, s1 N:light:xp1', 'm3, I:light'],
    ['ww09', 'Holdfast', '1', 10, 'a3 C:fire:aoe=pair C:light:+1;push1;xp1', 's3, I:fire, I:light, xp1, lost'],
    ['ww10', 'Lights Out', '1', 90, 'a2 reach2 dis, I:ice, I:dark', 'j6, xp1, lost'],
    ['ww11', 'Morning Watch', 'X', 13, 's1, d0 imm all, I:light', 'a2 C:light:+1;mud;xp1'],
    ['ww12', 'Dance of Wicks', 'X', 29, 'a1 r3 C:fire:+1;pull2;xp1, m2, a1 r3 C:light:+1;pull2;xp1', 'j4 thru1 C:light:thru1;xp1, xp1, lost'],
    ['ww13', 'Where It Hurts', 'X', 40, 'a4 W:neg:+3 C:fire:adv;xp1, xp1, lost', 'm2, d0 pull2 r3'],
    ['ww14', 'Reaping Lamp', 2, 52, 'a4 r2, I:earth, I:light', 'm5 grab, xp1, lost'],
    ['ww15', 'Come Here, Dark', 2, 12, 's1, d0 pull1 r2, d1 all, I:fire', 'm2 N:light:xp1, a1 wnd'],
    ['ww16', 'Burning Halo', 3, 23, 'a3 aoe:fan C:light:+1;mud;xp1, xp1, lost', 'h4 r1, I:light'],
    ['ww17', 'Choking Smoke', 3, 19, 'a3 imm mark1 C:fire:mark1;xp1', 'm4, d0 imm all'],
    ['ww18', 'Lantern Burst', 4, 79, 'a4 r2 ring1, I:light', 'm2, h2 r2'],
    ['ww19', 'Clear the Hall', 4, 31, 'a1 all within2 C:fire:wnd;xp1', 'm2, d0 dis, I:fire N:ice, I:light N:dark'],
    ['ww20', 'Soot Whirl', 5, 55, 'tok:devil, lost, xp2', 'm5'],
    ['ww22', 'Too Bright to Look', 6, 22, 'p:end:1:4:0101, I:light, lost', 'm2, d2 all'],
    ['ww23', 'Long Chain', 6, 91, 'a5 r4 pull3, I:air', 'a2, m2 N:light:xp1, a2'],
    ['ww24', 'All Together', 7, 28, 'a3, give:3 r1 N:fire:xp1, give:3 r1 other N:light:xp1', 'd1, m2, d1, m2, d1'],
    ['ww25', 'Shoulder Charge', 7, 8, 'a4 aoe:pair push1, I:fire, xp1', 'm2, s3 C:light:+1;xp1, xp1, lost'],
    ['ww26', 'Stained Glass', 8, 70, 'a4 r3, I:any, I:any, I:any', 'L2, I:any'],
    ['ww27', 'Unmoving', 8, 1, 'rnd:xshd:3', 'p:enh:3:5:01001, I:light, lost'],
    ['ww28', 'Falling Star', 9, 3, 'j3, a4 all stn, I:fire, xp1, lost', 'j3, s2 C:air:+1;xp1'],
    ['ww29', 'Last Light', 9, 89, 'a5 r2 C:fire:+1;+2r;ring1 C:light:+1;adv;mud', 'm3 N:light:xp1, d3 all']
  ];
  D.HERO.ringer.cards = [
    ['ba1', 'Dull Clang', 'A', 35, 'a3 r3', 'd0 imm, m3'],
    ['ba2', 'Two Strokes', 'A', 64, 'a2 r3 t2', 'turn:atk:1'],
    ['ba3', 'Ringing Ears', 'A', 51, 'a1 r3 t3 mud', 'm2, d1 all'],
    ['ba4', 'Deep Breath', 'A', 18, 'h3 self', 'm5'],
    ['ba5', 'Toll', 'A', 24, 'a3 r3', 'm3'],
    ['ba6', 'Hand Bell', 'A', 25, 'a3', 'm4'],
    ['bb1', 'Toll', 'B', 24, 'a3 r3', 'm3, d0 push2'],
    ['bb2', 'Hand Bell', 'B', 25, 'a3 aoe:pair', 'm4, L1, lost'],
    ['br01', 'The Clapper', '1', 17, 'p:fav:3:99, lost, xp2', 'd0 wnd, j3'],
    ['br02', 'Bell Rope', '1', 46, 'a2 fetch', 'm1, L1'],
    ['br03', 'Hand Bell', '1', 25, 'a3 aoe:pair, xp1', 'a2, m2'],
    ['br04', 'Toll', '1', 24, 'a3 r3', 'm3, d0 push2'],
    ['br05', 'Dull Clang', '1', 35, 'a3 r2 C:air:+1r;push2;xp1', 'j3 by:imm, I:air, xp1, lost'],
    ['br06', 'Two Strokes', '1', 64, 'a3 r4 t2, I:air, xp2, lost', 'rnd:dbl:1, xp1, lost'],
    ['br07', 'Ringing Ears', '1', 51, 'a1 r3 t3 mud', 'm2, d1 all, m1, d2 all, m1, xp1, lost'],
    ['br08', 'Cracked Bell', '1', 60, 'a6 r3, xp2, lost', 'm3, I:air'],
    ['br09', 'Echo', '1', 39, 'a2 r4 W:clap:+2;xp1', 'm2, d0 push2, m2 N:air'],
    ['br10', 'Deep Breath', '1', 18, 'h6 self, I:air, xp2, lost', 'm3 W:killed:+2;xp1'],
    ['br11', 'Bread and Bells', 'X', 30, 'a2 r3, h2 friend atlast', 'm3, h1 r1, I:earth'],
    ['br12', 'Carried by the Wind', 'X', 21, 'a2 r3 C:air:+1;+2r;xp1', 'm4, I:air, p:mov:2:4:0101, lost'],
    ['br13', 'Sunday Coat', 'X', 12, 'm3, s2, I:dark, xp1, lost', 'rnd:atk:1'],
    ['br14', 'Knell', 2, 31, 'a3 r3 W:clap:+2;xp1', 'a5 r3, I:air, xp1, lost'],
    ['br15', 'Off the Wall', 2, 56, 'a2 r3, a2 r2 rico', 'p:sp2:2:4:0101, lost'],
    ['br16', 'Right Through', 3, 58, 'a6 r4 over, I:air, xp2, lost', 'a1 r3 W:killed:+2;xp1'],
    ['br17', 'Filed Edges', 3, 44, 'p:htw:1:5:00101, lost', 'm4 C:air:+2'],
    ['br18', 'Pull It Out', 4, 20, 'L1, d2 wnd carrier', 'h3 r2 W:killed:str;xp1, I:air'],
    ['br19', 'Watch the Door', 4, 40, 'a3 r4 C:air:+1;+1r;xp1', 'p:ow:2:5:00101, lost'],
    ['br20', 'The Great Clapper', 5, 15, 'p:fv2:3:99, lost, xp2', 'a2 imm, m4, I:air'],
    ['br22', 'Full Peal', 6, 54, 'a3 r3, a3 r3, I:air, a3 r3, xp2, lost', 'm3, d1 all, d0 push1 all'],
    ['br23', 'Crack the Air', 6, 11, 'a4 r3 push2 C:air:+1r;push2;xp1', 'm3, L1 ifcl'],
    ['br24', 'Toll for One', 7, 47, 'p:cla:2:5:10101, lost', 'm3, a2 r2 N:air:xp1'],
    ['br25', 'Death Knell', 7, 22, 'a4 fetch W:clap:+2;xp1', 'a5 r4 stn, I:air, xp1, lost'],
    ['br26', 'Splinters', 8, 37, 'a2 r3 t2 wnd C:air:+1t;xp1', 'p:kb:2:5:00101, lost'],
    ['br27', 'Choir Practice', 8, 75, 'h3 self, h3 friend r1, I:air', 'm3, turn:ally:2'],
    ['br28', 'Final Stroke', 9, 79, 'd12 small, I:dark, xp2, lost', 'call ifkill, xp1'],
    ['br29', 'Perfect Pitch', 9, 32, 'a4 r4 stn C:air:wnd;xp1', 'p:kh:3:4:0101, lost']
  ];
  D.HERO.ratter.cards = [
    ['ra1', 'Cave-In', 'A', 88, 'a3 mud', 'm2, dig2'],
    ['ra2', 'Kick the Prop', 'A', 20, 'a3', 'm2, dig1, self:str ifd'],
    ['ra3', 'Trap Spring', 'A', 42, 'a3', 'd0 stn'],
    ['ra4', 'Firecracker', 'A', 19, 'a2 r4', 'm4'],
    ['ra5', 'Powder Keg', 'A', 37, 'a2 r2 t2', 'm3'],
    ['ra6', 'Left and Right', 'A', 66, 'a2, a1', 'a1'],
    ['rb1', 'Powder Keg', 'B', 37, 'a3 r2 aoe:burst, lost', 'm3, d0 push1'],
    ['rb2', 'Left and Right', 'B', 66, 'a2, a1 W:same:push2;mud', 'a1, L1'],
    ['rc01', 'Spit in the Palms', '1', 77, 'p:hit:2:2:01', 'p:mvx:2:1:0'],
    ['rc02', 'Against the Bricks', '1', 22, 'a3 W:wall:+2;xp1', 'm2, d2 wall'],
    ['rc03', 'Kick the Prop', '1', 20, 'a3 noheal, I:earth', 'm2, dig1, xp1 ifd, self:str ifd'],
    ['rc04', 'Short Straw', '1', 28, 'dig1, xp2 ifd, d2 stn all at:dz ifd, lost', 'm4 C:fire:+2'],
    ['rc05', 'Cave-In', '1', 88, 'a3 C:earth:+1;mud;xp1', 'm3, dig3'],
    ['rc06', 'Trap Spring', '1', 42, 'a2 push2 C:fire:+1;push1;xp1', 'd0 stn C:earth:poi'],
    ['rc07', 'Firecracker', '1', 19, 'a2 r4, I:fire', 'm3, d0 stn all r3 ifdoor, xp1 ifdoor, lost'],
    ['rc08', 'Powder Keg', '1', 37, 'a3 r2 aoe:burst, I:fire, I:earth, xp1, lost', 'm3, dig1, xp1 ifd, self:bls ifd'],
    ['rc09', 'Left and Right', '1', 66, 'a2, a1 W:same:push2;mud;xp1', 'a1, L1'],
    ['rc10', 'Dust and Bricks', 'X', 55, 'd2 all both at:tok r3, I:earth, xp1', 'm2, trap2 tok'],
    ['rc11', 'Good Boots', 'X', 0, 'a3 W:obj:+3;xp1', 'rnd:matk:1'],
    ['rc12', 'Bag of Tricks', 'X', 52, 'trap3 mud r3, I:fire', 'm4, a0 charge push2, xp1, lost'],
    ['rc13', 'Rat Trap', 2, 33, 'a2 stn', 'm4 free'],
    ['rc14', 'Corner Them', 2, 74, 'p:wal:2:4:0101, lost', 'j3 smash C:earth:thru1;xp1'],
    ['rc15', 'Tar Bottles', 3, 24, 'a2 r4 t2, I:fire', 'm2, dig1, xp1 ifd, d2 all at:dz ifd'],
    ['rc16', 'No Way Out', 3, 39, 'a4 W:near:+1, xp2, lost', 'm3, mtrap, I:earth'],
    ['rc17', 'Long Fuse', 4, 63, 'dig4, a2 all at:dz ifd C:fire:+1;xp1', 'trap3 r4 n3, xp2, lost'],
    ['rc18', 'Lamp Oil', 4, 3, 'a3 W:wall:+2;wnd;xp1, I:fire', 'm5, a1 N:fire'],
    ['rc19', 'The Iron Barrel', 5, 80, 'p:mch:5:99, h10 self, p:shd:1:99, xp2, lost', 'm2, L1'],
    ['rc21', 'Plaster Cloud', 6, 15, 'a2 all push1 mud, I:earth', 'm2, dig1, xp1 ifd, s2 ifd'],
    ['rc22', 'Gnaw', 6, 62, 'a1, a1, a2 W:same2:nosh;poi;xp1', 'm2, d0 crack small'],
    ['rc23', 'Handful of Bangers', 7, 16, 'a2 r3 t4', 'm2, d3 all obj r3, I:earth'],
    ['rc24', 'And Another Thing', 7, 64, 'p:agn:3:3:111, lost', 'm4, rnd:imm:1 C:earth:mud;xp1'],
    ['rc25', 'Low Blow', 8, 26, 'a5 C:earth:+1;push2;xp1 C:fire:+1;imm;xp1', 'a3 stn'],
    ['rc26', 'The Whole Cellar', 8, 31, 'a4 r2 aoe:big wreck, I:fire, I:earth, xp2, lost', 'm3, d2 all wall'],
    ['rc27', 'Mind Your Heads', 9, 15, 'dig1 obj, xp1 ifd, a4 all push2 at:dz ifd C:earth:+2;xp1, lost', 'm2, dig1, xp1 ifd, d2 all at:room ifd'],
    ['rc28', 'Bring It Down', 9, 34, 'a2, a2, m2, a3 C:fire:+1;wnd', 'p:any:1:99, xp2']
  ];
  D.HERO.lamp.cards = [
    ['la1', 'Mend Wick', 'A', 43, 'h3 r3', 'm4'],
    ['la2', 'Snuffer', 'A', 49, 'a3 r3', 'force:2 r3'],
    ['la3', 'Lamp Signal', 'A', 68, 'give:4 r2', 'm2, d0 str friend me r3'],
    ['la4', 'False Light', 'A', 23, 'force:3 r3', 'm3, d0 mud r3'],
    ['la5', 'Borrowed Flame', 'A', 89, 'give:2 r3 w3', 'h2 r3'],
    ['la6', 'Will-o-Wisp', 'A', 67, 'd0 stn r3', 'give:3 r3 pay1'],
    ['lb1', 'Will-o-Wisp', 'B', 67, 'd0 dis r3, fmove:2 same', 'give:6 r3 pay2, lost'],
    ['lb2', 'Lamp Signal', 'B', 68, 'give:4 r2', 'L1, d0 str friend me r3'],
    ['ll01', 'Follow the Lamp', '1', 15, 'd0 shd1 friend r3, gmove:2 same', 'p:tcr:1:5:00101, lost'],
    ['ll02', 'Edge of the Light', '1', 72, 'h2 r2 t2 clr', 'fmove:1 r3 all'],
    ['ll03', 'Borrowed Flame', '1', 89, 'd0 poi r3, I:dark, give:3 r1 w4 onlast pay2', 'h2 r3'],
    ['ll04', 'Mend Wick', '1', 43, 'h5 r3 poi, I:dark', 'm2, gmove:2 r3'],
    ['ll05', 'Cold Wick', '1', 58, 'a3 poi C:ice:+1;mud;xp1', 'd0 stn r3, self:crs U:dark'],
    ['ll06', 'Lamp Signal', '1', 68, 'give:3 r2, I:dark, xp1', 'L1, d0 str friend me r3'],
    ['ll07', 'Snuffer', '1', 49, 'a2 r3 C:dark:+1;crs;xp1', 'force:3 r3 w3 mirror, I:ice, xp1, lost'],
    ['ll08', 'Will-o-Wisp', '1', 67, 'd0 dis r3, fmove:1 same C:dark:+2;xp1', 'give:5 r3 pay2 C:dark:+2;xp1, xp1, lost'],
    ['ll09', 'Black Wick', '1', 36, 'a2 poi wnd crs stn, I:ice, I:dark, xp2, lost', 'm3 C:dark:+2'],
    ['ll10', 'Hand on the Lamp', '1', 83, 'p:mst:1:99, xp2, lost', 'd0 bls friend me r2, d0 poi r2, I:ice'],
    ['ll11', 'False Light', '1', 23, 'fmove:3 r4, force:3 r4 same, d0 stn same N:ice, xp2, lost', 'm3, d0 crs r3 N:dark'],
    ['ll12', 'Moth Madness', 'X', 26, 'force:2 r3 all, xp2, lost', 'm4 C:dark:-1;xp1;go, a2 ifgo'],
    ['ll13', 'Winter Draught', 'X', 71, 'd0 crs r3 t3 C:dark:+1r;+1t;xp1, xp1, lost', 'm3 N:ice, d1 all friend, d0 bls all friend'],
    ['ll14', 'Last of the Heat', 'X', 59, 'd0 poi r3, I:dark, p:pal:1:3:001', 'm2, h3 r2 all, I:ice, xp1, lost'],
    ['ll15', 'One for the Other', 2, 21, 'd0 poi friend me r2, d0 bls str friend other r3, I:dark', 'j4 thrucrs, I:fire, I:ice, xp1, lost'],
    ['ll16', 'Hard Frost', 2, 86, 'give:4 r3 t2 C:ice:mud;xp1, xp1, lost', 'm3, d0 mud r3, I:ice'],
    ['ll17', 'Tempt the Dark', 3, 13, 'h6 r2, mbless, xp1', 'turn:grant:1 C:ice:+1, rnd:bait:2'],
    ['ll18', 'Conductor of Flames', 3, 75, 'p:tgv:2:5:00101, lost', 'm4, self:crs U:dark, gmove:3 r3'],
    ['ll19', 'Turn on Each Other', 4, 51, 'force:3 r3 allt each1, xp2, lost', 'h3 r3 str poi C:ice:bls'],
    ['ll20', 'Down the Stairs', 4, 38, 'a4 r3 crs, I:dark', 'm4, fmove:3 r1, d0 imm same, xp1, lost'],
    ['ll21', 'The Black Lantern', 5, 90, 'tok:ward, I:earth, xp2, lost', 'give:3 r3 w3 any'],
    ['ll23', 'Whatever It Costs', 6, 44, 'give:6 r2 w3 pay2, give:6 r2 w3 pay2 other, xp2, lost', 'self:crs U:dark, d0 crs r4 t2'],
    ['ll24', 'Rekindle', 6, 81, 'd0 full friend r3 mud, I:dark, xp2, lost', 'p:psn:1:99, xp2, lost'],
    ['ll25', 'Spit of Soot', 7, 29, 'a5 r3 mud C:dark:wnd;xp1', 'force:2 r3 w2 t3 wnd C:dark:+1w, xp2, lost'],
    ['ll26', 'Feed the Flame', 7, 68, 'give:5 r2 leech, xp2, lost', 'm4, h2 r2 C:ice:+1;+1r'],
    ['ll27', 'Lullaby', 8, 11, 'd0 stn crs r3 t2 lull, I:dark', 'gmove:3 r2 all me C:dark:+1;xp1'],
    ['ll28', 'Shared Light', 8, 59, 'p:lnk:1:3:101, lost', 'm2, d0 bls all friend me r1, I:ice'],
    ['ll29', 'Look Here, All of You', 9, 19, 'd0 poi r4, I:dark, force:2 r3 w3 all onlast, xp2, lost', 'm2, d1 all both r3, d0 str all friend r3'],
    ['ll30', 'Last Candle', 9, 66, 'a2 r2 t3 poi wnd C:dark:crs;xp1', 'give:8 r3 w3 gets:poi C:ice:stn;xp1, xp1, lost']
  ];
  D.HERO_ORDER.forEach(function (h) { D.HERO[h].cards.forEach(function (c) { D.CARD[c[0]] = { id: c[0], hero: h, n: c[1], lvl: c[2], i: c[3], top: c[4], bot: c[5] }; }); });
  // the hand of the learning rooms: six 'A' cards; two of them swapped for 'B'; then the first two level 1 cards on top
  D.stageHand = function (cls, n) {
    var C = D.HERO[cls].cards, by = function (l) { return C.filter(function (c) { return c[2] === l; }); }, A = by('A'), B = by('B');
    if (n > 1) A = A.filter(function (a) { return !B.some(function (b) { return b[1] === a[1]; }); }).concat(B);
    return A.concat(n > 2 ? by('1').slice(0, 2) : []).map(function (c) { return c[0]; });
  };

  // perks: published lists (what leaves and joins the modifier deck, and how often it can be taken). Words are ours, made from the numbers.
  var CN = D.COND_NAME, sg = function (v) { return (v >= 0 ? '+' : '') + v; };
  function say(c) {
    return sg(c.v) + (c.c ? ' that gives ' + CN[c.c] : '') + (c.push ? ' that pushes ' + c.push : '') + (c.e ? ' that calls ' + [].concat(c.e).map(function (e) { return D.EL_NAME[e]; }).join(' and ') : '')
      + (c.shd ? ' that shields you for ' + c.shd : '') + (c.fh ? ' that heals a friend for ' + c.fh : '') + (c.near ? ' that hurts every foe next to you for ' + c.near : '');
  }
  function pk(times, out, inn) {
    var rm = (out || []).map(function (x) { return { v: x[1], n: x[0] }; }), ad = (inn || []).map(function (x) { return Object.assign({ v: x[1], n: x[0] }, x[2]); });
    var a = rm.map(function (r) { return (r.n > 1 ? { 2: 'two ', 4: 'four ' }[r.n] : ad.length || r.v > 0 ? 'a ' : 'the ') + sg(r.v); }).join(' and '), b = ad.map(function (r) { return 'a ' + say(r); }).join('');
    var p = { text: rm.length && ad.length ? 'Swap ' + a + ' for ' + b : rm.length ? 'Take out ' + a : 'Add ' + b, fx: { rm: rm, add: ad } }, o = [];
    for (var i = 0; i < times; i++) o.push(p); return o;
  }
  function list() { return Array.prototype.concat.apply([], arguments); }
  D.HERO.warden.perks = list(pk(1, [[4, 0]]), pk(1, [[2, -1]]), pk(1, [[1, -2], [1, 1]]), pk(2, [[1, -1]], [[1, 1]]), pk(2, [[1, 1]], [[1, 2, { e: 'fire' }]]), pk(2, [[1, 1]], [[1, 2, { e: 'light' }]]),
    pk(2, 0, [[1, 1, { e: ['fire', 'light'] }]]), pk(2, 0, [[1, 1, { shd: 1 }]]), pk(1, [[1, 0]], [[1, 1, { c: 'imm' }]]), pk(1, [[1, 0]], [[1, 1, { c: 'wnd' }]]));
  D.HERO.ringer.perks = list(pk(2, [[2, -1]]), pk(1, [[1, 0]], [[1, 2, { c: 'mud' }]]), pk(1, [[1, 0]], [[1, 1, { c: 'poi' }]]), pk(1, [[1, 0]], [[1, 1, { c: 'wnd' }]]), pk(1, [[1, 0]], [[1, 1, { c: 'imm' }]]),
    pk(1, [[1, 0]], [[1, 1, { push: 2 }]]), pk(1, [[1, 0]], [[1, 0, { c: 'stn' }]]), pk(1, [[1, 1]], [[1, 1, { c: 'stn' }]]), pk(3, 0, [[1, 2, { e: 'air' }]]), pk(3, [[1, 1]], [[1, 3]]));
  D.HERO.ratter.perks = list(pk(1, [[4, 0]]), pk(2, [[2, -1]]), pk(1, [[1, -2], [1, 1]]), pk(2, [[1, 0]], [[1, 2, { c: 'mud' }]]), pk(1, [[1, -1]], [[1, 0, { c: 'poi' }]]), pk(2, 0, [[1, 2]]),
    pk(2, [[1, 1]], [[1, 2, { e: 'earth' }]]), pk(2, [[1, 1]], [[1, 2, { e: 'fire' }]]), pk(2, 0, [[1, 0, { near: 1 }]]));
  D.HERO.lamp.perks = list(pk(1, [[2, -1]]), pk(1, [[1, -2]]), pk(2, [[1, 0]], [[1, 1, { e: 'dark' }]]), pk(2, [[1, 0]], [[1, 1, { e: 'ice' }]]), pk(2, [[1, -1]], [[1, 0, { fh: 1 }]]),
    pk(3, 0, [[1, 1, { fh: 1 }]]), pk(1, 0, [[1, 1, { c: 'poi' }]]), pk(1, 0, [[1, 3]]), pk(2, 0, [[1, 1, { c: 'crs' }]]));
})(typeof window !== 'undefined' ? window : globalThis);
