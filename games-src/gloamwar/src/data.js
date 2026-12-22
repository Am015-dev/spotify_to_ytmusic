/* Gloamwar static data (node + page). Original world, names and characters. Structure (counts, faces, tracks) follows the rules in rules-notes.md / COMPONENTS.md. */
var SIDES = { D: 'Empire', G: 'the Night Court' };
// pol = steps from war at start (3 top box, 0 = At War); act = active at start
var NATIONS = {
  gr: { n: 'Mountain Monks', short: 'Mountain Monks', side: 'D', pol: 3, act: true, col: '#3f6b3a', who: 'mountain monks' },
  df: { n: 'Chaldon Smiths', short: 'Chaldon Smiths', side: 'D', pol: 3, act: false, col: '#8a5a2b', who: 'hill smiths' },
  au: { n: 'Golden City', short: 'Golden City', side: 'D', pol: 2, act: false, col: '#5b2a6e', who: 'the gold-domed capital' },
  hl: { n: 'Anatol', short: 'Anatol', side: 'D', pol: 3, act: false, col: '#2f4f8f', who: 'grain farms and river towns' },
  va: { n: 'Thrakans', short: 'Thrakans', side: 'D', pol: 3, act: false, col: '#a8842c', who: 'border horsemen' },
  pt: { n: 'Night Throne', short: 'Throne', side: 'G', pol: 1, act: true, col: '#7a1e1e', who: 'the Unlit King' },
  cv: { n: 'Dark Lamp Cult', short: 'Dark Lamp Cult', side: 'G', pol: 1, act: true, col: '#3a3046', who: 'the lamp hierophant' },
  sh: { n: 'Salt Corsairs', short: 'Corsairs', side: 'G', pol: 2, act: true, col: '#a4512c', who: 'fire-ship crews and salt riders' } };
for (var _nk in NAMES.nations) { NATIONS[_nk].n = NAMES.nations[_nk].n; NATIONS[_nk].short = NAMES.nations[_nk].short; NATIONS[_nk].emblem = NAMES.nations[_nk].emblem; NATIONS[_nk].line = NAMES.nations[_nk].line; }   // names come from names.js
var NAT_ORDER = ['gr', 'df', 'au', 'hl', 'va', 'pt', 'cv', 'sh'];
// starting armies: region -> {nation: [regular, elite, leader]} ; Pale Throne leaders = Gloamriders (8 in all)
var SETUP = {
  hammerdeep: { df: [1, 2, 1] }, westdelve: { df: [1, 0, 0] }, ironreach: { df: [1, 0, 0] },
  sailhaven: { gr: [1, 1, 1] }, lanternvale: { gr: [0, 2, 1] }, oakthrone: { gr: [1, 1, 1] }, silverbough: { gr: [1, 2, 1] },
  citadel: { au: [3, 1, 1] }, seawatch: { au: [3, 0, 0] }, crossing: { au: [2, 0, 0] }, brinemouth: { au: [1, 0, 0] },
  kettlecross: { hl: [1, 0, 0] }, ferrystone: { hl: [1, 0, 0] }, brightwater: { hl: [1, 0, 1] }, northmarch: { hl: [0, 1, 0] }, thistledown: { hl: [1, 0, 0] },
  hallowmead: { va: [1, 1, 0] }, fords: { va: [2, 0, 1] }, shieldkeep: { va: [1, 0, 0] },
  corvel: { cv: [4, 1, 0] }, nbrass: { cv: [1, 0, 0] }, sbrass: { cv: [1, 0, 0] },
  spire: { pt: [4, 1, 1] }, gallowmere: { pt: [5, 1, 1] }, cinderplain: { pt: [3, 0, 0] }, wraithpass: { pt: [5, 0, 1] }, hollowdeep: { pt: [2, 0, 0] },
  cragmaw: { pt: [2, 0, 0] }, ashfields: { pt: [2, 0, 0] }, blackgate: { pt: [5, 0, 1] },
  dunesreach: { sh: [3, 1, 0] }, saltfang: { sh: [3, 0, 0] }, steppegate: { sh: [2, 0, 0] }, khazmar: { sh: [3, 1, 0] }, redsand: { sh: [3, 1, 0] } };
