// The extra boxes as the player meets them: the switches of a new game, their page in the rules, their first word at the table. Rules live in engine.js.
// Every box is off until the player turns it on; the choice is remembered (oh3_ng) and the title says what is on.
var BOX = [
  { k: 'x2', name: 'Two more maps', line: 'Another side of the planet.', opts: [[false, 'Off'], ['a', 'Deep Basin'], ['b', 'High Peaks']],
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
      'There is a sixth goal, 7 floaters, and a sixth prize, most Zohra tags. Still only three of each.', 'Alone, Zohra must be full too.'] }
];
function sisterWin() { var G = OH.G; openWin('Zohra, the sister planet', '<div class="hc" style="align-items:center"><svg viewBox="-48 -48 96 96" style="width:min(230px,60vw);flex:none">' + sisterNow(true) + '</svg><div class="tx"><p style="font-size:1.12em"><b>' + G.sister + ' of 30 %.</b> Each step is +1 rating.</p><p>At 8 %: a card. At 16 %: 1 more rating.</p>' + ['v1', 'v2', 'v3', 'v4'].filter(function (k) { return G.tiles[k]; }).map(function (k) { return '<p>' + chip(G.tiles[k].o, who(G.tiles[k].o)) + ' ' + OH.MAP.OFFMAP[k].name + '</p>'; }).join('') + '</div></div>', '', { w: 640 }); }
function ngVal(v) { return v === 'true' ? true : v === 'false' ? false : v; }
function boxesOn(o) { return BOX.filter(function (b) { return o && o[b.k]; }); }
function boxNames(o) { return boxesOn(o).map(function (b) { return b.name; }).join(', '); }
function boxPick(o) { return BOX.reduce(function (r, b) { if (o[b.k]) r[b.k] = o[b.k]; return r; }, o.fresh ? { fresh: true } : {}); }
function boxRows() { return '<h3 style="margin-top:16px">Extra boxes</h3><p>Each adds new cards and rules. Best one at a time.</p>' + BOX.map(function (b) { return '<div class="bx"><span><b>' + b.name + '</b><br>' + b.line + '</span><span class="seg" role="group" aria-label="' + b.name + '">' + b.opts.map(function (x) { return '<button class="btn' + ((NG[b.k] || false) === x[0] ? ' on' : '') + '" data-ng="' + b.k + ',' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>'; }).join('') + (NG.players && ['x3', 'x4', 'x5', 'x6', 'x7'].some(function (k) { return NG[k]; }) ? '<div class="bx"><span><b>New companies</b><br>Choose from the piles, or one new one for sure.</span><span class="seg" role="group" aria-label="New companies">' + [[false, 'Mixed in'], [true, 'One each']].map(function (x) { return '<button class="btn' + ((NG.fresh || false) === x[0] ? ' on' : '') + '" data-ng="fresh,' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>' : ''); }
// their pages in the rules book: at most 80 words a page
function boxPages() {
  var out = [], words = function (t) { return t.split(' ').length; };
  BOX.forEach(function (b) { var pg = null, n = 0, k = 0; b.rules.forEach(function (r) { if (!pg || n + words(r) > 80) { pg = { id: 'box-' + b.k + (k ? '-' + k : ''), title: 'Extra box: ' + b.name + (k ? ' (' + (k + 1) + ')' : ''), blocks: [] }; k++; n = 0; out.push(pg); } n += words(r); pg.blocks.push(['line', r]); }); });
  return out;
}
