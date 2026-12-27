// Nine Sleepers rules engine (REAL-GAME-SPEC.md, rule ids R1..R48, F1..F4, L1..L5 in comments). DOM-free, seeded, JSON-safe state.
// Node: const ED = require('./engine.js'). Page: window.ED.
(function (root) {
  var COLS = ['red', 'blue', 'green', 'yellow', 'purple'];
  var SEATC = ['red', 'blue', 'green', 'yellow'];
  // Sleepers of Stage A (R7, our names). curse: n = blocked numbers, c = blocked colours (a two-colour card with that colour too), prism = Prism cards
  var ETERNALS = {
    ash:    { name: 'Ashwing',      row: 0, curse: { n: [1] },    ab: 'crown', pow: 'Crown stand piece' },
    salt:   { name: 'Saltsinger',   row: 0, curse: { n: [4] },    ab: 'crown', pow: 'Crown stand piece' },
    crown:  { name: 'Hollow Crown', row: 0, curse: { n: [6] },    ab: 'crown', pow: 'Crown stand piece' },
    lantern:{ name: 'Pale Lantern', row: 1, curse: { n: [5, 7] }, ab: 'lantern', pow: 'Everyone shows their hand' },
    bones:  { name: 'Rattlebones',  row: 1, curse: { n: [2, 8] }, ab: 'bones', pow: 'Get back one Favor' },
    brew:   { name: 'Brewmother',   row: 1, curse: { prism: 1 },  ab: 'brew', pow: 'Make a Gem for free' },
    mirror: { name: 'Mirrorveil',   row: 2, curse: { c: ['red'] },   ab: 'mirror', pow: 'A used Prism goes back to the River pile' },
    maze:   { name: 'Mazehorn',     row: 2, curse: { c: ['blue'] },  ab: 'maze', pow: 'Swap with a Field card' },
    coil:   { name: 'Deepcoil',     row: 2, curse: { c: ['green'] }, ab: 'coil', pow: 'Take up to two River cards' },
    // the fourth members of the Summit and Hearth families (F1, F3; the Hollow family's is Night Count, F2)
    count:  { name: 'Night Count',   row: 1, curse: { c: ['purple'] }, ab: null, pow: 'No power card' },
    fox:    { name: 'Foxglove',      row: 0, curse: { n: [9] },        ab: 'crown', pow: 'Crown stand piece' },
    dust:   { name: 'Dustwrap',      row: 2, curse: { c: ['yellow'] }, ab: 'dust', pow: 'Draw 3 cards from any decks' },
    // Bright family (N2, D13): no curse but a help while awake without a Gem. Drift family (E2): one effect on waking. Rule ids from here on: STAGES.md
    wind:   { name: 'Windmane',  row: 0, curse: {}, ab: null, help: 'two', pow: 'You may play one or two cards a turn' },
    ruff:   { name: 'Sunruff',   row: 0, curse: {}, ab: null, help: 'colour', pow: 'Two cards of one colour may touch' },
    lamp:   { name: 'Lampcurl',  row: 0, curse: {}, ab: null, help: 'four', pow: 'Everyone draws back to 4 cards' },
    ember:  { name: 'Embertail', row: 0, curse: {}, ab: null, help: 'number', pow: 'Two equal numbers may touch' },
    snow:   { name: 'Snowmaul',  row: 0, curse: {}, ab: null, once: 'snow', pow: 'Everyone loses the top card of their deck' },
    eye:    { name: 'Lone Eye',  row: 0, curse: {}, ab: null, once: 'eye', pow: 'Two cards leave the rows' },
    pond:   { name: 'Pondshell', row: 0, curse: {}, ab: null, once: 'pond', pow: 'One Prism leaves the River pile' },
    cat:    { name: 'The Cat',    row: 0, curse: {}, ab: null, pow: 'Keeps one Gem for later' },   // M3
    clay:   { name: 'Claybound', row: 0, curse: {}, ab: null, once: 'clay', pow: 'Takes the Gem of another Sleeper' },
    c1: { name: 'Clay One', row: 2, curse: {}, ab: null, pow: 'Brings a Gem' }, c2: { name: 'Clay Two', row: 2, curse: {}, ab: null, pow: 'Brings a Gem' }, c3: { name: 'Clay Three', row: 2, curse: {}, ab: null, pow: 'Brings a Gem' }   // M1
  };
  var FAMILIES = [['ash', 'salt', 'crown', 'fox'], ['lantern', 'bones', 'brew', 'count'], ['mirror', 'maze', 'coil', 'dust'], ['wind', 'ruff', 'lamp', 'ember'], ['snow', 'eye', 'pond', 'clay']];
  // Row rules (R18, L4). Neighbours never share a colour or a number on any of them.
  var RULES = {
    up: { name: 'Up', how: 'Each card must be higher than the one before.' }, down: { name: 'Down', how: 'Each card must be lower than the one before.' }, free: { name: 'Any', how: 'Any order.' },
    apart: { name: 'Apart', how: 'Numbers one step from each other may not touch, like 4 and 5.' }, ring: { name: 'Ring', how: 'Colours go round: red, blue, green, yellow, red. Purple stands in for any of them.' },
    edges: { name: 'Edges', how: 'Only 1, 2, 3, 4, 8 and 9.' }, odd: { name: 'Odd', how: 'Only 1, 3, 5, 7 and 9.' }, even: { name: 'Even', how: 'Only 2, 4, 6 and 8.' },
    stairs: { name: 'Stairs', how: 'Neighbours must be exactly one step apart, up or down.' }, lowring: { name: 'Low Ring', how: 'Only 1 to 5, and colours go round: red, blue, green, yellow.' },
    mirror: { name: 'Mirror', how: 'The numbers read the same from both ends.' }
  };
  var STD = ['apart', 'ring', 'edges', 'odd'], EXP = ['down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring'];
  var ROWS = [['ash', 'salt', 'crown'], ['lantern', 'bones', 'brew'], ['mirror', 'maze', 'coil']];
  // The set-up table (T1): per row its rule or stack and the family that sleeps there
  var SETUP = {
    A: { beginner: 'up0 down1 free2', standard: 'up0 down1 std2', expert: 'up0 exp1 exp2', pro: 'up0 exp2 exp4' },
    B: { beginner: 'ghost1 down2 free0', standard: 'ghost1 down2 std0', expert: 'ghost1 exp2 exp0', pro: 'ghost1 exp0 exp4' },
    C: { beginner: 'mirror2 free0 cbeg1', standard: 'mirror2 nine0 nine1', expert: 'mirror2 ninex0 ninex4', pro: 'mirror2 ninex3 ninex4' },
    D: { beginner: 'up3 down1 free2', standard: 'up3 down1 std2', expert: 'up3 exp1 exp2', pro: 'up3 exp2 exp4' },
    E: { beginner: 'up4 down1 free2', standard: 'up4 down1 std2', expert: 'up4 exp1 exp2', pro: 'up4 exp1 exp3' }
  };
  var STACKS = { std: STD, exp: EXP, cbeg: ['up', 'down', 'apart', 'ring'], nine: ['up', 'down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'free'], ninex: ['up', 'down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring'],
    egg: ['down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring', 'mirror'] };   // egg: F1s
  // C2: the 16 puzzles, rows top / middle / bottom, '.' = free
  var PUZZLES = [['r/r/r', 'b/b/b', 'g/g/g', 'y/y/y'], ['g./pr', 'y./pb', 'r./pg', 'b./py'], ['rg/gr', 'br/rb', 'yb/by', 'gy/yg'], ['b.p/.g./p.y', 'prp/..r/..p', '.yg/b.b/ry.', 'y.b/gpg/.r.']];
  // F5s: what five River cards can make (places: r b g y p = colours, P Prism, S skull, V purple skull, * any, 7 = 5 or 7, 3 = green 3, 8)
  var RIVER = { rv1: { name: 'Red, blue, green, yellow and any card', p: 'rbgy*' }, rv2: { name: 'Red, blue, green, yellow and purple', p: 'rbgyp' }, rv3: { name: 'Prism, skull, red, blue and any card', p: 'PSrb*' }, rv4: { name: 'Prism, skull, green, yellow and any card', p: 'PSgy*' },
    rkey: { name: 'Five cards of 5 or 7: a Key', p: '77777' }, rstar: { name: 'Two green 3 and three 8: a Star', p: '33888' }, rdisc: { name: 'Prism, purple skull, two purple and any card: the Doorkeeper stone', p: 'PVpp*' } };
  var KEYBONUS = { kprism: 'A Prism that stays in the River', kheart: 'A power card that brings back all Favors', kfree: 'The Any card, on a row at once', kriver: 'A Prism for the River pile' };   // F12s
  var GHOST = { keep: 'Keep: each number higher, one colour (purple fits any)', mist: 'Mist: the same number, no colour twice in a row',
    thorn: 'Thornwood: one colour (purple fits any), neighbours 3 or more apart', fair: 'Lantern Fair: any order' };
  var BRECIPES = { b4: { name: 'One 4', n: 1 }, b2: { name: 'Any two cards', n: 2 } };   // B7
  var RECIPES = {
    any2: { name: 'Any two cards', n: 2 }, any3: { name: 'Any three cards', n: 3 },
    col3: { name: 'Three of one colour', n: 3 }, dif3: { name: 'Three different colours', n: 3 }, n19: { name: 'One 1 or 9', n: 1 },
    pair: { name: 'A pair', n: 2 }, trip: { name: 'Three of a kind', n: 3 }, r159: { name: 'A 1, a 5 and a 9', n: 3 }
  };
  var STARS = { g13: 'Gem on Sleeper 1-3', g46: 'Gem on Sleeper 4-6', e9: 'Ninth Sleeper wakes', r159: 'The 1-5-9 Gem', lap4: 'Bottom row filled a 4th time', crown3: 'Third crown piece' };
  var STARS_B = { g13: STARS.g13, g46: STARS.g46, e9: STARS.e9, r159: STARS.r159, lap4: STARS.lap4 };   // K2
  var STARS_F = { g13: STARS.g13, g46: STARS.g46, e9: STARS.e9, rstar: 'Two green 3 and three 8 in the River', egg: 'The Egg opens' };   // F9s
  var STARS_AP = { e9: STARS.e9, r159: STARS.r159, lap4: STARS.lap4, crown3: STARS.crown3 };   // P1
  // M4: a title gives one player a gift or a limit (gf = what it switches on)
  var TITLES = {
    drifter: { name: 'Drifter', kind: 'gift', how: 'You start with 8 Drift cards in place of your own 1 to 5.' }, keeper: { name: 'Prism Keeper', kind: 'gift', how: 'You may play power cards face down as Prisms.', gf: { fdab: 1 } }, full: { name: 'Full Hands', kind: 'gift', how: 'You draw back to 4 cards.', fill: 4 },
    ember: { name: 'Red Heart', kind: 'gift', how: 'Your red cards are any colour and any number in a Gem.', gf: { redc: 1, redn: 1 } }, calm: { name: 'Still Water', kind: 'gift', how: 'You may play a blue 2, 4, 6 or 8 face down as a Prism.', gf: { fdblue: 1 } }, leaf: { name: 'Open Hand', kind: 'gift', how: 'You give green 1, 3, 5, 7 and 9 without a Favor.', gf: { godd: 1 } },
    sun: { name: 'Curse Breaker', kind: 'gift', how: 'Your yellow cards pass every curse.', gf: { yel: 1 } }, moon: { name: 'Dreamer', kind: 'gift', how: 'No gift and no limit, just a good name.' }, friend: { name: 'Kind Friend', kind: 'gift', how: 'You give cards without a Favor.', gf: { give: 1 } },
    quiet: { name: 'Quiet Friend', kind: 'limit', how: 'You give no signs: no signal stones and no hints.', gf: { mute: 1, nohint: 1 } }, plain: { name: 'Plain Hands', kind: 'limit', how: 'You may not play Prisms on the rows.', gf: { noprism: 1 } }, sealed: { name: 'Sealed Powers', kind: 'limit', how: 'Your power cards do nothing.', gf: { noab: 1 } },
    locked: { name: 'Locked Heart', kind: 'limit', how: 'You may not give cards.', gf: { nofav: 1 } }, two: { name: 'Two Choices', kind: 'limit', how: 'You draw back to 2 cards only.', fill: 2 }, stones: { name: 'Only Stones', kind: 'limit', how: 'You speak only with signal stones: no hints.', gf: { nohint: 1 } }
  };
  // M4: goals for all. o = a rule the goal changes (option goal); the others are noticed by themselves (goalsWon)
  var GOALS = {
    a1: { st: 'A', name: 'All for one', how: 'One player wins four Stars.' }, a5: { st: 'A', name: 'Fifth Star', how: 'Play on after the win: the same player wins a 5th Star.', o: 1 }, a6: { st: 'A', name: 'All six Stars', how: 'Play on after the win: the same player wins all six.', o: 1 }, a2: { st: 'A', name: 'Two Stars less', how: 'Two Stars leave the game at the start.', o: 1 },
    b1: { st: 'B', name: 'All for one', how: 'One player wins all four Keys.' }, bp: { st: 'B', name: 'Pure ghosts', how: 'No Prism ever lies on the top row.' }, b3: { st: 'B', name: 'Three bonuses', how: 'Fill every row four times, the top row last.' }, bf: { st: 'B', name: 'Busy Fair', how: 'At the Lantern Fair everybody must play two cards.', o: 1 },
    c1: { st: 'C', name: 'All for one', how: 'One player wins all four Keys.' }, cp: { st: 'C', name: 'Master maze', how: 'Win at level Pro.' }, cs: { st: 'C', name: 'Silent maze', how: 'Win without asking for a hint.' }, cb: { st: 'C', name: 'Pure shapes', how: 'No Prism, Mazehorn or Any card in a puzzle.' },
    d1: { st: 'D', name: 'All for one', how: 'One player wins all four Keys.' }, d7: { st: 'D', name: 'Light blows', how: 'No damage with an 8 or a 9.' }, dx: { st: 'D', name: 'Exact blows', how: 'Win every Key with exact damage.' }, dc: { st: 'D', name: 'Own colours', how: 'Every player wins the Key of their own colour.' },
    ep: { st: 'E', name: 'Deep hush', how: 'Win at level Pro.' }, es: { st: 'E', name: 'Total silence', how: 'Win without signal stones and hints.' }, et: { st: 'E', name: 'Good start', how: 'Everybody does their start task.' }
  };
  // M3: what a stone can do for the three Clay seats. c = growth points, the price on the printed record sheet (c 0 = the seat's starting step), need = grown before, g = a gift opened by a stored card, x = needs both stones
  var GROW = [
    { a1: { how: 'Draw 1 card', c: 0 }, a2: { how: 'Draw 2 cards', c: 1, need: 'a1' }, a3: { how: 'Draw them from the Drift deck too', c: 2, need: 'a2' }, give: { how: 'Give a card', c: 1 }, free: { how: 'Play a card past all curses', c: 1 }, other: { how: 'Store a card under another seat', c: 1 }, redc: { how: 'Red is any colour in a Gem', g: 1 }, redn: { how: 'Red is any number in a Gem', g: 1 }, four: { how: 'Four cards in hand make any Gem', g: 1 } },
    { b1: { how: 'Draw 2 cards', c: 1 }, give: { how: 'Give a card', c: 0 }, many: { how: 'Give any number of cards to one seat', c: 1, need: 'give' }, free: { how: 'Play a card past all curses', c: 1 }, river: { how: 'Take a River card', c: 2 }, pass: { how: 'Hand a stone to another seat', c: 1, x: 1 }, g159: { how: 'Give a green 1, 5 or 9 without a Favor', g: 1 }, blue2: { how: 'Two blue starting cards under the deck at set-up', g: 1 }, blues: { how: 'One blue stone more', g: 1 } },
    { c1: { how: 'Draw 2 Drift cards', c: 1 }, give: { how: 'Give a card', c: 2 }, free: { how: 'Play a card past all curses', c: 0 }, last: { how: 'Take the last card off a row', c: 1 }, face: { how: 'Play a card face down as a Prism', c: 2, x: 1 }, yel: { how: 'Yellow cards pass every curse', g: 1 }, fill: { how: 'Draw back to 4 cards in this chapter', g: 1, x: 1 }, pick: { how: 'Choose the Sleepers at set-up', g: 1 } }
  ];
  function newStory(level) { return { v: 1, level: level || 'beginner', at: 0, pts: 0, won: 0, lost: 0, score: {}, grown: [['a1'], ['give'], ['free']], tok: [0, 0, 0], store: [[], [], []], cat: 0 }; }
  function starSet(G) { if (!G.out) return starSet0(G); var o = {}, X = starSet0(G); for (var k in X) if (G.out.indexOf(k) < 0) o[k] = X[k]; return o; }
  function starSet0(G) { return G.mode === 'practice' ? {} : G.stage === 'F' ? STARS_F : G.stage ? STARS_B : G.plus ? STARS_AP : STARS; }

  function rng(G) { G.seed = (G.seed * 1103515245 + 12345) >>> 0; return ((G.seed >>> 8) & 0xffff) / 65536; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // R10: the published decks (publisher's own product page, rulebook pictures). Number + colour (r b g y p; by, rg = two colours), P = Prism.
  var DECKS = {
    ash: '3g 6r 6y 7r 8r 8r 9r', salt: '1b 2g 5b 5r 6b 7b 7b', crown: '1y 3r 4g 5y 8y 9y 9y', fox: '1g 1g 2b 3y 6g 7g 8g',
    lantern: '2g 2p 3p 6g 8g 9p P', bones: '1p 3y 4y 4p 7p 9y P', brew: '2b 3p 4b 5p 6p 7b 8p', count: '1r 3b 3g 3y 5r 8r P P',
    mirror: '1by 2g 3by 4by 6by 8by 8g', maze: '1r 2rg 4r 4rg 5rg 9r 9rg', coil: '2by 4b 5y 5by 7y 7by 9by', dust: '1rg 1b 3rg 5b 6rg 7rg 8rg',
    wind: 'Sr Sr Sr 1r 3b 6b 6g 9g', ruff: 'Sb Sb Sb 2b 2g 3g 8y 9y', lamp: 'Sg Sg Sg 4g 4r 5r 6y 7y', ember: 'Sy Sy Sy 3y 3b 5b 6r 9r'
  };
  var COLC = { r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'purple' };
  // the public list of a Sleeper's 8 cards; newGame shuffles them, so the order stays unknown
  function eternalDeck(id) {
    if (!DECKS[id]) return [];   // Drift and Clay Sleepers: 8 unknown cards of the Drift deck (N3)
    var out = ETERNALS[id].ab ? [{ id: id + '-ab', k: 'ab', ab: ETERNALS[id].ab, of: id }] : [];
    DECKS[id].split(' ').forEach(function (t, j) {
      out.push(t === 'P' ? { id: id + '-' + j, k: 'p' } : t[0] === 'S' ? { id: id + '-' + j, k: 's', c: [COLC[t[1]]] } : { id: id + '-' + j, k: 'n', n: +t[0], c: t.slice(1).split('').map(function (x) { return COLC[x]; }) });
    });
    return out;
  }
  function starter(color, tag) { var a = []; for (var n = 1; n <= 5; n++) a.push({ id: tag + color[0] + n, k: 'n', n: n, c: [color] }); return a; }

  // N3: the Drift deck, 1-9 in four colours and 4 Prisms (none at Pro, none in E+)
  function driftDeck(G) {
    if (G.drift) return G.drift;   // M3: the same deck for the Sleepers and the stones
    var a = [], pr = G.level === 'pro' || (G.stage === 'E' && G.plus) ? 0 : 4;
    SEATC.forEach(function (c) { for (var n = 1; n <= 9; n++) a.push({ id: 'd' + c[0] + n, k: 'n', n: n, c: [c] }); });
    for (var i = 0; i < pr; i++) a.push({ id: 'dp' + i, k: 'p' });
    return shuffle(G, a);
  }
  // N4: the Doorkeeper's cards
  function dkCards(tag, half, np) {
    var a = (half === 1 ? SEATC : COLS.concat(['purple'])).map(function (c, i) { return { id: tag + 's' + i, k: 's', c: [c] }; });
    (half === 1 ? ['pair', 'shuffle'].concat(np === 3 ? ['idle', 'idle'] : []) : ['trip', 'shuffle']).forEach(function (d, i) { a.push({ id: tag + 'd' + i, k: 'dk', dk: d }); });
    return a;
  }

  var BRIGHT = { 1: [0], 2: [2, 3], 3: [0, 1, 2], 4: [0, 1, 2, 3] };   // two players: green and yellow get furthest (measured), every other choice is open
  function newGame(o) {
    o = o || {}; var story = o.mode === 'story' ? clone(o.story || newStory(o.level)) : null, solo = o.mode === 'solo' || !!story, np = solo ? 3 : o.players || 4, stage = o.stage && o.stage !== 'A' ? o.stage : null, prac = o.mode === 'practice';
    var G = { v: 2, level: o.plus || prac || stage === 'F' ? 'beginner' : o.level || 'beginner', gentle: !!o.gentle, gone: [], seed: (o.seed >>> 0) || 1, np: np, turn: 0, cur: 0, seats: [], rows: [], woke: [], river: [], bonus: [], lastLight: true,
      discard: [], crown: [], stars: {}, used: {}, favors: 3, over: null, why: '', log: [], reveal: -1, decks: {}, asks: [], half: null, todo: [] };
    if (story) { G.story = story; G.sgo = { pts: story.pts, store: clone(story.store), tok: story.tok.slice(), cat: story.cat }; G.drift = null; G.drift = driftDeck(G); }   // sgo: what a lost try gives back
    if (o.goal && GOALS[o.goal] && GOALS[o.goal].o && GOALS[o.goal].st === (stage || 'A') && !prac && !story) { G.goal = o.goal; if (o.goal === 'a2') G.out = (o.out || shuffle(G, Object.keys(STARS))).slice(0, 2); }
    if (stage) { G.stage = stage; G.keys = 0; } if (o.plus) G.plus = 1; if (solo) G.solo = 1; if (prac) G.mode = 'practice';
    var spec = stage === 'F' ? ['up', 'egg', 'egg'] : SETUP[stage || 'A'][G.level].split(' '), fam = spec.map(function (s) { return +s.slice(-1); }), rule = spec.map(function (s) { return stage === 'F' ? s : s.slice(0, -1); }), RW, stacks = [];
    var three = function (f) { if (story && f === 1) return ['lantern', 'bones', 'count']; if (story && o.leave && o.leave[f] && story.grown[2].indexOf('pick') >= 0) return FAMILIES[f].filter(function (x) { return x !== o.leave[f]; }); var out = Math.floor(rng(G) * 4); return FAMILIES[f].filter(function (x, i) { return i !== out; }); };   // F4, T2
    if (!stage && !prac && !story && G.level === 'beginner') RW = ROWS;
    else if (story && !stage && G.level === 'beginner' && !o.leave) RW = [ROWS[0], ['lantern', 'bones', 'count'], ROWS[2]];   // M3: no Brewmother
    else if (stage === 'F') { var abc = [0, 1, 2].map(function (f) { return shuffle(G, three(f)); }); RW = [0, 1, 2].map(function (r) { return abc.map(function (a) { return a[r]; }); }); }   // F2s
    else RW = fam.map(function (f, r) { return prac && r === 2 ? ['c1', 'c2', 'c3'] : rule[r] === 'ghost' ? (story ? ['lantern', 'bones', 'count', 'cat'] : FAMILIES[1].slice()) : three(f); });
    if (rule[1] === rule[2] || /nine/.test(rule[1])) { var x8 = shuffle(G, STACKS[rule[1]].slice()); stacks[1] = x8.slice(0, 4); stacks[2] = x8.slice(4, 8); if (x8[8]) G.rowOut = x8[8]; }   // L3, T1, F1s
    else if (STACKS[rule[2]]) stacks[2] = shuffle(G, STACKS[rule[2]].slice());             // L2
    for (var r = 0; r < 3; r++) {                                                           // R6, L5; B1: the fourth Sleeper lies on the bonus space
      var R = { rule: stacks[r] ? stacks[r][0] : rule[r], cards: [], et: RW[r].slice(), lap: 0, closed: false, w: RW[r].length + 4 - (G.gentle ? 1 : 0) }; if (stacks[r]) R.stack = stacks[r]; G.rows.push(R);
    }
    var drift = null;
    RW.forEach(function (row) { row.forEach(function (id) {                                // R10, N3
      if (DECKS[id]) G.decks[id] = shuffle(G, eternalDeck(id).filter(function (c) { return !prac || c.k !== 'ab'; }));
      else if (id === 'cat') G.decks[id] = [];
      else { drift = drift || driftDeck(G); G.decks[id] = drift.splice(0, 8); }
    }); });
    var pro = G.level === 'pro', purple = function (tag, a) { return a.map(function (n) { return { id: tag + n, k: 'n', n: n, c: ['purple'] }; }); };
    if (stage === 'B') { G.bStage = null; G.bGem = null; G.ghost = shuffle(G, Object.keys(GHOST)); G.rows[0].ghost = G.ghost[0]; }   // B2, B5
    if (stage === 'B' || stage === 'C') G.purple = purple('ps', pro ? [2, 3, 4, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9]);   // N5, T3
    if (stage === 'C') { G.puz = { level: 0, stacks: [[], []] }; PUZZLES.forEach(function () { var a = shuffle(G, [0, 1, 2, 3]); G.puz.stacks[0].push(a[0]); G.puz.stacks[1].push(a[1]); }); }   // C3
    if (stage === 'D' || (stage === 'B' && G.plus)) G.gk = { hp: stage === 'D' ? 20 : null, keys: G.plus ? [10, 5, 0, 0] : [15, 10, 5, 0], n: 0, deck: shuffle(G, dkCards('k1', 1, np)).concat(shuffle(G, dkCards('k2', 2))) };   // D2, N4, P2, P4
    if (stage === 'D') G.white = [1, 2, 3, 4].map(function (i) { return { id: 'w' + i, k: 'w' }; });   // D12
    if (stage === 'F') { G.ghost = shuffle(G, Object.keys(GHOST)); G.dk = dkCards('k2', 2); G.kb = Object.keys(KEYBONUS); G.keyfrom = {}; G.stones = {}; G.usedr = {}; }
    if (pro) G.bonus = shuffle(G, purple('ps', [1, 5, 9]));                                // T3
    else if (!stage && G.plus) G.discard.push({ id: 'rp0', k: 'p', river: 1 });             // P1
    else for (var i = 0; i < (o.prisms != null ? o.prisms : 3); i++) G.bonus.push({ id: 'rp' + i, k: 'p', river: 1 });     // R8 (journey chapters may set fewer)
    if (o.favors != null) G.favors = o.favors;                                          // R9 (journey chapters may start with fewer)
    G.recipes = stage === 'F' ? ['any3', 'trip', 'r159'] : np === 3 ? ['col3', 'dif3', 'n19', 'pair', 'trip', 'r159'] : ['any2', 'any3', 'col3', 'dif3', 'n19', 'pair', 'trip', 'r159'];  // R5, R30, F4s
    var BR = o.bright && o.bright.length === np ? o.bright : BRIGHT[np], REST = [0, 1, 2, 3].filter(function (c) { return BR.indexOf(c) < 0; });   // F3s: which colours sit at the table
    for (var s = 0; s < np; s++) {
      var tt = o.title && s === 0 && !solo && !prac ? TITLES[o.title] : null, S = { color: story ? ['red', 'green', 'yellow'][s] : SEATC[s], ai: s > 0, discs: G.plus && stage === 'E' ? [null] : [null, null] }, deck, own3 = (o.dkdeck || []).indexOf(s) >= 0;
      if (stage === 'F') { var bc = BR[s]; S.color = SEATC[bc]; S.color2 = np === 2 ? SEATC[REST[s]] : null; S.bright = FAMILIES[3][bc]; S.help = ETERNALS[S.bright].help; S.own = []; deck = shuffle(G, eternalDeck(S.bright)); }   // F3s
      else {
        deck = shuffle(G, own3 ? purple('dk' + s, [1, 2, 3, 4, 5]) : starter(S.color, 's'));   // R2, N6
        if (np === 2) deck = deck.concat(shuffle(G, starter(SEATC[s + 2], 'x')).slice(3));  // R4
      }
      if (tt) { S.title = o.title; if (tt.gf) S.gf = clone(tt.gf); if (tt.fill) S.fill = tt.fill; if (o.title === 'drifter') { drift = drift || driftDeck(G); deck = drift.splice(0, 8); if (stage === 'F') G.drifted = deck.map(function (c) { return c.id; }); } }   // M4
      if (story) { S.st = 2; S.gf = {}; story.grown[s].forEach(function (k) { S.gf[k] = 1; }); if (S.gf.blues) S.st = 3; if (S.gf.blue2) deck = deck.concat(shuffle(G, starter('blue', 's')).slice(3)); deck = deck.filter(function (c) { return !stored(story, c.id); }); }   // M3
      else if (solo) { S.fill = s && stage !== 'F' ? 2 : 3; S.draws = stage === 'F' ? 1 : 2; }   // M2
      var f0 = (S.fill || 3) + (solo && S.help === 'four' ? 1 : 0); S.hand = deck.slice(0, f0); S.deck = deck.slice(f0);
      G.seats.push(S);
    }
    if (story) { ['bonus', 'purple', 'drift'].forEach(function (k) { if (G[k]) G[k] = G[k].filter(function (c) { return !stored(story, c.id); }); }); Object.keys(G.decks).forEach(function (k) { G.decks[k] = G.decks[k].filter(function (c) { return !stored(story, c.id); }); }); }   // stored cards stay out of the later chapters
    if (stage === 'E') {                                                                    // E4
      var gen = shuffle(G, (G.plus ? ['star', 'star', 'gem3', 'gem3', 'column', 'twin'] : ['star', 'star', 'gem3', 'gem3', 'late', 'column', 'hold', 'twin']).map(function (k, i) { return { id: 'tg' + i, t: k }; })), num = shuffle(G, [6, 7, 8, 9].map(function (n) { return { id: 'tn' + n, t: 'num', n: n }; }));
      G.seats.forEach(function (S, s) { S.tasks = [{ id: 'ts' + s, t: 'start', c: S.color }, num[s], gen[s]]; });
      if (story) G.seats.forEach(function (S) { S.tasks.shift(); });                        // M3: no start tasks
      G.tpile = np < 4 ? gen.slice(np) : []; G.tdone = []; G.kstep = { red: 0, blue: 0, green: 0, yellow: 0 };
    }
    G.cur = G.first = (o.first || 0) % np;
    return G;
  }

  function stored(y, id) { return y.store.some(function (a) { return a.some(function (c) { return c.id === id; }); }); }
  function gift(G, k) { var g = G.seats[G.cur].gf; return !!g && !!g[k]; }
  function passes(G, card) { return !!G.free || (gift(G, 'yel') && !!card.c && card.c.length === 1 && card.c[0] === 'yellow'); }   // M3, M4: no curse binds this card
  function un(c) { return c.o || c; }   // a card that lay face down is itself again
  // M4, M3: which hand cards may lie face down as a Prism
  function canFace(G, c) { return (gift(G, 'fdab') && (c.k === 'ab' || c.k === 'dk') && (G.stage || c.ab !== 'crown')) || (gift(G, 'fdblue') && c.k === 'n' && c.c.length === 1 && c.c[0] === 'blue' && c.n % 2 === 0); }
  // R31 with the gifts for red cards
  function recipeFor(G, rec, cards) {
    if (gift(G, 'redc') || gift(G, 'redn')) cards = cards.map(function (c) { return c.k !== 'n' || c.c.length > 1 || c.c[0] !== 'red' ? c : gift(G, 'redn') && /n19|pair|trip|r159|b4/.test(rec) ? { k: 'p' } : gift(G, 'redc') ? { k: 'n', n: c.n, c: COLS } : c; });
    return recipeOk(rec, cards);
  }
  var findIn = function (a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return i; return -1; };
  function cardCols(card, flip) { if (card.k !== 'n') return card.k === 's' ? card.c : []; return flip ? card.c.slice().reverse() : card.c; }
  function isPrism(card) { return card.k === 'p' || card.k === 'ab' || card.k === 'camp'; }   // on the Field a Mazehorn (R40) and the Hearth bonus card (R26) count as Prisms
  function isSkull(card) { return card.k === 's' || card.k === 'w'; }
  function curseHolders(G) { var a = G.woke.slice(), own = G.seats[G.cur].own; if (G.bStage) a.push({ id: G.bStage, gem: G.bGem, stage: 1 }); return own && own.length ? a.concat(own) : a; }   // B5, F7s
  function activeCurses(G) { return curseHolders(G).filter(function (w) { return !w.gem; }).map(function (w) { return ETERNALS[w.id].curse; }); }
  function hits(cu, card) {
    if (cu.prism) return card.k === 'p';
    if (card.k !== 'n' && card.k !== 's') return false;
    return !!((cu.n && card.k === 'n' && cu.n.indexOf(card.n) >= 0) || (cu.c && card.c.some(function (c) { return cu.c.indexOf(c) >= 0; })));
  }
  function cursed(G, card) { return !passes(G, card) && activeCurses(G).some(function (cu) { return hits(cu, card); }); }   // R21
  function cursedBy(w, card) { return hits(ETERNALS[w.id].curse, card); }
  // D13, F3s: is this help on? In stage F only the own Bright Sleeper of the player on turn helps
  function help(G, kind) { return G.stage === 'F' ? G.seats[G.cur].help === kind : !!G.stage && G.woke.some(function (w) { return !w.gem && ETERNALS[w.id].help === kind; }); }
  function fairOn(G) { return G.rows.some(function (row) { return row.rule === 'ghost' && row.ghost === 'fair' && !row.closed; }); }
  function twoCards(G) { return fairOn(G) || help(G, 'two'); }                              // B4, D13
  function mustTwo(G) { return (!!G.plus || G.goal === 'bf') && G.stage === 'B' && fairOn(G); }                  // P2
  function openSpaces(row) { return row.w - row.et.length - row.cards.length; }
  function openSkull(row) { for (var i = 0; i < row.cards.length; i++) if (isSkull(row.cards[i].card)) return i; return -1; }   // D6
  function skulls(row) { return row.cards.filter(function (x) { return isSkull(x.card); }).length; }
  function complete(row) { return openSpaces(row) <= 0 && !skulls(row); }                   // D9
  function wouldFill(row, i) { return i == null ? openSpaces(row) === 1 && !skulls(row) : openSpaces(row) === 0 && skulls(row) === 1; }   // the next card (on a skull: place i) completes the row
  function ruleOf(row) { return row.anyLap ? 'free' : row.rule; }                // R26: the Hearth bonus card frees the row for one lap
  // last number card of the row (left of place i) and how many Prisms lie after it (i = its place, -1 = none); a skull has no number
  function tail(row, at) { var k = 0; for (var i = (at == null ? row.cards.length : at) - 1; i >= 0; i--) { var c = row.cards[i].card; if (c.k === 'n') return { i: i, n: c.n, k: k }; if (isPrism(c)) k++; } return { i: -1, n: null, k: k }; }
  // L4 Ring: is there a start of the colour ring that fits every card? cols = per space: null (Prism, purple) or the colours it may show
  function ringOk(cards) {
    return [0, 1, 2, 3].some(function (s) { return cards.every(function (c, i) { return !c.c || c.c[0] === 'purple' || c.c.indexOf(SEATC[(s + i) % 4]) >= 0; }); });
  }
  // R18, R20, L4: why this card breaks the row's own rule, or null. at = place of a skull it covers (D8), else the next free space
  function ruleWhy(row, card, at) {
    var r = ruleOf(row), n = card.n, p = at == null ? row.cards.length : at, i = p - 1;
    if (card.k === 'n') {
      var T = tail(row, p);
      if (r === 'up') { var lo = (T.n || 0) + T.k; return n > lo ? null : { code: 'up', i: i, n: lo }; }
      if (r === 'down') { var hi = (T.n || 10) - T.k; return n < hi ? null : { code: 'down', i: i, n: hi }; }
      if (r === 'edges' && n > 4 && n < 8) return { code: 'edges' };
      if (r === 'odd' && n % 2 === 0) return { code: 'odd' };
      if (r === 'even' && n % 2) return { code: 'even' };
      if (r === 'lowring' && n > 5) return { code: 'low' };
      if (r === 'mirror') { var j = row.w - row.et.length - 1 - p, m = j >= 0 && j < p && row.cards[j].card; if (m && m.k === 'n' && m.n !== n) return { code: 'mirror', i: j, n: m.n }; }   // C1
      if (T.n != null) {
        var d = Math.abs(n - T.n);
        if (r === 'apart' && !T.k && d === 1) return { code: 'apart', i: i, n: T.n };
        if (r === 'stairs' && (d > T.k + 1 || (T.k + 1 - d) % 2)) return { code: 'stairs', i: i, n: T.n };
      }
    }
    if (r === 'ring' || r === 'lowring') { var cs = row.cards.map(function (x) { return x.card; }); cs[p] = card; if (!ringOk(cs)) return { code: 'ring', i: i }; }
    return null;
  }
  // how many cards in a row from place i show this colour at their touching edges (a two-colour card ends the run)
  function colourRun(cells, i, col, dir) { var n = 0; for (var j = i + dir; j >= 0 && j < cells.length; j += dir) { var cs = cardCols(cells[j].card, cells[j].flip); if (!cs.length || (dir < 0 ? cs[cs.length - 1] : cs[0]) !== col) break; n++; if (cs.length > 1) break; } return n; }
  // every placement rule but the curse: R17-R20, B3, D5, D8, D13. at = place of the covered skull, else the next free space
  function placeWhy(G, row, card, flip, at) {
    if (!row.cards.length && row.rule !== 'ghost') return ruleWhy(row, card, at);
    if (card.k === 'p' || card.k === 'camp') return null;                                   // R20
    var cells = row.cards, i = at == null ? cells.length : at, base = at == null ? null : cells[i].card, own = base && base.k === 's' ? base.c[0] : null;
    var mc = cardCols(card, flip), a = mc[0], b = mc[mc.length - 1], max = help(G, 'colour') ? 2 : 1, g = row.rule === 'ghost' && !row.anyLap ? row.ghost : null;
    if (g !== 'keep' && g !== 'thorn') {                                                    // R17, R19 edge colours; a skull's own colour always covers it
      var l = colourRun(cells, i, a, -1), rr = base ? colourRun(cells, i, b, 1) : 0;
      if (mc.length === 1 ? a !== own && 1 + l + rr > max : (a !== own && 1 + l > max) || (b !== own && 1 + rr > max)) return { code: 'edge', i: l ? i - 1 : i + 1 };
    } else {                                                                                // B3: one colour, purple stands in
      var set = null; cells.forEach(function (x, q) { if (set || q === i || !x.card.c || x.card.k === 'w') return; var cs = x.card.c.filter(function (c) { return c !== 'purple'; }); if (cs.length) set = cs; });
      if (set && a !== 'purple' && !mc.some(function (c) { return set.indexOf(c) >= 0; })) return { code: 'colour', i: i - 1 };
    }
    if (card.k !== 'n') return g ? null : ruleWhy(row, card, at);
    var L = i && cells[i - 1].card, T = tail(row, i);
    if (g === 'keep') return T.n != null && card.n <= T.n + T.k ? { code: 'up', i: i - 1, n: T.n + T.k } : null;
    if (g === 'mist') return T.n != null && card.n !== T.n ? { code: 'number', i: i - 1, n: T.n } : null;
    if (g === 'thorn') return L && L.k === 'n' && Math.abs(L.n - card.n) < 3 ? { code: 'near', i: i - 1, n: L.n } : null;
    if (L && L.k === 'n' && L.n === card.n) {                                               // R17; D13: two may touch, never three; C1: the two middle cards of the Mirror row
      var mid = !g && ruleOf(row) === 'mirror' && row.w - row.et.length - 1 - i === i - 1, L2 = i > 1 && cells[i - 2].card;
      if (!(help(G, 'number') && !(L2 && L2.k === 'n' && L2.n === card.n)) && !mid) return { code: 'same', i: i - 1 };
    }
    return g ? null : ruleWhy(row, card, at);
  }
  function ghostWhy(row, card, flip) { return placeWhy({ woke: [], seats: [{}], cur: 0 }, row, card, flip); }
  // R16-R21, D5, D7: can this card go on the next free space of this row with this orientation?
  function fieldOk(G, card, r, flip) {
    var row = G.rows[r]; if (!row || row.closed || openSpaces(row) <= 0) return false;
    if (card.k !== 'n' && card.k !== 'p' && card.k !== 's') return false;
    if (cursed(G, card)) return false;
    if (card.k !== 's' && openSkull(row) >= 0) return false;
    if (card.k === 'p') return true;                                    // R20
    if (flip && card.c.length < 2) return false;
    return !placeWhy(G, row, card, flip);
  }
  // D6, D8, D12: can this card cover the skull at place i?
  function coverOk(G, card, r, i, flip) { return !coverWhy(G, card, r, i, flip); }
  function coverWhy(G, card, r, i, flip) {
    var row = G.rows[r], cell = row && row.cards[i]; if (!cell || !isSkull(cell.card)) return { code: 'closed' };
    if (row.closed) return { code: 'closed' };
    if (card.k === 'w') return cell.card.k === 's' ? null : { code: 'blank' };
    if (card.k !== 'n' && card.k !== 'p') return { code: card.k === 's' ? 'skullon' : 'ab' };
    if (flip && !(card.c && card.c.length > 1)) return { code: 'flip' };
    var cw = curseWhy(G, card); if (cw) return cw;
    if (openSkull(row) !== i) return { code: 'first', i: openSkull(row) };
    if (card.k === 'n' && cell.card.k === 's' && card.c.indexOf(cell.card.c[0]) < 0) return { code: 'skullcolour', i: i };
    return placeWhy(G, row, card, flip, i);
  }
  function curseWhy(G, card) {
    if (passes(G, card)) return null;
    for (var wi = 0; wi < G.woke.length; wi++) if (!G.woke[wi].gem && cursedBy(G.woke[wi], card)) return { code: 'curse', w: wi };
    if (G.bStage && !G.bGem && cursedBy({ id: G.bStage }, card)) return { code: 'curse', w: 'B' };
    var own = G.seats[G.cur].own || []; for (var j = 0; j < own.length; j++) if (!own[j].gem && cursedBy(own[j], card)) return { code: 'curse', w: 'o' + j };
    return null;
  }
  // why fieldOk said no (for the table to show): {code, w|i|n} or null when the placement is legal
  function fieldWhy(G, card, r, flip) {
    var row = G.rows[r]; if (!row) return null;
    if (row.closed) return { code: 'closed' };
    if (card.k === 'ab' || card.k === 'dk') return { code: 'ab' };
    if (card.k === 'w') return { code: 'blank' };
    var cw = curseWhy(G, card); if (cw) return cw;
    if (card.k !== 's' && openSkull(row) >= 0) return { code: 'skull', i: openSkull(row) };   // D7
    return placeWhy(G, row, card, flip);
  }
  // R31: can these cards make this recipe?
  function recipeOk(rec, cards) {
    if (cards.some(isSkull)) return false;                                             // D10
    if (rec === 'b2') return cards.length === 2;                                       // B6
    if (rec === 'b4') return cards.length === 1 && (cards[0].k === 'p' || cards[0].n === 4);
    var R = RECIPES[rec]; if (!R || cards.length !== R.n) return false;
    if (/^any/.test(rec)) return true;
    if (cards.some(function (c) { return c.k !== 'n' && c.k !== 'p'; })) return false;
    var num = cards.filter(function (c) { return c.k === 'n'; });
    if (rec === 'n19') return cards[0].k === 'p' || cards[0].n === 1 || cards[0].n === 9;
    if (rec === 'pair' || rec === 'trip') return num.every(function (c) { return c.n === num[0].n; });
    if (rec === 'r159') { var ns = num.map(function (c) { return c.n; }); return ns.every(function (n, i) { return [1, 5, 9].indexOf(n) >= 0 && ns.indexOf(n) === i; }); }
    if (rec === 'col3') return COLS.some(function (col) { return num.every(function (c) { return c.c.indexOf(col) >= 0; }); });
    if (rec === 'dif3') {   // pick one colour per card, all different (prisms are free)
      var ok = false; (function go(i, seen) { if (ok) return; if (i === num.length) { ok = true; return; } num[i].c.forEach(function (col) { if (seen.indexOf(col) < 0) go(i + 1, seen.concat([col])); }); })(0, []);
      return ok;
    }
    return false;
  }
  // F5s: can five different River cards fill the five places?
  function riverFits(cards, id) {
    var P = RIVER[id].p, one = { r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'purple' };
    var fits = function (c, q) {
      if (q === '*') return true;
      if (q === 'S') return c.k === 's'; if (q === 'V') return c.k === 's' && c.c[0] === 'purple';
      if (c.k === 'p') return true; if (q === 'P') return false;
      if (one[q]) return (c.k === 'n' || c.k === 's') && c.c.indexOf(one[q]) >= 0;
      return c.k === 'n' && (q === '7' ? c.n === 5 || c.n === 7 : q === '8' ? c.n === 8 : c.n === 3 && c.c.indexOf('green') >= 0);
    };
    return (function go(i, used) { if (i === P.length) return true; for (var j = 0; j < cards.length; j++) if (used.indexOf(j) < 0 && fits(cards[j], P[i]) && go(i + 1, used.concat([j]))) return true; return false; })(0, []);
  }
  function gemTargets(G) { var t = []; G.woke.forEach(function (w, i) { if (!w.gem) t.push(i); }); (G.seats[G.cur].own || []).forEach(function (w, i) { if (!w.gem) t.push('o' + i); }); return t; }   // R29, F7s
  function gemAt(G, to) { return to === 'B' ? { id: G.bStage, gem: G.bGem } : typeof to === 'string' ? G.seats[G.cur].own[+to[1]] : G.woke[to]; }

  // ---- puzzles (C2-C6) and columns (E6)
  var COLK = { r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'purple' };
  function cellFits(x, q, strict) { return !!x && (x.card.k === 'n' ? x.card.c.indexOf(COLK[q]) >= 0 : !strict && isPrism(x.card)); }
  // every placement of the pattern: {cells, col, got = matched cells, bad = cells with a wrong card}
  function placements(G, str) {
    var P = str.split('/'), w = P[0].length, out = [], mx = Math.max(G.rows[0].cards.length, G.rows[1].cards.length, G.rows[2].cards.length);
    for (var dr = 0; dr + P.length <= 3; dr++) for (var dc = 0; dc < mx; dc++) {
      var cells = []; for (var a = 0; a < P.length; a++) for (var b = 0; b < w; b++) if (P[a][b] !== '.') cells.push([dr + a, dc + b, P[a][b]]);
      out.push({ cells: cells, col: dc });
    }
    return out;
  }
  function puzzleAt(G, str, r, col, strict) {
    var hit = placements(G, str).filter(function (p) { return p.cells.some(function (c) { return c[0] === r && c[1] === col; }) && p.cells.every(function (c) { return cellFits(G.rows[c[0]].cards[c[1]], c[2], strict); }); })[0];
    return hit ? hit.cells : null;
  }
  function faceUp(G) { var L = G.puz && G.puz.level; return !G.puz || L > 3 ? [] : [0, 1].map(function (s) { return PUZZLES[L][G.puz.stacks[s][L]]; }); }
  // P3: both puzzles of the level at once, the first left of the second, number cards only
  function bothPuzzles(G, r, col) {
    var F = faceUp(G).map(function (str) { return placements(G, str).filter(function (p) { return p.cells.every(function (c) { return cellFits(G.rows[c[0]].cards[c[1]], c[2], true); }); }); }), out = null;
    if (F.length) F[0].forEach(function (a) { F[1].forEach(function (b) { if (!out && a.col < b.col) { var all = a.cells.concat(b.cells); if (all.some(function (c) { return c[0] === r && c[1] === col; })) out = all; } }); });
    return out;
  }
  // for the teammates: how much a card on this place helps a face-up puzzle (99 = makes it)
  function puzzleScore(G, r, card, flip) {
    var row = G.rows[r], at = openSkull(row), col = at >= 0 ? at : row.cards.length, old = row.cards[col], best = 0, strict = !!G.plus; row.cards[col] = { card: card, flip: flip };
    if (strict && bothPuzzles(G, r, col)) best = 99;
    else faceUp(G).forEach(function (str) { placements(G, str).forEach(function (p) {
      if (best > 90 || !p.cells.some(function (c) { return c[0] === r && c[1] === col; })) return;
      var got = 0; for (var i = 0; i < p.cells.length; i++) { var c = p.cells[i], x = G.rows[c[0]].cards[c[1]]; if (!x) { if (G.rows[c[0]].closed || c[1] >= G.rows[c[0]].w - G.rows[c[0]].et.length) return; continue; } if (!cellFits(x, c[2], strict)) return; got++; }
      best = Math.max(best, got === p.cells.length && !strict ? 99 : got);
    }); });
    if (old) row.cards[col] = old; else row.cards.length = col;
    return best;
  }

  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function mayOwn(G) { var S = G.seats[G.cur]; return !!S.own && S.own.length < (G.np === 2 ? 2 : 1); }   // F7s
  function wakes(G, out, base, ids) { ids.forEach(function (e) { out.push(mix(base, { wake: e })); if (mayOwn(G)) out.push(mix(base, { wake: e, own: true })); }); }
  // a card that lands on row r: which Sleeper wakes, where the Any card goes (R22, R26)
  function expand(G, out, base, r, full) {
    var row = G.rows[r];
    if (full && row.et.length) wakes(G, out, base, row.et.length > 1 ? row.et.filter(function (e) { return e !== 'cat'; }) : row.et);
    else if (full && r === 0 && G.stage !== 'B' && !(G.rows[1].closed && G.rows[2].closed)) [1, 2].forEach(function (b) {   // R26: where the Hearth bonus card goes
      var B = G.rows[b]; if (B.closed) return;
      if (campFills(B) && B.et.length) wakes(G, out, mix(base, { bonusRow: b }), B.et);
      else out.push(mix(base, { bonusRow: b }));
    });
    else out.push(base);
  }
  function campFills(B) { var i = openSkull(B); return wouldFill(B, i < 0 ? null : i); }
  function drawMoves(G) { return G.story ? (G.half ? [] : storyMoves(G)) : G.solo ? G.seats.map(function (S, s) { return s; }).filter(function (s) { return canDraw(G, s); }).map(function (s) { return { t: 'draw', seat: s }; }) : []; }   // M2
  // M3: what the stones of the seat on turn can do now (free, before the action), and the three new actions
  function storyMoves(G) {
    var S = G.seats[G.cur], g = S.gf, out = [], n = S.st, me = G.cur, st = function (a, x) { x = x || {}; x.t = 'st'; x.a = a; out.push(x); }, mates = [0, 1, 2].filter(function (s) { return s !== me; });
    if (n > 0) {
      var own = S.deck.length, dr = G.drift.length, k = g.a2 || g.b1 ? 2 : g.a1 ? 1 : 0;
      if (k) for (var d = 0; d <= (g.a3 ? k : 0); d++) if (dr >= d && (own >= k - d ? own : 0) + d > 0 && (own >= k - d || (!d && own))) st('draw', { own: Math.min(own, k - d), drift: d });
      if (g.c1 && dr) st('draw', { own: 0, drift: Math.min(2, dr) });
      if (g.give && !g.many) S.hand.forEach(function (c) { mates.forEach(function (s) { st('give', { cards: [c.id], to: s }); }); });
      if (g.many) for (var b = 1; b < 1 << Math.min(5, S.hand.length); b++) mates.forEach(function (s) { st('give', { cards: S.hand.filter(function (c, i) { return b >> i & 1; }).map(function (c) { return c.id; }), to: s }); });
      if (g.free && !G.free && activeCurses(G).length) st('free');
      if (g.river) G.river.forEach(function (c) { if (c.id !== 'kprism') st('river', { take: c.id }); });
      if (g.pass && n > 1) mates.forEach(function (s) { st('pass', { to: s }); });
      if (g.last) G.rows.forEach(function (row, r) { var x = row.cards[row.cards.length - 1]; if (x && x.card.k !== 'camp' && !row.closed) st('last', { row: r }); });
      if (g.fill && n > 1 && !S.fill) st('fill');
    }
    if (g.face && n > 1) S.hand.forEach(function (c) { for (var r = 0; r < 3; r++) if (!isSkull(c) && c.k !== 'p' && fieldOk(G, { id: c.id, k: 'p' }, r, false)) expand(G, out, { t: 'field', card: c.id, row: r, flip: false, fd: 1, stones: 2 }, r, wouldFill(G.rows[r])); });
    if (!S.put) S.hand.forEach(function (c) { if (c.k !== 'n' && c.k !== 'p') return; (g.other ? [0, 1, 2] : [me]).forEach(function (s) { var A = G.story.store[s]; if (A.every(function (x) { return x.k === 'p' || c.k === 'p' || x.n === c.n; })) out.push({ t: 'store', card: c.id, seat: s }); }); });
    var tg = gemTargets(G);
    if (/[CDE]/.test(G.stage || '') && !G.story.cat) tg.forEach(function (w) { out.push({ t: 'extra', from: 'cat', to: w }); });
    if (S.xgem) tg.forEach(function (w) { out.push({ t: 'extra', from: 'own', to: w }); });
    return out;
  }
  function freeMove(m) { return m.t === 'draw' || m.t === 'st'; }   // these do not use up the turn
  function gemsDone(G) { return !G.story || (Object.keys(G.used).length >= 6 && (G.stage !== 'E' || (G.woke.length === 9 && !gemTargets(G).length))); }   // M3
  function canDraw(G, s) { return !!G.solo && !G.story && G.seats[s].draws > 0 && G.seats[s].deck.length > 0; }
  // the open choice of the player on turn (star card, Key bonus, River recipe ...)
  function askMoves(G) {
    var a = G.asks[0], P = function (v, x) { return mix({ t: 'pick', k: a.k, v: v }, x || {}); }, out = [];
    if (a.k === 'star') return G.purple.map(function (c) { return P(c.n); });               // B7
    if (a.k === 'dk') return G.dk.map(function (c) { return P(c.id); });                    // F10s
    if (a.k === 'keybonus') return G.kb.map(function (k) { return P(k); });                 // F12s
    if (a.k === 'colour') return SEATC.filter(function (c) { return !G.stones[c]; }).map(function (c) { return P(c); });   // F8s
    if (a.k === 'clay') return gemTargets(G).filter(function (i) { return !/^c\d/.test(G.woke[i].id); }).map(function (i) { return P(i); });   // M1
    if (a.k === 'task') return G.tpile.map(function (x) { return P(x.id); });               // M2
    if (a.k === 'free') {                                                                   // F12s: the Any card on any open row
      G.rows.forEach(function (row, r) { if (row.closed) return; if (campFills(row) && row.et.length) wakes(G, out, P(r), row.et); else out.push(P(r)); });
      return out;
    }
    if (a.k === 'river') {                                                                  // F5s
      Object.keys(RIVER).forEach(function (id) {
        if (G.usedr[id] || !riverFits(G.river, id)) return;
        if (/^rv/.test(id)) gemTargets(G).forEach(function (to) { out.push(P(id, { to: to })); });
        else if (id !== 'rdisc' || SEATC.some(function (c) { return !G.stones[c]; })) out.push(P(id));
      });
      return out.concat([P('none')]);
    }
    return out;
  }
  // all legal moves for the active player (R12)
  function legalMoves(G) {
    if (G.over) return [];
    ensure(G);
    if (G.asks.length) return askMoves(G);
    var out = turnMoves(G);
    if (!G.half && mustTwo(G)) out = out.filter(function (m) {                               // P2: only first cards that leave a second one
      if (['field', 'cover', 'river'].indexOf(m.t) < 0) return true;
      var H = clone(G); applyCard(H, m); return turnMoves(H).length > 0;
    });
    return out.concat(drawMoves(G));
  }
  function turnMoves(G) {
    var S = G.seats[G.cur], out = [], seen = {}, act = !G.half;
    S.hand.forEach(function (card) {
      if (!isSkull(card) || (card.k === 's' && G.kprism)) if (act || G.river.length < 5) out.push({ t: 'river', card: card.id });   // R27, B4, D10, F6s
      if (card.k === 'n' || card.k === 'p' || card.k === 's') {
        if (!(card.k === 'p' && gift(G, 'noprism'))) for (var r = 0; r < 3; r++) [false, true].forEach(function (flip) {
          if (fieldOk(G, card, r, flip)) expand(G, out, { t: 'field', card: card.id, row: r, flip: flip }, r, card.k !== 's' && wouldFill(G.rows[r]));
        });
      } else if (act && card.k !== 'w') abilityMoves(G, card).forEach(function (m) { out.push(m); });
      if (S.gf && canFace(G, card)) {                                                         // M4: face down as a Prism
        var fc = { id: card.id, k: 'p' }; for (var f = 0; f < 3; f++) if (fieldOk(G, fc, f, false)) expand(G, out, { t: 'field', card: card.id, row: f, flip: false, fd: 1 }, f, wouldFill(G.rows[f]));
        G.rows.forEach(function (row, q) { var i = openSkull(row); if (i >= 0 && coverOk(G, fc, q, i, false)) expand(G, out, { t: 'cover', card: card.id, row: q, idx: i, flip: false, fd: 1 }, q, wouldFill(row, i)); });
      }
      if (card.k !== 's' && !(card.k === 'p' && gift(G, 'noprism'))) G.rows.forEach(function (row, q) { row.cards.forEach(function (x, i) {   // D6, D12
        if (isSkull(x.card)) [false, true].forEach(function (flip) { if (coverOk(G, card, q, i, flip)) expand(G, out, { t: 'cover', card: card.id, row: q, idx: i, flip: flip }, q, card.k !== 'w' && wouldFill(row, i)); });
      }); });
      if ((G.favors > 0 || G.mode === 'practice' || freeGive(G, card)) && !gift(G, 'nofav') && act) for (var s = 0; s < G.np; s++) if (s !== G.cur) out.push({ t: 'give', card: card.id, to: s });   // R33, M1
    });
    var tg = G.mode === 'practice' ? [] : gemTargets(G), bOpen = G.bStage && !G.bGem && G.bStage !== 'cat';
    if (G.story && G.stage === 'E' && !tg.length && G.woke.length === 9 && G.story.cat) tg = ['C'];   // M3: the last Gem may go to the Cat
    if (act && (tg.length || bOpen)) {                                                      // R29, B6
      var H = S.hand, combos = [];
      for (var a = 0; a < H.length; a++) { combos.push([a]); for (var b = a + 1; b < H.length; b++) { combos.push([a, b]); for (var c = b + 1; c < H.length; c++) combos.push([a, b, c]); } }
      if (H.length === 4 && gift(G, 'four')) combos.push([0, 1, 2, 3]);
      combos.forEach(function (cb) {
        var cards = cb.map(function (i) { return H[i]; });
        G.recipes.forEach(function (rec) {
          if (G.used[rec] || !(recipeFor(G, rec, cards) || (cards.length === 4 && gift(G, 'four')))) return;
          var key = rec + ':' + cards.map(function (c) { return c.id; }).sort().join(',');
          if (seen[key]) return; seen[key] = 1;
          tg.forEach(function (w) { out.push({ t: 'gem', rec: rec, cards: cards.map(function (c) { return c.id; }), to: w }); });
        });
        if (bOpen) ['b4', 'b2'].forEach(function (rec) {
          var key = rec + ':' + cards.map(function (c) { return c.id; }).sort().join(',');
          if (seen[key] || !recipeOk(rec, cards)) return; seen[key] = 1;
          out.push({ t: 'gem', rec: rec, cards: cards.map(function (c) { return c.id; }), to: 'B' });
        });
      });
    }
    if (G.half && !G.half.must) out.push({ t: 'stop' });                                    // B4
    return out;
  }
  function freeGive(G, c) { return gift(G, 'give') && !G.story ? true : c.k === 'n' && c.c.length === 1 && c.c[0] === 'green' && ((gift(G, 'godd') && c.n % 2 === 1) || (gift(G, 'g159') && [1, 5, 9].indexOf(c.n) >= 0)); }   // M3, M4
  function abilityMoves(G, card) {
    var out = [], m = function (x) { x.t = 'ab'; x.card = card.id; out.push(x); };
    if (gift(G, 'noab')) { m({ off: 1 }); return out; }                                     // M4
    if (card.k === 'dk') {                                                                  // F10s
      if (card.dk === 'shuffle') m({}); else if (card.dk === 'trip' && !G.used.trip) gemTargets(G).forEach(function (w) { m({ rec: 'trip', to: w }); });
      return out;
    }
    switch (card.ab) {
      case 'crown': m({}); break;
      case 'lantern': case 'bones': case 'heart': m({}); break;
      case 'brew': gemTargets(G).forEach(function (w) {
        G.recipes.forEach(function (rec) { if (!G.used[rec] && rec !== 'r159') m({ rec: rec, to: w }); });
        if (G.stage === 'F') ['rv1', 'rv2', 'rv3', 'rv4'].forEach(function (rec) { if (!G.usedr[rec]) m({ rec: rec, to: w }); });   // F5s
      }); break;
      case 'mirror':
        if (G.level === 'pro') G.discard.forEach(function (c) { if (c.k === 'p' || (c.k === 'n' && c.c[0] === 'purple')) m({ back: c.id }); });   // T3
        else if (G.discard.some(function (c) { return c.k === 'p'; })) m({});
        break;
      case 'maze': G.rows.forEach(function (row, r) { row.cards.forEach(function (x, i) { if (x.card.k !== 'camp') m({ row: r, idx: i }); }); }); break;   // R40, D11: closed rows too, no curse stops it
      case 'coil':   // exactly two River cards, wherever they lie; one only when the River holds just one
        var rv = G.river.filter(function (c) { return c.id !== 'kprism'; });
        if (rv.length === 1) m({ take: [rv[0].id] });
        else rv.forEach(function (a, i) { rv.slice(i + 1).forEach(function (b) { m({ take: [a.id, b.id] }); }); });
        break;
      case 'dust':   // F3: every mix of decks, 3 cards or as many as there are
        var left = G.seats.map(function (S) { return S.deck.length; }), n = Math.min(3, left.reduce(function (a, b) { return a + b; }, 0));
        if (n) (function go(from, d) { if (d.length === n) { m({ draw: d }); return; } for (var s = from; s < G.np; s++) if (d.filter(function (x) { return x === s; }).length < left[s]) go(s, d.concat([s])); })(0, []);
        break;
    }
    return out;
  }
  function isLegal(G, mv) {
    var L = legalMoves(G);
    for (var i = 0; i < L.length; i++) {
      var x = L[i]; if (x.t !== mv.t || x.card !== mv.card) continue;
      if (mv.t === 'gem') { if (x.rec === mv.rec && x.to === mv.to && x.cards.slice().sort().join() === mv.cards.slice().sort().join()) return x; continue; }
      if (mv.t === 'ab' && mv.take) { if (x.take && x.take.slice().sort().join() === mv.take.slice().sort().join()) return mix(x, { take: mv.take }); continue; }
      var ok = !(mv.own && !x.own) && !mv.fd === !x.fd; for (var k in x) if (mv[k] !== undefined && JSON.stringify(mv[k]) !== JSON.stringify(x[k])) ok = false;   // what the caller left out is taken from the first move that fits
      if (ok && !(x.own && !mv.own)) return x;
    }
    return null;
  }

  // ---- Stars, Keys, tasks
  function nStars(G) { return Object.keys(G.stars).length; }
  function star(G, k) {
    if (G.stars[k] || !starSet(G)[k]) return;
    G.stars[k] = G.turn + 1; G.log.push({ ev: 'star', k: k }); if (G.story && Object.keys(G.stars).length <= 4) G.story.pts++;   // M3: a Star is also a growth point, 4 in a chapter at most
     var n = nStars(G);
    if (G.stage === 'E') {                                                                  // E3, E5, E6, P5
      if (G.plus) { if (n === 2 || n === 3) G.favors = 3; else if (n >= 4) showHands(G); } else if (n >= 3) showHands(G);
      doTask(G, function (x) { return x.t === 'star'; });
      G.todo.push({ f: 'starN', n: n });
    } else if (G.stage) starGift(G, k);
    if (G.stage === 'F' && n >= 4) keyFrom(G, 'stars');                                     // F9s
  }
  function starGift(G, k) {   // K3: the Star Bonus of the stage, for the player whose turn it is
    if (G.purple) { if (G.purple.length > G.asks.filter(function (a) { return a.k === 'star'; }).length) G.asks.push({ k: 'star' }); }   // B7
    else if (G.white) { if (G.white.length) { var w = G.white.pop(); G.seats[G.cur].hand.push(w); G.log.push({ ev: 'white', seat: G.cur, card: w.id }); } }   // D12
    else if (G.dk && G.dk.length > G.asks.filter(function (a) { return a.k === 'dk'; }).length) G.asks.push(k === 'egg' ? { k: 'dk', egg: 1 } : { k: 'dk' });   // F10s
  }
  function showHands(G) {   // R36; M2: alone, every seat draws a card instead
    if (!G.solo) { G.reveal = G.turn; return; }
    G.seats.forEach(function (S) { if (S.deck.length) S.hand.push(S.deck.shift()); });
  }
  function keyFrom(G, why) {                                                                // F4s, F5s, F8s, F9s, F12s
    if (G.keyfrom[why]) return; G.keyfrom[why] = 1; G.keys++; G.log.push({ ev: 'fkey', why: why });
    if (G.keys < 4) G.asks.push({ k: 'keybonus' });
  }
  function setStone(G, col, who) { if (G.stones[col] !== 'seat') G.stones[col] = who; if (SEATC.every(function (c) { return G.stones[c]; })) keyFrom(G, 'stones'); }   // F8s
  function canStone(G) { return !G.solo && !(G.stage === 'E' && !nStars(G)); }              // E3
  function tasksOpen(G) { return !!G.solo || nStars(G) >= 2; }
  // E6: finish the open tasks that fit; P5: a player does the tasks of the one after them
  function doTask(G, test, seat) {
    var s = seat != null ? seat : G.plus ? (G.cur + 1) % G.np : G.cur;
    G.seats[s].tasks.filter(test).map(function (x) { return x.id; }).forEach(function (id) { var i = findIn(G.seats[s].tasks, id); if (i >= 0) taskDone(G, s, i); });
  }
  function taskDone(G, s, i) {                                                              // E7
    var S = G.seats[s], x = S.tasks.splice(i, 1)[0], free = SEATC.filter(function (c) { return !G.seats.some(function (T) { return T.color === c; }); });
    var home = function (c) { return G.kstep[c] >= 2; }, col = !home(S.color) ? S.color : free.filter(function (c) { return !home(c); })[0];
    G.tdone.push({ seat: s, task: x }); if (col) G.kstep[col]++; G.log.push({ ev: 'task', seat: s, task: x, key: col || null, step: col ? G.kstep[col] : 0 });
    var drop = function (T) { T.tasks = T.tasks.filter(function (y) { return G.plus && y.t === 'start'; }); };
    if (G.np === 4) { if (home(S.color)) drop(S); }
    else {
      if (G.tpile.length && (G.np === 2 || (home(S.color) && !S.drew))) { S.drew = 1; if (G.solo) G.asks.push({ k: 'task', seat: s }); else S.tasks.push(G.tpile.shift()); }
      if (free.every(home)) G.seats.forEach(function (T) { if (home(T.color)) drop(T); });
    }
    G.keys = SEATC.filter(home).length;
  }
  function hasStart(S) { return S.hand.some(function (c) { return c.k === 'n' && c.n <= 5 && c.c.indexOf(S.color) >= 0; }); }   // E5
  function starN(G, n) {                                                                    // after the whole move, before the refill
    if (G.plus) {                                                                           // P5
      if (n !== 4) return;
      if (G.keys >= 4 && G.seats.every(hasStart)) G.won = 1; else lose(G, G.keys < 4 ? 'The 4th Star came before all Keys were home.' : 'The 4th Star came, but someone had no 1 to 5 of their colour.');
      return;
    }
    G.seats.forEach(function (S, s) {
      if ((n === 2 || n === 4) && S.hand.some(function (c) { return c.k === 'p'; })) doTask(G, function (x) { return x.t === 'hold'; }, s);
      if ((n === 3 || n === 4) && hasStart(S)) doTask(G, function (x) { return x.t === 'start'; }, s);
    });
  }

  function take(S, id) { var i = findIn(S.hand, id); return S.hand.splice(i, 1)[0]; }
  function ensure(G) { if (!G.asks) G.asks = []; if (!G.todo) G.todo = []; if (G.half === undefined) G.half = null; }   // old saves
  function toRiver(G, cards, half) {                                                        // R28, R32
    cards.forEach(function (c) { G.river.push(c); });
    if (G.river.length >= 5) { if (half) half.fin.push({ f: 'river' }); else riverPayout(G); }   // B4: a half turn pays out after its second card
  }
  function riverPayout(G) {
    if (G.stage === 'F') { G.asks.push({ k: 'river' }); if (askMoves({ __proto__: G, asks: [{ k: 'river' }] }).length > 1) { G.todo.unshift({ f: 'river' }); return; } G.asks.pop(); }   // F5s
    riverClear(G);
  }
  function riverClear(G) {
    var S = G.seats[G.cur];
    if (G.bonus.length) { var p = G.bonus.pop(); S.hand.push(p); G.log.push({ ev: 'prism', seat: G.cur }); }
    else if (G.wyrm) G.log.push({ ev: 'dry' });                                             // F11s
    else { G.lastLight = false; lose(G, 'The River ran dry: the Last Light was taken.'); }
    var stay = G.river.filter(function (c) { return c.id === 'kprism'; });                   // F6s
    G.discard = G.discard.concat(G.river.filter(function (c) { return c.id !== 'kprism'; })); G.river = stay;
  }
  function lose(G, why) { if (!G.lost) { G.lost = why; } }
  function giveGem(G, rec, to) {
    G.log.push({ ev: 'gem', rec: rec, to: to });
    if (to === 'B') { G.bGem = rec; return; }                                               // B6: the Stage card recipes are reusable
    if (RIVER[rec]) G.usedr[rec] = 1; else if (rec !== 'cat' && rec !== 'own') G.used[rec] = 1; if (to === 'C') return;   // M3
    gemAt(G, to).gem = rec;
    if (typeof to === 'number') {
      if (to <= 2) star(G, 'g13'); else if (to <= 5) star(G, 'g46');                       // R42, R43
      if (G.stage === 'E') { if (to >= 6 && to <= 8) doTask(G, function (x) { return x.t === 'late'; }); if (/col3|dif3|trip/.test(rec)) doTask(G, function (x) { return x.t === 'gem3'; }); }
    }
    if (rec === 'r159') star(G, 'r159');                                                   // R45
    if (G.stage === 'F' && G.recipes.every(function (r) { return G.used[r]; })) keyFrom(G, 'gems');   // F4s
  }
  function used(G, x) { (x.card.k === 'camp' ? G.gone : G.discard).push(un(x.card)); (x.under || []).forEach(function (c) { G.discard.push(c); }); }
  function finishRow(G, r, mv) {
    var row = G.rows[r], S = G.seats[G.cur];
    if (row.et.length) {                                                                  // R22-R25
      var id = mv.wake && row.et.indexOf(mv.wake) >= 0 ? mv.wake : row.et[0], own = false;
      row.et.splice(row.et.indexOf(id), 1);
      if (G.stage === 'B' && (FAMILIES[1].indexOf(id) >= 0 || id === 'cat')) {                              // B5: Key; the old Stage card Sleeper moves to the Waking line, curse back on
        if (G.bStage) G.woke.push({ id: G.bStage, gem: null, by: G.bBy });
        G.bStage = id; G.bGem = null; G.bBy = G.cur; G.keys++; G.log.push({ ev: 'key', id: id });
      } else if (mv.own && mayOwn(G)) { S.own.push({ id: id, gem: null }); own = true; }   // F7s
      else G.woke.push({ id: id, gem: null, by: G.cur });
      S.deck = S.deck.concat(G.decks[id]); G.decks[id] = [];
      row.cards.forEach(function (x) { used(G, x); }); row.cards = []; row.lap++; row.anyLap = false;
      if (row.stack) row.rule = row.stack[row.lap] || row.rule;                              // L2, L3: the next row card turns up
      G.log.push(own ? { ev: 'wake', id: id, seat: G.cur, row: r, own: true } : { ev: 'wake', id: id, seat: G.cur, row: r });
      if (row.ghost) row.ghost = G.ghost[row.lap] || row.ghost;                              // B2: next Ghost Quarter card turns up
      if (!row.et.length && row.w > 7 - (G.gentle ? 1 : 0)) row.closed = true;               // B1, F11s: no lap after the fourth Sleeper
      if (!row.et.length && G.mode === 'practice') row.closed = true;                        // M1
      if (own) setStone(G, S.own.length > 1 ? S.color2 : S.color, 'seat');
      if (G.woke.length === 9) star(G, 'e9');                                              // R44
      if (ETERNALS[id].once) driftWake(G, id, r, own);                                     // E2
      if (/^c\d/.test(id) && askMoves({ __proto__: G, asks: [{ k: 'clay' }] }).length) G.asks.push({ k: 'clay' });   // M1
    } else {                                                                                // R26
      row.lap = 4; row.closed = true; G.log.push({ ev: 'closed', row: r });   // its cards stay on the table
      if (r === 2 && G.stage === 'F') { star(G, 'egg'); G.todo.push({ f: 'egg' }); }        // F11s
      else if (r === 2) star(G, 'lap4');                                                     // R46
      if (r === 1) G.favors = 3;
      var b = mv.bonusRow != null && !G.rows[mv.bonusRow].closed ? mv.bonusRow : !G.rows[1].closed ? 1 : 2;
      if (r === 0 && G.stage !== 'B' && !G.rows[b].closed) putCamp(G, b, mv, 'camp');
    }
  }
  // R26, D6: the Hearth bonus card takes the next space (or the first open skull) of a row and frees that lap
  function putCamp(G, b, mv, id) {
    var T = G.rows[b], i = openSkull(T), c = { id: id, k: 'camp' };
    if (i >= 0) T.cards[i] = { card: c, flip: false, by: G.cur, under: (T.cards[i].under || []).concat([T.cards[i].card]) }; else { i = T.cards.length; T.cards.push({ card: c, flip: false, by: G.cur }); }
    T.anyLap = true; G.log.push(id === 'camp' ? { ev: 'camp', row: b } : { ev: 'camp', row: b, id: id }); landed(G, b, i);
    if (complete(T)) finishRow(G, b, mv);
  }
  // E2, P4: what a Drift Sleeper does, once
  function driftWake(G, kind, r, own) {
    var gone = [], n = 0;
    if (kind === 'snow') G.seats.forEach(function (S) { if (S.deck.length) gone.push(S.deck.shift()); });
    if (kind === 'eye') G.rows.forEach(function (row, q) {
      if (q === r) return;
      while (n < 2 && row.cards.length) { var x = row.cards[row.cards.length - 1]; n++; if (x.card.k === 'camp') { G.gone.push(x.card); if (!row.closed) row.anyLap = false; } else gone.push(un(x.card)); if (x.under && x.under.length) { x.card = x.under.pop(); x.flip = false; } else row.cards.pop(); }
    });
    if (kind === 'pond' && G.bonus.length) gone.push(G.bonus.pop());
    var from = -1;
    if (kind === 'clay') {
      G.woke.forEach(function (w, i) { if (from < 0 && w.gem && w.id !== 'clay') from = i; });
      if (from >= 0) { var g = G.woke[from].gem, at = -1; G.woke[from].gem = null; G.woke.forEach(function (w, i) { if (w.id === 'clay') at = i; }); if (r != null) { if (own) G.seats[G.cur].own[G.seats[G.cur].own.length - 1].gem = g; else { G.woke[at].gem = g; if (G.stage === 'E' && at >= 6 && at <= 8) doTask(G, function (x) { return x.t === 'late'; }); } } }
    }
    G.discard = G.discard.concat(gone); G.log.push({ ev: 'drift', id: kind, cards: gone.map(function (c) { return c.id; }), from: from });
  }
  // a card lies on a row now: puzzles (C5, P3) and tasks (E5, E6), before anything wakes
  function landed(G, r, i, hand) {
    var x = G.rows[r].cards[i], c = x.card, cells = null, L;
    if (G.puz && G.puz.level < 4 && !isSkull(c)) {
      L = G.puz.level;
      if (G.plus) cells = bothPuzzles(G, r, i); else [0, 1].forEach(function (s) { if (cells) return; cells = puzzleAt(G, PUZZLES[L][G.puz.stacks[s][L]], r, i); });
      if (cells) { G.keys++; G.puz.level++; G.log.push({ ev: 'puzzle', level: L + 1, pure: cells.every(function (q) { return !isPrism(G.rows[q[0]].cards[q[1]].card); }), cells: cells.map(function (q) { return [q[0], q[1]]; }) }); }
    }
    if (G.stage === 'E' && hand && !isSkull(c)) {
      if (c.k === 'n' && nStars(G) < 3) doTask(G, function (t) { return t.t === 'num' && t.n === c.n; });
      if (c.k === 'p' && i && G.rows[r].cards[i - 1].card.k === 'p') doTask(G, function (t) { return t.t === 'twin'; });
    }
    if (G.stage === 'E' && !isSkull(c) && ['r/r/r', 'b/b/b', 'g/g/g', 'y/y/y', 'p/p/p'].some(function (s) { return puzzleAt(G, s, r, i); })) doTask(G, function (t) { return t.t === 'column'; });
  }

  // ---- Stage D: the Doorkeeper
  function canTake(G) { var k = 4 - G.gk.keys.length, c = SEATC[k]; return G.seats[G.cur].color === c || (G.np === 2 && SEATC[G.cur + 2] === c) || (G.np === 3 && k === 3); }   // P4
  function hit(G, n) {
    if (!G.gk.keys.length) return;                                                          // M3: all Keys won, Gems still to make
                                                                         // D2, D3, P4
    var K = G.gk, key = K.keys[0], left = K.hp - n, took = false, over = 0, own = K.keys.length > 0 && canTake(G);
    if (left > key) K.hp = left;
    else if (G.plus && (!canTake(G) || (K.keys.length === 1 && left < key))) K.hp = key + 1;
    else {
      took = true; over = G.plus ? key - left : 0; K.keys.shift(); G.keys++; K.hp = 20;
      var D = G.seats[G.cur].deck.splice(0, over); G.discard = G.discard.concat(D); over = D.length;
      if (G.plus && G.keys < 4) G.todo.push({ f: 'roll' });
    }
    G.log.push({ ev: 'hit', n: n, hp: K.hp, key: took, lost: over, exact: took && left === key, own: own });
  }
  function dealAll(G, from) {                                                               // D4, F10s
    var all = []; G.seats.forEach(function (S) { all = all.concat(S.hand); S.hand = []; }); shuffle(G, all);
    all.forEach(function (c, i) { G.seats[(from + i) % G.np].hand.push(c); });
  }
  function gkTurn(G) {                                                                      // D4
    var K = G.gk, c = K.deck.shift(), row = null, to = null;
    if (!c) { G.over = 'lose'; G.why = 'The Doorkeeper has no card left: time is up.'; return; }
    if (c.k === 's') {
      [0, 1, 2].forEach(function (r) { if (row == null && fieldOk(G, c, r, false)) row = r; });
      if (row != null) G.rows[row].cards.push({ card: c, flip: false, by: -1 }); else G.discard.push(c);
      G.log.push({ ev: 'gk', card: c, row: row, to: null });
    } else {
      G.discard.push(c);
      if (c.dk === 'pair' || c.dk === 'trip') { var t = gemTargets(G).filter(function (x) { return typeof x === 'number'; }); if (!G.used[c.dk] && G.recipes.indexOf(c.dk) >= 0 && t.length) to = t[0]; }
      G.log.push({ ev: 'gk', card: c, row: null, to: to });
      if (to != null) giveGem(G, c.dk, to); else if (c.dk === 'shuffle') dealAll(G, G.first || 0);
    }
  }

  // ---- the turn
  function runTodo(G, x) {
    if (x.f === 'river') riverClear(G);
    else if (x.f === 'starN') starN(G, x.n);
    else if (x.f === 'roll') { var n = 1 + Math.floor(rng(G) * 4); G.log.push({ ev: 'roll', n: n }); driftWake(G, ['snow', 'eye', 'pond', 'clay'][n - 1], null); }   // P4
    else if (x.f === 'egg') {                                                               // F11s
      var row = G.rows[2], S = G.seats[G.cur], D = G.egg ? [G.egg] : []; G.egg = null;
      row.cards.forEach(function (c) { if (c.card.k === 'camp') G.gone.push(c.card); else D.push(un(c.card)); (c.under || []).forEach(function (u) { G.discard.push(u); }); });
      S.deck = S.deck.concat(shuffle(G, D)); G.wyrm = 1; G.log.push({ ev: 'egg', seat: G.cur, n: D.length });
      var dr = driftDeck(G); if (G.drifted) dr = dr.filter(function (c) { return G.drifted.indexOf(c.id) < 0; }); FAMILIES[4].forEach(function (id) { G.decks[id] = dr.splice(0, 8); });
      G.rows[2] = { rule: 'ghost', ghost: G.ghost[0], cards: [], et: FAMILIES[4].slice(), lap: 0, closed: false, w: 8 - (G.gentle ? 1 : 0) };
    }
  }
  function finishHalf(G) {                                                                    // B4: the deferred wakings and River payouts, in order
    var fin = G.half.fin; G.half = null;
    fin.forEach(function (f) { if (f.f === 'row') finishRow(G, f.r, f.mv); else riverPayout(G); });
    afterMove(G);
  }
  function refill(G) { var S = G.seats[G.cur], n = (S.fill || 3) + (help(G, 'four') ? 1 : 0); while (S.hand.length < n && S.deck.length) S.hand.push(S.deck.shift()); }   // R13, D13, M2
  var WON = { B: 'Four Keys turn. The Ghost Quarter is awake.', C: 'Four Keys turn. You are out of the maze.', D: 'The Doorkeeper steps aside. The gate is open.', E: 'Four Keys turn. The Hush is over.', F: 'Four Keys turn. The Old Wyrm shows you the way home.' };
  function keyWin(G) {                                                                       // K1, B8: at once, even with a choice open
    if (!(G.won || (G.mode === 'practice' && G.woke.length >= 9) || (G.stage && G.keys >= 4 && !(G.stage === 'E' && G.plus) && gemsDone(G)))) return false;
    refill(G); G.over = 'win'; G.why = G.stage ? WON[G.stage] : 'All nine are awake. You know the table now.'; return true;
  }
  function afterMove(G) {
    for (;;) {
      if (G.over || keyWin(G) || G.asks.length || G.half) return;
      if (!G.todo.length) break; runTodo(G, G.todo.shift());
    }
    if (G.pre) { G.pre = false; startCheck(G); return; }                                    // a choice from the Doorkeeper's turn: the next turn starts now
    endTurn(G);
  }
  function starBy(G, k) { return ((G.first || 0) + G.stars[k] - 1) % G.np; }                 // the seats play in turn: the turn number says who
  function oneStars(G) { var n = {}, b = 0; Object.keys(G.stars).forEach(function (k) { var s = starBy(G, k); n[s] = (n[s] || 0) + 1; b = Math.max(b, n[s]); }); return b; }
  function playsOn(G) { var t = G.goal === 'a5' ? 5 : G.goal === 'a6' ? 6 : 0; return !!t && nStars(G) < 6 && oneStars(G) === nStars(G) && oneStars(G) < t; }
  function endTurn(G) {
    refill(G);
    if (!G.stage && nStars(G) >= 4 && playsOn(G)) G.cleared = 1;                              // M4: a5, a6
    else if (!G.stage && nStars(G) >= 4 && gemsDone(G)) { G.over = 'win'; G.why = 'Four Stars shine. You woke the Sleepers together.'; return; }   // R15
    if (G.lost) { G.over = 'lose'; G.why = G.lost; return; }
    G.turn++; G.cur = (G.cur + 1) % G.np;                                                   // R11
    if (G.gk && !(G.story && G.keys >= 4) && ++G.gk.n % (G.np === 2 ? 4 : G.np) === 0) { gkTurn(G); if (G.over) return; if (G.asks.length) { G.pre = true; return; } }
    startCheck(G);
  }
  function startCheck(G) {                                                                  // R14, D10
    if (canDraw(G, G.cur)) return;
    if (G.fast && G.seats[G.cur].hand.length) return;                                       // look-ahead: bot.js finds out itself when there is no move
    if (!G.seats[G.cur].hand.length && !(G.story && storyMoves(G).some(function (m) { return m.t === 'st' && m.a === 'draw'; }))) { G.over = 'lose'; G.why = 'A player had no card left on their turn.'; }
    else if ((G.stage || G.solo) && !legalMoves(G).some(function (m) { return !freeMove(m) || (G.story && m.t === 'st'); })) { G.over = 'lose'; G.why = mustTwo(G) ? 'The Lantern Fair asks for two cards, and a player could not play two.' : 'A player had no card they could play.'; }
  }
  // a card from the hand goes to a row, on a skull or into the River; what it sets off waits when a second card may follow
  function applyCard(G, x) {
    var S = G.seats[G.cur], second = !!G.half;
    if (!second && twoCards(G)) G.half = { fin: [] }; if (G.half && !second && mustTwo(G)) G.half.must = 1;
    var H = G.half, card = take(S, x.card); G.free = 0; if (x.fd) card = { id: card.id, k: 'p', o: card }; if (x.stones) S.st -= x.stones;
    if (x.t === 'river') { toRiver(G, [card], H); return second; }
    var row = G.rows[x.row], i = x.idx;
    if (x.t === 'cover') { var c = row.cards[i]; row.cards[i] = { card: card, flip: !!x.flip, by: G.cur, under: (c.under || []).concat([c.card]) }; if (card.k === 'n' && G.gk && G.gk.hp != null) hit(G, card.n); }   // D3
    else { i = row.cards.length; row.cards.push({ card: card, flip: !!x.flip, by: G.cur }); }
    if (G.stage === 'B' && !x.row && card.k === 'p') G.topP = 1;                             // M4: bp
    landed(G, x.row, i, true);
    if (complete(row)) { if (H) H.fin.push({ f: 'row', r: x.row, mv: x }); else finishRow(G, x.row, x); }
    return second;
  }
  function pick(G, x) {
    var a = G.asks.shift(), S = G.seats[G.cur], c;
    if (a.k === 'star') { c = G.purple.splice(G.purple.map(function (p) { return p.n; }).indexOf(x.v), 1)[0]; S.hand.push(c); G.log.push({ ev: 'starcard', seat: G.cur, card: c.id }); }
    if (a.k === 'dk') { c = G.dk.splice(findIn(G.dk, x.v), 1)[0]; if (a.egg) G.egg = c; else S.hand.push(c); G.log.push({ ev: 'dkcard', seat: G.cur, card: c.id, egg: !!a.egg }); }
    if (a.k === 'colour') setStone(G, x.v, 'gk');
    if (a.k === 'clay') { G.woke[x.v].gem = 'clay'; G.log.push({ ev: 'gem', rec: 'clay', to: x.v }); }
    if (a.k === 'task') { c = G.tpile.splice(findIn(G.tpile, x.v), 1)[0]; G.seats[a.seat].tasks.push(c); }
    if (a.k === 'river' && x.v !== 'none') {
      G.log.push({ ev: 'riverjob', id: x.v }); if (x.to != null) giveGem(G, x.v, x.to);
      else { G.usedr[x.v] = 1; if (x.v === 'rkey') keyFrom(G, 'river'); if (x.v === 'rstar') star(G, 'rstar'); if (x.v === 'rdisc') G.asks.push({ k: 'colour' }); }
    }
    if (a.k === 'free') putCamp(G, x.v, x, 'kfree');
    if (a.k === 'keybonus') {                                                               // F12s
      G.kb.splice(G.kb.indexOf(x.v), 1); G.log.push({ ev: 'keybonus', v: x.v });
      if (x.v === 'kheart') S.hand.push({ id: 'kheart', k: 'ab', ab: 'heart' });
      if (x.v === 'kriver') G.bonus.push({ id: 'kriver', k: 'p', river: 1 });
      if (x.v === 'kfree' && G.rows.some(function (r) { return !r.closed; })) G.asks.push({ k: 'free' });
      if (x.v === 'kprism') { G.kprism = 1; G.river.unshift({ id: 'kprism', k: 'p' }); if (G.river.length >= 5 && !G.todo.some(function (q) { return q.f === 'river'; })) riverPayout(G); }
    }
  }
  function play(G, mv, sure) { var ok = play1(G, mv, sure); if (G.cleared && G.over === 'lose') { G.over = 'win'; G.why = 'Four Stars shone long before the end. The extra Star did not come.'; } return ok; }   // M4: a5, a6
  // apply one move (must be legal); returns false if it is not. sure: the teammates' look-ahead hands in a move straight from legalMoves(G)
  function play1(G, mv, sure) {
    var x = sure ? mv : isLegal(G, mv); if (!x) return false;
    var S = G.seats[G.cur], me = G.cur; G.log = []; ensure(G);
    if (x.t === 'draw') {                                                                   // M2: free, any time
      var D = G.seats[x.seat]; D.draws--; for (var q = 0; q < (G.stage === 'F' ? 2 : 1) && D.deck.length; q++) D.hand.push(D.deck.shift());
      G.log.push({ ev: 'move', seat: me, mv: x }); if (!G.half) startCheck(G); return true;
    }
    if (x.t === 'st') { stone(G, S, x); G.log.push({ ev: 'move', seat: me, mv: x }); if (!G.half) startCheck(G); return true; }   // M3
    if (x.t === 'pick') pick(G, x);
    else if (x.t === 'store') {
      var y = G.story, sc = take(S, x.card); y.store[x.seat].push({ id: sc.id, k: sc.k, n: sc.n, c: sc.c, st: G.stage || 'A' }); S.put = 1; if (G.stage === 'E') S.xgem = 1; else if ((!G.stage || G.stage === 'B') && y.tok[me] + y.grown[me].filter(function (k) { return GROW[me][k].g; }).length < 2) y.tok[me]++;
    }
    else if (x.t === 'extra') { if (x.from === 'cat') G.story.cat = 1; else S.xgem = 0; giveGem(G, x.from, x.to); }
    else if (x.t === 'stop') { G.log.unshift({ ev: 'move', seat: me, mv: x }); finishHalf(G); return true; }
    else if (x.t === 'river' || x.t === 'field' || x.t === 'cover') {
      var second = applyCard(G, x); G.log.unshift({ ev: 'move', seat: me, mv: x });
      if (G.half && (second || !S.hand.length || !turnMoves(G).some(function (m) { return m.t !== 'stop'; }))) finishHalf(G); else afterMove(G);   // B4: over after the second card, or when none can follow
      return true;
    }
    else if (x.t === 'give') { if (G.mode !== 'practice' && !freeGive(G, S.hand[findIn(S.hand, x.card)])) G.favors--; G.seats[x.to].hand.push(take(S, x.card)); G.log.push({ ev: 'give', to: x.to }); }
    else if (x.t === 'gem') { var cs = x.cards.map(function (id) { return take(S, id); }); giveGem(G, x.rec, x.to); toRiver(G, cs); }
    else if (x.t === 'ab') {
      var c = take(S, x.card);
      if (x.off) G.discard.push(c);                                                         // M4
      else if (c.k === 'dk') { G.discard.push(c); if (c.dk === 'trip') giveGem(G, 'trip', x.to); else dealAll(G, (G.cur + 1) % G.np); }   // F10s
      else if (c.ab === 'crown') {
        if (!G.stage) { G.crown.push(c); if (G.crown.length >= 3) star(G, 'crown3'); }      // R35, R47
        else { G.discard.push(c); if (G.stage !== 'E') starGift(G); else if (G.plus) G.favors = Math.min(3, G.favors + 1); else showHands(G); }   // K3, E3, P5
      }
      else if (c.ab === 'maze') { var cell = G.rows[x.row].cards[x.idx]; S.hand.push(un(cell.card)); cell.card = c; cell.flip = false; cell.by = G.cur; landed(G, x.row, x.idx); if (!G.rows[x.row].closed && complete(G.rows[x.row])) finishRow(G, x.row, x); }   // R40, D11
      else {
        G.discard.push(c);                                                                  // R34
        if (c.ab === 'dust') x.draw.forEach(function (s) { S.hand.push(G.seats[s].deck.shift()); });   // F3
        if (c.ab === 'lantern') showHands(G);                                               // R36
        if (c.ab === 'bones') G.favors = Math.min(3, G.favors + 1);                          // R37
        if (c.ab === 'heart') G.favors = 3;                                                  // F12s
        if (c.ab === 'brew') giveGem(G, x.rec, x.to);                                        // R38
        if (c.ab === 'mirror') { for (var i = 0; i < G.discard.length; i++) if (x.back ? G.discard[i].id === x.back : G.discard[i].k === 'p') { G.bonus.push(G.discard.splice(i, 1)[0]); break; } }   // R39, T3
        if (c.ab === 'coil') x.take.forEach(function (id) { var j = findIn(G.river, id); if (j >= 0) S.hand.push(G.river.splice(j, 1)[0]); });   // R41
      }
    }
    G.log.unshift({ ev: 'move', seat: me, mv: x });
    afterMove(G);
    return true;
  }
  // M3: one stone of the seat on turn
  function stone(G, S, x) {
    var i; S.st -= x.a === 'fill' || x.a === 'pass' ? 2 : 1;
    if (x.a === 'draw') { for (i = 0; i < x.own; i++) S.hand.push(S.deck.shift()); for (i = 0; i < x.drift; i++) S.hand.push(G.drift.shift()); }
    if (x.a === 'give') x.cards.forEach(function (id) { G.seats[x.to].hand.push(take(S, id)); });
    if (x.a === 'free') G.free = 1;
    if (x.a === 'river') S.hand.push(G.river.splice(findIn(G.river, x.take), 1)[0]);
    if (x.a === 'pass') G.seats[x.to].st++;
    if (x.a === 'fill') S.fill = 4;
    if (x.a === 'last') { var q = G.rows[x.row].cards.pop(); if (q.under && q.under.length) { G.discard.push(un(q.card)); G.rows[x.row].cards.push({ card: q.under.pop(), flip: false, by: q.by, under: q.under }); } else G.discard.push(un(q.card)); }
  }
  // M3: growing is free, at any time in the game or between two chapters. y = the story, G = the running game or null
  function growWhy(y, s, k) { var g = GROW[s][k], have = y.grown[s]; return !g ? 'none' : have.indexOf(k) >= 0 ? 'have' : g.g ? (y.tok[s] > 0 ? null : 'store') : g.need && have.indexOf(g.need) < 0 ? 'need' : y.pts < g.c ? 'points' : null; }
  function grow(y, s, k, G) { if (growWhy(y, s, k)) return false; if (GROW[s][k].g) y.tok[s]--; else y.pts -= GROW[s][k].c; y.grown[s].push(k); if (G) { G.seats[s].gf[k] = 1; if (k === 'blues') G.seats[s].st++; } return true; }
  // M3: after a chapter. Returns the story as it goes on: next chapter, or the same one again after a first loss
  function storyEnd(G) {
    var y = clone(G.story), st = G.stage || 'A', pr = G.bonus.concat(G.river).filter(function (c) { return c.k === 'p'; }).length; G.seats.forEach(function (S) { pr += S.hand.filter(function (c) { return c.k === 'p'; }).length; });
    if (G.over === 'win') { y.score[st] = { stars: Math.min(4, nStars(G)), favors: Math.min(2, G.favors), prisms: Math.min(2, pr), lost: y.lost }; y.at++; y.lost = 0; }
    else {
      y.store = clone(G.sgo.store); y.cat = G.sgo.cat;   // what was grown stays grown, the Stars of the lost try are gone, stored cards come back
      y.pts = Math.min(y.pts, G.sgo.pts); y.tok = y.tok.map(function (t, s) { return Math.min(t, G.sgo.tok[s]); });
      if (y.lost) { y.score[st] = { stars: 0, favors: 0, prisms: 0, lost: 2 }; y.at++; y.lost = 0; } else y.lost = 1;
    }
    return y;
  }
  function storyScore(y) {
    var ch = {}, sum = 0; Object.keys(y.score).forEach(function (k) { var q = y.score[k]; ch[k] = q.lost > 1 ? 0 : q.stars + q.favors + q.prisms - q.lost; sum += ch[k]; });
    var st = y.store.map(function (a) { return Math.min(15, a.reduce(function (n, c) { return n + 2 + (c.k === 'p' && c.st === 'C' ? 3 : c.k === 'p' && c.st === 'D' ? 2 : 0); }, 0)); }), pts = y.at >= 5 ? Math.min(15, y.pts) : 0;
    return { chapters: ch, store: st, pts: pts, total: sum + st[0] + st[1] + st[2] + pts };
  }
  // M4: what happened in a real game, for the goals and the tick sheet; the page calls it after every move
  function note(G) {
    var T = G.tally = G.tally || { decks: {}, gems: {}, hand: {}, keys: [], hits: [], exact: 1, stand: 0, start: 0 }, s = null, add = function (o, v) { o[s] = o[s] || []; if (o[s].indexOf(v) < 0) o[s].push(v); };
    G.log.forEach(function (e) {
      if (e.ev === 'move') { s = e.seat; var x = e.mv; }
      if (e.ev === 'wake') add(T.decks, e.id); if (e.ev === 'gem' && RECIPES[e.rec]) add(T.gems, e.rec);
      if (e.ev === 'key' || e.ev === 'puzzle' || e.ev === 'fkey') T.keys.push(s);
      if (e.ev === 'hit') { T.hits.push(e.n); if (e.key) { T.keys.push(s); if (!e.exact) T.exact = 0; if (!e.own) T.other = 1; } }
      if (e.ev === 'puzzle' && !e.pure) T.stand = 1; if (e.ev === 'task' && e.task.t === 'start') T.start++;
    });
    if (G.seats.some(function (S) { return S.discs.some(function (d) { return d != null; }); })) T.disc = 1;
    G.seats.forEach(function (S, i) { T.hand[i] = Math.max(T.hand[i] || 0, S.hand.length); });
    return T;
  }
  function goalsWon(G) {
    if (G.over !== 'win' || G.mode || G.story) return [];
    var T = G.tally || { keys: [], hits: [], decks: {} }, st = G.stage || 'A', one = T.keys.length >= 4 && T.keys.every(function (s) { return s === T.keys[0]; }), n = oneStars(G);
    var ok = { a1: n >= 4, a5: n >= 5, a6: n >= 6, a2: G.goal === 'a2', b1: one, bp: !G.topP, b3: G.rows[1].closed && G.rows[2].closed, bf: G.goal === 'bf' || !!G.plus, c1: one, cp: G.level === 'pro', cs: !G.hint, cb: !T.stand,
      d1: one, d7: T.hits.every(function (x) { return x < 8; }), dx: !!T.exact, dc: !T.other, ep: G.level === 'pro', es: !T.disc && !G.hint, et: !G.plus && T.start >= G.np };
    return Object.keys(GOALS).filter(function (k) { return GOALS[k].st === st && ok[k]; });
  }
  function setDisc(G, seat, i, at) { if (canStone(G) && !(G.seats[seat].gf && G.seats[seat].gf.mute) && i < G.seats[seat].discs.length) G.seats[seat].discs[i] = at; }   // R48: free, any time; E3
  function cardsLeft(S) { return S.hand.length + S.deck.length; }
  function checkInvariants(G) {
    var ids = {}, n = 0, bad = [];
    function see(c) { n++; if (!c || !c.k) { bad.push('no card'); return; } if (ids[c.id]) bad.push('dup ' + c.id); ids[c.id] = 1; }
    G.seats.forEach(function (S) { S.hand.forEach(see); S.deck.forEach(see); });
    G.rows.forEach(function (row) { row.cards.forEach(function (x) { see(x.card); (x.under || []).forEach(see); }); if (row.cards.length + row.et.length > row.w) bad.push('row overflow'); });
    G.river.forEach(see); G.bonus.forEach(see); G.discard.forEach(see); G.crown.forEach(see); G.gone.forEach(see);
    Object.keys(G.decks).forEach(function (k) { G.decks[k].forEach(see); }); (G.purple || []).forEach(see); (G.white || []).forEach(see); (G.dk || []).forEach(see); if (G.gk) G.gk.deck.forEach(see); if (G.egg) see(G.egg); (G.drift || []).forEach(see); if (G.story) G.story.store.forEach(function (a) { a.forEach(see); });
    if (G.river.length >= 5 && !G.half && !G.asks.length && !G.todo.length) bad.push('river 5+');   // B4: a half turn holds its 5th River card until it ends
    if (G.favors < 0 || G.favors > 3) bad.push('favors');
    if (!G.over && !G.half && !G.asks.length && G.todo.length) bad.push('work left');
    return bad;
  }
  var API = { TITLES: TITLES, GOALS: GOALS, GROW: GROW, newStory: newStory, growWhy: growWhy, grow: grow, storyEnd: storyEnd, storyScore: storyScore, gemsDone: gemsDone, note: note, goalsWon: goalsWon, recipeFor: recipeFor, gift: gift, starBy: starBy, COLS: COLS, SEATC: SEATC, ETERNALS: ETERNALS, ROWS: ROWS, SETUP: SETUP, STACKS: STACKS, PUZZLES: PUZZLES, RIVER: RIVER, KEYBONUS: KEYBONUS, GHOST: GHOST, BRECIPES: BRECIPES, STARS_B: STARS_B, STARS_F: STARS_F, starSet: starSet, ghostWhy: ghostWhy, RECIPES: RECIPES, STARS: STARS, newGame: newGame, legalMoves: legalMoves, isLegal: isLegal, play: play,
    FAMILIES: FAMILIES, RULES: RULES, ruleOf: ruleOf, ruleWhy: ruleWhy, tail: tail, fieldOk: fieldOk, fieldWhy: fieldWhy, coverOk: coverOk, coverWhy: coverWhy, openSkull: openSkull, wouldFill: wouldFill, isSkull: isSkull, recipeOk: recipeOk, riverFits: riverFits, cursed: cursed, openSpaces: openSpaces, gemTargets: gemTargets, gemAt: gemAt, nStars: nStars, setDisc: setDisc, cardsLeft: cardsLeft,
    help: help, twoCards: twoCards, mustTwo: mustTwo, canStone: canStone, tasksOpen: tasksOpen, canTake: canTake, faceUp: faceUp, puzzleScore: puzzleScore, puzzleAt: puzzleAt, checkInvariants: checkInvariants, clone: clone, rng: rng, eternalDeck: eternalDeck, isPrism: isPrism, cardCols: cardCols };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ED = API;
})(this);