// reinforcements at start [regular, elite, leader]
var REINF = { df: [2, 3, 3], gr: [2, 4, 0], au: [6, 4, 3], hl: [6, 4, 3], va: [6, 4, 3], cv: [6, 5, 0], pt: [8, 4, 4], sh: [10, 3, 0] };
// action dice faces: C character, A army, M muster, X muster/army, E event, W will of the dawn, Y the Gaze (eye)
var FACES = { D: ['C', 'C', 'M', 'X', 'E', 'W'], G: ['C', 'A', 'M', 'X', 'E', 'Y'] };
var FACE_NAME = { C: NAMES.dice.C, A: NAMES.dice.A, M: NAMES.dice.M, X: NAMES.dice.X, E: NAMES.dice.E, W: NAMES.dice.W, Y: NAMES.dice.Y };   // player text: the word printed on the die (names.js)
var DICE0 = { D: 4, G: 7 }, DICEMAX = { D: 6, G: 10 };
// the Relic's bearers and the other characters. lv = level (steps, damage he can take), ld = leadership; levels, gifts and entry as in the published game (CARDS.md), names ours.
// guide: what he does as guide beside the Relic; out: on the map; nat: the only nation he can wake (null = any Empire nation)
var CHARS = {
  orrin: { n: 'Kosmas the Lamplighter', short: 'Kosmas', lv: 3, ld: 1, nat: null, start: 'F', icon: 'staff', guide: 'After you play a card with a Decree die, draw a card from the same deck.', out: '+1 combat die in his battles (5 at most). Wakes any Empire nation.' },
  kestrel: { n: 'Zoe the Ranger', short: 'Zoe', lv: 3, ld: 1, nat: 'hl', start: 'F', icon: 'bow', guide: 'Any die may hide the Relic again.', out: '+1 combat die in her battles. In Chrysopolis, Pharion or Halmyra an Any die crowns her. Wakes only the Anatol Plains.' },
  darian: { n: 'Leon of the Golden City', short: 'Leon', lv: 2, ld: 1, nat: 'au', start: 'F', icon: 'sword', guide: '', out: '+1 combat die in his battles. In a city or stronghold of the Golden City any die calls it one step toward war.' },
  sylwen: { n: 'Theodora the Warden', short: 'Theodora', lv: 2, ld: 1, nat: 'gr', start: 'F', icon: 'oak', guide: '', out: '+1 combat die in her battles. In a stronghold of the Mountain Monks any die calls them one step toward war.' },
  brokk: { n: 'Stavros Chaldon', short: 'Stavros', lv: 2, ld: 1, nat: 'df', start: 'F', icon: 'axe', guide: '', out: '+1 combat die in his battles. In the stronghold of the Chaldon Smiths any die calls them one step toward war.' },
  pell: { n: 'Nikon Underhill', short: 'Nikon', lv: 1, ld: 1, nat: null, start: 'F', icon: 'bindle', guide: 'When a watch tile hurts, he may leave the Relic: 1 less.', out: 'Wakes any Empire nation. If the Watch takes him, he comes back at once as if he had left.' },
  hobb: { n: 'Lukas Hydrea', short: 'Lukas', lv: 1, ld: 1, nat: null, start: 'F', icon: 'candle', guide: 'When a watch tile hurts, he may leave the Relic: 1 less.', out: 'Wakes any Empire nation. If the Watch takes him, he comes back at once as if he had left.' },
  queen: { n: 'Zoe, Crowned Queen', short: 'Queen', lv: 3, ld: 2, nat: null, start: 'out', icon: 'crown', guide: '', out: '+1 combat die in her battles. Wakes any Empire nation. One more action die.', die: 'D' },
  kindled: { n: 'Kosmas the Kindled', short: 'Kindled', lv: 3, ld: 1, nat: null, start: 'out', icon: 'fire', guide: '', out: 'Alone or with one hill boy he moves 4. At the start of a battle he may give up his leadership: then the Lamp Wraiths and the Marshal have none. One more action die.', die: 'D' },
  wretch: { n: 'The Hollow Wretch', short: 'Wretch', lv: 0, ld: 0, nat: null, start: 'out', icon: 'ghost', guide: 'Guides when no companion is left. The reveal mark on ordinary numbered tiles does nothing. He may reveal the Relic to make a tile 1 weaker.', out: '' },
  vael: { n: 'Hierax the Lamp Hierophant', short: 'Hierax', lv: 0, ld: 1, nat: 'cv', start: 'out', side: 'G', icon: 'pointy', out: 'Never leaves Pyrgion. A Levy die raises 1 skutatos in each settlement of his Cult, or turns 2 skutatoi in Pyrgion into cataphracts. Cult cataphracts also count as strategoi. One more action die.', die: 'G' },
  marshal: { n: 'The Wraith-Marshal', short: 'Marshal', lv: 99, ld: 2, nat: 'pt', start: 'out', side: 'G', icon: 'wraith', out: 'Flies like a Lamp Wraith and counts as one. When he comes, all Empire nations wake. A battle card you play in the first round of his battle draws a card from the same deck. One more action die.', die: 'G' },
  voice: { n: 'The Voice of the Throne', short: 'Voice', lv: 3, ld: 2, nat: 'pt', start: 'out', side: 'G', icon: 'skull', out: 'Moves 3. Once a turn a Levy die may be used as a March die. One more action die.', die: 'G' } };
