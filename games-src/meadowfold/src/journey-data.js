// Meadowfold journey: 20 real games along a valley path, 4 regions, each region ends with a boss who has a taste.
// Every stop changes ONE thing, said in `neu`. The rules are the real rules; the only two house rules are fewer pockets (stop 9) and a
// chosen set of animals (stops 2 and 12), and their cards say so. Win rates are measured with journey-sim.js, not guessed (JOURNEY.md).
// rivals: name, animal, pips = strength shown to the player (1 to 5), s = measured strength on Easy, Medium, Hard.
// need = a goal beside or instead of winning. win:false = the goal alone counts. aim = the same goal, given to the Hint and the test player.
var JOURNEY = (function () {
  var size = function (c) { return c.pat.reduce(function (n, p) { return n + (p.n === 'build' ? 2 : /[1-3]$/.test(p.n) ? +p.n.slice(-1) : 1); }, 0); };
  var ids = function (f) { return MF.CARDS.filter(f).map(function (c) { return c.id; }); };
  var SMALL = ids(function (c) { return size(c) <= 4; }), BIG = ids(function (c) { return size(c) >= 4; });
  // who sits there. s = strength on [Easy, Medium, Hard]: up to 1 the easy player with that skill (1 careful, below 0 a beginner), above 1 the hard player that tries (s - 1) * 10 first placements
  var who = function (name, an, pips) { return function (s, more) { return Object.assign({ name: name, an: an, pips: pips, s: s }, more); }; };
  var PIP = who('Pip', 'mouse', 1), HAZEL = who('Hazel', 'squirrel', 2), FLINT = who('Flint', 'goat', 3), JUNO = who('Juno', 'fox', 4);
  var REGIONS = [
    { name: 'Clover Meadow', say: 'Gentle games on open ground.' },
    { name: 'Willow River', say: 'Better rivals, a busier table.' },
    { name: 'Stone Hills', say: 'Harder goals and new cards.' },
    { name: 'Crown Forest', say: 'The strongest rivals live here.' }
  ];
  var STOPS = [
    { r: 0, name: 'The First Gate', tell: 'Pip has a front door and no house. Show Pip that you can build.', after: 'Pip and the door come with you.', neu: 'A full game against a gentle rival.', rivals: [PIP([-0.22, 0.06, 0.45])], gold: 80,
      tip: 'Invite an animal on your first turn. Then build its home.' },
    { r: 0, name: 'Small Homes', tell: 'Pip\'s friends want small homes. Pip wants a ballroom.', after: 'Everybody small has a roof again.', neu: 'House rule: only animals with small homes, 4 tokens at most.', animals: SMALL, rivals: [PIP([-0.12, 0.18, 0.58])], gold: 90, reward: 'back:clover',
      tip: 'Finish one card before you invite the next. Its last number is the big one.' },
    { r: 0, name: 'Island Side', tell: 'The flood cut the meadow into islands. Pip crossed it on the door.', after: 'Pip was never afraid.', neu: 'Island side: each island is worth 5. Your empty valley is one island, so you both start with 5.', side: 'B', rivals: [PIP([-0.06, 0.24, 0.53])], gold: 95,
      tip: 'Use water to cut off corners. Each separate piece of land scores 5.' },
    { r: 0, name: 'The Long Brook', tell: 'The brook has gone. Lay a new one, as long as you can.', after: 'Water runs downhill. The houses did not.', neu: 'A goal instead of winning. Only your river counts here.', need: { k: 'river', n: [3, 5, 6] }, win: false, rivals: [PIP([0, 0.3, 0.6])], gold: 85,
      tip: 'Leave a line of empty hexes for water. Take a pocket with water every turn or two.' },
    { r: 0, name: 'Barley\'s Farm', tell: 'Barley owns the road, and there is a terrible draught in the barn.', after: 'The gate is open, and the draught is still there.', boss: true, neu: 'A boss with a taste: Barley loves yellow fields.', rivals: [who('Barley', 'rooster', 2)([0.05, 0.39, 0.66], { style: { fields: 1 }, taste: 'Loves fields' })], gold: 85, reward: 'board:birch',
      tip: 'Barley wants yellow. Take the pockets with two fields first.' },

    { r: 1, name: 'Hazel\'s Ford', tell: 'Crossing the river costs one game. Hazel counts everything.', after: 'Hazel comes along, to write it all down.', neu: 'A better rival: Hazel wastes few tokens.', rivals: [HAZEL([-0.02, 0.35, 0.56])], gold: 90,
      tip: 'Look at what Hazel needs. Sometimes the best pocket is the one she wants.' },
    { r: 1, name: 'Three at the Table', tell: 'Hazel and Pip both want the best spot.', after: 'They argue about it over supper.', neu: 'Two rivals at once.', rivals: [HAZEL([-0.02, 0.23, 0.63]), PIP([-0.42, -0.17, 0.23])], gold: 80, reward: 'tok:glaze',
      tip: 'Pockets change more between your turns. Plan for two that would both help.' },
    { r: 1, name: 'Full House', tell: 'It rains, and everybody knocks at a door in a field.', after: 'Every window has a light.', neu: 'A new goal: winning does not matter, full homes do.', need: { k: 'cubes', n: [3, 4, 6] }, win: false, rivals: [HAZEL([0.1, 0.4, 0.6])], gold: 90, reward: 'back:feather',
      tip: 'Choose animals that share a token. One tree can serve two homes.' },
    { r: 1, name: 'Three Pockets', tell: 'A week of rain, and now the river has stopped. Hazel is careful.', after: 'Somebody up the river has a very big plug.', neu: 'House rule: 3 pockets on the table, not 5.', pockets: 3, rivals: [HAZEL([0.08, 0.41, 0.64])], gold: 85,
      tip: 'Less choice: keep your valley open so any colour helps.' },
    { r: 1, name: 'Brook\'s Dam', tell: 'Brook shut the river off and will open it on Tuesday. Or today, if you win.', after: 'The river runs. The houses are not behind the dam.', boss: true, neu: 'A boss with a taste: Brook loves long rivers.', rivals: [who('Brook', 'beaver', 3)([0.32, 0.55, 0.8], { style: { water: .4 }, taste: 'Loves rivers' })], gold: 90, reward: 'board:river',
      tip: 'Take blue early, even one token. Every water you hold is one less for Brook.' },

    { r: 2, name: 'Spirit Night', tell: 'Flint knows something about the houses. First, one night by the fire.', after: 'Half a notice is left. Flint ate the rest.', neu: 'Spirit cards: each player keeps one for a bonus.', spirits: true, rivals: [FLINT([0.14, 0.47, 0.74])], gold: 95, reward: 'back:moon',
      tip: 'Build the spirit\'s home first. Then every matching landscape scores twice.' },
    { r: 2, name: 'Grand Homes', tell: 'Big neighbours are coming. A bear sat on Flint\'s last house.', after: 'It creaks, but it holds.', neu: 'House rule: only animals with big homes, 4 tokens or more.', animals: BIG, rivals: [FLINT([0.37, 0.6, 0.75])], gold: 85,
      tip: 'Two cards with the same landscape are easier than two different ones.' },
    { r: 2, name: 'Tall Stones', tell: 'From a high peak you could see where the lantern goes.', after: 'Twenty lit windows, up in the forest.', neu: 'A goal instead of winning: tall mountains, 3 tokens high.', need: { k: 'tall', n: [1, 2, 2] }, win: false, rivals: [HAZEL([0.2, 0.45, 0.7])], gold: 85, reward: 'tok:oak',
      tip: 'Start your mountains side by side. They score only when they touch.' },
    { r: 2, name: 'Alone in the Hills', tell: 'Everybody sleeps. Pip talks about a spout.', after: 'A whole village before breakfast.', neu: 'No rival. Solo rules: 3 pockets, 3 cards, unused pockets go away.', need: { k: 'points', n: [68, 73, 80] }, win: false, rivals: [], gold: 95,
      tip: 'The other two pockets are thrown away each turn. Take what will not come back.' },
    { r: 2, name: 'Granny Tor', tell: 'Granny Tor saw who carried the houses. She will not let you by for nothing.', after: 'A thief who wipes her feet and forgets an umbrella.', boss: true, neu: 'A boss with a taste: Tor loves mountains.', rivals: [who('Tor', 'ram', 4)([0.47, 0.75, 0.88], { style: { mounts: .4 }, taste: 'Loves mountains' })], gold: 85, reward: 'board:slate',
      tip: 'Tor needs grey. Take the pocket with two mountains, even for one good spot.' },

    { r: 3, name: 'Juno\'s Glade', tell: 'Juno keeps the forest office. It opens if you win.', after: 'The houses were saved, not stolen. One is left: a teapot.', neu: 'A strong rival: Juno looks at every spot.', rivals: [JUNO([0.42, 0.59, 0.85])], gold: 90, reward: 'back:dawn',
      tip: 'Use the Hint when two pockets look the same. It looks at every spot too.' },
    { r: 3, name: 'A Bit of Everything', tell: 'Juno wants something of everything. Pip still wants thirty rooms.', after: 'The Warden will see you tomorrow.', neu: 'No weak spots: every kind of point must be there.', need: { k: 'all', n: 6 }, rivals: [JUNO([0.35, 0.71, 0.85])], gold: 90,
      tip: 'Fields and buildings are the ones people forget. Plan them by the middle.' },
    { r: 3, name: 'The Narrow Pass', tell: 'Pip is gone, and the door is still here. Hurry.', after: 'Juno is sorry. Pip had no coat.', neu: 'A small lead is not enough: win by 6 points or more.', need: { k: 'margin', n: 6 }, rivals: [JUNO([0.45, 0.65, 0.82])], gold: 90,
      tip: 'Finish cards. The last number on a card is worth the most.' },
    { r: 3, name: 'Rain on the Islands', tell: 'Pip sits alone on an island. Islands make a way across.', after: 'It is a teapot. It always was.', neu: 'Island side again, and a goal instead of winning: islands.', side: 'B', need: { k: 'islands', n: [2, 3, 3] }, win: false, rivals: [JUNO([0.3, 0.55, 0.8])], gold: 100,
      tip: 'Cut the corners first: two or three water tokens free one island.' },
    { r: 3, name: 'The Warden', tell: 'Elda carried twenty houses up a hill. Build beside her.', after: 'Pip is home. The garden is very big.', boss: true, neu: 'The last boss: Elda is the best player here, and loves animals.', rivals: [who('Elda', 'deer', 5)([0.62, 0.83, 1], { style: { animals: .25 }, taste: 'Loves animals' })], gold: 90, reward: 'board:gold', reward2: 'tok:gilt',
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
  // the options for newGame. level 0 to 2 = Easy, Medium, Hard. easier = the gentle retry: a weaker rival, or a smaller goal
  function needOf(st, easier, lv) { if (!st.need) return st.need; var n = st.need.n; n = n.length ? n[lv == null ? 1 : lv] : n; return { k: st.need.k, n: Math.max(1, n - (easier && EASY[st.need.k] || 0)) }; }
  function seat(r, easier, lv) {
    var s = easier ? (r.pips > 2 ? .3 : -.7) : r.s[lv == null ? 1 : lv];
    return Object.assign({ name: r.name, ai: s > 1 ? 'hard' : 'easy', style: r.style }, s > 1 ? { look: Math.round((s - 1) * 10) } : { skill: s });
  }
  function setup(st, easier, lv) {
    var need = needOf(st, easier, lv);
    var seats = [{ name: 'You', ai: null, aim: need && need.k !== 'margin' && need.k !== 'points' ? need : undefined }].concat(st.rivals.map(function (r) { return seat(r, easier, lv); }));
    return { np: seats.length, humans: 1, side: st.side || 'A', spirits: !!st.spirits, pockets: st.pockets, animals: st.animals, seats: seats, need: need };
  }
  var EASY = { river: 1, cubes: 1, tall: 1, points: 15, all: 1, islands: 1, margin: 5 };
  // did the player reach the stop's goal? {ok, won, reached, now, need}
  function judge(st, need, g) {
    var won = g.np === 1 || g.result.winners.indexOf(0) >= 0, p = need ? progress(need, g, 0) : null, reached = !p || p[0] >= p[1];
    return { ok: reached && (st.win === false || won), won: won, reached: reached, now: p && p[0], need: p && p[1] };
  }
  return { REGIONS: REGIONS, STOPS: STOPS, EASY: EASY, needOf: needOf, setup: setup, judge: judge, progress: progress, aim: aim };
})();
if (typeof AI === 'object') AI.aim = JOURNEY.aim;
