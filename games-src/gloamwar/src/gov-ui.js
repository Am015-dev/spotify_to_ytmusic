/* Box "gov" on the screen: the governors on the map, words for its moves, its questions, its window, its pages. Rules: gov.js. Called only in a war with this box. */
var GUI = { crown: '<path d="M-8,5L-9,-6L-4,-1L0,-9L4,-1L9,-6L8,5Z" fill="#fff"/>' };
GUI.sN = function (n) { return CHARS[GOV[n].c].short; };
GUI.svg = function (G) {   // a sleeping or a lost governor: his figure beside the place, the number of tiles that lie on him; a lost one stands on black
  return govs(G).filter(function (n) { return G.gv[n].st === 'up' || G.gv[n].st === 'bad'; }).map(function (n) {
    var V = G.gv[n], c = GOV[n].c, bad = V.st === 'bad', p = REG[V.at], me = window.T2 && (T2.me() === 'G' || !!G.x.contest), w = bad ? icoPath('skull', 0, 0, 16, '#fff') : V.t.length ? TB.num(me ? gvLevel(V) + '/' + GOV[n].res : V.t.length) : GUI.crown;
    return '<g class="tok ch gvn tbf" data-rid="' + V.at + '" data-tap="r:' + V.at + '" transform="translate(' + (p.x - 62) + ',' + (p.y + 16) + ')"><circle class="hit" cy="-14" r="24"/><g class="tc"><g class="figs" transform="scale(.72)">' + TB.base(bad ? '#17120f' : '#c9a23a') + '<g class="fig f-lead"><g class="up"><g class="br"' + (bad ? ' opacity=".72"' : '') + '>' + (window.PC && PC.leader ? '<use href="#fg-lead-' + c + '"/>' : icoPath('crown', 0, -20, 40, '#fff')) + '</g></g></g>' + TB.plq(bad ? 'G' : 'D', w) + '</g></g></g>'; }).join('');
};
GUI.GIFT = { df: ['Raise 1 unit beside Petros', 'Then a skutatos there becomes a cataphract'], hl: ['Andronikos calls Anatol', '1 skutatos, 1 strategos, 1 unit beside him'], va: ['Romanos calls the Thrakans', '1 skutatos, 1 strategos, 1 unit beside him'] };
GUI.label = function (m) {   // [title, what it costs or does, place]; null = not a move of this box
  var s = T2.me();
  switch (m.t) {
    case 'corr': var V = G.gv[m.n], k = Math.min(3, gvEyes(G) - 1); return ['Corrupt ' + GUI.sN(m.n), 'Draw ' + k + (k > 1 ? ' tiles, lay one' : ' tile') + '. He has ' + gvLevel(V) + ', falls at ' + GOV[m.n].res, V.at];
    case 'gvtok': return ['Use the token of ' + GUI.sN(m.n), 'Your governor\'s die turns to ' + DICE.word(GOV[m.n].face) + ', once a war', null];
    case 'gvlay': if (m.i < 0) return ['Draw another tile', 'Then this one goes back', null]; var t = G.pend.d.l[m.i], left0 = GOV[G.pend.d.n].res - gvLevel(G.gv[G.pend.d.n]); return ['Lay ' + tileName(t), t.v >= left0 ? 'That is enough: he is yours' : (left0 - t.v) + ' more would be needed', null];
    case 'gvdrop': return m.i === 'y' ? ['The governor\'s die: ' + DICE.word('Y'), 'It never reaches the watch box', null] : isGov(G, G.pend.side, m.i) ? ['The governor\'s die: ' + DICE.word(G.dice[s][m.i]), s === 'D' ? 'No second gift this round' : 'You keep the others', null] : ['A die: ' + DICE.word(G.dice[s][m.i]), DICE.short(s, G.dice[s][m.i]), null];
    case 'gvagain': return m.s ? [m.s === 'D' ? 'Roll the Empire\'s again' : 'Roll yours again', 'It shows ' + DICE.word(G.dice[m.s][G.gd['i' + m.s]]), null] : ['Keep it for later', 'The token stays yours', null];
    case 'gvmore': return m.d ? [m.d === 'DC' ? 'A hero card' : 'A war card', G.deck[m.d].length + ' left in this deck', null] : ['No more', '', null];
  }
  if (m.a === 'hero' && CHARS[m.c].gov) return ['Wake ' + CHARS[m.c].short, 'A hero from now on; tiles on him go back', m.to];
  if (m.a === 'minion' && CAPT.indexOf(m.c) >= 0) return ['Call ' + CHARS[m.c].short, 'Leads this army' + (m.tk ? ', costs a free action too' : ', uses this die'), m.to];
  switch (m.a) {
    case 'gvarm': return [GUI.sN(m.n) + ' arms a cataphract', 'In the place of a skutatos beside him', null]; case 'gvfree': return ['Free ' + GUI.sN(m.n), 'He leaves the war, the harm ends', null];
    case 'gvgift': return m.k === 'walk' ? ['The relic walks, unseen', 'The Watch rolls 1 lower'] : m.k === 'send' ? ['Send a hero away, 1 farther', 'From beside the relic'] : m.k === 'go' ? ['Heroes walk 1 farther', 'All of them on the map'] : GUI.GIFT[m.n];
  } return null;
};
GUI.extra = function (m) { return m.t === 'die' && /^(gvarm|gvfree|gvgift)$/.test(m.a); };
GUI.say = function (p) {
  switch (p.h) { case 'gvlay': return 'Which tile do you lay on ' + GUI.sN(p.d.n) + '?'; case 'gvdrop': return 'With a governor\'s die you roll one too many. Which goes?'; case 'gvagain': return 'A token of the Empire: roll a governor\'s die again?'; case 'gvmore': return GUI.sN('au') + ' reads on: one more card'; }
  var o = p.h === 'effect' && p.d.cur && p.d.cur.o; if (o === 'rec' && /^xgov-g(df|hl|va)$/.test(p.d.cid)) return p.d.cur.home ? 'A skutatos and a strategos: tap a place' : 'Who joins ' + CARD[p.d.cid].n + '?'; return o === 'gvawake' ? 'Whom do your heroes wake?' : o === 'gvarm' ? 'Arm a skutatos beside Petros?' : p.h === 'charmove' && p.d.plus ? 'Tap a hero: he walks 1 farther' : '';
};
GUI.chips = function (out) {   // what costs no die: the Court corrupts, the Empire turns its governor's die
  if (!T2.myTurn() || SIMPLE.pending || T2.auto() || G.pend || G.phase !== 'act' || T2.lamp || T2.sel >= 0 && !isGov(G, T2.me(), T2.sel)) return out;
  var ms = validMoves(G), c = ms.filter(function (m) { return m.t === 'corr'; }), t = ms.filter(function (m) { return m.t === 'gvtok'; });
  if (c.length && T2.sel < 0) out.push({ id: 'corr', t: PH.wide() ? 'Corrupt a governor' : 'Corrupt', s: 'Takes 1 Watch die, no action die', quiet: 1, go: function () { KUI.win('Whom do you corrupt?', 'One Watch die leaves the box. You draw as many tiles as stay there, 3 at most, and lay one on him, face down. When the numbers reach his strength he is yours.', c, function (m) { return [GUI.sN(m.n) + ', ' + rn(G.gv[m.n].at), gvLevel(G.gv[m.n]) + ' of ' + GOV[m.n].res + '. Lost: ' + GVLOST[m.n]()]; }); } });
  if (t.length === 1) { var L = GUI.label(t[0]); out.push({ id: 'gvt', t: PH.wide() ? L[0] : 'Token: ' + GUI.sN(t[0].n), s: PH.wide() ? L[1] : 'This die turns to ' + DICE.word(GOV[t[0].n].face), quiet: 1, go: function () { T2.sfx('knock'); T2.play(t[0]); } }); }
  else if (t.length) out.push({ id: 'gvt', t: 'Use a token', s: 'Turns the governor\'s die', quiet: 1, go: function () { KUI.win('Whose token?', 'It turns the governor\'s die to the face of his second gift. Each token works once a war, not in a round with a Lamp.', t, function (m) { return [GUI.sN(m.n) + ': ' + DICE.word(GOV[m.n].face), { gr: 'The relic walks unseen, or heroes walk farther', df: 'One unit beside him, then a cataphract', au: 'Draw or play a card, then draw one more', hl: 'Troops for Anatol', va: 'Troops for the Thrakans' }[m.n]]; }); } });
  return out;
};
GUI.cap = function (e) {   // the rival's move in one line; '' = not of this box
  return /^(gov)$/.test(e.k) ? String(e.x).split('. ')[0] : ''; };