var COMPANIONS = ['orrin', 'kestrel', 'darian', 'sylwen', 'brokk', 'pell', 'hobb'];
var HEROES = COMPANIONS.concat(['queen', 'kindled']);   // everybody of the Empire who may stand on the map; boxes add theirs (boxes.js)
var MINIONS = ['vael', 'marshal', 'voice'];
// watch tiles. v: number | 'eye' | 'die'; r: reveals; stop: blocks a step on the Furnace Road. Standard split as in the original (REAL-GAME-DIFF.md):
// Watch+reveal x4, 3 x3, 2 x2, 2+reveal, 1 x2, 1+reveal x2, 0+reveal x2
var HUNT_STD = [{ v: 'eye', r: 1 }, { v: 'eye', r: 1 }, { v: 'eye', r: 1 }, { v: 'eye', r: 1 }, { v: 0, r: 1 }, { v: 0, r: 1 }, { v: 1 }, { v: 1 }, { v: 1, r: 1 }, { v: 1, r: 1 }, { v: 2 }, { v: 2 }, { v: 2, r: 1 }, { v: 3 }, { v: 3 }, { v: 3 }];
var HUNT_SPECIAL = {   // added by event cards, enter the pool when the Lantern reaches the Ashen Road
  dlantern: { v: -2, side: 'D', n: 'Veiled reliquary' }, dcloak: { v: 0, side: 'D', n: 'Pilgrim cloaks' }, drope: { v: 0, side: 'D', n: 'Prayer rope' }, dmoss: { v: -1, side: 'D', n: 'Bitter herbs' },
  gcoil: { v: 'die', side: 'G', n: 'Black coil', stop: 1 }, gcrown: { v: 'eye', side: 'G', n: 'The lamp calls', stop: 1, r: 1 }, gmaw: { v: 3, side: 'G', n: 'Cistern maw', stop: 1 }, gwatch: { v: 1, side: 'G', n: 'Court spies', stop: 1, r: 1 } };
