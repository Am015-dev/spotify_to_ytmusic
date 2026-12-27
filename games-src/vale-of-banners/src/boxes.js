/* Vale of Banners: the add-on boxes, data only (node + page). What was read from public pictures and what is ours: BOXES-DESIGN.md. */
(function (V) {
  /* built: the switch is offered (box-ui.js: on by default; x9, x10 and x14 are ways to play). opts: small switches inside a box */
  V.BOXES = [
    { id: 'x1', name: 'More estates', line: 'Eight more estates in the choice, dealt by chance.', opts: [{ id: 'x1o', name: 'Keep ties', line: 'Tiles must link to a keep in their own colour.' }] },
    { id: 'x2', name: 'Four odd tiles', line: 'Two lore tiles, a hoist and a pair of swans.' },
    { id: 'x3', name: 'Contest estate one', line: 'One more estate to choose.' },
    { id: 'x4', name: 'Boundary stones', line: 'Eight estates in the choice, with three stones to link.' },
    { id: 'x5', name: 'Pale halls', line: 'A building that lets you use the white die.' },
    { id: 'x6', name: 'Waystations', line: 'A tile for any colour. It makes a field larger.' },
    { id: 'x7', name: 'Contest estate two', line: 'One more estate to choose.' },
    { id: 'x8', name: "Pedlar's road", line: 'Sold crates walk down a road and earn rewards.', opts: [{ id: 'x8o', name: 'Lay it yourself', line: 'Put your road tiles in the order you like.' }] },
    { id: 'x9', name: 'Two on one estate', line: 'Four players: partners build one large estate together.', opts: [{ id: 'x9b', name: 'Harder side', line: 'The estate with rocks in it.' }] },
    { id: 'x10', name: 'Lone steward', line: 'Alone: fill four pieces of land along a river.', opts: [{ id: 'x10b', name: 'Harder estate', line: 'More pieces; each landing reaches only its own shores.' }] },
    { id: 'x11', name: 'Crests', line: 'Doubles fetch a crest: a strong rule with a price each season.' },
    { id: 'x12', name: 'Third-collection extras', line: 'Two more estates, castle figures and score figures.' },
    { id: 'x13', name: 'Orchard terraces', line: 'A second place to build: fruit trees in pairs.', opts: [{ id: 'x13o', name: 'Fewer fruits', line: 'Two or three players leave some fruit out.' }] },
    { id: 'x14', name: 'Paper steward', line: 'One more neighbour, played by a deck of cards.', opts: [{ id: 'x14a', name: 'Head start', line: 'Five of its spaces are already full.' }, { id: 'x14b', name: 'Old land', line: 'It starts with a building, a mine and a keep.' }, { id: 'x14c', name: 'It begins', line: 'The paper steward plays first.' }, { id: 'x14d', name: 'Free turns', line: 'Some of its spaces give it another tile.' }] }];
  V.BOXBY = {}; V.BOXES.forEach(function (b) { V.BOXBY[b.id] = b; });
  /* why a box cannot be used with this table, or '' (the books' own combinations) */
  V.boxNo = function (id, box, n) {
    var on = function (k) { return box[k] && k !== id; };
    if (id === 'x9') return n !== 4 ? 'Needs four players.' : on('x14') ? 'Not with the paper steward.' : on('x4') || on('x1') ? 'Has its own estate: turn the others off.' : '';
    if (id === 'x10') return n !== 1 ? 'For one player alone.' : on('x14') ? 'Not with the paper steward.' : on('x4') || on('x1') ? 'Has its own estate: turn the others off.' : '';
    if (id === 'x14') return n > 3 ? 'It needs a free seat at the table.' : on('x6') ? 'Not with waystations.' : on('x10') ? 'Not with the lone steward.' : '';
    if (id === 'x6') return on('x14') ? 'Not with the paper steward.' : '';
    if (id === 'x4' || id === 'x1') return on('x9') || on('x10') ? 'The chosen estate is a special one.' : '';
    return '';
  };
  V.boxClean = function (box, n) {   /* only what can be played together */
    var o = {}; V.BOXES.forEach(function (b) { if (box && box[b.id] && !V.boxNo(b.id, box, n)) { o[b.id] = 1; (b.opts || []).forEach(function (q) { if (box[q.id]) o[q.id] = 1; }); } });
    if (o.x10 && box.x10t) o.x10t = box.x10t; if (o.x14 && box.x14p != null) o.x14p = box.x14p; return o;
  };

  /* ---- estates. no: our number; own die numbers only where the plan has them. 1 to 30 and 33, 34 are read from pictures ---- */
  V.ESTATES = [
    [10, '', 'KKKC BBSPM MBBSPS CBSCKBS KSBPKB BBPBM PPBC'],
    [11, 'x1', 'BBBB KKCPP KKSSPP CBBBBBC SPPKKM SSCMM SBBB'], [12, 'x1', 'PPPP BBBPB SMMCBB SCSPSSM SKBBKC KKBKB KCBB'], [13, 'x1', 'BBKB MCKKB MBKKKC CPBPPPB BMCSPB BSBSP SSBS'], [14, 'x1', 'MBBS BCMCB BPPMPB KBPKPBS KBPKBS KCSCS KBBS'],
    [15, 'x1', 'MKKC CKBBP SPBBBP SPMBBBP SSMSSP KCBBC KKBB'], [16, 'x1', 'BBBB CKKKP KBKKPP BBMMCSS BMSSPP CBBBP SSBC'], [17, 'x1', 'KKCB SSBBB BSPPPC BBCMPPK SSSPMK BBCMK BKBB'], [18, 'x1', 'BBBB BBCSS PPPCSS MMMCBBB SSCKKB KKPPB KKPB'],
    [19, 'x3', 'BPBC PPPKM CPMSMB KKBSSBS KBBKBS BPBKC CBBS'], [20, 'x7', 'BBBC CBBMM KKPMKK SSPBKPP BSBPPC BCSBB BSSK', '2543 61654 543123 6123541 254612 61256 3413'],
    [21, 'x12', 'CMMS CBBMS BBBKBP BBCPBBP SPPKCP KBBKS KSKS'], [22, 'x12', 'KKBB KCBCB BSBBSB BBMMMSB BKPKKP SCPCP SSPP'],
    [23, 'x4', 'CBBC KKKKK SPBBSP BSBBBPM BSBBPM CSKPC MSPB'],
    [24, 'x4', 'BBBC BMKKB BMMPKB CSSPKKB SSSPKC SPPPB BCBB'], [25, 'x4', 'CBBK MPBBP BBCPPP KBBMSSP KKKCSS SBBKM SBBC'], [26, 'x4', 'SCCB SSKBB SSSBBB PPMMMKK PBPPBK BBPKB CBKC'], [27, 'x4', 'MMKK KBBSB CKBKSC PPPKBBM PSSBBB PSSBB PCCB'],
    [28, 'x4', 'BBBS KKCBS SBBMBB CBBMPSC KBMPSS KBCKK PPPP'], [29, 'x4', 'BBMS BPPBB BCBKCB SSBCKBS PPBKSS MPCBK PKKM'], [30, 'x4', 'SSKM SBKKS PBBBBC CSCPPPP BBBKBC BBKKB MPSM']];
  /* contest estates: [number, the box that adds it]. Chosen like the first ten when the box is on; the rest of the game is unchanged with it off */
  V.CONTEST = [[19, 'x3'], [20, 'x7'], [21, 'x12'], [22, 'x12']];
  V.contestNos = function (box) { return V.CONTEST.filter(function (c) { return box && box[c[1]]; }).map(function (c) { return c[0]; }); };
  /* rows that are not a plain hexagon: [start, letters, numbers]; start counts half spaces, '.' = no space */
  V.WIDE = [
    [31, 'x9', [[-9, 'CBBB..PPBK', '6543..3456'], [-10, 'MSBMK.PBSBK', '41654.55512'], [-11, 'BCSMKKPBSBCK', '543125621323'], [-12, 'BBBSSSCBSCBBK', '6126541426214'], [-11, 'KCSPBMMMSBCK', '254312313452'], [-10, 'KSPBB.BBPPK', '61256.65215'], [-9, 'SPPB..BPPK', '3413..3143']]],
    [32, 'x9', [[7, 'KPPBBPS', '4314213'], [2, 'SP.KCKKKPS', '25.4431652'], [1, 'SBPB..P.B.B', '5563..6.3.4'], [0, 'SB.BMCMMMB.B', '62.5461521.5'], [3, 'BCB..C.BCB', '452..4.626'], [0, 'SB.BSCSSSB.B', '43.1411235.3'], [1, 'SBKB..K.B.B', '1436..5.1.1'], [2, 'SK.PCPPPKM', '64.4363421'], [7, 'PKKBBKM', '6124163']]],
    [33, 'x10', [[0, 'PB.SMBB', '64.6562'], [-1, 'CKC.BPCK', '232.4243'], [0, 'MS..BSB', '51..631'], [1, '', ''], [-2, 'BS..KKKP', '24..5351'], [-3, 'BB..SBCPS', '54..12463'], [-4, 'PK...BMBP', '13...6512']]],
    [34, 'x10', [[-10, 'S....C..BMKK', '6....6..5342'], [-5, 'B.B.S.....S', '2.4.5.....4'], [-6, 'PC.B', '65.1'], [-7, 'PP.....K.BB', '32.....3.63'], [-12, 'S....PP..KC....S', '3....45..14....1'], [-9, 'BB.KK.S...PBB', '63.56.2...124'], [-8, 'BB.M......MC', '15.2......11']], [[0,1],[0,6],[8,2],[8,12],[8,15],[8,20],[9,4],[9,15],[9,17],[18,13],[18,12],[18,26],[18,24],[23,17],[23,31],[28,34],[28,29],[28,22]]]];   /* the harder river land: pieces apart, each landing reaches the spaces its own river runs to */

  /* plans of an earlier version, not offered any more: only an old save that stands on one still uses it */
  V.OLDPLANS = [
    [22, 'x12', 'KKBB KSMCB MSCMSB CPBBSSB KBBSKP KBPCP BBPP'], [24, 'x4', 'PPCB BCPBB BBKPBM KKKPMBS BPKMBB BCKSS SSSC'], [25, 'x4', 'SPCB SSPBB KKPCBB SBBSSKC CBKKKB PBBMM PPBM'], [26, 'x4', 'CPCB BPSBB PBMSSB SCBMSKK SBBMBK PPKKB PBKC'], [27, 'x4', 'BBKK CBPSB SSBPSC MMCBPBM SPPKBB SKKBB KPCB'], [28, 'x4', 'CBBK KBCMP KKBMPP BCKBSPP BKBSBM BSBSB CSSP'], [29, 'x4', 'CPPK BPCKK BBBKBB BBSSPPC BSSBCM BPBKM SSKM'], [30, 'x4', 'PSKM PMSKS BPPCBC BBBKBPP BCBKBC BBKKB SSSM']];
  V.OLDWIDE = [
    [34, 'x10', [[0, 'KK..BS..BB', '26..54..53'], [-1, 'KCM.KBB.BKS', '432.613.265'], [0, 'S...K...P', '6...4...1'], [1, '', ''], [0, 'CS..PS..MC', '41..12..31'], [-1, 'BPP.BBM.SBP', '526.565.243'], [0, 'B...C...BP', '1...4...31']]]];

  /* ---- the road: [die number, reward] ---- */
  V.ROAD = [[[2, 'bld'], [4, 'kmc'], [1, 'wk']], [[6, 'vp'], [3, 'sil'], [4, 'sell']], [[4, 'hall'], [3, 'kmc'], [2, 'wk']], [[4, 'wk'], [1, 'sell'], [6, 'bld']], [[3, 'hall'], [5, 'vp'], [6, 'ps']], [[3, 'wk'], [5, 'kmc'], [2, 'die']],
    [[4, 'die'], [1, 'vp'], [2, 'ps']], [[1, 'sil'], [6, 'die'], [5, 'bld']], [[5, 'sell'], [2, 'kmc'], [3, 'vp']], [[1, 'ps'], [2, 'sil'], [5, 'hall']], [[6, 'hall'], [4, 'ps'], [3, 'sell']], [[5, 'die'], [6, 'sil'], [1, 'bld']]];   /* the sign with the crates means: sell one kind */
  V.GAIN = { bld: 'Take a building', kmc: 'Take keep, mine or lore', ps: 'Take barge or pasture', hall: 'Build one stored tile', die: 'A free action', wk: '4 workers', sil: '2 silver', vp: '4 points', sell: 'Sell one kind', load: 'Load one stall',
    white: 'Use the white die', lane: 'Back lane tile, free', dbl: 'Take a pair of trees' };
  V.ROADTILES = function (n) { return n <= 2 ? 5 : n === 3 ? 4 : 3; };

  /* ---- odd tiles, pale halls, waystations ---- */
  V.BOXKNOW = [
    { id: 'k27', box: 'x2', name: 'Front Bench', e: 'stackTop', text: 'Level on the banner track, you always go first.' },
    { id: 'k28', box: 'x2', name: 'Hiring Bell', e: 'buyWk', text: 'At any time in your turn: 1 silver buys 2 workers.' },
    { id: 'k29', box: 'x5', name: 'Roll of Pale Halls', e: 'end:pale', text: 'Game end: 4 points per Pale Hall on your estate.' }];
  V.BOXKNOW.forEach(function (k) { V.KNOWBY[k.id] = k; });
  V.BOXBLD = { hoist: { name: 'Hoist', text: 'Use any one building\u2019s effect at once. At the end it counts as any building you like.' }, pale: { name: 'Pale Hall', text: 'Take an action with the white die at once. Workers may change its number.' } };
  V.SWANS = { name: 'Swans', text: 'Score 2, and one other herd in this field. They score 2 again with every pasture added here.' };
  V.WAY = { name: 'Waystation', text: 'Goes on any colour. One in a field. The field then counts one space larger.' };
  V.boxPool = function (box) {   /* the extra tiles of the boxes that are on */
    var t = [], add = function (o) { o.id = 'b' + t.length; t.push(o); };
    if (box.x2) { add({ t: 'know', k: 'k27' }); add({ t: 'know', k: 'k28' }); add({ t: 'bld', k: 'hoist', b: true }); add({ t: 'pas', k: 'flock', n: 2, b: true }); }
    if (box.x5) { add({ t: 'know', k: 'k29' }); for (var i = 0; i < 8; i++) add(i < 6 ? { t: 'bld', k: 'pale' } : { t: 'bld', k: 'pale', b: true }); }
    return t;
  };
  /* ---- boundary stones: the spaces each of the three touches ---- */
  V.STONES = [[4, 9], [8, 14], [34, 35]];

  /* ---- crests: [points at the end, name, what it does] by number ---- */
  V.CRESTS = [null, [12, 'Open Gates', 'All your pastures count as one meadow.'], [12, 'Hired Hands', 'Whenever another player gains workers, you take 1.'], [12, 'Paid in Sweat', 'Workers may pay the season price of your crests.'], [12, 'Deep Cellars', 'Your storage has no limit.'],
    [12, 'Harbour Lord', 'A barge also takes all crates of one kind, from every stall.'], [12, 'Borrowed Books', 'The lore of one other player also works for you. Choose whose at any time.'], [8, 'Twice Proud', 'New colour bonuses count double.'], [8, 'Deep Veins', 'Your mines pay double.'],
    [8, 'Fair Coin', 'A sale brings 1 silver per crate.'], [8, 'Long Memory', 'Your end-of-game lore scores double.'], [8, 'Herald', 'Building a keep: you may take a crest instead of the free action.'], [8, 'Market King', 'Crates sell for double points.'],
    [4, 'Double Seal', 'At the end your crests count double.'], [4, 'Late Cart', 'Season end: build a tile from a stall at once.'], [4, 'Night Cart', 'Season end: build a tile from the back lane at once.'], [4, 'Loaded Die', 'Once a turn one die may be any number.'],
    [4, 'Tall Tales', 'A closed field scores one size larger.'], [4, 'Far Land', 'Build anywhere, touching or not.']];
  V.CRESTSON = function (n) { return n <= 2 ? [1, 1, 1, 1, 1, 1] : n === 3 ? [1, 2, 1, 2, 1, 2] : [2, 2, 2, 2, 2, 2]; };

  /* ---- orchard: spaces 0-23 in five columns of 4 5 6 5 4; twelve pairs [number, a, b, gain a, gain b] in four layers ---- */
  V.FRUIT = ['Cherry', 'Plum', 'Sloe', 'Peach', 'Pear', 'Quince']; V.FRUITHEX = ['#d8304f', '#3f56b8', '#3b2d4d', '#ef7a2f', '#a9c43c', '#eab22a'];
  V.TERR = [[4, 0, 1, 'ps', 'wk'], [1, 2, 3, 'sil', 'bld'], [3, 4, 9, 'sell', 'kmc'], [6, 5, 6, 'vp', 'white'], [2, 7, 13, 'load', 'hall'], [5, 8, 14, 'white', 'vp'], [5, 15, 20, 'bld', 'dbl'], [2, 10, 16, 'hall', 'load'], [3, 11, 17, 'ps', 'sil'], [4, 12, 18, 'kmc', 'wk'], [1, 19, 23, 'lane', 'sell'], [6, 21, 22, 'vp', 'die']];
  V.TERRLAYER = [[0, 1], [2, 3, 4, 5], [6, 7, 8, 9, 10], [11]]; V.LAYERNAME = ['Lowest', 'Second', 'Third', 'Top'];
  V.TCELL = []; (function () {   /* column, height (half spaces from the middle), neighbours */
    [4, 5, 6, 5, 4].forEach(function (n, c) { for (var k = 0; k < n; k++) V.TCELL.push({ c: c, y: 2 * k - (n - 1), nb: [] }); });
    V.TCELL.forEach(function (a) { V.TCELL.forEach(function (b, j) { var dc = Math.abs(a.c - b.c), dy = Math.abs(a.y - b.y); if (dc === 0 && dy === 2 || dc === 1 && dy === 1) a.nb.push(j); }); });
  })();
  V.TREEPTS = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
  V.treePool = function (out) {   /* every mixed pair three times, every even pair once = 51 */
    var t = []; for (var a = 0; a < 6; a++) for (var b = a; b < 6; b++) for (var i = 0; i < (a === b ? 1 : 3); i++) if (out.indexOf(a) < 0 && out.indexOf(b) < 0) t.push({ id: 'o' + a + b + i, t: 'dbl', a: a, b: b }); return t;
  };

  /* ---- the paper steward: cards [spaces, points gentle middle heavy, crest sign, stone sign, place that sells]; letters as on the estates ---- */
  V.SCARDS = [null, ['MCK', [8, 12, 16], 1, 0, -1], ['BBPS', [14, 18, 22], 1, 0, -1], ['SBPB', [14, 18, 22], 0, 1, 2], ['BCKMB', [17, 21, 25], 1, 0, -1], ['KBPK', [14, 18, 22], 0, 1, 0], ['SKBS', [14, 18, 22], 0, 0, 0], ['BCBPS', [17, 21, 25], 1, 0, 2], ['CMPS', [14, 18, 22], 1, 1, 1], ['PBBK', [14, 18, 22], 0, 0, 3]];
  V.STREES = { 10: [1, 3], 11: [1], 12: [4], 13: [1, 3], 14: [2, 3], 15: [4], 16: [2], 17: [0, 2] };   /* cards 10 to 17 = 2 to 9 with these spaces also taking a pair of trees */
  V.SSPACES = { pas: 6, mine: 3, castle: 4, bld: 12, ship: 6, know: 6 }; V.SKINDS = ['castle', 'mine', 'know', 'pas', 'bld', 'ship'];
  V.SFREE = { pas: [4], bld: [4, 9], ship: [2], know: [3] };   /* side 2: the spaces (counted along the board) that give another tile */
  V.SPREa = { bld: [0, 6], pas: [0], ship: [0], know: [0] }; V.SPREb = { bld: [11], mine: [2], castle: [3] };   /* where the head start and the old land lie */
})(VB);
if (typeof module !== 'undefined') module.exports = VB;
