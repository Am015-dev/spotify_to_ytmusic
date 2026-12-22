// Meadowfold journey: 20 real games along a valley path, 4 regions, each region ends with a boss who has a taste.
// Every stop changes ONE thing, said in `neu`. The rules are the real rules; the only two house rules are fewer pockets (stop 9) and a
// chosen set of animals (stops 2 and 12), and their cards say so. Win rates are measured with journey-sim.js, not guessed (JOURNEY.md).
// rivals: ai 'easy' with a fixed skill (1 careful, 0 sloppy, below 0 a beginner), 'normal' or 'hard' (look = first placements it tries, 4 as usual). pips = strength shown to the player, 1 to 5.
// need = a goal beside or instead of winning. win:false = the goal alone counts. aim = the same goal, given to the Hint and the test player.
var JOURNEY = (function () {
  var size = function (c) { return c.pat.reduce(function (n, p) { return n + (p.n === 'build' ? 2 : /[1-3]$/.test(p.n) ? +p.n.slice(-1) : 1); }, 0); };
  var ids = function (f) { return MF.CARDS.filter(f).map(function (c) { return c.id; }); };
  var SMALL = ids(function (c) { return size(c) <= 4; }), BIG = ids(function (c) { return size(c) >= 4; });
  var PIP = function (s) { return { name: 'Pip', an: 'mouse', ai: 'easy', skill: s, pips: 1 }; };
  var HAZEL = function (s) { return { name: 'Hazel', an: 'squirrel', ai: 'easy', skill: s, pips: 2 }; };
  var FLINT = function (s) { return { name: 'Flint', an: 'goat', ai: 'easy', skill: s, pips: 3 }; };
  var JUNO = function (s) { return { name: 'Juno', an: 'fox', ai: 'easy', skill: s, pips: 4 }; };
  var REGIONS = [
    { name: 'Clover Meadow', say: 'Gentle games on open ground.' },
    { name: 'Willow River', say: 'Better rivals, a busier table.' },
    { name: 'Stone Hills', say: 'Harder goals and new cards.' },
    { name: 'Crown Forest', say: 'The strongest rivals live here.' }
  ];
  var STOPS = [
    { r: 0, name: 'The First Gate', tell: 'Pip the mouse lost a nest in the spring flood. Play Pip, and show that this valley can be home again.', after: 'Pip packs a bag and walks on with you.', neu: 'A full game against a gentle rival.', rivals: [PIP(-.7)], gold: 80,
      tip: 'Invite an animal on your first turn. Then build its home.' },
    { r: 0, name: 'Small Homes', tell: 'Pip\'s friends are small and want small homes. None of them needs more than 4 tokens.', after: 'The little ones settle in behind you.', neu: 'House rule: only animals with small homes, 4 tokens at most.', animals: SMALL, rivals: [PIP(-.2)], gold: 90, reward: 'back:clover',
      tip: 'Finish one card before you invite the next. Its last number is the big one.' },
    { r: 0, name: 'Island Side', tell: 'The flood cut this meadow into islands. Pip knows every one of them.', after: 'Pip finds a dry way across.', neu: 'Island side: each island is worth 5. Your empty valley is one island, so you both start with 5.', side: 'B', rivals: [PIP(.24)], gold: 95,
      tip: 'Use water to cut off corners. Each separate piece of land scores 5.' },
    { r: 0, name: 'The Long Brook', tell: 'The brook is gone and the meadow is thirsty. Lay one long river while Pip watches.', after: 'Water runs past the new doors again.', neu: 'A goal instead of winning. Only your river counts here.', need: { k: 'river', n: 5 }, win: false, rivals: [PIP(.1)], gold: 85,
      tip: 'Leave a line of empty hexes for water. Take a pocket with water every turn or two.' },
    { r: 0, name: 'Barley\'s Farm', tell: 'Barley the rooster owns the road and loves yellow fields. Pip says: outscore Barley and we may pass.', after: 'Barley opens the gate, grumbling.', boss: true, neu: 'A boss with a taste: Barley loves yellow fields.', rivals: [{ name: 'Barley', an: 'rooster', ai: 'easy', skill: .47, pips: 2, style: { fields: 1 }, taste: 'Loves fields' }], gold: 85, reward: 'board:birch',
      tip: 'Barley wants yellow. Take the pockets with two fields first.' },

    { r: 1, name: 'Hazel\'s Ford', tell: 'Hazel the squirrel guards the ford and wastes nothing. Beat Hazel to cross.', after: 'Hazel joins you and Pip.', neu: 'A better rival: Hazel wastes few tokens.', rivals: [HAZEL(.72)], gold: 90,
      tip: 'Look at what Hazel needs. Sometimes the best pocket is the one she wants.' },
    { r: 1, name: 'Three at the Table', tell: 'Hazel and Pip both want the best spot. Three valleys now share the pockets.', after: 'They argue about it over supper.', neu: 'Two rivals at once.', rivals: [HAZEL(.57), PIP(.15)], gold: 80, reward: 'tok:glaze',
      tip: 'Pockets change more between your turns. Plan for two that would both help.' },
    { r: 1, name: 'Full House', tell: 'Winter is close and animals knock at every door. Settle them before the cold.', after: 'Every window has a light.', neu: 'A new goal: winning does not matter, full homes do.', need: { k: 'cubes', n: 6 }, win: false, rivals: [HAZEL(.72)], gold: 90, reward: 'back:feather',
      tip: 'Choose animals that share a token. One tree can serve two homes.' },
    { r: 1, name: 'Three Pockets', tell: 'A dry spell: only 3 pockets lie on the table. Hazel plays it safe.', after: 'The rain comes back.', neu: 'House rule: 3 pockets on the table, not 5.', pockets: 3, rivals: [HAZEL(.55)], gold: 85,
      tip: 'Less choice: keep your valley open so any colour helps.' },
    { r: 1, name: 'Brook\'s Dam', tell: 'Brook the beaver holds the water behind a dam. Pip asks you to outscore Brook and open the way.', after: 'The dam opens, and Hazel cheers.', boss: true, neu: 'A boss with a taste: Brook loves long rivers.', rivals: [{ name: 'Brook', an: 'beaver', ai: 'easy', skill: .76, pips: 3, style: { water: .4 }, taste: 'Loves rivers' }], gold: 90, reward: 'board:river',
      tip: 'Take blue early, even one token. Every water you hold is one less for Brook.' },

    { r: 2, name: 'Spirit Night', tell: 'Flint the goat waits by a night fire in the hills. Tonight each of you keeps one spirit card.', after: 'Flint decides to come along.', neu: 'Spirit cards: each player keeps one for a bonus.', spirits: true, rivals: [FLINT(.83)], gold: 95, reward: 'back:moon',
      tip: 'Build the spirit\'s home first. Then every matching landscape scores twice.' },
    { r: 2, name: 'Grand Homes', tell: 'Big neighbours follow Flint down from the rocks. Every one needs a home of 4 tokens or more.', after: 'Even the biggest finds room.', neu: 'House rule: only animals with big homes, 4 tokens or more.', animals: BIG, rivals: [FLINT(.81)], gold: 85,
      tip: 'Two cards with the same landscape are easier than two different ones.' },
    { r: 2, name: 'Tall Stones', tell: 'Hazel wants a lookout to see Crown Forest. Beat Hazel, and raise two tall mountains.', after: 'From the top you all see the forest.', neu: 'Hazel again, but winning is not enough: two tall mountains too.', need: { k: 'tall', n: 2 }, rivals: [HAZEL(.7)], gold: 85, reward: 'tok:oak',
      tip: 'Start both mountains side by side. They score only when they touch.' },
    { r: 2, name: 'Alone in the Hills', tell: 'The others sleep, and the path is yours alone. What you leave in the pockets is gone.', after: 'Your friends wake to a finished village.', neu: 'No rival. Solo rules: 3 pockets, 3 cards, unused pockets go away.', need: { k: 'points', n: 85 }, win: false, rivals: [], gold: 95,
      tip: 'The other two pockets are thrown away each turn. Take what will not come back.' },
    { r: 2, name: 'Granny Tor', tell: 'Old Tor the ram guards the last pass and loves mountains. Flint says only a higher score moves Tor.', after: 'Tor steps aside.', boss: true, neu: 'A boss with a taste: Tor loves mountains.', rivals: [{ name: 'Tor', an: 'ram', ai: 'easy', skill: .99, pips: 4, style: { mounts: .4 }, taste: 'Loves mountains' }], gold: 85, reward: 'board:slate',
      tip: 'Tor needs grey. Take the pocket with two mountains, even for one good spot.' },

    { r: 3, name: 'Juno\'s Glade', tell: 'Juno the fox speaks for Elda, the Warden of the forest. Juno looks at every spot.', after: 'Juno walks with you now.', neu: 'A strong rival: Juno looks at every spot.', rivals: [JUNO(1)], gold: 90, reward: 'back:dawn',
      tip: 'Use the Hint when two pockets look the same. It looks at every spot too.' },
    { r: 3, name: 'A Bit of Everything', tell: 'Elda will ask for a whole valley, so Juno tests yours. Leave no kind of land empty.', after: 'Juno says you are nearly ready.', neu: 'No weak spots: every kind of point must be there.', need: { k: 'all', n: 6 }, rivals: [JUNO(.97)], gold: 90,
      tip: 'Fields and buildings are the ones people forget. Plan them by the middle.' },
    { r: 3, name: 'The Narrow Pass', tell: 'The pass is narrow and Juno will not make room. A small lead is not enough.', after: 'Juno steps back and lets you lead.', neu: 'A small lead is not enough: win by 6 points or more.', need: { k: 'margin', n: 6 }, rivals: [JUNO(1)], gold: 90,
      tip: 'Finish cards. The last number on a card is worth the most.' },
    { r: 3, name: 'Three Islands', tell: 'The flood began here, below the forest. Make islands of it, and beat Juno once more.', after: 'You stand at Elda\'s door, with everyone.', neu: 'Island side again: win, and make 3 islands.', side: 'B', need: { k: 'islands', n: 3 }, rivals: [JUNO(.86)], gold: 100,
      tip: 'Cut the corners first: two or three water tokens free one island.' },
    { r: 3, name: 'The Warden', tell: 'Elda the deer is the best builder here and loves animals. Outscore Elda, and Pip may build a nest again.', after: 'Elda is the first to visit Pip\'s new nest.', boss: true, neu: 'The last boss: Elda is the best player here, and loves animals.', rivals: [{ name: 'Elda', an: 'deer', ai: 'hard', look: 7, pips: 5, style: { animals: .25 }, taste: 'Loves animals' }], gold: 90, reward: 'board:gold', reward2: 'tok:gilt',
      tip: 'Take animals she could finish. She wants cards that fit her valley now.' }
  ];
  STOPS.forEach(function (s, i) { s.i = i; s.id = 's' + (i + 1); });
  // how far a seat is with a goal: [now, needed]. seats and side come from the running game
  function progress(need, g, me) {
    var s = g.seats[me], sc = E.score(s), v = 0;
    if (need.k === 'river') v = sc.river;
    if (need.k === 'islands') v = sc.islands;
    if (need.k === 'points') v = sc.total;
    if (need.k === 'cubes') v = E.cubesPlaced(s);
    if (need.k === 'tall') v = tall(s, 3);
    if (need.k === 'all') v = ALL.filter(function (c) { return sc[c] > 0; }).length;
    if (need.k === 'margin') v = sc.total - Math.max.apply(null, g.seats.filter(function (x, i) { return i !== me; }).map(function (x) { return E.score(x).total; }));
    return [v, need.n];
  }
  var ALL = ['trees', 'mounts', 'fields', 'builds', 'water', 'animals'];
  function tall(s, h) { var n = 0; for (var k in s.board) { var st = s.board[k]; if (st.length === h && st[h - 1] === 'mount') n++; } return n; }
  // the pull of a goal on the Hint (and on the test player), in points
  function aim(s, sc) {
    var a = s.aim, v = 0;
    if (a.k === 'river') v = 3 * Math.min(a.n, sc.river);
    if (a.k === 'islands') v = 7 * Math.min(a.n, sc.islands);
    if (a.k === 'cubes') v = 4 * Math.min(a.n, E.cubesPlaced(s));
    if (a.k === 'all') ALL.forEach(function (c) { if (sc[c] > 0) v += 5; });
    if (a.k === 'tall') { var t = []; for (var k in s.board) { var st = s.board[k]; if (st[st.length - 1] === 'mount' && !s.cubes[k] || st.length === 3 && st[2] === 'mount') t.push(st.length); } t.sort().reverse().slice(0, a.n).forEach(function (h) { v += [0, 1, 5, 11][h]; }); }
    return v;
  }
  // the options for newGame. easier = the gentle retry: a weaker rival, or a smaller goal
  function setup(st, easier) {
    var need = easier && st.need && EASY[st.need.k] ? { k: st.need.k, n: st.need.n - EASY[st.need.k] } : st.need;
    var seats = [{ name: 'You', ai: null, aim: need && need.k !== 'margin' && need.k !== 'points' ? need : undefined }].concat(st.rivals.map(function (r) { return { name: r.name, ai: easier ? 'easy' : r.ai, skill: easier ? (r.pips > 2 ? .3 : -.7) : r.skill, look: r.look, style: r.style }; }));
    return { np: seats.length, humans: 1, side: st.side || 'A', spirits: !!st.spirits, pockets: st.pockets, animals: st.animals, seats: seats, need: need };
  }
  var EASY = { river: 1, cubes: 1, tall: 1, points: 15, all: 1, islands: 1, margin: 5 };
  // did the player reach the stop's goal? {ok, won, reached, now, need}
  function judge(st, need, g) {
    var won = g.np === 1 || g.result.winners.indexOf(0) >= 0, p = need ? progress(need, g, 0) : null, reached = !p || p[0] >= p[1];
    return { ok: reached && (st.win === false || won), won: won, reached: reached, now: p && p[0], need: p && p[1] };
  }
  return { REGIONS: REGIONS, STOPS: STOPS, EASY: EASY, setup: setup, judge: judge, progress: progress, aim: aim };
})();
if (typeof AI === 'object') AI.aim = JOURNEY.aim;