// ---------------------------------------------------------------- the window of the heroes: who stands where, how near he is to the Court
GUI.rows = function () {
  var court = T2.me() === 'G' || !!G.x.contest;
  return govs(G).map(function (n) {
    var V = G.gv[n], c = GOV[n].c, h = V.t.length, cr = V.t.filter(function (t) { return t.crown; }).length, w = V.st === 'awake' ? 'Awake, at ' + rn(G.C[c]) + (V.tok ? '. His token is unused' : '') : V.st === 'bad' ? 'Lost to the Court, at ' + rn(V.at) : V.st === 'gone' ? 'Gone from the war' : 'Sleeps at ' + rn(V.at) + '. Strength ' + GOV[n].res + (h ? ', ' + (court ? 'corrupted ' + gvLevel(V) : (h - cr) + ' hidden tile' + (h - cr === 1 ? '' : 's')) + (cr ? ', ' + cr + ' diadem' : '') : '');
    return '<div class="hrow' + (V.st === 'gone' ? ' gone' : '') + '">' + PH.tok(c, V.st === 'bad' ? 'g' : '') + '<span><b>' + CHARS[c].short + '</b> ' + w + '<em>' + T2.esc(V.st === 'bad' ? GVLOST[n]() + ' A hero of his nation beside him and an Envoy die free him.' : V.st === 'up' ? (court ? 'Lost: ' + GVLOST[n]() : 'A Levy die wakes him ' + (n === 'gr' ? 'when his nation is at war. ' : 'when his nation is awake. ') + CHARS[c].out) : CHARS[c].out) + '</em></span></div>'; }).join('');
};
// ---------------------------------------------------------------- pages of the rules book and the coach
XBOX.gov.pages = [
  { id: 'box-gov', title: 'Box: The five governors', blocks: [
    ['line', 'Five governors stand on the map as strategoi. The Empire wants to wake them, the Court to corrupt them.'],
    ['heading', 'Wake them'], ['line', 'A Levy die, or any face of the governor\'s die, while his nation is awake. He goes to his city and is a hero from now on.'],
    ['heading', 'Corrupt them'], ['line', 'With 2 or more Watch dice in the box the Court may take one out instead of using a die. It draws as many tiles as Watch dice stay, 3 at most, and lays one face down on a governor.'], ['line', 'When the numbers on him reach his strength, he is lost. A diadem tile counts nothing and ends the draw.'],
    ['heading', 'Help him'], ['line', 'A hero of his nation beside him: each time that nation wakes or steps toward war, one hidden tile goes back. Beside a lost one: an Envoy die frees him, and he leaves the war.']] },
  { id: 'box-gov-2', title: 'The governor\'s die', blocks: [
    ['line', 'From the round after your first governor or warlord you roll one die more. Then you put one away: that die or another.'], ['line', 'It can do what every die does. For the Empire it also wakes any governor and pays for the second gift of one who is awake.'],
    ['line', '<b>Token</b>: each awake governor has one. Once a war it turns this die to the face of his second gift. Not in a round with a Lamp.'], ['line', 'With the keepers or the peoples a used token goes to the Court: after a roll it may roll one governor\'s die again.'], ['line', '<b>Contest rules</b>, if you like: all tiles lie open, the Court draws one by one and must keep the last, and beside keepers or peoples nobody uses tokens.']] },
  { id: 'box-gov-3', title: 'The five', blocks: Object.keys(GOV).map(function (n) { return ['row', function () { return PH.tok(GOV[n].c, ''); }, CHARS[GOV[n].c].n, 'Strength ' + GOV[n].res + '. ' + CHARS[GOV[n].c].out + ' <b>Lost:</b> ' + GVLOST[n]()]; }).concat([['line', '<b>Lost, in a siege</b> of ' + REG.oakthrone.n + ', ' + REG.hammerdeep.n + ' or ' + REG.citadel.n + ': one more round for a skutatos, once a battle. ' + REG.shieldkeep.n + ', taken by the Court, raises troops for the Cult.']]) },
  { id: 'box-gov-4', title: 'The dark warlords', blocks: [['line', 'A Levy die or the governor\'s die brings a warlord to an army with a unit of his nation. They bring no action die.']].concat(CAPT.map(function (c) { return ['row', function () { return PH.tok(c, 'g'); }, CHARS[c].n, 'Comes when ' + { gvbat: 'the Smiths, the Monks or Anatol are at war', gvred: 'the Golden City is at war', gvrun: 'the Thrakans are at war' }[c] + '. ' + CHARS[c].out]; }), [['line', 'Some gifts in this box are our own, where the printed ones could not be found: when Drakos comes, his two gifts, and the end of the gifts of Petros, Andronikos and Romanos.']]) }];
