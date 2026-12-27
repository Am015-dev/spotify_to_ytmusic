// ===== The rules book (shell/gx-rules.js). Content follows RULES-CHECKLIST.md and the engine; at most 90 words a page. =====
(function () {
  // ---- pictures: the game's own symbols and card art (art.js) and its own card face (ui.js) ----
  var u = function (stem) { return function () { return TTA.url(stem); }; };
  var face = function (id) {
    var d = window.TT_UI.cardEl(TT.BYID[id], 112);
    [].forEach.call(d.querySelectorAll('.art[data-s]'), function (a) { a.style.background = 'url("' + TTA.url(a.dataset.s) + '") center/' + (/^(coin|icon|res|sci)/.test(a.dataset.s) ? 'contain' : 'cover') + ' no-repeat'; });
    d.style.cssText += ';position:relative;flex:none;width:112px;height:152px;pointer-events:none'; return d.outerHTML;
  };
  var faces = function (ids) { return function () { return '<div style="display:flex;gap:10px;justify-content:center;padding:10px">' + ids.map(face).join('') + '</div>'; }; };
  var img = function (stem, x, y, w) { return '<image href="' + TTA.url(stem).replace(/&/g, '&amp;').replace(/"/g, '%22') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '"/>'; };
  var war = function () {
    var h = '<rect x="2" y="30" width="376" height="30" rx="8" fill="#e6d3a8" stroke="#2b1d0e" stroke-width="2"/>';
    for (var i = -9; i <= 9; i++) h += '<rect x="' + (181 + i * 19.6) + '" y="34" width="16" height="22" rx="3" fill="' + (i === 0 ? '#8a6a3a' : Math.abs(i) === 9 ? '#c0322a' : '#fff6de') + '"/>';
    [-6, -3, 3, 6].forEach(function (v) { h += img('coin', 177 + v * 19.6, 2, 24); });
    return '<svg viewBox="0 0 380 66">' + h + img('icon-shield', 177, 33, 24) + '</svg>';
  };
  var pyramid = function () {
    var h = '';
    [2, 3, 4, 5, 6].forEach(function (n, r) { for (var i = 0; i < n; i++) h += '<rect x="' + (150 - n * 25 + i * 50 + 2) + '" y="' + (r * 34 + 2) + '" width="44" height="52" rx="6" fill="' + (r % 2 ? '#2f405a' : '#fff1cd') + '" stroke="' + (r === 4 ? '#f2c230' : '#2b1d0e') + '" stroke-width="' + (r === 4 ? 4 : 2) + '"/>'; });
    return '<svg viewBox="0 0 300 192">' + h + '</svg>';
  };
  var lay = function (a) { return function () {   // the real layout of an age (data.js)
    var L = (TT_BOXUI.mix().x6 ? TT.LAYOUTL : TT.LAYOUT)[a], m = Math.max.apply(null, L.map(function (r) { return Math.max.apply(null, r.xs.map(Math.abs)); })), h = '';
    L.forEach(function (r, y) { r.xs.forEach(function (x) { h += '<rect x="' + (x + m) * 6 + '" y="' + y * 9 + '" width="11" height="15" rx="1.5" fill="' + (r.up ? '#fff1cd' : '#2f405a') + '" stroke="#2b1d0e" stroke-width=".8"/>'; }); });
    return '<svg viewBox="-1 -1 ' + (m * 12 + 13) + ' ' + (L.length * 9 + 8) + '">' + h + '</svg>'; }; };
  var row = function (stem, b, t) { return ['row', u(stem), b, t]; };
  var list = function (id, title, items, from, to) { return { id: id, title: title, blocks: items.slice(from, to).map(function (c) { return row(c.stem, c.nm, c.text + '.'); }) }; };

  var PAGES = function () {
    var x = TT_BOXUI.mix(), big = x.x6, wx = TT.wondersOf(x), tx = TT.tokensOf(x), more = function (c, l) { return c ? l : []; };   // the boxes in play change what the base pages say
    return [
      { id: 'win', title: 'How you win', blocks: [
        ['line', 'Build the better city. There are two players and three ages.'],
        row('icon-vp', 'Most points', 'After Age III, the most points wins.'),
        row('icon-shield', 'War', 'Reach 9 war steps and win at once.'),
        row('sci-globe', 'Science', 'Own 6 different science symbols and win at once.'),
        ].concat(more(big, [row('c-left', 'All six halls', 'Hold them all and win at once. See [[x6|The Assembly]].')]), [
        ['line', 'Such a win ends the game, whatever the points.'],
        ['note', 'A Journey stop may change a rule. It says so before you play.']]) },
      { id: 'turn', title: 'Your turn in steps', blocks: [
        ].concat(more(big, [['step', 'If you like, use one ready [[x6plots|plot]].']]), [
        ['step', 'Take one card that nothing covers. It glows.' + (x.x3 ? ' Or, from Age II, [[x3call|call a god]] instead.' : '')],
        ['step', 'Use it: [[build|Build]], [[sell|Sell]] or [[wonder|Wonder]]' + (big ? ', or lay it under a [[x6plots|plot]]' : '') + '.'],
        ['step', 'Then your rival moves, unless a wonder or token gives you an extra turn.'],
        ['example', pyramid, 'Gold edge: free to take. A card turns face up once nothing covers it.']]) },
      { id: 'build', title: 'Build', blocks: [
        ['example', faces(['a1-timber-stand', 'a1-bathhouse']), 'Pay the cost and add the card to your city. A card with no cost is free.'],
        ['line', 'Your brown and grey cards make resources for free, every time. A coin cost is paid in coins.'],
        ['line', 'Short of a resource? [[trade|Buy it]] with coins.']] },
      { id: 'trade', title: 'Costs and coins', blocks: [
        row('res-wood', 'Buying', 'Each resource you lack costs 2 coins, plus 1 for every unit your rival makes with brown or grey cards.'),
        row('coin', 'The bank', 'Gets the coins, not your rival. Yellow cards and wonders do not raise the price.'),
        row('a1-timber-depot', 'Depots', 'Make one resource cost 1 coin. Customs Quay does this for glass and papyrus.'),
        row('a2-caravan-post', 'Choice', 'A resource-choice card or wonder gives one unit of one resource per purchase.')] },
      { id: 'example', title: 'A price, worked out', blocks: [
        ['example', faces(['a2-judges-hall']), "Judges' Hall needs 2 wood and 1 glass."],
        ['line', 'You make 1 wood. Your rival makes 1 wood and no glass.'],
        ['step', 'The missing wood: 2 + 1 = <b>3 coins</b>.'],
        ['step', 'The missing glass: 2 + 0 = <b>2 coins</b>.'],
        ['step', 'You pay <b>5 coins</b> to the bank and build it. It scores 5 points.']] },
      { id: 'chain', title: 'Chains', blocks: [
        ['example', faces(['a1-open-stage', 'a2-hero-monument']), 'Open Stage gives the mask. Hero Monument shows it.'],
        ['line', 'If you own the card that gives the mark, the new card is free: no coins, no resources.'],
        ['note', 'City Planning pays you 4 coins whenever you build by chain.']] },
      { id: 'sell', title: 'Sell', blocks: [
        row('coin', 'Take coins', '2 coins, plus 1 for each yellow card you own.'),
        row('a1-roadside-inn', 'Yellow cards', 'With two of them, selling pays 4.'),
        ['line', 'The card is thrown away. It is gone from your city and your rival\'s.'],
        ['line', 'Anyone may look through the thrown-away cards at any time: tap the pile on the mat.'],
        ['note', 'Marble Barrow can rebuild a thrown card for free.']] },
      { id: 'wonder', title: 'Wonder', blocks: [
        row('w-bronze-titan', 'Raise it', 'Pay one of your wonders\' cost and tuck the card under it.'),
        ['line', 'Wonders give points and often coins, shields, an extra turn or a removed rival card. Tap one to read it.'],
        ['line', 'Only <b>7 wonders</b> can be built in the whole game. After that the rest are lost.']] },
      { id: 'war', title: 'War', blocks: [
        ['example', war, 'The pawn starts in the middle. Each shield moves it one step toward your rival.'],
        ['line', big ? 'Crossing the 3-step and 6-step marks moves pieces in the halls: [[x6war|war with the Assembly]].' : 'Crossing the 3-step mark makes your rival lose 2 coins, the 6-step mark 5. Each pays once, never below 0 coins.'],
        ['line', 'Reaching 9 steps wins at once.'],
        ['table', [['Pawn on your side', 'Points at the end'], ['1 or 2 steps', '2'], ['3 to 5', '5'], ['6 to 8', '10']]]] },
      { id: 'science', title: 'Science', blocks: [
        row('sci-wheel', 'Symbols', 'Green cards carry them.'),
        row('sci-scale', 'A pair', 'A second card with the same symbol lets you take one face-up progress token. Once per symbol.'),
        row('sci-law', 'Six', 'Six different symbols win at once. The Code of Law token counts as one symbol.'),
        ['line', 'See the [[tokens|progress tokens]].']] },
      { id: 'ages', title: 'Ages and who starts', blocks: [
        ['line', big ? 'There are three ages. They deal pyramids of 25, 25 and 23 cards.' : 'There are three ages. Each deals a new pyramid of 20 cards.'],
        x.x3 ? row('s-civic', 'Great shrines', 'Age III has 3 of them, and no guilds. See [[x3shrine|great shrines]].') : row('g-merchants', 'Guilds', 'Age III has 3 purple guild cards. They score from the city that has more.'),
        row('icon-shield', 'Who starts', 'The pawn is closer to the weaker player, who chooses who starts the next age.'),
        ['line', 'With the pawn in the middle, whoever took the last card chooses.'],
        ['line', 'An extra turn earned on the last card of an age is lost.'],
        ['note', 'The first player opens Age I.']] },
      { id: 'layouts', title: 'How the cards lie', size: [150, 104], blocks: [
        ['row', lay(1), 'Age I', (big ? 'Seven' : 'Six') + ' cards are open at the start. Light cards lie face up, dark ones face down.'],
        ['row', lay(2), 'Age II', 'It stands on its head: ' + (big ? 'three' : 'two') + ' cards are open at the start.'],
        ['row', lay(3), 'Age III', 'Two cards are open, and only two hold the middle together.'],
        ['line', 'Three cards of each age and ' + (x.x3 ? 'two of the five great shrines' : 'four of the seven guilds') + ' stay in the box unseen. ' + (x.x3 ? 'Shrine' : 'Guild') + ' cards have their own back.']] },
      { id: 'score', title: 'Scoring and ties', blocks: [
        row('icon-vp', 'Count', 'Points on cards, wonders and tokens.'),
        row('coin', 'Coins', '1 point per 3 coins.'),
        row('icon-shield', 'War', 'The [[war|war points]].')].concat(more(x.x3, [row('s-civic', 'Gods and shrines', 'Some gods give points. Shrines give 5, 12 or 21.')]), more(big, [row('c-left', 'Halls', 'The points of every hall you hold.')]), [
        ['line', 'Most points wins. A tie goes to the player with more blue-card points. Still tied: you share the win.'],
        ['note', 'Tap the score to see how the points add up.']]) },
      { id: 'setup', title: 'Setting up', blocks: [
        row('coin', '7 coins', 'Each player starts with them.'),
        row('w-sky-tomb', 'Wonders', 'Eight of ' + wx.length + ' are dealt in two groups of four. You end with four each.'),
        ['step', 'Group 1: first player takes 1, second takes 2, first gets the last.'],
        ['step', 'Group 2: second player takes 1, first takes 2, second gets the last.'],
        row('t-law', 'Tokens', 'Five of ' + tx.length + ' lie face up.'),
        ['line', 'The war pawn starts in the middle.']] },
      { id: 'modes', title: 'Ways to play', blocks: [
        ['line', '<b>Play:</b> the full game against a computer rival. Pick its level.'],
        ['line', '<b>First game:</b> a whole game, explained as you play.'],
        ['line', '<b>Journey:</b> our story, stop by stop.'],
        ['line', '<b>Two players:</b> on one screen. <b>Watch:</b> two computers play. <b>Play alone:</b> against a paper leader, very hard.'],
        ['line', '<b>Boxes and cards</b> on the title: every add-on box has its own switch. A change counts from the next game.'],
        ['line', '<b>Practise one rule</b> is in the Menu and on the title.']] },
      list('tokens', 'Progress tokens', tx, 0, 5), list('tokens2', 'More progress tokens', tx, 5, 10), list('tokens3', 'Tokens of the extras', tx, 10, 15),
      list('wonders', 'Wonders 1', wx, 0, 4), list('wonders2', 'Wonders 2', wx, 4, 8), list('wonders3', 'Wonders 3', wx, 8, 12), list('wonders4', 'Wonders of the extras 1', wx, 12, 15), list('wonders5', 'Wonders of the extras 2', wx, 15, 18),
      { id: 'symbols', title: 'Symbols: goods and coins', size: [56, 56], blocks: [
        row('res-wood', 'Wood', ''), row('res-clay', 'Clay', ''), row('res-stone', 'Stone', ''), row('res-glass', 'Glass', ''), row('res-papyrus', 'Papyrus', ''),
        row('coin', 'Coins', 'A price at the bottom left, a gain at the top.'),
        row('icon-vp', 'Points', 'They count at the end of the game.'),
        row('icon-shield', 'Shields', 'The pawn moves that many steps.')] },
      { id: 'symbols2', title: 'Symbols: science', size: [56, 56], blocks: [
        row('sci-wheel', 'Wheel', ''), row('sci-scale', 'Scale', ''), row('sci-quill', 'Quill', ''), row('sci-mortar', 'Mortar', ''), row('sci-sundial', 'Sundial', ''), row('sci-globe', 'Globe', ''),
        row('sci-law', 'Law', 'Only on the Code of Law token.'),
        ['line', 'A pair earns a progress token, six different ones win.']] },
      { id: 'about', title: 'About this version', blocks: [
        ['line', 'The base game is complete: 73 cards, 12 wonders, 10 tokens.'],
        ['line', 'The add-on boxes in play have their own pages in this book.'],
        ['line', 'Names, pictures and story are ours.']] }
    ].filter(function (p) { return p.blocks.length; }).concat(TT_BOXUI.pages());
  };
  GXR.init({ key: 'twin-thrones', title: 'Rules', pages: PAGES, drawer: 'rulesd',
    colors: { paper: '#fbf0d6', ink: '#2b1d0e', soft: '#5a4424', line: '#d9c08c', head: '#2b1d0e', headInk: '#ffe9b0', go: '#f2c230', goInk: '#2b1d0e' } });
})();
