// The extra boxes as the player meets them: the switches of a new game, their page in the rules, their first word at the table. Rules live in engine.js.
// Every box is on until the player turns it off; the choice is remembered (oh3_ng2; the old oh3_ng meant "off by default": of it only players, level and draft are read) and the title says what is on.
// New maps are then in the choice of the map (NG.map), and part of Surprise me; the first map stays first. The lone rival is a way to play alone.
var BOX = [
  { k: 'x1', name: 'Extra cards', line: '73 projects from ten years.', opts: [[false, 'Off'], [true, 'On']],
    rules: ['73 more projects and 10 companies are shuffled in. With the box Head start there are 11 more head starts too.',
      'Three cards of the base box make room for versions that also put a special tile on the map.',
      '<b>Machines.</b> One card holds other cards from your hand, open, with cubes on them. Each cube makes such a card 1 cheaper. You play it like a card from your hand.',
      '<b>Bell towers</b> stand in cities, one in each. <b>The camp</b> is no tile: nobody can build there, and it moves.',
      '<b>Asteroids, cubes and diseases</b> lie on cards like microbes. Only cards that name them can take or use them.',
      'Two companies on one door: a head start brings a second company. Both work, and their tags count.',
      'A court case goes only against somebody who took something from you in the same generation.'] },
  { k: 'x2', name: 'Two more maps', line: 'In the choice of the map.', maps: [['a', 'Deep Basin'], ['b', 'High Peaks']], opts: [[false, 'Off'], [true, 'On']],
    rules: ['Another map lies on the table, with its own spaces, five goals and five prizes. Everything else stays as you know it.',
      '<b>Deep Basin.</b> Some spaces give heat. A tile on the pole costs 6 credits and brings an ocean with its rating; without 6 credits you cannot build there. There are no volcanoes and no kept city site, so cards that need them may build on any land.',
      '<b>Deep Basin goals:</b> 8 different tags; 5 cards that needed something; 3 tiles on the two bottom rows; 6 energy production; 3 jovian tags. <b>Prizes:</b> greeneries, one-time projects, space tags, things on cards, building tags.',
      '<b>High Peaks.</b> Four volcanoes, one of them gives 3 cards. No kept city site.',
      '<b>High Peaks goals:</b> every production raised (with the simple start: to 2); 10 production of one kind; 4 living tags; 15 cards in play without events; 5 events. <b>Prizes:</b> cards priced 20 or more, steel and energy, tiles below the middle row, tiles beside oceans, highest rating. The rating prize is judged first.'] },
  { k: 'x4', name: 'Head start', line: 'Two gifts before the first turn.', opts: [[false, 'Off'], [true, 'On'], ['cards', 'Cards only']],
    rules: ['Before the game you see four head starts and keep two, free. When everybody has a company, each player in turn plays both. They stay with you and their tags count.',
      'One you cannot carry out is dropped for 15 credits.', '7 new projects and 5 new companies join the piles. With "Cards only" there are no head starts.',
      'The wild tag counts as any one tag when a card or an action asks for tags, and for goals. It never counts for prizes or for points.',
      'Alone you have 12 generations instead of 14.'] },
  { k: 'x3', name: 'The sister planet', line: 'Zohra wants air too.', opts: [[false, 'Off'], [true, 'On'], ['nogov', 'No government']],
    rules: ['A small second planet, Zohra, has its own track from 0 to 30 %, 2 % a step. Each step gives 1 rating. At 8 % you draw a card, at 16 % you get 1 more rating. Zohra does not end the game.',
      'A new project raises Zohra a step for 15 credits. 49 new cards and 5 companies join the piles. Four cards place a city on or near Zohra: such a city touches nothing.',
      'Floaters are things that lie on cards, like microbes. Cards that shift what a card needs also shift Zohra.',
      'After each harvest the first player raises one track by a step, or places an ocean, for the government. Nobody gets rating or a bonus for it, but cards that watch still pay. If the planet was finished at the harvest, the game ends before that. With "No government" this step is left out.',
      'There is a sixth goal, 7 floaters, and a sixth prize, most Zohra tags. Still only three of each.', 'Alone, Zohra must be full too.'] },
  { k: 'x5', name: 'Moon outposts', line: 'Small moons, ships and trade.', opts: [[false, 'Off'], [true, 'On']],
    rules: ['Outpost tiles lie beside the planet: five for two players, players and two for more. Each has a track with a marker, room for three settlers, and one place for a ship.',
      '<b>Settle</b> (a project, 17 credits): your cube goes on the lowest free step, and you get what the tile gives its settler. One cube of yours on each tile, unless a card says otherwise.',
      '<b>Trade</b> (an action): pay 9 credits, 3 energy or 3 titanium and send your ship to a tile without one. You get what the marker shows. Then every settler there gets the settler bonus, once for each cube. Then the marker falls back to just behind the last cube.',
      'After the harvest the ships come home and every marker goes up a step. Everybody has one ship; some cards give another.',
      'Three tiles are closed until somebody has a card that can hold their microbes, animals or floaters.', '49 new cards and 5 companies join the piles.',
      'Alone you start with 2 credit production less, get four tiles and give one back.'] },
  { k: 'x6', name: 'The council', line: 'Six parties, news and influence.', opts: [[false, 'Off'], [true, 'On']],
    rules: ['Six parties sit in the council. One rules: its policy works for everybody in the action phase. You have seven delegates. As an action you send one to a party: one a generation free, more for 5 credits each.',
      'Who has most delegates in a party leads it; to take over you need more, not the same. The party with most delegates is the strongest.',
      'Influence, 0 to 3: 1 for the chairman, 1 for leading the strongest party, 1 for another delegate of yours there. It makes good news better and bad news milder.',
      'After the harvest, in this order: everybody loses 1 rating; the event under "Now" happens, for everybody; the strongest party takes power and gives its bonus, its leader becomes chairman and gets 1 rating, its other delegates go home; the events move on and bring neutral delegates. Not after the last harvest.',
      '<b>Policies.</b> ' + ['S', 'F', 'K', 'G', 'U', 'R'].map(function (k) { var y = OH_MAP.PARTY[k]; return y.name + ': ' + y.policy; }).join(' '),
      '<b>Bonuses on taking power.</b> ' + ['S', 'F', 'K', 'G', 'U', 'R'].map(function (k) { var y = OH_MAP.PARTY[k]; return y.name + ': ' + y.bonus + '.'; }).join(' '),
      '16 new cards and 5 companies join the piles. Many need a party in power, or two delegates of yours in it.', 'What an event counts stops at 5, before influence, unless it says otherwise. Oceans and warmth that an event brings pay nobody; a finished track is left alone.',
      'The goal High Standing needs a rating of 26 instead of 35. At the end each party you lead and the chairman are worth 1 point.', 'Four events come only when the sister planet and the outposts are also in play.'.replace('Four', 'Five')] },
  { k: 'x7', name: 'Second helping', line: 'More head starts. Needs that box.', opts: [[false, 'Off'], [true, 'On'], ['wide', 'Wide choice']],
    rules: ['25 more head starts, 24 projects and 5 companies. It always comes together with the box Head start.',
      'These head starts can have actions and effects that last. They work like blue cards but never count as blue cards.',
      'Many cards belong to the sister planet, the outposts or the council. A card whose box is not in play stays out.',
      'A head start you cannot carry out is dropped for 15 credits.', '<b>Wide choice:</b> you choose from three companies and six head starts instead of two and four, and keep one and two as always.'] },
  { k: 'x8', name: 'The wide plain and the north sea', line: 'In the choice of the map. One is big.', maps: [['c', 'Wide Plain'], ['d', 'North Sea']], opts: [[false, 'Off'], [true, 'On']],
    rules: ['Another map with its own spaces, five goals and five prizes.',
      '<b>Wide Plain.</b> 91 spaces, best with four or five players. The planet needs more: 14 degrees, 18 % oxygen, 11 oceans, and Zohra goes to 33 %, in steps of 1 above 30.',
      '<b>Gifts on its tracks:</b> heat production at -24 and -20 degrees, a plant at -12, an ocean at 0; a card at 7 % oxygen, a temperature step at 11 %; on Zohra a card at 8 %, an outpost at 16 %, 1 more rating at 22 %.',
      'Some spaces give energy, a resource you choose, or a delegate for the council. Without the council that space gives nothing.',
      '<b>Wide Plain goals:</b> 5 earth tags; a city, a greenery and a special tile; 3 of each resource after paying; 3 cards priced 20 or more; with the council, all 7 delegates out. <b>Prizes:</b> kinds of resources, cards played, outposts and cities, steel and heat production, science and space tags.',
      '<b>North Sea.</b> A tile on the thin ice in the middle costs 4 credits and warms the planet a step. Two spaces give a delegate.',
      '<b>North Sea goals:</b> 4 plant tags; 10 energy and heat production; 4 space tags; 3 tiles on or beside volcanoes; 5 animals and microbes. <b>Prizes:</b> jovian and earth tags, biggest connected group, tiles away from oceans, events, steel and titanium production.'] },
  { k: 'x9', name: 'The north flats and the southern heights', line: 'In the choice of the map.', maps: [['e', 'North Flats'], ['f', 'Southern Heights']], opts: [[false, 'Off'], [true, 'On']],
    rules: ['Another map with its own spaces, five goals and five prizes.',
      '<b>North Flats.</b> No volcanoes: cards that need one may build on any land. Two spaces give 2 cards.',
      '<b>North Flats goals:</b> 3 special tiles; 3 kinds of things on cards; 6 steel and titanium production; 4 science tags; with the outposts, 3 outposts. <b>Prizes:</b> tiles at the edge, earth tags, plant production, cards priced 10 or less, cities.',
      '<b>Southern Heights.</b> Four volcanoes. A tile on the Radio Hill costs 5 credits and settles an outpost; without the outposts it costs and gives nothing.',
      '<b>Southern Heights goals:</b> 3 city tags; 3 tiles beside oceans; 3 plant production; 12 credit production; with the sister planet, 2 earth, 2 Zohra and 2 jovian tags. <b>Prizes:</b> power tags, tiles beside special tiles, production without credits, animals and microbes, cards that needed something.'] },
  { k: 'x11', name: 'The lone rival', line: '', alone: true, opts: [],
    rules: ['For one player. Choose "Alone" and "The lone rival" when you start a game. You play as with two players: goals, prizes and no time limit of 14 generations.',
      'It has no hand and pays nothing. Each generation it gets three projects and a bonus card. On its turn it turns over one card, while you take one or two actions as always.',
      'Each tag on a project moves the track of that tag one space, whatever the project costs or needs. What lies on the space happens at once: a tile, a step for the planet, rating, a goal, a prize. A project without tags, or a step it cannot do, gives it 5 credits.',
      'Bonus cards do other things: they take plants, build beside gardens, or help where a prize is close.',
      '<b>Your cards against it:</b> what you take from it comes out of its credits. What lowers its production moves a track back. It harvests nothing.',
      'Its tiles pay it 1 credit for each thing on the space and 2 for each ocean beside it. Its own post is worth 1 point for each space around it that is not yours.',
      '<b>The end:</b> its credits become points, 8 for one point up to generation 12, then 7, 6 and so on. If generation 20 begins, or 18 with head starts, you lose. Equal points are its win.',
      '<b>Levels:</b> Easy: single steps on its tracks do nothing, failed steps pay 3, and its prize values are 5 lower. Hard: it buys goals and its projects score. Brutal: hard, with one project more. Gentle is our own: easy, with one project less.',
      '<b>Its company</b> makes it stronger, in one of 46 ways. You see it when you touch the rival.',
      'With the council it starts with a rating of 10 and news touches only you. With the sister planet a card takes the place of the government. With outposts it collects things that move its tracks. On the Wide Plain it uses the tracks of the first map: none were published for it.'] },
  { k: 'x10', name: 'Goals and prizes box', line: '70 tiles, five and five each game.', opts: [[false, 'Off'], [true, 'Drawn'], ['pick', 'I choose']],
    rules: ['35 goals and 35 prizes. Before the cards are dealt, five of each take the place of those on the map. They are drawn, or you choose them.',
      'Prices and points stay the same, and still only three goals and three prizes count. One goal costs 20 credits instead of 8 and asks for nothing else.',
      'Tiles that look alike are not drawn together. Tiles that need a box you do not play stay out. With the sister planet its goal and prize are added.',
      'Goals that ask for resources look at what is left after you paid.'] }
];
// x10: I choose five and five
function tilesWin() {
  var X = OH.MAP.MORE, T = NG.tiles = NG.tiles || { g: [], p: [] }, col = function (w, L, h) {
    T[w] = T[w].filter(function (k) { return !L[k].need_box || NG[L[k].need_box]; });
    return '<div class="tcol"><h3>' + h + ': ' + T[w].length + ' of 5</h3>' + X.BOX[w].filter(function (k) { return !L[k].need_box || NG[L[k].need_box]; }).map(function (k) { var on = T[w].indexOf(k) >= 0; return '<button class="row wood' + (on ? ' ready' : '') + '" aria-pressed="' + on + '" data-gt="' + w + ',' + k + '"><span class="ii">' + A.gl(L[k].i) + '</span><span><b>' + L[k].name + '</b><br><small>' + L[k].text + '</small></span></button>'; }).join('') + '</div>'; };
  var ok = T.g.length === 5 && T.p.length === 5;
  openWin('Choose five goals and five prizes', '<div class="tcols">' + col('g', X.GOALS, 'Goals') + col('p', X.PRIZES, 'Prizes') + '</div>', '<button class="btn" data-do="new">Back</button><span class="sp"></span><button class="btn go" data-do="start"' + (ok ? '' : ' disabled') + '>' + (ok ? 'Start' : 'Choose ' + (10 - T.g.length - T.p.length) + ' more') + '</button>', { w: 1000, k: 'tiles' });
}
function tileTap(s) { var a = s.split(','), l = NG.tiles[a[0]], i = l.indexOf(a[1]), y = document.querySelector('#win .bd').scrollTop; if (i >= 0) l.splice(i, 1); else if (l.length < 5) l.push(a[1]); else { sfx('bad'); return; } sfx('tap'); tilesWin(); document.querySelector('#win .bd').scrollTop = y; }
// ---------- the council ----------
function delRow(k) { var y = OH.G.co.par[k], s = '', o = Object.keys(y.n).sort(function (a, b) { return (y.lead === +b) - (y.lead === +a) || y.n[b] - y.n[a]; }); o.forEach(function (p) { for (var i = 0; i < y.n[p]; i++) s += '<i class="dl' + (y.lead === +p && !i ? ' ld' : '') + '" style="' + (+p < 0 ? '--pc:#9a9a94' : pc(+p)) + '"></i>'; }); return s || '<small>nobody</small>'; }
function partyHTML(k, btn) { var C = OH.G.co, Y = OH.MAP.PARTY[k]; return '<div class="pty' + (C.rule === k ? ' ru' : '') + '" style="--y:' + Y.col + '"><i class="gb cd">' + A.gl(Y.i) + '</i><div class="pn"><b>' + Y.name + '</b>' + (C.rule === k ? '<em>rules</em>' : '') + (C.dom === k ? '<em class="st">strongest</em>' : '') + '<div class="dls">' + delRow(k) + '</div></div>' + (btn || '') + '</div>'; }
function eventHTML(when, id) { var e = OH.EVENTS[id]; return '<div class="evn"><b>' + when + ': ' + (e ? e.name : 'nothing yet') + '</b>' + (e ? '<br><small>' + e.text + '</small>' : '') + '</div>'; }
function councilWin() {
  var G = OH.G, C = G.co, P = P0(), my = myTurn(), free = P.lobby && P.del > 0, can = my && P.del > 0 && (free || OH.cash(0) >= 5), Y = OH.MAP.PARTY[C.rule];
  openWin('The council', '<p><b>' + Y.name + ' rule.</b> ' + Y.policy + '</p>' + (Y.act ? '<p><button class="btn go" data-pol="1"' + (my && OH.policyOk(0) ? '' : ' disabled') + '>Pay 10 for it</button></p>' : '') + '<p>Chairman: ' + (C.chair < 0 ? 'neutral' : chip(C.chair, who(C.chair))) + '. Your influence: <b>' + OH.influence(0) + '</b>. Delegates left: ' + P.del + '.</p><div class="ptys">' + Object.keys(OH.MAP.PARTY).map(function (k) { return partyHTML(k, '<button class="btn" data-lob="' + k + '"' + (can ? '' : ' disabled') + '>' + (free ? 'Send' : 'Send 5') + '</button>'); }).join('') + '</div><h3 style="margin-top:12px">News</h3><div class="evs">' + eventHTML('Now', C.now) + eventHTML('Next', C.coming) + eventHTML('Later', C.distant) + '</div>', '', { w: 1000, k: 'council' });
}
function councilMini() { var C = OH.G.co, e = OH.EVENTS[C.now]; return '<button class="cmini" data-w="council" style="--y:' + OH.MAP.PARTY[C.rule].col + '"><b>' + A.gl('council') + OH.MAP.PARTY[C.rule].name + ' rule</b><small>Influence ' + OH.influence(0) + (e ? '. After this harvest: ' + e.name : '') + '</small></button>'; }
function councilAsk(h, d) {   // a delegate to send, or one to send home
  if (h === 'party') openWin(from(d) + (d.n > 1 ? d.n + ' delegates' + (d.same ? ' to one party' : '') : 'a delegate') + ': where to?', '<div class="ptys">' + d.list.map(function (k) { return partyHTML(k, '<button class="btn go" data-party="' + k + '">Send</button>'); }).join('') + '</div>', '', { stay: true, peek: true, k: 'qparty', w: 1000 });
  else openWin(from(d) + (d.swap ? 'whose place?' : 'who goes home?'), '<div class="seg" style="flex-direction:column;align-items:stretch">' + d.list.map(function (x) { return '<button class="row wood" data-deleg="' + x.k + ',' + x.o + '" style="min-height:52px">' + (x.o < 0 ? '<b>Neutral</b>' : chip(x.o, who(x.o))) + '<span class="nx">' + OH.MAP.PARTY[x.k].name + '</span></button>'; }).join('') + '</div>', '', { stay: true, peek: true, k: 'qdeleg', w: 640 });
}
// what the council did at the turn of the generation, told once above the new cards
function newsHTML() {
  var N = OH.G.news; if (!N || !N.now || N.gen !== OH.G.gen - 1) return ''; var a = N.was[0], b = N.now[0], o = [], e = OH.EVENTS[N.event];
  [['tr', 'rating'], ['mc'], ['steel'], ['ti'], ['plant'], ['energy'], ['heat'], ['cards', 'cards']].forEach(function (x) { var n = b[x[0]] - a[x[0]]; if (n) o.push(sgn(n) + ' ' + (x[1] || resName(x[0], n))); });
  return '<div class="evn" style="margin-bottom:10px"><b>' + (e ? 'News: ' + e.name + '.' : 'The council met.') + '</b> <small>' + (e ? e.text + ' ' : '') + OH.MAP.PARTY[N.rule].name + ' rule now' + (N.chair < 0 ? '' : ', ' + (N.chair ? who(N.chair) + ' is' : 'you are') + ' chairman') + '.</small><br>For you: <b>' + (o.join(', ') || 'no change') + '</b></div>';
}
function councilTap(d) {
  if (d.lob) { closeWin(); act({ t: 'lobby', k: d.lob }); } else if (d.pol) { closeWin(); act({ t: 'policy' }); } else if (d.party) { closeWin(); act({ t: 'party', k: d.party }); } else if (d.deleg) { var a = d.deleg.split(','); closeWin(); act({ t: 'deleg', k: a[0], o: +a[1] }); } else return false; return true;
}
// ---------- the outposts ----------
function outShort(k) { var T = OH.MAP.OUT[k]; return { c: T, build: opsWord(T.build), bonus: opsWord(T.bonus) }; }
function opsWord(l) { return l.map(function (o) { var n = o.n || 1; return o.op === 'prod' ? '+' + n + ' ' + resName(o.r, 1) + ' production' : o.op === 'gain' ? n + ' ' + resName(o.r, n) : o.op === 'ocean' ? 'an ocean' : o.op === 'draw' ? n + (n > 1 ? ' cards' : ' card') : o.op === 'drop' ? 'then drop 1' : n + ' ' + o.kind + (n > 1 ? 's' : '') + ' on a card'; }).join(', '); }
function outCell(k, i) { var T = OH.MAP.OUT[k], v = T.steps[i]; return k === 'sea' ? A.cube(v) : '<b>' + v + '</b>'; }
// a painted outpost or ship picture (media/exp-x5-*.webp) when the file is there, else the drawing
function expImg(name, px, drawn) { var u = typeof window !== 'undefined' && window.gxExp && gxExp(name); return u ? '<img alt="" src="' + u + '" style="width:' + px + 'px;height:' + px + 'px;object-fit:contain;flex:none">' : drawn; }
// one tile as it lies there: moon, track, cubes, marker, ship. foot: its buttons
function outTileHTML(t, foot) {
  var T = OH.MAP.OUT[t.k], w = outShort(t.k), x = '', i;
  for (i = 0; i < 7; i++) x += '<span class="os' + (i === t.at && !t.shut ? ' at' : '') + '">' + (t.own[i] !== undefined ? '<i class="ocb" style="' + pc(t.own[i]) + '"></i>' : '') + outCell(t.k, i) + '</span>';
  return '<div class="ot wood' + (t.shut ? ' shut' : '') + '" data-out="' + t.k + '"><div class="oh">' + expImg('outpost-' + t.k, 40, '<i class="moon" style="--m:' + T.col + '">' + A.gl(T.i) + '</i>') + '<b>' + T.name + '</b>' + (t.ship >= 0 ? '<span class="oship" style="' + pc(t.ship) + '">' + expImg('ship', 22, A.gl('ship')) + (t.ship ? who(t.ship) : 'Yours') + '</span>' : t.shut ? '<span class="oship none">closed</span>' : '') + '</div>' +
    '<div class="otr">' + x + '</div><p><small>Settler: ' + w.build + '. At every trade: ' + w.bonus + '.</small></p>' + (t.shut ? '<p><small>Opens when a card in play can hold a ' + T.holds + '.</small></p>' : '') + (foot ? '<div class="of2">' + foot + '</div>' : '') + '</div>';
}
function outWin() {
  var G = OH.G, my = myTurn(), can = OH.tradeable(0), sc = OH.stdCost(0, 'settle'), rich = my && ['mc', 'energy', 'ti'].some(function (r) { return can.length && OH.tradeOk(0, can[0], r); });
  openWin('Outposts', '<p>' + (OH.freeShips(0) ? 'Your ship is free: trade for ' + ['mc', 'energy', 'ti'].map(function (r) { return OH.tradeCost(0, r) + ' ' + A.cube(r); }).join(' or ') + '.' : 'Your ships are out until the harvest.') + '</p><div class="outs">' + G.out.map(function (t) {
    var ok = OH.settleable(0).indexOf(t.k) >= 0; return outTileHTML(t, t.shut ? '' : '<button class="btn" data-oset="' + t.k + '"' + (my && ok && OH.stdOk(0, 'settle') ? '' : ' disabled') + '>' + (t.own.indexOf(0) >= 0 ? 'Settled' : 'Settle ' + sc) + '</button><button class="btn go" data-otr="' + t.k + '"' + (rich && can.indexOf(t.k) >= 0 ? '' : ' disabled') + '>Trade</button>'); }).join('') + '</div>', '', { w: 1240, k: 'out' });
}
// settle, add a tile, move a marker, a free trade: touch the tile
function outAsk(h, d) {
  var say = { settle: ['settle where?', 'Settle here'], newtile: ['add which tile?', 'Add it'], freetrade: ['trade where?', 'Trade here'], marker: [d.dir > 0 ? 'which marker goes up?' : 'which marker goes down?', d.dir > 0 ? 'Up a step' : 'Down a step'] }[h];
  openWin(from(d) + say[0], '<div class="outs">' + d.list.map(function (k) { var t = OH.outTile(k) || { k: k, at: 1, own: [], ship: -1 }; return outTileHTML(t, '<button class="btn go" data-opick="' + k + '">' + say[1] + '</button>' + (h === 'freetrade' && OH.tradeStep(0) && t.at < 6 ? '<button class="btn" data-opick="' + k + ',' + Math.min(OH.tradeStep(0), 6 - t.at) + '">Marker up first</button>' : '')); }).join('') + '</div>', '', { peek: true, stay: true, k: 'qout', w: 1240 });
}
function tradeWin(k, up) {
  var t = OH.outTile(k), T = OH.MAP.OUT[k], mx = Math.min(OH.tradeStep(0), 6 - t.at); up = up === undefined ? mx : up; var got = T.trade[t.at + up], mine = t.own.filter(function (p) { return p === 0; }).length; UI.trade = { k: k, up: up };
  openWin('Trade with ' + T.name, '<p style="font-size:1.12em">You get <b>' + (got.length ? opsWord(got) : 'nothing at this step') + '</b>' + (mine ? ' and as settler ' + opsWord(T.bonus) + (mine > 1 ? ', ' + mine + ' times' : '') : '') + '.</p>' + OH.others(0).filter(function (p) { return t.own.indexOf(p) >= 0; }).map(function (p) { return '<p>' + chip(p, who(p)) + ' gets ' + opsWord(T.bonus) + '.</p>'; }).join('') +
    (mx ? '<p><b>Marker up first?</b></p><div class="seg">' + Array.from({ length: mx + 1 }, function (_, i) { return '<button class="btn' + (i === up ? ' on' : '') + '" data-otr="' + k + ',' + i + '">' + (i ? '+' + i : 'No') + '</button>'; }).join('') + '</div>' : '') + '<p><b>Pay with</b></p><div class="seg">' + ['mc', 'energy', 'ti'].map(function (r) { return '<button class="btn go" data-opay="' + r + '"' + (OH.tradeOk(0, k, r) && myTurn() ? '' : ' disabled') + '>' + OH.tradeCost(0, r) + ' ' + A.cube(r) + '</button>'; }).join('') + '</div>', '<button class="btn" data-w="out">Back</button>', { w: 560, k: 'trade' });
}
function outTap(d) {   // true when the touch was for the outposts
  if (d.oset) { UI.osettle = d.oset; closeWin(); act({ t: 'std', k: 'settle' }); if (OH.G.pending && OH.G.pending.h === 'settle' && OH.G.pending.d.list.indexOf(d.oset) >= 0) { closeWin(); act({ t: 'settle', k: d.oset }); } }
  else if (d.otr) { var a = d.otr.split(','); tradeWin(a[0], a[1] === undefined ? undefined : +a[1]); } else if (d.opay) { var x = UI.trade; closeWin(); act({ t: 'trade', k: x.k, r: d.opay, up: x.up }); }
  else if (d.opick) { var b = d.opick.split(','), h = OH.G.pending.h; closeWin(); act({ t: h, k: b[0], up: +b[1] || 0 }); } else if (d.w === 'out') outWin(); else return false;
  return true;
}
function sisterWin() { var G = OH.G, Z = OH.MAP.LIM.z, gift = { card: 'a card', tr: '1 more rating', outpost: G.out ? 'an outpost' : 'an outpost, if that box is in play' }; openWin('Zohra, the sister planet', '<div class="hc" style="align-items:center"><svg viewBox="-48 -48 96 96" style="width:min(230px,60vw);flex:none">' + sisterNow(true) + '</svg><div class="tx"><p style="font-size:1.12em"><b>' + G.sister + ' of ' + OH.SIS_MAX + ' %.</b> Each step is +1 rating.</p><p>' + Object.keys(Z).map(function (v) { return 'At ' + v + ' %: ' + gift[Z[v]] + '.'; }).join(' ') + '</p>' + ['v1', 'v2', 'v3', 'v4'].filter(function (k) { return G.tiles[k]; }).map(function (k) { return '<p>' + chip(G.tiles[k].o, who(G.tiles[k].o)) + ' ' + OH.MAP.OFFMAP[k].name + '</p>'; }).join('') + '</div></div>', '', { w: 640 }); }
function ngVal(v) { return v === 'true' ? true : v === 'false' ? false : v; }
function boxesOn(o) { return BOX.filter(function (b) { return !b.alone && o[b.k]; }); }
function boxLine(o) { var n = boxesOn(o).length, all = BOX.length - 1; return n ? 'With ' + (n === all ? 'all ' : '') + n + ' extra box' + (n > 1 ? 'es' : '') : 'Base box only'; }
function boxAll(o, on) { BOX.forEach(function (b) { if (!b.alone) o[b.k] = on; }); if (!on) o.map = ''; return o; }
// the maps one can choose now; what the letter of a map means for the engine: {x2: 'a'}
function maps(o) { return BOX.reduce(function (l, b) { return b.maps && o[b.k] ? l.concat(b.maps) : l; }, []); }
function mapPick(o) { var r = {}; BOX.forEach(function (b) { if (b.maps && o[b.k]) b.maps.forEach(function (m) { if (m[0] === o.map) r[b.k] = m[0]; }); }); return r; }
function mapAny(o) { var l = [''].concat(maps(o).map(function (m) { return m[0]; })); return l[Math.floor(Math.random() * l.length)]; }
function mapRow() { var l = maps(NG); return l.length ? '<h3 style="margin-top:16px">Map</h3><p>' + (NG.map === 'any' ? 'One of ' + (l.length + 1) + ', drawn when you start.' : NG.map === 'c' ? 'The big one: best with four or five players.' : NG.map ? 'Its own spaces, goals and prizes.' : 'The first map. Start here.') + '</p><div class="seg" role="group" aria-label="Map">' + [['', 'First map'], ['any', 'Surprise me']].concat(l).map(function (x) { return '<button class="btn' + ((NG.map || '') === x[0] ? ' on' : '') + '" data-ng="map,' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : ''; }
// what the rules book speaks of: the boxes of the game on the table, or on the title what is switched on
function boxMix() {
  if (UI.on && OH.G) { var x = Object.assign({}, OH.G.x); if (OH.G.lone) x.x11 = true; return x; } var o = {}; boxesOn(NG).forEach(function (b) { o[b.k] = true; }); o.x11 = true; return o;
}
function boxPick(o) { return BOX.reduce(function (r, b) { if (o[b.k] && !b.alone && !b.maps) r[b.k] = o[b.k] === 'pick' ? o.tiles || true : o[b.k]; return r; }, Object.assign(o.fresh ? { fresh: true } : {}, mapPick(o))); }
function boxRows() { var on = boxesOn(NG), all = BOX.length - 1; return '<h3 style="margin-top:16px">Extra boxes</h3><p id="bxline">' + (on.length ? 'With ' + on.length + ': ' + on.map(function (b) { return b.name; }).join(', ') + '.' : 'Base box only.') + '</p><div class="seg" role="group" style="margin-bottom:10px"><button class="btn' + (on.length ? '' : ' on') + '" data-ng="boxes,false">Base box only</button><button class="btn' + (on.length === all ? ' on' : '') + '" data-ng="boxes,true">All extra boxes</button></div>' + BOX.filter(function (b) { return !b.alone; }).map(function (b) { return '<div class="bx"><span><b>' + b.name + '</b><br>' + b.line + '</span><span class="seg" role="group" aria-label="' + b.name + '">' + b.opts.map(function (x) { return '<button class="btn' + ((NG[b.k] || false) === x[0] ? ' on' : '') + '" data-ng="' + b.k + ',' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>'; }).join('') + (NG.players && ['x1', 'x3', 'x4', 'x5', 'x6', 'x7'].some(function (k) { return NG[k]; }) ? '<div class="bx"><span><b>New companies</b><br>Choose from the piles, or one new one for sure.</span><span class="seg" role="group" aria-label="New companies">' + [[false, 'Mixed in'], [true, 'One each']].map(function (x) { return '<button class="btn' + ((NG.fresh || false) === x[0] ? ' on' : '') + '" data-ng="fresh,' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>' : ''); }
// a new thing is told once on this device, on the line, in the turn in which it first matters; a tap on it opens its page
var FRESH = [
  ['x5', function () { return OH.G.out; }, 'Moon outposts: your ship can trade with one each generation.'],
  ['x6', function () { return OH.G.co && P0().lobby; }, 'The council: send one delegate to a party, free.'],
  ['x3', function () { return OH.G.x.x3 && OH.cash(0) >= 15; }, 'Zohra wants air too: raise it a step for 15 credits.'],
  ['x11', function () { return OH.G.lone; }, 'The lone rival turns over one card a turn. Touch it.'],
  ['x10', function () { return OH.G.x.x10 && !OH.G.solo; }, 'Goals and prizes were drawn for this game: touch a sign.'],
  ['x2', function () { return OH.G.x.x2; }, 'This map has its own spaces, goals and prizes.'], ['x8', function () { return OH.G.x.x8; }, 'This map has its own spaces, goals and prizes.'], ['x9', function () { return OH.G.x.x9; }, 'This map has its own spaces, goals and prizes.']];
function freshLine() {
  var at = [OH.G.seed, OH.G.gen, OH.G.acts, P0().played.length].join(); if (UI.jr) return ''; if (UI.fresh && UI.fresh.at === at) return UI.fresh.t; UI.fresh = { at: at, t: '' };
  var seen = LS.get('oh3_new') || {}, n = FRESH.filter(function (x) { return !seen[x[0]] && x[1](); })[0]; if (!n) return ''; seen[n[0]] = 1; LS.set('oh3_new', seen); return UI.fresh.t = '<span data-gxr-open="box-' + n[0] + '" style="cursor:pointer">' + n[2] + '</span>';
}
// their pages in the rules book: at most 80 words a page
function boxPages() {
  var out = [], words = function (t) { return t.split(' ').length; };
  BOX.forEach(function (b) { var pg = null, n = 0, k = 0; b.rules.forEach(function (r) { if (!pg || n + words(r) > 80) { pg = { id: 'box-' + b.k + (k ? '-' + k : ''), box: b.k, title: 'Extra box: ' + b.name + (k ? ' (' + (k + 1) + ')' : ''), blocks: [] }; k++; n = 0; out.push(pg); } n += words(r); pg.blocks.push(['line', r]); }); });
  return out;
}