XBOX.gov.notes = [   // the coach: [id, side, when, line, what it is about]
  ['gwake', 'D', function () { return FG.lift() === 'M' && govs(G).some(function (n) { return !!gvHome(G, n); }); }, 'This Levy can wake a governor. He becomes a hero, safe from the Court.', ''],
  ['gtile', 'D', function () { return FG.idle() && govs(G).some(function (n) { return G.gv[n].st === 'up' && G.gv[n].t.length; }); }, function () { var n = govs(G).filter(function (n) { return G.gv[n].st === 'up' && G.gv[n].t.length; })[0]; return 'The Court corrupts ' + GUI.sN(n) + '. Wake him before ' + GOV[n].res + ' is reached.'; }, ''],
  ['glost', 'D', function () { return FG.idle() && govs(G).some(function (n) { return gvBad(G, n); }); }, function () { var n = govs(G).filter(function (n) { return gvBad(G, n); })[0]; return GUI.sN(n) + ' is lost. A hero beside him and an Envoy free him.'; }, ''],
  ['gcorr', 'G', function () { return FG.idle() && gvAims(G).length > 0; }, 'A Watch die can corrupt a governor: he then harms the Empire.', ''],
  ['gdie', 'D', function () { return FG.idle() && G.gd.iD >= 0 && !G.used.D[G.gd.iD]; }, 'The violet die is the governor\'s: it wakes others, pays second gifts.', '#t2tray .t2d.gvd'],
  ['gcapt', 'G', function () { return FG.lift() === 'M' && CAPT.some(function (c) { var x = gvCaptOK(G, c); return x && x.ok; }); }, 'This Levy can call a dark warlord. He leads one army.', ''],
  ['gcame', 'D', function () { return FG.idle() && CAPT.some(function (c) { return isOnMap(G, c); }); }, function () { var c = CAPT.filter(function (x) { return isOnMap(G, x); })[0]; return CHARS[c].short + ' leads an army at ' + rn(G.C[c]) + ' now.'; }, '']];