var ROAD_STEPS = 5;           // steps on the Ashen Road to the Kiln of Kaldur
var VP = { city: 1, strong: 2 }, VPWIN = { G: 10, D: 4 }, TAINT_MAX = 12;
REGIONS.forEach(function (r) { if (NAMES.regions[r.id]) r.n = NAMES.regions[r.id]; });
var REG = {}; REGIONS.forEach(function (r) { REG[r.id] = r; });
var ELF_START = 'lanternvale';
// short wars: our own starting positions in the middle of a war (the rules are the full rules). A replaces SETUP, C = companions/minions placed away from the Relic, lost = units already gone (to G.dead).
var WARS = [
  { id: 'gold', n: 'The Golden City besieged', line: 'The Court is at the gates of Chrysopolis. The relic hides near Argyra.', loc: 'fernlea', taint: 4, hand: 2, lamps: { D: 2, G: 1 }, minionSeen: 1,
    C: { kestrel: 'citadel', darian: 'shieldkeep', brokk: 'hammerdeep', vael: 'corvel' },
    pol: { pt: [0, 1], cv: [0, 1], sh: [0, 1], au: [0, 1], va: [0, 1], hl: [1, 1], gr: [0, 1], df: [0, 1] },
    ctl: { lanternvale: 'G', brinemouth: 'G', brightwater: 'G', hallowmead: 'G' },
    A: {
      citadel: { au: [3, 2, 1] }, crossing: { au: [2, 0, 0] }, seawatch: { au: [3, 3, 1] }, shieldkeep: { va: [2, 1, 1] }, fords: { va: [1, 1, 0] },
      silverbough: { gr: [1, 3, 1] }, lanternvale: { pt: [4, 0, 0] }, oakthrone: { gr: [1, 1, 1], df: [1, 1, 1] }, sailhaven: { gr: [1, 0, 0] },
      hammerdeep: { df: [2, 1, 1] }, ironreach: { df: [1, 0, 0] }, thistledown: { hl: [2, 0, 1] }, kettlecross: { hl: [1, 0, 0] }, northmarch: { hl: [0, 1, 0] },
      wraithpass: { pt: [5, 1, 1] }, blackgate: { pt: [4, 0, 1] }, gallowmere: { pt: [5, 1, 1] }, hollowdeep: { pt: [1, 0, 0] }, cragmaw: { pt: [1, 0, 0] },
      spire: { pt: [3, 1, 1] }, cinderplain: { pt: [2, 0, 0] }, ashfields: { pt: [1, 0, 0] },
      brinemouth: { sh: [3, 1, 0] }, saltfang: { sh: [1, 0, 0] }, dunesreach: { sh: [2, 0, 0] }, khazmar: { sh: [2, 1, 0] }, redsand: { sh: [2, 1, 0] }, steppegate: { sh: [1, 0, 0] }, brightwater: { sh: [4, 1, 0] },
      corvel: { cv: [3, 1, 0] }, hallowmead: { cv: [3, 1, 0] }, sbrass: { cv: [1, 0, 0] } },
    lost: { au: [2, 0, 0], hl: [2, 1, 0], va: [2, 0, 0], gr: [1, 1, 0] } },
  { id: 'west', n: 'The west burns', line: 'The coast has fallen, and Chrysopolis still stands. The relic hides near Argyra.', loc: 'fernlea', taint: 3, hand: 2, lamps: { D: 2, G: 1 }, minionSeen: 1,
    C: { kestrel: 'citadel', darian: 'shieldkeep', brokk: 'hammerdeep', vael: 'corvel' },
    pol: { pt: [0, 1], cv: [0, 1], sh: [0, 1], au: [0, 1], va: [0, 1], hl: [0, 1], gr: [0, 1], df: [1, 1] },
    ctl: { sailhaven: 'G', thistledown: 'G', hallowmead: 'G', brightwater: 'G' },
    A: {
      citadel: { au: [2, 2, 1] }, crossing: { au: [2, 0, 0] }, seawatch: { au: [2, 2, 1] }, brinemouth: { au: [2, 0, 0] }, shieldkeep: { va: [2, 1, 1] }, fords: { va: [1, 1, 0] },
      silverbough: { gr: [1, 3, 1] }, lanternvale: { gr: [2, 1, 1] }, oakthrone: { gr: [1, 1, 1] }, hammerdeep: { df: [2, 2, 1] }, ironreach: { df: [1, 0, 0] }, kettlecross: { hl: [2, 0, 1] }, northmarch: { hl: [0, 1, 0] },
      wraithpass: { pt: [5, 1, 1] }, blackgate: { pt: [4, 0, 1] }, gallowmere: { pt: [5, 1, 1] }, hollowdeep: { pt: [1, 0, 0] }, cragmaw: { pt: [1, 0, 0] }, spire: { pt: [3, 1, 1] }, cinderplain: { pt: [2, 0, 0] }, ashfields: { pt: [1, 0, 0] },
      saltfang: { sh: [2, 0, 0] }, dunesreach: { sh: [2, 0, 0] }, khazmar: { sh: [2, 1, 0] }, redsand: { sh: [3, 1, 0] }, steppegate: { sh: [1, 0, 0] }, brightwater: { sh: [3, 1, 0] }, thistledown: { sh: [3, 0, 0] }, sailhaven: { cv: [4, 0, 0] },
      corvel: { cv: [3, 1, 0] }, hallowmead: { cv: [3, 1, 0] }, sbrass: { cv: [1, 0, 0] } },
    lost: { au: [2, 0, 0], hl: [3, 1, 0], va: [2, 0, 0], gr: [1, 1, 1] } },
  { id: 'road', n: 'The last miles', line: 'The relic is two steps from the gate, and the Court knows it is near.', loc: 'ashfen', taint: 4, hand: 2, lamps: { D: 2, G: 1 }, minionSeen: 1,
    C: { kestrel: 'citadel', darian: 'shieldkeep', brokk: 'hammerdeep', vael: 'corvel' },
    pol: { pt: [0, 1], cv: [0, 1], sh: [0, 1], au: [0, 1], va: [0, 1], hl: [1, 1], gr: [0, 1], df: [1, 1] },
    ctl: { thistledown: 'G', brightwater: 'G', hallowmead: 'G', brinemouth: 'G' },
    A: {
      citadel: { au: [3, 2, 1] }, crossing: { au: [2, 1, 0] }, seawatch: { au: [3, 2, 1] }, shieldkeep: { va: [2, 1, 1] }, fords: { va: [1, 1, 0] },
      silverbough: { gr: [1, 2, 1] }, lanternvale: { gr: [1, 1, 1] }, oakthrone: { gr: [1, 1, 1] }, sailhaven: { gr: [1, 0, 0] }, hammerdeep: { df: [2, 1, 1] }, ironreach: { df: [1, 0, 0] }, thistledown: { sh: [2, 0, 0] }, kettlecross: { hl: [1, 0, 0] }, northmarch: { hl: [0, 1, 0] },
      wraithpass: { pt: [5, 1, 1] }, blackgate: { pt: [4, 0, 1] }, gallowmere: { pt: [5, 1, 1] }, hollowdeep: { pt: [2, 0, 0] }, cragmaw: { pt: [2, 0, 0] }, spire: { pt: [3, 1, 1] }, cinderplain: { pt: [2, 0, 0] }, ashfields: { pt: [1, 0, 0] },
      brinemouth: { sh: [3, 1, 0] }, saltfang: { sh: [2, 0, 0] }, dunesreach: { sh: [2, 0, 0] }, khazmar: { sh: [2, 1, 0] }, redsand: { sh: [2, 1, 0] }, steppegate: { sh: [1, 0, 0] }, brightwater: { sh: [4, 1, 0] },
      corvel: { cv: [3, 1, 0] }, hallowmead: { cv: [3, 1, 0] }, sbrass: { cv: [1, 0, 0] } },
    lost: { au: [2, 0, 0], hl: [4, 1, 1], va: [2, 0, 0], gr: [0, 1, 0] } }
];
