// The extra boxes as the player meets them: the switches of a new game, their page in the rules, their first word at the table. Rules live in engine.js.
// Every box is off until the player turns it on; the choice is remembered (oh3_ng) and the title says what is on.
var BOX = [
  { k: 'x4', name: 'Head start', line: 'Two gifts before the first turn.', opts: [[false, 'Off'], [true, 'On'], ['cards', 'Cards only']],
    rules: ['Before the game you see four head starts and keep two, free. When everybody has a company, each player in turn plays both. They stay with you and their tags count.',
      'One you cannot carry out is dropped for 15 credits.', '7 new projects and 5 new companies join the piles. With "Cards only" there are no head starts.',
      'The wild tag counts as any one tag when a card or an action asks for tags, and for goals. It never counts for prizes or for points.',
      'Alone you have 12 generations instead of 14.'] }
];
function ngVal(v) { return v === 'true' ? true : v === 'false' ? false : v; }
function boxesOn(o) { return BOX.filter(function (b) { return o && o[b.k]; }); }
function boxNames(o) { return boxesOn(o).map(function (b) { return b.name; }).join(', '); }
function boxPick(o) { return BOX.reduce(function (r, b) { if (o[b.k]) r[b.k] = o[b.k]; return r; }, {}); }
function boxRows() { return '<h3 style="margin-top:16px">Extra boxes</h3><p>Each adds new cards and rules. Best one at a time.</p>' + BOX.map(function (b) { return '<div class="bx"><span><b>' + b.name + '</b><br>' + b.line + '</span><span class="seg" role="group" aria-label="' + b.name + '">' + b.opts.map(function (x) { return '<button class="btn' + ((NG[b.k] || false) === x[0] ? ' on' : '') + '" data-ng="' + b.k + ',' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>'; }).join(''); }
// their pages in the rules book: at most 80 words a page
function boxPages() {
  var out = [], words = function (t) { return t.split(' ').length; };
  BOX.forEach(function (b) { var pg = null, n = 0, k = 0; b.rules.forEach(function (r) { if (!pg || n + words(r) > 80) { pg = { id: 'box-' + b.k + (k ? '-' + k : ''), title: 'Extra box: ' + b.name + (k ? ' (' + (k + 1) + ')' : ''), blocks: [] }; k++; n = 0; out.push(pg); } n += words(r); pg.blocks.push(['line', r]); }); });
  return out;
}
