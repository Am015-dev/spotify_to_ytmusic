// Emberclimb extras, data. x1 = crowdfunding extras, x2 = the bosses' climb. Rules, sources and what is ours: EXPANSION-RULES.md. Words and pictures are ours (pub 0). The claw pack's effect was read from a photo; the other numbers here are ours.
// Everything carries `box`, so the base box never deals it. Which boxes a climb uses: G.xt (engine-extras.js).
(function () {
  var D = EC.D, hero, box, pics, np;
  // a card without its own picture borrows one of the same type; media/exp-<box>-<id>.webp wins as soon as it is there
  function c(id, name, type, rar, cost, ops, up, art, fl, x) {
    id = hero + '-' + id; var l = pics[type]; D.CARDS[id] = Object.assign({ id: id, hero: hero, box: box, name: name, type: type, rar: rar, n: rar === 'c' && box === 'x2' ? 2 : 1, cost: cost, ops: ops, up: up, art: art, fl: fl || '', pub: 0, img: l[np++ % l.length] }, x || {}); D.ORDER.push(id);
  }
  function relic(id, name, t, fx, art) { D.RELICS[id] = Object.assign({ name: name, rar: 's', p: 0, t: t, art: art, pub: 0, box: 'x2' }, fx); }
  var rep = function (id, n) { var a = []; while (n--) a.push(id); return a; }, die = ['cdie'], top = function (o) { return ['if', 'top0', o]; };

  // ---------- x1: the claw pack: 8 equal claws take the place of the 2 base claws. Effect from a photo (content/differences.md)
  box = 'x1'; hero = 'a'; np = 0; pics = { A: ['a-strike', 'a-beam-cell', 'a-cool-circuit', 'a-static-jolt', 'a-compile-strike'] };
  c('claw-tally', 'Tally Claw', 'A', 'c', 0, [['redcube'], ['dmg', { n: 0, k: 'claws' }]], { o: [['redcube'], ['dmg', { n: 1, k: 'claws' }]] }, 'iron claw scratching tally marks', '', { n: 8 });
  // the nine cards and the die we made up before: out of D.ORDER so no new climb deals them, kept so an old save opens
  c('claw-snap', 'Snapping Claw', 'A', 'c', 0, [['dmg', 1], top([['draw', 1]])], { o: [['dmg', 2], top([['draw', 1]])] }, 'iron claw snapping shut on a gear');
  c('claw-rake', 'Raking Claw', 'A', 'c', 0, [['row', { n: 1, k: 'top0', m: 1 }]], { o: [['row', { n: 1, k: 'top0', m: 2 }]] }, 'three claw marks across a wall');
  c('claw-guard', 'Guarding Claw', 'A', 'c', 0, [['dmg', 1], top([['blk', 1]])], { o: [['dmg', 1], top([['blk', 2]])] }, 'claw held up as a shield');
  c('claw-frost', 'Frost Claw', 'A', 'c', 0, [['dmg', 1], top([['chan', 'F']])], { o: [['dmg', 2], top([['chan', 'F']])] }, 'claw covered in hoarfrost');
  c('claw-spark', 'Spark Claw', 'A', 'c', 0, [['dmg', 1], top([['chan', 'L']])], { o: [['dmg', 2], top([['chan', 'L']])] }, 'claw with lightning between its fingers');
  c('claw-rust', 'Rusty Claw', 'A', 'c', 0, [['dmg', 1], top([['vuln', 1]])], { o: [['dmg', 1], ['vuln', 1]] }, 'old rusty claw biting armour');
  c('claw-crank', 'Cranked Claw', 'A', 'c', 0, [['dmg', 1], top([['nrg', 1]])], { o: [['dmg', 2], top([['nrg', 1]])] }, 'claw with a hand crank');
  c('claw-dice', 'Lucky Claw', 'A', 'c', 0, [die], { o: [['dmg', 1], die] }, 'claw holding a bone die');
  c('claw-gamble', 'Greedy Claw', 'A', 'c', 0, [die, top([die])], { o: [die, die] }, 'claw reaching for two dice');
  D.ORDER.splice(D.ORDER.length - 9, 9);
  // 28 foil cards, look only: the first 7 rares of each hero of the base box
  var FOIL = {}; 'wsam'.split('').forEach(function (k) { D.ORDER.filter(function (id) { return D.CARDS[id].hero === k && D.CARDS[id].rar === 'r'; }).slice(0, 7).forEach(function (id) { FOIL[id] = 1; }); });

  // ---------- x2: four bosses as heroes. 51 cards each: 10 starters, 10 x 2 commons, 12 uncommons, 7 rares, 2 Gilded Tokens
  box = 'x2';
  var SL = function (n) { return ['add', 'slimed', n, 'hand']; };
  hero = 'o'; np = 0; pics = { A: ['w-body-check', 's-toxic-vial', 'w-colossus-slam', 'm-crush-joints', 'w-bulwark-bash'], S: ['s-choking-cloud', 's-venom-storm', 'w-iron-skin', 's-catalyst', 's-noxious'], P: ['s-plague-doctor', 'w-slow-burn'] };
  c('strike', 'Wet Slap', 'A', 's', 1, [['dmg', 1]], { o: [['dmg', 2]] }, 'green ooze arm slapping', '', { strike: 1 });
  c('defend', 'Soft Wall', 'S', 's', 1, [['blk', 1]], { o: [['blkany', 2]] }, 'wall of green jelly');
  c('drizzle', 'Drizzle', 'S', 's', 1, [SL(2)], { o: [SL(3)] }, 'drops of ooze falling from a crown');
  c('gulp', 'Gulp', 'S', 's', 1, [['blk', 2], ['exh', 0, 1]], { o: [['blk', 3], ['exh', 0, 1]] }, 'ooze swallowing a boot');
  c('splat', 'Splat', 'A', 'c', 1, [['dmg', 2], SL(1)], { o: [['dmg', 3], SL(1)] }, 'splash of ooze on a helmet');
  c('belly-flop', 'Belly Flop', 'A', 'c', 2, [['dmg', 3], ['vuln', 1]], { o: [['dmg', 4], ['vuln', 1]] }, 'huge ooze falling from above');
  c('ooze-wave', 'Ooze Wave', 'A', 'c', 1, [['row', 1], SL(1)], { o: [['row', 2], SL(1)] }, 'low wave of green ooze');
  c('thick-skin', 'Thick Skin', 'S', 'c', 1, [['blk', 2], SL(1)], { o: [['blk', 3], SL(1)] }, 'arrows stuck in jelly');
  c('soak', 'Soak It Up', 'S', 'c', 1, [['blk', { n: 1, k: 'slimes' }]], { o: [['blk', { n: 2, k: 'slimes' }]] }, 'puddle rising into a shape');
  c('spit', 'Acid Spit', 'A', 'c', 1, [['dmg', 1], ['weak', 1]], { o: [['dmg', 2], ['weak', 1]] }, 'stream of acid');
  c('stretch', 'Stretch', 'S', 'c', 0, [['draw', 1], ['add', 'slimed', 1]], { o: [['draw', 2], ['add', 'slimed', 1]] }, 'ooze pulled long like dough');
  c('glob', 'Big Glob', 'A', 'c', 1, [['dmg', { n: 1, k: 'slimes' }]], { o: [['dmg', { n: 2, k: 'slimes' }]] }, 'ball of ooze thrown');
  c('digest', 'Digest', 'S', 'c', 0, [['exh', 1, 1, [['nrg', 1]]]], { o: [['exh', 1, 1, [['nrg', 1]]], ['draw', 1]] }, 'armour melting inside jelly', 'x');
  c('drip', 'Steady Drip', 'S', 'c', 1, [SL(1), ['draw', 1]], { o: [SL(2), ['draw', 1]] }, 'drops in a stone bowl');
  c('double-up', 'Double Up', 'S', 'u', 1, [SL(3)], { o: [SL(4)] }, 'one ooze becoming two');
  c('engulf', 'Engulf', 'A', 'u', 2, [['wallop', 3]], { o: [['wallop', 4]] }, 'ooze closing around a knight');
  c('flood-gate', 'Flood Gate', 'A', 'u', 2, [['row', 3]], { o: [['row', 4]] }, 'gate breaking under a green flood');
  c('acid', 'Sour Blood', 'P', 'u', 1, [['power', 'acid', 1]], { c: 0 }, 'ooze bubbling yellow');
  c('spawn', 'Brood', 'P', 'u', 1, [['power', 'spawn', 1]], { o: [['power', 'spawn', 2]] }, 'small oozes following a big one');
  c('jelly-wall', 'Jelly Fort', 'S', 'u', 2, [['blkany', 4]], { o: [['blkany', 5]] }, 'castle made of jelly');
  c('shrug', 'Shrug Off', 'S', 'u', 1, [['clearself'], ['blk', 2]], { o: [['clearself'], ['blk', 3]] }, 'leaves sliding off an ooze');
  c('corrode', 'Corrode', 'S', 'u', 1, [['melt'], ['vuln', 2]], { o: [['melt'], ['vuln', 3]] }, 'shield dissolving');
  c('feast', 'Feast', 'A', 'u', 1, [['dmg', 2], ['heal', 1]], { o: [['dmg', 3], ['heal', 1]] }, 'ooze over an empty suit of armour', 'x');
  c('pelt', 'Pelt', 'A', 'u', 1, [['hits', 'slimes', 1, 0]], { o: [['hits', 'slimes', 1, 1]] }, 'many small drops hitting a foe');
  c('puddle', 'Shared Puddle', 'S', 'u', 1, [['blkany', 2], ['draw', 1]], { o: [['blkany', 3], ['draw', 1]] }, 'puddle catching a falling friend');
  c('sticky', 'Sticky Floor', 'S', 'u', 1, [['weak', 2], SL(1)], { o: [['weak', 3], SL(1)] }, 'boots stuck in slime');
  c('deluge', 'Deluge', 'A', 'r', 'X', [['rowhits', 'x', 1, 0], SL(2)], { o: [['rowhits', 'x', 1, 1], SL(2)] }, 'hall filled with ooze');
  c('mother', 'Mother of Oozes', 'P', 'r', 2, [['power', 'spawn', 1], ['power', 'acid', 1]], { c: 1 }, 'crowned ooze with many children');
  c('absorb', 'Absorb All', 'S', 'r', 1, [['exhhand', [['blk', 1]]]], { c: 0 }, 'everything sinking into jelly', 'x');
  c('great-flop', 'The Great Flop', 'A', 'r', 3, [['dmg', 8]], { o: [['dmg', 10]] }, 'shadow of a giant ooze over a foe');
  c('melt-down', 'Melt Down', 'A', 'r', 2, [['all', 3]], { o: [['all', 4]] }, 'acid rain in a hall');
  c('crown', 'Mud Crown', 'P', 'r', 1, [['str', 1]], { o: [['str', 2]] }, 'crown of mud and gold');
  c('swallow', 'Swallow Whole', 'A', 'r', 2, [['dmg', 4], ['ifkill', [['heal', 2]]]], { o: [['dmg', 6], ['ifkill', [['heal', 2]]]] }, 'huge mouth in green jelly', 'x');

  var GR = function (n) { return ['gear', n]; }, sp = function (n, o) { return ['spend', n, o]; };
  hero = 'g'; np = 0; pics = { A: ['a-strike', 'a-sweeping-beam', 'a-compile-strike', 'w-hammer', 'a-beam-cell'], S: ['a-defend', 'a-barrier-pulse', 'a-charge-up', 'a-capacitor', 'w-plate-up'], P: ['a-reactor', 'a-defrag'] };
  c('strike', 'Brass Fist', 'A', 's', 1, [['dmg', 1]], { o: [['dmg', 2]] }, 'brass fist striking', '', { strike: 1 });
  c('defend', 'Shut the Plates', 'S', 's', 1, [['blk', 1]], { o: [['blkany', 2]] }, 'brass plates closing');
  c('wind-up', 'Wind Up', 'S', 's', 1, [GR(3), ['blk', 1]], { o: [GR(4), ['blk', 1]] }, 'key turning in a clockwork back');
  c('release', 'Let It Go', 'A', 's', 1, [['dmg', { n: 1, k: 'gear' }], ['gearall']], { c: 0 }, 'spring leaping out of a machine');
  c('ratchet', 'Ratchet Blow', 'A', 'c', 1, [['dmg', 2], GR(1)], { o: [['dmg', 3], GR(1)] }, 'toothed wheel on a fist');
  c('cog-throw', 'Thrown Cog', 'A', 'c', 0, [['dmg', 1], sp(1, [['dmg', 1]])], { o: [['dmg', 1], sp(1, [['dmg', 2]])] }, 'cog flying through the air');
  c('brace', 'Brace', 'S', 'c', 1, [['blk', 2], GR(1)], { o: [['blk', 3], GR(1)] }, 'machine kneeling behind its arms');
  c('steam', 'Steam Vent', 'A', 'c', 1, [['row', 1], sp(2, [['row', 2]])], { o: [['row', 2], sp(2, [['row', 2]])] }, 'steam out of a vent');
  c('oil', 'Fresh Oil', 'S', 'c', 0, [GR(2)], { o: [GR(3)] }, 'oil can over a gear', 'x');
  c('plate-shift', 'Plate Shift', 'S', 'c', 1, [['blk', 1], sp(2, [['blk', 3]])], { o: [['blk', 2], sp(2, [['blk', 3]])] }, 'armour plates moving');
  c('piston', 'Heavy Piston', 'A', 'c', 2, [['dmg', 4], GR(1)], { o: [['dmg', 5], GR(1)] }, 'piston driving down');
  c('inspect', 'Inspection', 'S', 'c', 1, [['draw', 2], GR(1)], { o: [['draw', 3], GR(1)] }, 'lens over tiny gears');
  c('rivet', 'Rivet', 'A', 'c', 1, [['dmg', 1], ['vuln', 1], GR(1)], { o: [['dmg', 2], ['vuln', 1], GR(1)] }, 'glowing rivet in armour');
  c('spring', 'Spring Punch', 'A', 'c', 1, [['hit', 2, 1], sp(2, [['hit', 2, 1]])], { o: [['hit', 2, 1], sp(1, [['hit', 2, 1]])] }, 'fist on a spring');
  c('clockwork', 'Self-Winding', 'P', 'u', 1, [['power', 'windup', 1]], { o: [['power', 'windup', 2]] }, 'clock that turns its own key');
  c('heavy-plate', 'Heavy Plate', 'S', 'u', 2, [['blk', 4], GR(2)], { o: [['blk', 5], GR(2)] }, 'thick brass door');
  c('overwind', 'Overwind', 'S', 'u', 1, [GR(4)], { o: [GR(5)] }, 'spring wound far too tight');
  c('vent', 'Power Stroke', 'S', 'u', 0, [sp(3, [['nrg', 2]])], { o: [sp(2, [['nrg', 2]])] }, 'boiler door glowing');
  c('gear-wall', 'Wall of Gears', 'S', 'u', 1, [['blk', { k: 'gear' }]], { c: 0 }, 'wall of interlocking gears', 'x');
  c('grind', 'Grind', 'A', 'u', 2, [['dmg', { k: 'gear' }]], { c: 1 }, 'gears grinding a sword');
  c('hammerfall', 'Hammerfall', 'A', 'u', 2, [['dmg', 4], sp(3, [['vuln', 2]])], { o: [['dmg', 6], sp(3, [['vuln', 2]])] }, 'giant hammer falling');
  c('sweep', 'Sweeping Arm', 'A', 'u', 1, [['row', 2], GR(1)], { o: [['row', 3], GR(1)] }, 'long brass arm sweeping');
  c('lock', 'Lock Down', 'S', 'u', 1, [['weak', 1], GR(2)], { o: [['weak', 2], GR(2)] }, 'iron clamps on a foe');
  c('temper', 'Tempered Core', 'P', 'u', 1, [['power', 'temper', 1]], { c: 0 }, 'core cooling in water');
  c('shield-mode', 'Shield Mode', 'S', 'u', 1, [['blkany', 2], GR(1)], { o: [['blkany', 3], GR(1)] }, 'machine folded into a shield');
  c('spare-part', 'Spare Part', 'S', 'u', 0, [['draw', 1], GR(1)], { o: [['draw', 2], GR(1)] }, 'box of screws');
  c('great-spring', 'The Great Spring', 'A', 'r', 2, [['dmg', { n: 2, k: 'gear', m: 2 }], ['gearall']], { o: [['dmg', { n: 6, k: 'gear', m: 2 }], ['gearall']] }, 'giant spring bursting free');
  c('perpetual', 'Never Stops', 'P', 'r', 2, [['power', 'windup', 2]], { c: 1 }, 'wheel turning by itself');
  c('fortress', 'Closed Fortress', 'P', 'r', 3, [['power', 'barricade', 1]], { c: 2 }, 'machine closed like a fortress');
  c('all-gears', 'All Gears Turn', 'S', 'r', 1, [GR(8)], { c: 0 }, 'a hundred gears turning', 'x');
  c('bell-strike', 'Bell Strike', 'A', 'r', 2, [['all', 2], sp(4, [['all', 3]])], { o: [['all', 3], sp(4, [['all', 3]])] }, 'hammer on a huge bell');
  c('core', 'Second Core', 'P', 'r', 2, [['power', 'fusion', 1]], { c: 1 }, 'two glowing cores in a chest');
  c('stand-still', 'Stand Still', 'S', 'r', 2, [['ghost']], { c: 1 }, 'statue of brass, arrows bouncing', 'x');

  var FL = function (n) { return ['flame', n]; }, F3 = function (o) { return ['if', 'flames3', o]; };
  hero = 'f'; np = 0; pics = { A: ['w-twin-slash', 'w-hammer', 'm-eruption', 'w-whirlwind', 'w-cleave'], S: ['w-warm-up', 'w-second-wind', 's-afterimage', 'w-kindle', 's-choking-cloud'], P: ['w-pyre-heart', 'w-slow-burn'] };
  c('strike', 'Cold Hand', 'A', 's', 1, [['dmg', 1]], { o: [['dmg', 2]] }, 'ghost hand reaching out', '', { strike: 1 });
  c('defend', 'Smoke Veil', 'S', 's', 1, [['blk', 1]], { o: [['blkany', 2]] }, 'veil of smoke');
  c('light', 'Light the Ring', 'S', 's', 1, [FL(2)], { o: [FL(3)] }, 'two small flames in a ring');
  c('flare', 'Flare', 'A', 's', 1, [['dmg', { k: 'flame' }]], { o: [['dmg', { n: 1, k: 'flame' }]] }, 'flames leaping forward');
  c('lick', 'Licking Flame', 'A', 'c', 1, [['dmg', 2], FL(1)], { o: [['dmg', 3], FL(1)] }, 'flame curling around a sword');
  c('smoulder', 'Smoulder', 'S', 'c', 1, [['blk', 2], FL(1)], { o: [['blk', 3], FL(1)] }, 'cloak smouldering');
  c('two-wicks', 'Two Wicks', 'S', 'c', 0, [FL(1), ['draw', 1]], { o: [FL(1), ['draw', 2]] }, 'candle with two wicks', 'x');
  c('hot-breath', 'Hot Breath', 'A', 'c', 1, [['row', 1], FL(1)], { o: [['row', 2], FL(1)] }, 'ghost breathing fire');
  c('sear', 'Sear', 'A', 'c', 1, [['dmg', 2], ['weak', 1]], { o: [['dmg', 3], ['weak', 1]] }, 'burning handprint on armour');
  c('burnt-gift', 'Burnt Gift', 'A', 'c', 0, [['dmg', 2], ['add', 'burn', 1]], { o: [['dmg', 3], ['add', 'burn', 1]] }, 'burning parcel');
  c('ash-cloak', 'Ash Cloak', 'S', 'c', 1, [['blkany', 2]], { o: [['blkany', 3]] }, 'cloak of falling ash');
  c('scorch', 'Scorch', 'A', 'c', 2, [['dmg', 4], FL(1)], { o: [['dmg', 5], FL(1)] }, 'black burn across a door');
  c('glow', 'Warm Glow', 'S', 'c', 1, [['blk', { n: 1, k: 'flame' }]], { o: [['blk', { n: 2, k: 'flame' }]] }, 'ring of light in the dark');
  c('stoke', 'Stoke', 'S', 'c', 1, [FL(2), ['draw', 1]], { o: [FL(3), ['draw', 1]] }, 'poker in glowing coals');
  c('wickkeeper', 'Wick Keeper', 'P', 'u', 1, [['power', 'wick', 1]], { o: [['power', 'wick', 2]] }, 'ghost with a long candle lighter');
  c('pyre', 'Taller Flames', 'P', 'u', 1, [['power', 'blaze', 2]], { o: [['power', 'blaze', 3]] }, 'flames reaching the ceiling');
  c('fan', 'Fan the Flames', 'A', 'u', 2, [['row', { k: 'flame' }]], { c: 1 }, 'fan blowing on fire');
  c('candle-dance', 'Candle Dance', 'A', 'u', 2, [['hits', 'flame', 1, 0]], { o: [['hits', 'flame', 1, 2]] }, 'candles circling a foe');
  c('fuel', 'Fuel', 'S', 'u', 0, [['exh', 1, 1, [FL(1)]], ['draw', 1]], { o: [['exh', 1, 1, [FL(1)]], ['draw', 2]] }, 'letters thrown into a fire');
  c('char', 'Char', 'S', 'u', 1, [['vuln', 2], FL(1)], { o: [['vuln', 3], FL(1)] }, 'armour turned to charcoal');
  c('burn-bright', 'Burn Bright', 'S', 'u', 1, [F3([['nrg', 3]])], { c: 0 }, 'one flame far too bright');
  c('soot-wall', 'Wall of Soot', 'S', 'u', 2, [['blk', 3], FL(2)], { o: [['blk', 4], FL(2)] }, 'wall black with soot');
  c('cinder-rain', 'Cinder Rain', 'A', 'u', 1, [['hiteach', 3, 1]], { o: [['hiteach', 4, 1]] }, 'glowing cinders falling');
  c('tinder', 'Tinder', 'S', 'u', 1, [['draw', 2], ['add', 'burn', 1, 'hand']], { o: [['draw', 3], ['add', 'burn', 1, 'hand']] }, 'tinder box with sparks');
  c('haunt', 'Haunt', 'A', 'u', 1, [['dmg', 3]], { o: [['dmg', 5]] }, 'pale face in a window', 'e');
  c('pale-shroud', 'Pale Shroud', 'S', 'u', 1, [['blk', 2], F3([['blk', 2]])], { o: [['blk', 3], F3([['blk', 2]])] }, 'pale burial cloth floating');
  c('sixfold', 'Six Pale Hands', 'A', 'r', 2, [['hit', 6, 1]], { c: 1 }, 'six ghost hands');
  c('inferno', 'Whole Ring', 'S', 'r', 1, [FL(6)], { c: 0 }, 'full ring of six flames', 'x');
  c('white-fire', 'White Fire', 'P', 'r', 2, [['power', 'blaze', 4]], { o: [['power', 'blaze', 6]] }, 'white fire in a dark hall');
  c('funeral', 'Funeral Pyre', 'A', 'r', 3, [['all', 5]], { o: [['all', 7]] }, 'huge pyre at night');
  c('undying', 'Undying Light', 'S', 'r', 1, [['heal', 2], FL(2)], { o: [['heal', 3], FL(2)] }, 'small flame in cupped ghost hands', 'x');
  c('spirit', 'Spirit Form', 'P', 'r', 3, [['power', 'wraith', 2]], { o: [['power', 'wraith', 3]] }, 'wraith fading into light');
  c('heart-fire', 'Heart Fire', 'P', 'r', 1, [['str', 1], FL(2)], { o: [['str', 2], FL(2)] }, 'flame inside a ghost chest');

  var hi = function (o) { return ['ifdie', 4, 6, o]; }, lo = function (o) { return ['ifdie', 1, 3, o]; };
  hero = 'h'; np = 0; pics = { A: ['s-quick-stab', 's-hidden-knives', 's-snap-cut', 's-backstab', 's-final-flourish'], S: ['s-dodge-roll', 's-slip-away', 's-lucky-pick', 's-defend', 's-choking-cloud'], P: ['s-envenom', 'n-hand-of-greed'] };
  c('strike', 'Shot', 'A', 's', 1, [['dmg', 1]], { o: [['dmg', 2]] }, 'old pistol firing', '', { strike: 1 });
  c('defend', 'Take Cover', 'S', 's', 1, [['blk', 1]], { o: [['blkany', 2]] }, 'hat behind an overturned table');
  c('aim', 'Take Aim', 'S', 's', 0, [['ox']], { o: [['ox'], ['draw', 1]] }, 'one eye closed over a barrel');
  c('snapshot', 'Snap Shot', 'A', 's', 1, [['dmg', 1], hi([['dmg', 2]])], { o: [['dmg', 2], hi([['dmg', 2]])] }, 'shot from the hip');
  c('quick-draw', 'Quick Draw', 'A', 'c', 0, [['dmg', 1], lo([['draw', 1]])], { o: [['dmg', 2], lo([['draw', 1]])] }, 'hand over a holster');
  c('two-taps', 'Two Taps', 'A', 'c', 1, [['hit', 2, 1], ['ifdie', 5, 6, [['dmg', 2]]]], { o: [['hit', 2, 1], hi([['dmg', 2]])] }, 'two holes in a sign');
  c('duck', 'Duck', 'S', 'c', 1, [['blk', 2], lo([['blk', 2]])], { o: [['blk', 3], lo([['blk', 2]])] }, 'hat flying off a ducking head');
  c('smoke', 'Powder Smoke', 'S', 'c', 1, [['blk', 1], ['weak', 1]], { o: [['blk', 2], ['weak', 1]] }, 'thick powder smoke');
  c('reload', 'Reload', 'S', 'c', 1, [['draw', 2], ['ox']], { o: [['draw', 3], ['ox']] }, 'bullets on a palm');
  c('ricochet', 'Ricochet', 'A', 'c', 1, [['row', 1], hi([['row', 1]])], { o: [['row', 2], hi([['row', 1]])] }, 'bullet bouncing off three shields');
  c('coin-flip', 'Coin Flip', 'S', 'c', 0, [lo([['nrg', 1]]), hi([['draw', 1]])], { o: [['draw', 1], lo([['nrg', 1]])] }, 'coin spinning in the air');
  c('hip-fire', 'Hip Fire', 'A', 'c', 1, [['dmg', 3], ['ifdie', 1, 2, [['daze', 1]]]], { o: [['dmg', 4], ['ifdie', 1, 2, [['daze', 1]]]] }, 'wild shot, smoke everywhere');
  c('cover', 'Cover a Friend', 'S', 'c', 1, [['blkany', 2]], { o: [['blkany', 3]] }, 'long coat spread before a friend');
  c('mark', 'Wanted Poster', 'S', 'c', 1, [['vuln', 1], ['draw', 1]], { o: [['vuln', 2], ['draw', 1]] }, 'poster nailed to a post');
  c('long-shot', 'Long Shot', 'A', 'u', 2, [['dmg', 4], ['ifdie', 5, 6, [['dmg', 4]]]], { o: [['dmg', 5], ['ifdie', 5, 6, [['dmg', 5]]]] }, 'tiny foe far down a corridor');
  c('grim-oath', 'Grim Oath', 'A', 'u', 1, [['dmg', 2], ['if', 'cursed', [['dmg', 2]]]], { o: [['dmg', 3], ['if', 'cursed', [['dmg', 3]]]] }, 'hand on a black book');
  c('high-noon', 'High Noon', 'A', 'u', 2, [['dmg', { n: 3, k: 'turn1', m: 3 }]], { o: [['dmg', { n: 3, k: 'turn1', m: 6 }]] }, 'two shadows under a high sun');
  c('fan-hammer', 'Fan the Hammer', 'A', 'u', 'X', [['hits', 'x', 1, 0]], { o: [['hits', 'x', 1, 1]] }, 'palm beating a pistol hammer');
  c('steady-hand', 'Steady Hand', 'P', 'u', 1, [['power', 'steady', 1]], { o: [['power', 'steady', 2]] }, 'hand that does not shake');
  c('low-crouch', 'Low Crouch', 'P', 'u', 1, [['power', 'crouch', 1]], { o: [['power', 'crouch', 2]] }, 'gunner low behind a barrel');
  c('dust', 'Dust Cloud', 'S', 'u', 1, [['allst', 'weak', 1]], { o: [['allst', 'weak', 2]] }, 'dust rolling through a street', 'x');
  c('powder-keg', 'Powder Keg', 'A', 'u', 2, [['row', 3]], { o: [['row', 4]] }, 'keg with a short fuse');
  c('trick-shot', 'Trick Shot', 'A', 'u', 1, [['dmg', 2], ['fetch', 'disc', 1, 'top']], { o: [['dmg', 3], ['fetch', 'disc', 1, 'top']] }, 'shot over the shoulder with a mirror');
  c('full-cylinder', 'Full Cylinder', 'S', 'u', 1, [['blk', { k: 'atkhand' }]], { c: 0 }, 'six bullets in a cylinder');
  c('bounty', 'Bounty', 'A', 'u', 1, [['dmg', 2], ['ifkill', [['gold', 1]]]], { o: [['dmg', 4], ['ifkill', [['gold', 1]]]] }, 'bag of coins on a poster', 'x');
  c('whistle', 'Lonely Whistle', 'S', 'u', 0, [['strT', 1], hi([['ox']])], { f: '' }, 'gunner whistling at night', 'x');
  c('silver-bullet', 'Silver Bullet', 'A', 'r', 1, [['dmg', 5]], { o: [['dmg', 7]] }, 'one silver bullet', 'x');
  c('dead-eye', 'Dead Eye', 'P', 'r', 2, [['str', 1], ['power', 'steady', 1]], { c: 1 }, 'eye with a cross in it');
  c('all-chambers', 'All Six Chambers', 'A', 'r', 2, [['hiteach', 5, 1]], { o: [['hiteach', 6, 1]] }, 'muzzle flash six times');
  c('gamble', 'All or Nothing', 'S', 'r', 1, [['ifdie', 1, 2, [['draw', 4]]], ['ifdie', 3, 4, [['nrg', 3]]], ['ifdie', 5, 6, [['twice', 'A', 1]]]], { c: 0 }, 'cards, coins and a die on a table', 'x');
  c('final-round', 'The Last Round', 'A', 'r', 3, [['dmg', 7], ['ifkill', [['heal', 3]]]], { o: [['dmg', 10], ['ifkill', [['heal', 3]]]] }, 'last bullet leaving the barrel', 'x');
  c('twin-irons', 'Twin Irons', 'S', 'r', 1, [['twice', 'A', 1]], { c: 0 }, 'two pistols crossed');
  c('old-oath', 'Old Oath', 'P', 'r', 3, [['power', 'echo', 1]], { c: 2 }, 'worn badge in the rain');

  relic('mud-crown', 'Mud Crown', 'Your Slimed cost 0 and deal 1. Start of a fight: 1 Slimed.', { sc: [SL(1)] }, 'crown of mud');
  relic('winding-key', 'Winding Key', 'Start of a fight: 3 Gears.', { sc: [GR(3)] }, 'big brass winding key');
  relic('pale-wick', 'Pale Wick', 'Start of a fight: 2 Flames. Burns light a Flame, no damage.', { sc: [FL(2)] }, 'pale candle that never burns down');
  relic('bent-sight', 'Bent Sight', 'Die 4-6: draw 1.', { die: { faces: [4, 5, 6], 'do': [['draw', 1]] } }, 'bent iron gun sight');
  function H(k, name, role, hp, mech, art, rel, a, na, b, nb, col) { D.H[k] = { k: k, box: 'x2', name: name, role: role, hp: hp, mech: mech, art: art, relic: rel, start: rep(k + '-strike', 4).concat(rep(k + '-defend', 4), rep(k + '-' + a, na), rep(k + '-' + b, nb)), col: col }; }
  H('o', 'Burble Mudcrown', 'Ooze King', 11, 'His Slimed cards are free and deal 1 damage.', 'fat green ooze with a crown of mud', 'mud-crown', 'drizzle', 1, 'gulp', 1, '#5d8a2f');
  H('g', 'Tock Ironheart', 'Clockwork Sentinel', 10, 'Winds up Gears, then lets them all go at once.', 'round brass sentinel with a winding key in its back', 'winding-key', 'wind-up', 1, 'release', 1, '#8a6a3a');
  H('f', 'Cinda Palelight', 'Flame Wraith', 9, 'The sixth Flame bursts: 4 damage to a row.', 'pale wraith inside a ring of six small flames', 'pale-wick', 'light', 1, 'flare', 1, '#6a5aa8');
  H('h', 'Rourke Lastshot', 'Exiled Gunner', 10, 'Reads the die: high for damage, low for safety.', 'tired gunner in a long coat and a wide hat', 'bent-sight', 'aim', 1, 'snapshot', 1, '#7a4a3a');

  // ---------- x2: the Giver's climb. Two new bosses per act and the Giver itself. HP lie between those of the base bosses of the same act
  function f(id, act, name, hp, pat, x, art) { D.ENEMIES[id] = Object.assign({ name: name, act: act, hp: hp, pat: pat, art: art, pub: 0, box: 'x2', boss: 1, pp: 1 }, x); }
  var DZ = ['dazed', 1], BU = ['burn', 1], A = function (o) { return Object.assign({ all: 1 }, o); };
  f('shade-blade', 1, 'Ember Shade', 34, [A({ atk: 2 }), A({ atk: 3, blk: 4, blkH: 1 }), A({ atk: 5 }), { str: 1 }], { A: [{ min: 10, hp: 37 }] }, 'grey shade of an armoured warrior');
  f('shade-knife', 1, 'Quill Shade', 32, [A({ atk: 1, hits: 2 }), A({ weak: 1, vuln: 1 }), A({ atk: 2, hits: 2, str: 1 })], { A: [{ min: 10, hp: 35 }] }, 'grey shade of a hooded rogue');
  f('shade-cog', 2, 'Hollow Cog', 56, [A({ atk: 2, blk: 4, blkH: 1, add: DZ }), A({ atk: 2, hits: 2 }), A({ atk: 6, str: 1 })], { A: [{ min: 10, hp: 60 }] }, 'grey shade of a small automaton');
  f('shade-still', 2, 'Silent Shade', 54, [A({ atk: 3 }), { clr: 1, str: 1 }, A({ atk: 6 }), A({ atk: 1, hits: 3 })], { A: [{ min: 10, hp: 58 }] }, 'grey shade of a monk');
  f('gift-herald', 3, 'Herald of Gifts', 85, [A({ atk: 3, add: BU }), A({ atk: 3, hits: 2 }), { str: 1, heal: 6 }, A({ atk: 7 })], { A: [{ min: 10, hp: 92 }] }, 'tall herald in white with an empty mask');
  f('bell-keeper', 3, 'Bell Keeper', 58, [A({ atk: 5 }), A({ weak: 1, vuln: 1 }), A({ atk: 2, hits: 3 })], { heal0: { hp: 30, str: 1, clr: 1, say: 'rings the bell again' }, A: [{ min: 10, hp: 62, h0: 34 }] }, 'giant carrying a cracked bell');
  f('gift-giver', 4, 'The Giver', 60, [A({ g: 1, weak: 1, vuln: 1, add: ['dazed', 2] }), A({ atk: 5 }), A({ atk: 2, hits: 3 }), { str: 1 }], { heal0: { hp: 50, late: 1, say: 'wants its gifts back' }, pat2: [A({ atk: 5, add: BU }), A({ atk: 3, hits: 3 }), { str: 2, heal: 5 }], A: [{ min: 11, hp: 66, h0: 56 }] }, 'huge gentle face behind a curtain of ribbons');

  EC.XT = {
    test: 0,   // x2 (the second box) is not offered: its printed cards are not known. Only the tests set this, to keep its old rules checked; a saved x2 climb still opens
    DIE: [0, 1, 1, 2, 2, 3], GEARS: 8, FLAMES: 6, BURST: 4, FOIL: FOIL, HEROES: ['o', 'g', 'f', 'h'],
    BOSS: { 1: ['shade-blade', 'shade-knife'], 2: ['shade-cog', 'shade-still'], 3: ['gift-herald', 'bell-keeper'], 4: ['gift-giver'] },
    // the switches of the set-up, in order: id, name, one line
    LIST: [['x1', 'The claw pack', '8 claw cards for the Automaton. Each claw you play hits harder.'], ['x1l', 'Shiny pieces', 'Look only: foil cards, metal coins, clear keys, mats.']],
    // figures on the table that stand in until media/exp-<box>-<name>.webp is there
    FIG: { o: 'mire-behemoth', g: 'brass-titan', f: 'ashen-wraith', h: 'road-thief', 'shade-blade': 'w', 'shade-knife': 's', 'shade-cog': 'a', 'shade-still': 'm', 'gift-herald': 'soul-keeper', 'bell-keeper': 'tomb-king', 'gift-giver': 'feather-god',
      'relic-mud-crown': 'relic-gold-tooth', 'relic-winding-key': 'relic-dark-key', 'relic-pale-wick': 'relic-candle-stub', 'relic-bent-sight': 'relic-gold-lens', gear: 'relic-clockwork-sky', flame: 'fire' }
  };
})();
